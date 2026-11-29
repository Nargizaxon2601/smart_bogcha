/*
 * Kirish tizimi: telefon + parol → JWT token.
 * Barcha so‘rovlar sukut bo‘yicha himoyalangan (global guard);
 * ochiq yo‘llar @Public() bilan belgilanadi, rol talablari @Roles(...) bilan.
 */
import {
  Body,
  CanActivate,
  Controller,
  ExecutionContext,
  ForbiddenException,
  Get,
  Injectable,
  Module,
  Post,
  SetMetadata,
  UnauthorizedException,
  createParamDecorator,
} from "@nestjs/common";
import { Reflector, APP_GUARD } from "@nestjs/core";
import { JwtModule, JwtService } from "@nestjs/jwt";
import { IsString, MinLength } from "class-validator";
import * as bcrypt from "bcryptjs";
import type { Request } from "express";
import { Role } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";

/** Token ichidagi ma'lumot */
export type AuthUser = { sub: string; role: Role; kg: string; name: string };

/* ---------- Dekoratorlar ---------- */
export const IS_PUBLIC = "isPublic";
export const Public = () => SetMetadata(IS_PUBLIC, true);

export const ROLES = "roles";
export const Roles = (...roles: Role[]) => SetMetadata(ROLES, roles);

export const CurrentUser = createParamDecorator((_: unknown, ctx: ExecutionContext): AuthUser => {
  const req = ctx.switchToHttp().getRequest<Request & { user: AuthUser }>();
  return req.user;
});

/** Telefon raqamini bir xil ko‘rinishga keltiradi: faqat raqamlar, boshida 998 */
export function normalizePhone(p: string): string {
  const d = p.replace(/\D/g, "");
  return d.length === 9 ? `998${d}` : d;
}

/* ---------- Guard'lar ---------- */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private jwt: JwtService, private reflector: Reflector) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [ctx.getHandler(), ctx.getClass()]);
    if (isPublic) return true;

    const req = ctx.switchToHttp().getRequest<Request & { user?: AuthUser }>();
    const header = req.headers.authorization ?? "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : (req.query.token as string | undefined); // rasm havolalari uchun ?token=
    if (!token) throw new UnauthorizedException("Tizimga kiring");
    try {
      req.user = await this.jwt.verifyAsync<AuthUser>(token);
    } catch {
      throw new UnauthorizedException("Sessiya muddati tugagan, qayta kiring");
    }

    const roles = this.reflector.getAllAndOverride<Role[] | undefined>(ROLES, [ctx.getHandler(), ctx.getClass()]);
    if (roles?.length && !roles.includes(req.user.role)) throw new ForbiddenException("Bu amal sizning rolingiz uchun ruxsat etilmagan");
    return true;
  }
}

/* ---------- Kirish ---------- */
class LoginDto {
  @IsString() phone: string;
  @IsString() @MinLength(4) password: string;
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

  @Get("me")
  me(@CurrentUser() u: AuthUser) {
    return this.profile(u);
  }

  /** Foydalanuvchi va unga tegishli asosiy bog‘lanishlar (tarbiyachi — guruhi, ota-ona — farzandlari) */
  private async profile(u: AuthUser) {
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: u.sub },
      select: {
        id: true,
        role: true,
        fullName: true,
        phone: true,
        kindergarten: { select: { id: true, name: true } },
        staff: { select: { id: true, position: true, leadsGroups: { select: { id: true, name: true } } } },
        guardians: { select: { child: { select: { id: true, firstName: true, lastName: true, groupId: true } } } },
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
      children: user.guardians.map((g) => g.child),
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
