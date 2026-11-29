/*
 * Kirish tizimi.
 *  • Kattalar: telefon + parol → JWT token.
 *  • Bolalar: ota-ona ruxsat bergan qurilmada → rasmli parol → cheklangan "KID" tokeni.
 * Barcha so‘rovlar sukut bo‘yicha himoyalangan (global guard);
 * ochiq yo‘llar @Public(), rol talablari @Roles(...), bolaga ochiq yo‘llar @KidAllowed() bilan.
 */
import {
  BadRequestException,
  Body,
  CanActivate,
  Controller,
  ExecutionContext,
  ForbiddenException,
  Get,
  HttpException,
  HttpStatus,
  Injectable,
  Module,
  Param,
  Post,
  Put,
  Query,
  SetMetadata,
  UnauthorizedException,
  createParamDecorator,
} from "@nestjs/common";
import { Reflector, APP_GUARD } from "@nestjs/core";
import { JwtModule, JwtService } from "@nestjs/jwt";
import { IsString, Matches, MinLength } from "class-validator";
import * as bcrypt from "bcryptjs";
import type { Request } from "express";
import { Role } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";

/** Ilovadagi rollar: bazadagi 3 ta + bola (faqat token ichida) */
export type AppRole = Role | "KID";

/** Token ichidagi ma'lumot. KID uchun sub — ota-ona IDsi, childId — bolaniki */
export type AuthUser = { sub: string; role: AppRole; kg: string; name: string; childId?: string };

/** Qurilma tokeni: ota-ona shu qurilmada qaysi farzandlariga bolalar kirishini yoqqan */
type DeviceToken = { typ: "device"; sub: string; kg: string; children: string[] };

/* ---------- Dekoratorlar ---------- */
export const IS_PUBLIC = "isPublic";
export const Public = () => SetMetadata(IS_PUBLIC, true);

export const ROLES = "roles";
export const Roles = (...roles: AppRole[]) => SetMetadata(ROLES, roles);

/** Bola tokeni bilan ochiladigan yo‘llar (qolgan hamma yo‘l bolaga yopiq) */
export const KID_OK = "kidAllowed";
export const KidAllowed = () => SetMetadata(KID_OK, true);

export const CurrentUser = createParamDecorator((_: unknown, ctx: ExecutionContext): AuthUser => {
  const req = ctx.switchToHttp().getRequest<Request & { user: AuthUser }>();
  return req.user;
});

/** Telefon raqamini bir xil ko‘rinishga keltiradi: faqat raqamlar, boshida 998 */
export function normalizePhone(p: string): string {
  const d = p.replace(/\D/g, "");
  return d.length === 9 ? `998${d}` : d;
}

/* ---------- Guard ---------- */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private jwt: JwtService, private reflector: Reflector) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const meta = <T,>(key: string) => this.reflector.getAllAndOverride<T>(key, [ctx.getHandler(), ctx.getClass()]);
    if (meta<boolean>(IS_PUBLIC)) return true;

    const req = ctx.switchToHttp().getRequest<Request & { user?: AuthUser }>();
    const header = req.headers.authorization ?? "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : (req.query.token as string | undefined); // rasm havolalari uchun ?token=
    if (!token) throw new UnauthorizedException("Tizimga kiring");
    let payload: AuthUser & { typ?: string };
    try {
      payload = await this.jwt.verifyAsync(token);
    } catch {
      throw new UnauthorizedException("Sessiya muddati tugagan, qayta kiring");
    }
    // Qurilma tokeni bilan to‘g‘ridan-to‘g‘ri so‘rov yuborib bo‘lmaydi
    if (payload.typ === "device") throw new UnauthorizedException("Tizimga kiring");
    req.user = payload;

    if (payload.role === "KID" && !meta<boolean>(KID_OK)) throw new ForbiddenException("Bu bo‘lim bolalar uchun emas");
    const roles = meta<AppRole[] | undefined>(ROLES);
    if (roles?.length && !roles.includes(payload.role)) throw new ForbiddenException("Bu amal sizning rolingiz uchun ruxsat etilmagan");
    return true;
  }
}

