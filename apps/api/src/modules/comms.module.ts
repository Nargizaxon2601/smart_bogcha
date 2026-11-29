/*
 * Aloqa va axborot: e'lonlar, xabarlar, foto lavhalar (himoyalangan), menyu va kun tartibi.
 */
import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Injectable,
  Module,
  NotFoundException,
  Param,
  Post,
  Put,
  Query,
  Res,
  UploadedFiles,
  UseInterceptors,
} from "@nestjs/common";
import { FilesInterceptor } from "@nestjs/platform-express";
import { IsArray, IsInt, IsOptional, IsString, Matches, Max, MaxLength, Min, ValidateNested } from "class-validator";
import { Type } from "class-transformer";
import { diskStorage } from "multer";
import { randomUUID } from "crypto";
import { existsSync, mkdirSync, unlinkSync } from "fs";
import { extname, join, resolve, basename } from "path";
import type { Response } from "express";
import { Sender } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { Access } from "../common/access";
import { AuthUser, CurrentUser, Roles } from "../auth/auth";
import { SENDER_OUT } from "../common/mappers";

export const UPLOAD_DIR = resolve(process.env.UPLOAD_DIR ?? "./uploads");
if (!existsSync(UPLOAD_DIR)) mkdirSync(UPLOAD_DIR, { recursive: true });

const SENDER_OF: Record<AuthUser["role"], Sender> = { DIRECTOR: "DIREKTOR", TEACHER: "TARBIYACHI", PARENT: "OTA_ONA", KID: "OTA_ONA" }; // KID bu yo‘llarga kira olmaydi

class AnnouncementDto {
  @IsString() @MaxLength(80) title: string;
  @IsString() @MaxLength(600) text: string;
  @IsOptional() @IsString() groupId?: string | null;
}
class MessageDto {
  @IsString() childId: string;
  @IsString() @MaxLength(1000) text: string;
}
class ReadDto {
  @IsString() childId: string;
}
class MenuDto {
  @IsString() @MaxLength(200) nonushta: string;
  @IsString() @MaxLength(200) tushlik: string;
  @IsString() @MaxLength(200) poldnik: string;
}
class ScheduleItemDto {
  @Matches(/^\d{2}:\d{2}$/) time: string;
  @IsString() @MaxLength(120) activity: string;
}
class ScheduleDto {
  @IsArray() @ValidateNested({ each: true }) @Type(() => ScheduleItemDto) items: ScheduleItemDto[];
}

@Injectable()
export class CommsService {
  constructor(private prisma: PrismaService, private access: Access) {}

