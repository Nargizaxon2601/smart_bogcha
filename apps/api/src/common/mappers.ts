/*
 * Baza (enum, Date) ↔ frontend (o‘zbekcha satrlar, "YYYY-MM-DD") o‘girishlari.
 * API javoblari frontenddagi lib/demo/types.ts bilan bir xil shaklda qaytadi.
 */
import type { AttendanceStatus, Gender, PayMethod, Sender, StaffPosition } from "@prisma/client";
import { fromDate } from "./access";

export const ATT_OUT: Record<AttendanceStatus, string> = { KELDI: "keldi", KELMADI: "kelmadi", KASAL: "kasal", SABABLI: "sababli" };
export const ATT_IN: Record<string, AttendanceStatus> = { keldi: "KELDI", kelmadi: "KELMADI", kasal: "KASAL", sababli: "SABABLI" };

export const GENDER_OUT: Record<Gender, string> = { OGIL: "o'g'il", QIZ: "qiz" };
export const GENDER_IN: Record<string, Gender> = { "o'g'il": "OGIL", qiz: "QIZ" };

export const PAY_OUT: Record<PayMethod, string> = { NAQD: "naqd", KARTA: "karta", CLICK: "click", PAYME: "payme" };
export const PAY_IN: Record<string, PayMethod> = { naqd: "NAQD", karta: "KARTA", click: "CLICK", payme: "PAYME" };

export const POS_OUT: Record<StaffPosition, string> = {
  TARBIYACHI: "tarbiyachi",
  YORDAMCHI: "yordamchi tarbiyachi",
  METODIST: "metodist",
  HAMSHIRA: "hamshira",
  OSHPAZ: "oshpaz",
};
export const POS_IN: Record<string, StaffPosition> = Object.fromEntries(Object.entries(POS_OUT).map(([k, v]) => [v, k as StaffPosition]));

export const SENDER_OUT: Record<Sender, string> = { TARBIYACHI: "tarbiyachi", OTA_ONA: "ota-ona", DIREKTOR: "direktor" };

export const day = (d: Date | null | undefined) => (d ? fromDate(d) : null);
