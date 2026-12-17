/*
 * Kundalik ishlar: davomat, kunlik hisobot, rivojlanish baholari,
 * to‘lovlar va bola bo‘limidagi yulduzchalar.
 */
import { BadRequestException, Body, Controller, Delete, ForbiddenException, Get, Injectable, Module, Param, Patch, Post, Put, Query } from "@nestjs/common";
import { IsArray, IsIn, IsInt, IsObject, IsOptional, IsString, Matches, Max, MaxLength, Min } from "class-validator";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { Access, toDate, todayTashkent } from "../common/access";
import { AuthUser, CurrentUser, KidAllowed, Roles } from "../auth/auth";
import { ATT_IN, ATT_OUT, PAY_IN, PAY_OUT, day } from "../common/mappers";

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const MONTH = /^\d{4}-\d{2}$/;

class AttendanceDto {
  @IsString() childId: string;
  @Matches(DATE) date: string;
  @IsIn(Object.keys(ATT_IN)) status: string;
}
class CheckOutDto {
  @IsString() childId: string;
  @Matches(DATE) date: string;
  @IsOptional() @Matches(/^\d{2}:\d{2}$/) time?: string | null;
}
class ReportDto {
  @IsString() childId: string;
  @Matches(DATE) date: string;
  @IsObject() meals: Record<string, string>;
  @IsInt() @Min(0) @Max(20) waterCups: number;
  @IsInt() @Min(0) @Max(300) sleepMinutes: number;
  @IsIn(["a'lo", "yaxshi", "o'rtacha", "xafa"]) mood: string;
  @IsArray() lessons: { name: string; rating: number }[];
  @IsString() @MaxLength(600) note: string;
}
class AssessmentDto {
  @IsString() childId: string;
  @Matches(MONTH) month: string;
  @IsObject() scores: Record<string, number>;
  @IsString() @MaxLength(600) note: string;
}
class PayDto {
  @IsIn(Object.keys(PAY_IN)) method: string;
}
class StarDto {
  @IsString() @MaxLength(30) section: string;
}

const hhmm = () => new Date(Date.now() + 5 * 3600_000).toISOString().slice(11, 16);

@Injectable()
export class DailyService {
  constructor(private prisma: PrismaService, private access: Access) {}

  /* ---------- Davomat ---------- */
  async attendance(u: AuthUser, q: { date?: string; from?: string; to?: string; childId?: string; groupId?: string }) {
    const where: Prisma.AttendanceWhereInput = { child: { ...this.access.childWhere(u), ...(q.groupId ? { groupId: q.groupId } : {}) } };
    if (q.childId) where.childId = q.childId;
    if (q.date) where.date = toDate(q.date);
    else if (q.from || q.to) where.date = { ...(q.from ? { gte: toDate(q.from) } : {}), ...(q.to ? { lte: toDate(q.to) } : {}) };
    const rows = await this.prisma.attendance.findMany({ where, orderBy: { date: "asc" } });
    return rows.map((a) => ({ childId: a.childId, date: day(a.date), status: ATT_OUT[a.status], checkIn: a.checkIn ?? undefined, checkOut: a.checkOut ?? undefined }));
  }

  /**
   * Davomat qoidalari:
   *  • direktor — istalgan kun;
   *  • tarbiyachi — bugun istalgan belgi, kelgusi kunlar uchun faqat "sababli";
   *  • ota-ona — faqat kelgusi kunlar uchun "sababli" (oldindan xabar berish).
   */
  async setAttendance(u: AuthUser, d: AttendanceDto) {
    await this.access.assertChild(u, d.childId);
    const today = todayTashkent();
    const status = ATT_IN[d.status];
    if (u.role === "TEACHER" && d.date < today) throw new ForbiddenException("O‘tgan kunlarni faqat direktor o‘zgartiradi");
    if (u.role !== "DIRECTOR" && d.date > today && status !== "SABABLI") throw new BadRequestException("Kelgusi kunlar uchun faqat “sababli” belgisi qo‘yiladi");
    if (u.role === "PARENT" && d.date <= today) throw new ForbiddenException("Ota-ona faqat kelgusi kunlar uchun xabar bera oladi");

    const prev = await this.prisma.attendance.findUnique({ where: { childId_date: { childId: d.childId, date: toDate(d.date) } } });
    const checkIn = status === "KELDI" ? prev?.checkIn ?? (d.date === today ? hhmm() : null) : null;
    const rec = await this.prisma.attendance.upsert({
      where: { childId_date: { childId: d.childId, date: toDate(d.date) } },
      create: { childId: d.childId, date: toDate(d.date), status, checkIn, markedBy: u.sub },
      update: { status, checkIn, checkOut: status === "KELDI" ? prev?.checkOut : null, markedBy: u.sub },
    });
    return { childId: rec.childId, date: day(rec.date), status: ATT_OUT[rec.status], checkIn: rec.checkIn ?? undefined, checkOut: rec.checkOut ?? undefined };
  }