/* ---------- Bola kirishidagi urinishlar cheklovi (xotirada) ---------- */
const attempts = new Map<string, { n: number; until: number }>();
const MAX_TRIES = 5;
const LOCK_MS = 10 * 60_000;
function checkLock(key: string) {
  const a = attempts.get(key);
  if (a && a.until > Date.now()) throw new HttpException("Ko‘p marta xato kiritildi. 10 daqiqadan keyin urinib ko‘ring.", HttpStatus.TOO_MANY_REQUESTS);
}
function fail(key: string) {
  const a = attempts.get(key) ?? { n: 0, until: 0 };
  a.n += 1;
  if (a.n >= MAX_TRIES) {
    a.n = 0;
    a.until = Date.now() + LOCK_MS;
  }
  attempts.set(key, a);
}

/* ---------- DTO ---------- */
class LoginDto {
  @IsString() phone: string;
  @IsString() @MinLength(4) password: string;
}
const PIN = /^[0-8]-[0-8]-[0-8]$/;
class PinDto {
  @Matches(PIN) pin: string;
}
class KidLoginDto {
  @IsString() device: string;
  @IsString() childId: string;
  @Matches(PIN) pin: string;
}
class DeviceDto {
  @IsString({ each: true }) childIds: string[];
}

@Controller("auth")
export class AuthController {
  constructor(private prisma: PrismaService, private jwt: JwtService) {}