  /* ---------- E'lonlar ---------- */
  async announcements(u: AuthUser) {
    const groups = u.role === "DIRECTOR" ? undefined : await this.access.groupIds(u);
    const rows = await this.prisma.announcement.findMany({
      where: { kindergartenId: u.kg, ...(groups ? { OR: [{ groupId: null }, { groupId: { in: groups } }] } : {}) },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    return rows.map((a) => ({ id: a.id, title: a.title, text: a.text, audience: a.groupId ?? "hammaga", createdAt: a.createdAt.toISOString() }));
  }
  async addAnnouncement(u: AuthUser, d: AnnouncementDto) {
    if (d.groupId) await this.access.assertGroup(u, d.groupId);
    return this.prisma.announcement.create({ data: { kindergartenId: u.kg, title: d.title, text: d.text, groupId: d.groupId || null } });
  }
  async removeAnnouncement(u: AuthUser, id: string) {
    await this.access.inKg(u, await this.prisma.announcement.findUnique({ where: { id } }), "E’lon");
    await this.prisma.announcement.delete({ where: { id } });
    return { ok: true };
  }

  /* ---------- Xabarlar ---------- */
  async messages(u: AuthUser, childId?: string) {
    const rows = await this.prisma.message.findMany({
      where: { child: this.access.childWhere(u), ...(childId ? { childId } : {}) },
      orderBy: { at: "asc" },
      take: 1000,
    });
    return rows.map((m) => ({ id: m.id, childId: m.childId, from: SENDER_OUT[m.sender], text: m.text, at: m.at.toISOString(), read: m.read }));
  }
  async send(u: AuthUser, d: MessageDto) {
    await this.access.assertChild(u, d.childId);
    const text = d.text.trim();
    if (!text) throw new BadRequestException("Xabar bo‘sh");
    const m = await this.prisma.message.create({ data: { childId: d.childId, sender: SENDER_OF[u.role], authorId: u.sub, text } });
    return { id: m.id, childId: m.childId, from: SENDER_OUT[m.sender], text: m.text, at: m.at.toISOString(), read: m.read };
  }
  /** Suhbatdagi boshqa tomon xabarlarini o‘qildi deb belgilash */
  async markRead(u: AuthUser, d: ReadDto) {
    await this.access.assertChild(u, d.childId);
    const res = await this.prisma.message.updateMany({ where: { childId: d.childId, sender: { not: SENDER_OF[u.role] }, read: false }, data: { read: true } });
    return { updated: res.count };
  }

  /* ---------- Foto lavhalar ---------- */
  /** Ota-ona faqat umumiy lavhalarni va o‘z farzandi belgilanganlarini ko‘radi */
  async media(u: AuthUser, groupId?: string) {
    const groups = await this.access.groupIds(u);
    const ids = groupId ? groups.filter((g) => g === groupId) : groups;
    let childIds: string[] = [];
    if (u.role === "PARENT") childIds = (await this.prisma.child.findMany({ where: this.access.childWhere(u), select: { id: true } })).map((c) => c.id);

    const rows = await this.prisma.mediaPost.findMany({
      where: {
        groupId: { in: ids },
        ...(u.role === "PARENT" ? { OR: [{ children: { none: {} } }, { children: { some: { childId: { in: childIds } } } }] } : {}),
      },
      include: { children: { select: { childId: true } } },
      orderBy: { createdAt: "desc" },
      take: 200,
    });
    return rows.map((p) => ({
      id: p.id,
      groupId: p.groupId,
      // Ota-onaga boshqa bolalarning ID'lari ko‘rsatilmaydi
      childIds: u.role === "PARENT" ? p.children.map((c) => c.childId).filter((id) => childIds.includes(id)) : p.children.map((c) => c.childId),
      caption: p.caption,
      images: p.files.map((f) => `/media/file/${f}`),
      createdAt: p.createdAt.toISOString(),
    }));
  }

  async addMedia(u: AuthUser, files: Express.Multer.File[], body: { groupId?: string; caption?: string; childIds?: string }) {
    const cleanup = () => files.forEach((f) => existsSync(f.path) && unlinkSync(f.path));
    try {
      if (!files?.length) throw new BadRequestException("Kamida bitta rasm yuklang");
      if (!body.groupId) throw new BadRequestException("Guruh ko‘rsatilmagan");
      await this.access.assertGroup(u, body.groupId);
      const childIds: string[] = body.childIds ? JSON.parse(body.childIds) : [];
      if (childIds.length) {
        const n = await this.prisma.child.count({ where: { id: { in: childIds }, groupId: body.groupId } });
        if (n !== childIds.length) throw new BadRequestException("Belgilangan bolalar shu guruhda emas");
      }
      const post = await this.prisma.mediaPost.create({
        data: {
          groupId: body.groupId,
          caption: (body.caption ?? "").slice(0, 200),
          files: files.map((f) => f.filename),
          authorId: u.sub,
          children: { create: childIds.map((childId) => ({ childId })) },
        },
      });
      return { id: post.id };
    } catch (e) {
      cleanup();
      throw e;
    }
  }

  async removeMedia(u: AuthUser, id: string) {
    const p = await this.prisma.mediaPost.findUnique({ where: { id } });
    if (!p) throw new NotFoundException("Lavha topilmadi");
    await this.access.assertGroup(u, p.groupId);
    if (u.role === "PARENT") throw new ForbiddenException();
    await this.prisma.mediaPost.delete({ where: { id } });
    p.files.forEach((f) => {
      const path = join(UPLOAD_DIR, f);
      if (existsSync(path)) unlinkSync(path);
    });
    return { ok: true };
  }

  /** Faylni berishdan oldin ruxsatni tekshiramiz — rasm havolasi ochiq emas */
  async file(u: AuthUser, name: string, res: Response) {
    const safe = basename(name);
    const post = await this.prisma.mediaPost.findFirst({ where: { files: { has: safe } }, include: { children: { select: { childId: true } } } });
    if (!post) throw new NotFoundException();
    await this.access.assertGroup(u, post.groupId);
    if (u.role === "PARENT" && post.children.length) {
      const mine = await this.prisma.child.count({ where: { id: { in: post.children.map((c) => c.childId) }, ...this.access.childWhere(u) } });
      if (!mine) throw new ForbiddenException();
    }
    res.setHeader("Cache-Control", "private, max-age=86400");
    return res.sendFile(join(UPLOAD_DIR, safe));
  }

  /* ---------- Menyu va kun tartibi ---------- */
  async menu(u: AuthUser) {
    const days = await this.prisma.menuDay.findMany({ where: { kindergartenId: u.kg }, orderBy: { weekday: "asc" } });
    const names = ["", "Dushanba", "Seshanba", "Chorshanba", "Payshanba", "Juma"];
    return Object.fromEntries(days.map((d) => [names[d.weekday], { nonushta: d.nonushta, tushlik: d.tushlik, poldnik: d.poldnik }]));
  }
  setMenu(u: AuthUser, weekday: number, d: MenuDto) {
    if (!(weekday >= 1 && weekday <= 5)) throw new BadRequestException("Kun 1–5 oralig‘ida");
    return this.prisma.menuDay.upsert({
      where: { kindergartenId_weekday: { kindergartenId: u.kg, weekday } },
      create: { kindergartenId: u.kg, weekday, ...d },
      update: d,
    });
  }
  async schedule(u: AuthUser) {
    const rows = await this.prisma.scheduleItem.findMany({ where: { kindergartenId: u.kg }, orderBy: { time: "asc" } });
    return rows.map((r) => ({ id: r.id, time: r.time, activity: r.activity }));
  }
  async setSchedule(u: AuthUser, d: ScheduleDto) {
    await this.prisma.$transaction([
      this.prisma.scheduleItem.deleteMany({ where: { kindergartenId: u.kg } }),
      this.prisma.scheduleItem.createMany({ data: d.items.map((i) => ({ kindergartenId: u.kg, time: i.time, activity: i.activity })) }),
    ]);
    return this.schedule(u);
  }
}

const IMAGE = /^image\/(jpeg|png|webp|gif)$/;

@Controller()
export class CommsController {
  constructor(private s: CommsService) {}

  @Get("announcements") announcements(@CurrentUser() u: AuthUser) { return this.s.announcements(u); }
  @Roles("DIRECTOR") @Post("announcements") addAnnouncement(@CurrentUser() u: AuthUser, @Body() d: AnnouncementDto) { return this.s.addAnnouncement(u, d); }
  @Roles("DIRECTOR") @Delete("announcements/:id") removeAnnouncement(@CurrentUser() u: AuthUser, @Param("id") id: string) { return this.s.removeAnnouncement(u, id); }

  @Get("messages") messages(@CurrentUser() u: AuthUser, @Query("childId") childId?: string) { return this.s.messages(u, childId); }
  @Post("messages") send(@CurrentUser() u: AuthUser, @Body() d: MessageDto) { return this.s.send(u, d); }
  @Post("messages/read") read(@CurrentUser() u: AuthUser, @Body() d: ReadDto) { return this.s.markRead(u, d); }

  @Get("media") media(@CurrentUser() u: AuthUser, @Query("groupId") groupId?: string) { return this.s.media(u, groupId); }
  @Roles("DIRECTOR", "TEACHER")
  @Post("media")
  @UseInterceptors(
    FilesInterceptor("files", 6, {
      storage: diskStorage({
        destination: UPLOAD_DIR,
        filename: (_req, file, cb) => cb(null, `${randomUUID()}${extname(file.originalname).toLowerCase() || ".jpg"}`),
      }),
      limits: { fileSize: 8 * 1024 * 1024 },
      fileFilter: (_req, file, cb) => cb(IMAGE.test(file.mimetype) ? null : new BadRequestException("Faqat rasm (JPG, PNG, WEBP, GIF)"), IMAGE.test(file.mimetype)),
    }),
  )
  addMedia(@CurrentUser() u: AuthUser, @UploadedFiles() files: Express.Multer.File[], @Body() body: { groupId?: string; caption?: string; childIds?: string }) {
    return this.s.addMedia(u, files, body);
  }
  @Roles("DIRECTOR", "TEACHER") @Delete("media/:id") removeMedia(@CurrentUser() u: AuthUser, @Param("id") id: string) { return this.s.removeMedia(u, id); }
  @Get("media/file/:name") file(@CurrentUser() u: AuthUser, @Param("name") name: string, @Res() res: Response) { return this.s.file(u, name, res); }

  @Get("menu") menu(@CurrentUser() u: AuthUser) { return this.s.menu(u); }
  @Roles("DIRECTOR") @Put("menu/:weekday") setMenu(@CurrentUser() u: AuthUser, @Param("weekday") w: string, @Body() d: MenuDto) { return this.s.setMenu(u, Number(w), d); }
  @Get("schedule") schedule(@CurrentUser() u: AuthUser) { return this.s.schedule(u); }
  @Roles("DIRECTOR") @Put("schedule") setSchedule(@CurrentUser() u: AuthUser, @Body() d: ScheduleDto) { return this.s.setSchedule(u, d); }
}

@Module({ controllers: [CommsController], providers: [CommsService] })
export class CommsModule {}
