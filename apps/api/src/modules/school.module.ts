/*
 * Bog‘cha tuzilmasi: guruhlar, xodimlar, bolalar (ota-ona akkaunti bilan).
 */
import { Body, Controller, Delete, Get, Injectable, Module, Param, Patch, Post, Put, Query, BadRequestException } from "@nestjs/common";
import { ArrayMaxSize, IsArray, IsIn, IsInt, IsOptional, IsString, Matches, Max, MaxLength, Min, MinLength } from "class-validator";
import { ALLERGEN_KEYS } from "../common/allergens";
import { Prisma, StaffPosition } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { Access, toDate } from "../common/access";
import { AuthUser, CurrentUser, KidAllowed, Roles, hashPassword, normalizePhone } from "../auth/auth";
import { GENDER_IN, GENDER_OUT, POS_IN, POS_OUT, day } from "../common/mappers";

/* ================= DTO ================= */
class GroupDto {
  @IsString() name: string;
  @IsString() ageRange: string;
  @IsString() room: string;
  @IsInt() @Min(1) @Max(60) capacity: number;
  @IsOptional() @Matches(/^#[0-9a-fA-F]{6}$/) color?: string;
  @IsOptional() @IsString() teacherId?: string | null;
}
class GroupPatchDto {
  @IsOptional() @IsString() name?: string;
  @IsOptional() @IsString() ageRange?: string;
  @IsOptional() @IsString() room?: string;
  @IsOptional() @IsInt() @Min(1) @Max(60) capacity?: number;
  @IsOptional() @Matches(/^#[0-9a-fA-F]{6}$/) color?: string;
  @IsOptional() teacherId?: string | null;
}
class StaffDto {
  @IsString() fullName: string;
  @IsIn(Object.keys(POS_IN)) position: string;
  @IsString() phone: string;
  @IsOptional() @IsString() groupId?: string | null;
  /** Berilsa, xodim uchun tizimga kirish akkaunti ham yaratiladi (tarbiyachilar uchun) */
  @IsOptional() @IsString() @MinLength(6) password?: string;
}
class ChildDto {
  @IsString() firstName: string;
  @IsString() lastName: string;
  @Matches(/^\d{4}-\d{2}-\d{2}$/) birthDate: string;
  @IsIn(Object.keys(GENDER_IN)) gender: string;
  @IsString() groupId: string;
  @IsInt() @Min(0) monthlyFee: number;
  @IsString() parentName: string;
  @IsString() parentPhone: string;
  /** Yangi ota-ona akkaunti uchun boshlang‘ich parol (ota-ona keyin o‘zgartiradi) */
  @IsOptional() @IsString() @MinLength(6) parentPassword?: string;
  @IsOptional() @IsArray() @IsIn(ALLERGEN_KEYS, { each: true }) allergies?: string[];
  @IsOptional() @IsString() @MaxLength(300) allergyNote?: string;
}
class AllergyDto {
  @IsArray() @ArrayMaxSize(20) @IsIn(ALLERGEN_KEYS, { each: true }) allergies: string[];
  @IsString() @MaxLength(300) allergyNote: string;
}
class ReviewDto {
  @IsString() teacherId: string;
  @IsString() childId: string;
  @IsInt() @Min(1) @Max(5) rating: number;
  @IsString() @MaxLength(1000) comment: string;
}

/* ================= Xizmat ================= */
@Injectable()
export class SchoolService {
  constructor(private prisma: PrismaService, private access: Access) {}

  async groups(u: AuthUser) {
    const ids = await this.access.groupIds(u);
    const groups = await this.prisma.group.findMany({ where: { id: { in: ids } }, orderBy: { name: "asc" } });
    return groups.map(({ kindergartenId: _k, ...g }) => g);
  }

  createGroup(u: AuthUser, d: GroupDto) {
    return this.prisma.group.create({ data: { ...d, teacherId: d.teacherId || null, kindergartenId: u.kg } });
  }

  async updateGroup(u: AuthUser, id: string, d: GroupPatchDto) {
    await this.access.inKg(u, await this.prisma.group.findUnique({ where: { id } }), "Guruh");
    return this.prisma.group.update({ where: { id }, data: d });
  }