  @Public()
  @Post("login")
  async login(@Body() dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { phone: normalizePhone(dto.phone) } });
    // Xato xabari bir xil — telefon yoki parol qaysi biri noto‘g‘riligini oshkor qilmaymiz
    if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) {
      throw new UnauthorizedException("Telefon raqam yoki parol noto‘g‘ri");
    }
    const payload: AuthUser = { sub: user.id, role: user.role, kg: user.kindergartenId, name: user.fullName };
    return { token: await this.jwt.signAsync(payload), user: await this.profile(payload) };
  }

  @KidAllowed()
  @Get("me")
  me(@CurrentUser() u: AuthUser) {
    return this.profile(u);
  }

  /* ----- Ota-ona: bolalar kirishini sozlash ----- */

  /** Farzandning rasmli parolini o‘rnatish ("3-0-7" — 9 ta rasmdan 3 tasining tartibi) */
  @Roles("PARENT")
  @Put("kid-pin/:childId")
  async setPin(@CurrentUser() u: AuthUser, @Param("childId") childId: string, @Body() d: PinDto) {
    await this.ownChild(u.sub, childId);
    await this.prisma.child.update({ where: { id: childId }, data: { kidPin: await bcrypt.hash(d.pin, 10) } });
    return { ok: true };
  }

  /** Shu qurilmada bolalar kirishini yoqish — qurilmaga saqlanadigan token (1 yil) */
  @Roles("PARENT")
  @Post("kid-device")
  async device(@CurrentUser() u: AuthUser, @Body() d: DeviceDto) {
    if (!d.childIds.length) throw new BadRequestException("Kamida bitta farzandni tanlang");
    for (const id of d.childIds) await this.ownChild(u.sub, id);
    const payload: DeviceToken = { typ: "device", sub: u.sub, kg: u.kg, children: d.childIds };
    return { device: await this.jwt.signAsync(payload, { expiresIn: 60 * 60 * 24 * 365 }) };
  }

  /* ----- Bola: qurilmada kirish ----- */

  /** Qurilmaga biriktirilgan bolalar (ism va rasmli parol o‘rnatilganmi) */
  @Public()
  @Get("kid-profiles")
  async kidProfiles(@Query("device") device: string) {
    const dev = await this.readDevice(device);
    const kids = await this.prisma.child.findMany({
      where: { id: { in: dev.children }, guardians: { some: { userId: dev.sub } } },
      select: { id: true, firstName: true, gender: true, kidPin: true, group: { select: { color: true } } },
      orderBy: { firstName: "asc" },
    });
    return kids.map((k) => ({ id: k.id, firstName: k.firstName, gender: k.gender === "QIZ" ? "qiz" : "o'g'il", color: k.group.color, hasPin: !!k.kidPin }));
  }

  @Public()
  @Post("kid-login")
  async kidLogin(@Body() d: KidLoginDto) {
    const dev = await this.readDevice(d.device);
    const key = `${d.device.slice(-24)}:${d.childId}`;
    checkLock(key);
    if (!dev.children.includes(d.childId)) throw new ForbiddenException("Bu bola shu qurilmaga biriktirilmagan");
    const child = await this.prisma.child.findFirst({
      where: { id: d.childId, guardians: { some: { userId: dev.sub } } },
      select: { id: true, firstName: true, lastName: true, groupId: true, kidPin: true, kindergartenId: true },
    });
    if (!child?.kidPin) throw new BadRequestException("Rasmli parol hali o‘rnatilmagan");
    if (!(await bcrypt.compare(d.pin, child.kidPin))) {
      fail(key);
      throw new UnauthorizedException("Rasmlar noto‘g‘ri");
    }
    attempts.delete(key);
    const payload: AuthUser = { sub: dev.sub, role: "KID", kg: child.kindergartenId, name: child.firstName, childId: child.id };
    return { token: await this.jwt.signAsync(payload, { expiresIn: 60 * 60 * 12 }), user: await this.profile(payload) };
  }

  /* ----- Yordamchilar ----- */
  private async readDevice(token: string): Promise<DeviceToken> {
    try {
      const dev = await this.jwt.verifyAsync<DeviceToken>(token);
      if (dev.typ !== "device") throw new Error();
      return dev;
    } catch {
      throw new UnauthorizedException("Qurilma ruxsati eskirgan. Ota-ona bolalar kirishini qayta yoqsin.");
    }
  }

  private async ownChild(parentId: string, childId: string) {
    const ok = await this.prisma.guardian.findUnique({ where: { userId_childId: { userId: parentId, childId } } });
    if (!ok) throw new ForbiddenException("Bu sizning farzandingiz emas");
  }

  /** Foydalanuvchi va unga tegishli asosiy bog‘lanishlar */
  private async profile(u: AuthUser) {
    if (u.role === "KID" && u.childId) {
      const c = await this.prisma.child.findUniqueOrThrow({
        where: { id: u.childId },
        select: { id: true, firstName: true, lastName: true, groupId: true, kindergarten: { select: { id: true, name: true } } },
      });
      return { id: c.id, role: "KID" as const, fullName: `${c.firstName} ${c.lastName}`, phone: "", kindergarten: c.kindergarten, staffId: null, groups: [], children: [{ id: c.id, firstName: c.firstName, lastName: c.lastName, groupId: c.groupId }] };
    }
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: u.sub },
      select: {
        id: true,
        role: true,
        fullName: true,
        phone: true,
        kindergarten: { select: { id: true, name: true } },
        staff: { select: { id: true, position: true, leadsGroups: { select: { id: true, name: true } } } },
        guardians: { select: { child: { select: { id: true, firstName: true, lastName: true, groupId: true, kidPin: true } } } },
      },
    });
    return {
      id: user.id,
      role: user.role,
      fullName: user.fullName,
      phone: user.phone,
      kindergarten: user.kindergarten,
      staffId: user.staff?.id ?? null,
      groups: user.staff?.leadsGroups ?? [],
      children: user.guardians.map(({ child: { kidPin, ...c } }) => ({ ...c, hasKidPin: !!kidPin })),
    };
  }
}

@Module({
  imports: [
    JwtModule.registerAsync({
      global: true,
      useFactory: () => ({
        secret: process.env.JWT_SECRET ?? "dev-secret-change-me",
        // Token amal qilish muddati (kunlarda)
        signOptions: { expiresIn: 60 * 60 * 24 * Number(process.env.JWT_EXPIRES_DAYS ?? 7) },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [{ provide: APP_GUARD, useClass: AuthGuard }],
})
export class AuthModule {}

export const hashPassword = (p: string) => bcrypt.hash(p, 10);
