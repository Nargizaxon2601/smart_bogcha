/*
 * RUXSATLAR — loyihaning eng muhim qoidasi shu yerda:
 *   • Direktor — o‘z bog‘chasidagi hamma narsani ko‘radi.
 *   • Tarbiyachi — faqat o‘zi tarbiyachi bo‘lgan guruh(lar)ni.
 *   • Ota-ona — faqat o‘z farzand(lar)ini.
 *   • Bola (KID tokeni) — faqat o‘zini va faqat @KidAllowed yo‘llarda.
 * Har bir xizmat ma'lumot qaytarishdan oldin shu funksiyalardan o‘tadi.
 */
import { ForbiddenException, Global, Injectable, Module, NotFoundException } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import type { AuthUser } from "../auth/auth";

@Injectable()
export class Access {
  constructor(private prisma: PrismaService) {}

  /** Foydalanuvchi ko‘ra oladigan guruhlar IDlari */
  async groupIds(u: AuthUser): Promise<string[]> {
    if (u.role === "DIRECTOR") {
      return (await this.prisma.group.findMany({ where: { kindergartenId: u.kg }, select: { id: true } })).map((g) => g.id);
    }
    if (u.role === "TEACHER") {
      return (await this.prisma.group.findMany({ where: { kindergartenId: u.kg, teacher: { userId: u.sub } }, select: { id: true } })).map((g) => g.id);
    }
    if (u.role === "KID") {
      const c = await this.prisma.child.findUnique({ where: { id: u.childId ?? "" }, select: { groupId: true } });
      return c ? [c.groupId] : [];
    }
    return (
      await this.prisma.child.findMany({ where: { guardians: { some: { userId: u.sub } } }, select: { groupId: true }, distinct: ["groupId"] })
    ).map((c) => c.groupId);
  }

  /** Foydalanuvchi ko‘ra oladigan bolalar uchun Prisma filtri */
  childWhere(u: AuthUser): Prisma.ChildWhereInput {
    if (u.role === "DIRECTOR") return { kindergartenId: u.kg };
    if (u.role === "TEACHER") return { kindergartenId: u.kg, group: { teacher: { userId: u.sub } } };
    if (u.role === "KID") return { id: u.childId ?? "__none__" };
    return { guardians: { some: { userId: u.sub } } };
  }

  /** Bitta bolaga ruxsat bormi — yo‘q bo‘lsa 403 */
  async assertChild(u: AuthUser, childId: string) {
    const ok = await this.prisma.child.findFirst({ where: { id: childId, ...this.childWhere(u) }, select: { id: true, groupId: true } });
    if (!ok) throw new ForbiddenException("Bu bola ma'lumotlariga ruxsatingiz yo‘q");
    return ok;
  }

  /** Bitta guruhga ruxsat bormi */
  async assertGroup(u: AuthUser, groupId: string) {
    const ids = await this.groupIds(u);
    if (!ids.includes(groupId)) throw new ForbiddenException("Bu guruhga ruxsatingiz yo‘q");
  }

  /** Bog‘chaga tegishli yozuvni topish (direktor amallari uchun) */
  async inKg<T extends { kindergartenId: string } | null>(u: AuthUser, rec: T, what = "Yozuv"): Promise<NonNullable<T>> {
    if (!rec || rec.kindergartenId !== u.kg) throw new NotFoundException(`${what} topilmadi`);
    return rec as NonNullable<T>;
  }
}

@Global()
@Module({ providers: [Access], exports: [Access] })
export class AccessModule {}

/* ---------- Sana yordamchilari ---------- */
/** "YYYY-MM-DD" → UTC yarim tun (Postgres DATE bilan to‘g‘ri ishlash uchun) */
export const toDate = (s: string) => new Date(`${s}T00:00:00.000Z`);
export const fromDate = (d: Date) => d.toISOString().slice(0, 10);
/** Toshkent vaqti bo‘yicha bugungi sana */
export const todayTashkent = () => new Date(Date.now() + 5 * 3600_000).toISOString().slice(0, 10);