  /** Ota-ona faqat farzandi guruhidagi xodimlarni va umumiy xodimlarni (metodist, hamshira) ko‘radi */
  async staff(u: AuthUser) {
    const where: Prisma.StaffWhereInput =
      u.role === "PARENT"
        ? { kindergartenId: u.kg, OR: [{ groupId: { in: await this.access.groupIds(u) } }, { position: { in: ["METODIST", "HAMSHIRA"] as StaffPosition[] } }] }
        : { kindergartenId: u.kg };
    const list = await this.prisma.staff.findMany({ where, orderBy: { fullName: "asc" } });
    return list.map((s) => ({ id: s.id, fullName: s.fullName, position: POS_OUT[s.position], phone: s.phone, groupId: s.groupId, hiredAt: day(s.hiredAt), hasLogin: !!s.userId }));
  }

  async createStaff(u: AuthUser, d: StaffDto) {
    const position = POS_IN[d.position];
    return this.prisma.$transaction(async (tx) => {
      const user = d.password
        ? await tx.user.create({ data: { kindergartenId: u.kg, role: "TEACHER", fullName: d.fullName, phone: normalizePhone(d.phone), passwordHash: await hashPassword(d.password) } })
        : null;
      return tx.staff.create({ data: { kindergartenId: u.kg, fullName: d.fullName, position, phone: d.phone, groupId: d.groupId || null, userId: user?.id } });
    });
  }

  async children(u: AuthUser, groupId?: string) {
    const list = await this.prisma.child.findMany({
      where: { ...this.access.childWhere(u), ...(groupId ? { groupId } : {}) },
      include: { guardians: { include: { user: { select: { fullName: true, phone: true } } } } },
      orderBy: [{ firstName: "asc" }, { lastName: "asc" }],
    });
    return list.map((c) => {
      const parent = c.guardians[0]?.user;
      return {
        id: c.id,
        firstName: c.firstName,
        lastName: c.lastName,
        birthDate: day(c.birthDate),
        gender: GENDER_OUT[c.gender],
        groupId: c.groupId,
        parentName: parent?.fullName ?? "",
        parentPhone: parent ? `+${parent.phone}` : "",
        enrolledAt: day(c.enrolledAt),
        monthlyFee: c.monthlyFee,
        allergies: c.allergies,
        allergyNote: c.allergyNote,
      };
    });
  }

  async createChild(u: AuthUser, d: ChildDto) {
    await this.access.inKg(u, await this.prisma.group.findUnique({ where: { id: d.groupId } }), "Guruh");
    const phone = normalizePhone(d.parentPhone);
    return this.prisma.$transaction(async (tx) => {
      // Ota-ona akkaunti bor bo‘lsa — bog‘laymiz, yo‘q bo‘lsa — yaratamiz
      let parent = await tx.user.findUnique({ where: { phone } });
      if (parent && parent.role !== "PARENT") throw new BadRequestException("Bu telefon raqam xodim akkauntiga tegishli");
      if (!parent) {
        if (!d.parentPassword) throw new BadRequestException("Yangi ota-ona uchun boshlang‘ich parol kiriting");
        parent = await tx.user.create({ data: { kindergartenId: u.kg, role: "PARENT", fullName: d.parentName, phone, passwordHash: await hashPassword(d.parentPassword) } });
      }
      const child = await tx.child.create({
        data: {
          kindergartenId: u.kg,
          groupId: d.groupId,
          firstName: d.firstName,
          lastName: d.lastName,
          birthDate: toDate(d.birthDate),
          gender: GENDER_IN[d.gender],
          monthlyFee: d.monthlyFee,
          allergies: d.allergies ?? [],
          allergyNote: d.allergyNote ?? "",
          guardians: { create: { userId: parent.id } },
        },
      });
      // Joriy oy uchun to‘lov yozuvi
      const month = new Date().toISOString().slice(0, 7);
      await tx.payment.create({ data: { childId: child.id, month, amount: d.monthlyFee } });
      return { id: child.id };
    });
  }

  /** Allergiyalarni direktor, tarbiyachi va ota-ona (o‘z farzandi) o‘zgartira oladi */
  async setAllergies(u: AuthUser, id: string, d: AllergyDto) {
    await this.access.assertChild(u, id);
    await this.prisma.child.update({ where: { id }, data: { allergies: [...new Set(d.allergies)], allergyNote: d.allergyNote.trim() } });
    return { ok: true };
  }