  async clearAttendance(u: AuthUser, childId: string, date: string) {
    await this.access.assertChild(u, childId);
    if (u.role !== "DIRECTOR" && date <= todayTashkent()) throw new ForbiddenException("Faqat kelgusi kun belgisini bekor qilish mumkin");
    await this.prisma.attendance.deleteMany({ where: { childId, date: toDate(date) } });
    return { ok: true };
  }

  async checkOut(u: AuthUser, d: CheckOutDto) {
    await this.access.assertChild(u, d.childId);
    await this.prisma.attendance.update({ where: { childId_date: { childId: d.childId, date: toDate(d.date) } }, data: { checkOut: d.time === null ? null : d.time ?? hhmm() } });
    return { ok: true };
  }

  /* ---------- Kunlik hisobot ---------- */
  async reports(u: AuthUser, q: { childId?: string; date?: string; from?: string; groupId?: string }) {
    const where: Prisma.DailyReportWhereInput = { child: { ...this.access.childWhere(u), ...(q.groupId ? { groupId: q.groupId } : {}) } };
    if (q.childId) {
      await this.access.assertChild(u, q.childId); // begona bola → 403 (avval bo‘sh ro‘yxat qaytardi)
      where.childId = q.childId;
    }
    if (q.date) where.date = toDate(q.date);
    else if (q.from) where.date = { gte: toDate(q.from) };
    const rows = await this.prisma.dailyReport.findMany({ where, orderBy: { date: "desc" }, take: 500 });
    return rows.map((r) => ({ ...r, date: day(r.date), updatedAt: r.updatedAt.toISOString(), authorId: undefined }));
  }

  async saveReport(u: AuthUser, d: ReportDto) {
    await this.access.assertChild(u, d.childId);
    const data = { meals: d.meals, waterCups: d.waterCups, sleepMinutes: d.sleepMinutes, mood: d.mood, lessons: d.lessons, note: d.note, authorId: u.sub };
    await this.prisma.dailyReport.upsert({
      where: { childId_date: { childId: d.childId, date: toDate(d.date) } },
      create: { childId: d.childId, date: toDate(d.date), ...data },
      update: data,
    });
    return { ok: true };
  }

  /* ---------- Rivojlanish ---------- */
  async assessments(u: AuthUser, q: { childId?: string; groupId?: string }) {
    const rows = await this.prisma.assessment.findMany({
      where: { child: { ...this.access.childWhere(u), ...(q.groupId ? { groupId: q.groupId } : {}) }, ...(q.childId ? { childId: q.childId } : {}) },
      orderBy: { month: "asc" },
    });
    return rows;
  }

  async saveAssessment(u: AuthUser, d: AssessmentDto) {
    await this.access.assertChild(u, d.childId);
    for (const v of Object.values(d.scores)) if (!Number.isInteger(v) || v < 1 || v > 5) throw new BadRequestException("Ball 1 dan 5 gacha bo‘lishi kerak");
    await this.prisma.assessment.upsert({
      where: { childId_month: { childId: d.childId, month: d.month } },
      create: { childId: d.childId, month: d.month, scores: d.scores, note: d.note },
      update: { scores: d.scores, note: d.note },
    });
    return { ok: true };
  }

  /* ---------- To‘lovlar ---------- */
  async payments(u: AuthUser, q: { month?: string; childId?: string }) {
    if (u.role === "TEACHER") throw new ForbiddenException("To‘lovlar faqat direktor va ota-onaga ko‘rinadi");
    const rows = await this.prisma.payment.findMany({
      where: { child: this.access.childWhere(u), ...(q.month ? { month: q.month } : {}), ...(q.childId ? { childId: q.childId } : {}) },
      orderBy: [{ month: "desc" }],
    });
    return rows.map((p) => ({ id: p.id, childId: p.childId, month: p.month, amount: p.amount, paidAt: day(p.paidAt), method: p.method ? PAY_OUT[p.method] : null }));
  }

  /**
   * To‘landi deb belgilash. Direktor — naqd yoki boshqa usulda qabul qilganda.
   * Ota-ona uchun hozircha namuna: haqiqiy to‘lov Click/Payme integratsiyasi orqali
   * (ularning serverdan-serverga tasdiqlovi bilan) qilinishi kerak.
   */
  async pay(u: AuthUser, id: string, d: PayDto) {
    const p = await this.prisma.payment.findUnique({ where: { id } });
    if (!p) throw new BadRequestException("To‘lov topilmadi");
    await this.access.assertChild(u, p.childId);
    if (p.paidAt) return { ok: true };
    await this.prisma.payment.update({ where: { id }, data: { paidAt: new Date(), method: PAY_IN[d.method] } });
    return { ok: true };
  }