  /* ---------- Tarbiyachi baholari ---------- */
  /**
   * Direktor — barcha baholar (ota-ona ismi bilan);
   * tarbiyachi — o‘ziga qoldirilganlar (ismsiz);
   * ota-ona — o‘zi qoldirganlar.
   */
  async reviews(u: AuthUser) {
    const where: Prisma.TeacherReviewWhereInput =
      u.role === "DIRECTOR"
        ? { teacher: { kindergartenId: u.kg } }
        : u.role === "TEACHER"
          ? { teacher: { userId: u.sub } }
          : { parentId: u.sub };
    const rows = await this.prisma.teacherReview.findMany({
      where,
      include: { parent: { select: { fullName: true } }, child: { select: { firstName: true, lastName: true } } },
      orderBy: { updatedAt: "desc" },
    });
    return rows.map((r) => ({
      id: r.id,
      teacherId: r.teacherId,
      childId: u.role === "TEACHER" ? "" : r.childId,
      rating: r.rating,
      comment: r.comment,
      createdAt: r.createdAt.toISOString(),
      updatedAt: r.updatedAt.toISOString(),
      ...(u.role === "DIRECTOR" ? { parentName: r.parent.fullName, childName: `${r.child.firstName} ${r.child.lastName}` } : {}),
      ...(u.role === "PARENT" ? { mine: true } : {}),
    }));
  }

  /** Ota-ona faqat o‘z farzandi guruhida ishlaydigan xodimni baholay oladi */
  async saveReview(u: AuthUser, d: ReviewDto) {
    const child = await this.access.assertChild(u, d.childId);
    const staff = await this.prisma.staff.findFirst({
      where: { id: d.teacherId, kindergartenId: u.kg, OR: [{ groupId: child.groupId }, { leadsGroups: { some: { id: child.groupId } } }] },
    });
    if (!staff) throw new BadRequestException("Bu xodim farzandingiz guruhida ishlamaydi");
    await this.prisma.teacherReview.upsert({
      where: { teacherId_parentId: { teacherId: d.teacherId, parentId: u.sub } },
      create: { teacherId: d.teacherId, parentId: u.sub, childId: d.childId, rating: d.rating, comment: d.comment.trim() },
      update: { rating: d.rating, comment: d.comment.trim(), childId: d.childId },
    });
    return { ok: true };
  }

  async removeChild(u: AuthUser, id: string) {
    await this.access.inKg(u, await this.prisma.child.findUnique({ where: { id } }), "Bola");
    await this.prisma.child.delete({ where: { id } });
    return { ok: true };
  }
}

/* ================= Yo‘llar ================= */
@Controller()
export class SchoolController {
  constructor(private s: SchoolService) {}

  @KidAllowed() @Get("groups") groups(@CurrentUser() u: AuthUser) { return this.s.groups(u); }
  @Roles("DIRECTOR") @Post("groups") createGroup(@CurrentUser() u: AuthUser, @Body() d: GroupDto) { return this.s.createGroup(u, d); }
  @Roles("DIRECTOR") @Patch("groups/:id") updateGroup(@CurrentUser() u: AuthUser, @Param("id") id: string, @Body() d: GroupPatchDto) { return this.s.updateGroup(u, id, d); }

  @Get("staff") staff(@CurrentUser() u: AuthUser) { return this.s.staff(u); }
  @Roles("DIRECTOR") @Post("staff") createStaff(@CurrentUser() u: AuthUser, @Body() d: StaffDto) { return this.s.createStaff(u, d); }

  @KidAllowed() @Get("children") children(@CurrentUser() u: AuthUser, @Query("groupId") groupId?: string) { return this.s.children(u, groupId); }
  @Roles("DIRECTOR") @Post("children") createChild(@CurrentUser() u: AuthUser, @Body() d: ChildDto) { return this.s.createChild(u, d); }
  @Roles("DIRECTOR", "TEACHER", "PARENT") @Patch("children/:id/allergies") setAllergies(@CurrentUser() u: AuthUser, @Param("id") id: string, @Body() d: AllergyDto) { return this.s.setAllergies(u, id, d); }
  @Roles("DIRECTOR", "TEACHER", "PARENT") @Get("reviews") reviews(@CurrentUser() u: AuthUser) { return this.s.reviews(u); }
  @Roles("PARENT") @Put("reviews") saveReview(@CurrentUser() u: AuthUser, @Body() d: ReviewDto) { return this.s.saveReview(u, d); }
  @Roles("DIRECTOR") @Delete("children/:id") removeChild(@CurrentUser() u: AuthUser, @Param("id") id: string) { return this.s.removeChild(u, id); }
}

@Module({ controllers: [SchoolController], providers: [SchoolService] })
export class SchoolModule {}