  /** Har oy boshida barcha bolalar uchun to‘lov yozuvlarini yaratish (direktor tugmasi yoki cron) */
  async openMonth(u: AuthUser, month: string) {
    if (!MONTH.test(month)) throw new BadRequestException("Oy formati: YYYY-MM");
    const kids = await this.prisma.child.findMany({ where: { kindergartenId: u.kg }, select: { id: true, monthlyFee: true } });
    const res = await this.prisma.payment.createMany({ data: kids.map((k) => ({ childId: k.id, month, amount: k.monthlyFee })), skipDuplicates: true });
    return { created: res.count };
  }

  /* ---------- Bola bo‘limi: yulduzchalar ---------- */
  async stars(u: AuthUser, childId: string) {
    await this.access.assertChild(u, childId);
    const rows = await this.prisma.kidStar.findMany({ where: { childId } });
    const bySection: Record<string, number> = {};
    const byDay: Record<string, number> = {};
    for (const r of rows) {
      bySection[r.section] = (bySection[r.section] ?? 0) + r.count;
      const d = day(r.date)!;
      byDay[d] = (byDay[d] ?? 0) + r.count;
    }
    return { bySection, byDay };
  }

  async addStar(u: AuthUser, childId: string, d: StarDto) {
    await this.access.assertChild(u, childId);
    const date = toDate(todayTashkent());
    await this.prisma.kidStar.upsert({
      where: { childId_section_date: { childId, section: d.section, date } },
      create: { childId, section: d.section, date },
      update: { count: { increment: 1 } },
    });
    return { ok: true };
  }
}

@Controller()
export class DailyController {
  constructor(private s: DailyService) {}

  @Get("attendance") attendance(@CurrentUser() u: AuthUser, @Query() q: { date?: string; from?: string; to?: string; childId?: string; groupId?: string }) { return this.s.attendance(u, q); }
  @Put("attendance") setAttendance(@CurrentUser() u: AuthUser, @Body() d: AttendanceDto) { return this.s.setAttendance(u, d); }
  @Delete("attendance/:childId/:date") clearAttendance(@CurrentUser() u: AuthUser, @Param("childId") c: string, @Param("date") date: string) { return this.s.clearAttendance(u, c, date); }
  @Roles("DIRECTOR", "TEACHER") @Patch("attendance/checkout") checkOut(@CurrentUser() u: AuthUser, @Body() d: CheckOutDto) { return this.s.checkOut(u, d); }

  @Get("reports") reports(@CurrentUser() u: AuthUser, @Query() q: { childId?: string; date?: string; from?: string; groupId?: string }) { return this.s.reports(u, q); }
  @Roles("DIRECTOR", "TEACHER") @Put("reports") saveReport(@CurrentUser() u: AuthUser, @Body() d: ReportDto) { return this.s.saveReport(u, d); }

  @Get("assessments") assessments(@CurrentUser() u: AuthUser, @Query() q: { childId?: string; groupId?: string }) { return this.s.assessments(u, q); }
  @Roles("DIRECTOR", "TEACHER") @Put("assessments") saveAssessment(@CurrentUser() u: AuthUser, @Body() d: AssessmentDto) { return this.s.saveAssessment(u, d); }

  @Roles("DIRECTOR", "PARENT") @Get("payments") payments(@CurrentUser() u: AuthUser, @Query() q: { month?: string; childId?: string }) { return this.s.payments(u, q); }
  @Roles("DIRECTOR", "PARENT") @Post("payments/:id/pay") pay(@CurrentUser() u: AuthUser, @Param("id") id: string, @Body() d: PayDto) { return this.s.pay(u, id, d); }
  @Roles("DIRECTOR") @Post("payments/open-month/:month") openMonth(@CurrentUser() u: AuthUser, @Param("month") m: string) { return this.s.openMonth(u, m); }

  @KidAllowed() @Get("kid/:childId/stars") stars(@CurrentUser() u: AuthUser, @Param("childId") c: string) { return this.s.stars(u, c); }
  @KidAllowed() @Roles("PARENT", "KID") @Post("kid/:childId/stars") addStar(@CurrentUser() u: AuthUser, @Param("childId") c: string, @Body() d: StarDto) { return this.s.addStar(u, c, d); }
}

@Module({ controllers: [DailyController], providers: [DailyService] })
export class DailyModule {}
