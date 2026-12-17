"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { wajibLogin } from "@/lib/sesi";
import { hariIniWIB, keDate, keISO } from "@/lib/tanggal";
import {
  GalatKalender,
  buatEventGoogle,
  hapusEventGoogle,
  hapusInstansiGoogle,
  type JadwalUntukGoogle,
} from "@/lib/googleCalendar";
import { jamKeMenit, menitSekarangWIB } from "@/lib/waktu";
import { cariHariPenuh, syaratBelumTerkirim } from "@/lib/jadwal";
import { apakahPro } from "@/lib/langganan";

const POLA_ISO = /^\d{4}-\d{2}-\d{2}$/;
const POLA_JAM = /^([01]\d|2[0-3]):[0-5]\d$/;
const BOLEH_ULANG = ["SEKALI", "HARIAN", "MINGGUAN", "BULANAN", "TAHUNAN"] as const;

export type BuatJadwalInput = {
  judul: string;
  jam: string;
  tanggalISO?: string;
  pengulangan: (typeof BOLEH_ULANG)[number];
  hariMinggu?: number[];
  seharian?: boolean;
};

// ok     = tersimpan dan masuk Google Calendar
// izin   = tersimpan, tapi izin Google Calendar belum ada / kedaluwarsa (perlu dihubungkan lagi)
// gagal  = tersimpan, tapi Google Calendar sedang bermasalah
// batas  = TIDAK tersimpan: akun gratis sudah penuh pada tanggalPenuh
export type HasilBuat = {
  sinkron: "ok" | "izin" | "gagal" | "batas";
  tanggalPenuh?: string;
};

function tanggalValid(iso: string): Date {
  if (!POLA_ISO.test(iso)) throw new Error("Tanggal tidak valid");
  const d = keDate(iso);
  if (Number.isNaN(d.getTime()) || keISO(d) !== iso) throw new Error("Tanggal tidak valid");
  return d;
}

function validasi(input: BuatJadwalInput) {
  const judul = input.judul.trim().slice(0, 120);
  if (!judul) throw new Error("Judul kosong");

  const seharian = input.seharian === true;
  const jam = seharian ? "00:00" : input.jam;
  if (!POLA_JAM.test(jam)) throw new Error("Jam tidak valid");
  if (!BOLEH_ULANG.includes(input.pengulangan)) throw new Error("Pengulangan tidak valid");

  const mulai = tanggalValid(input.tanggalISO || hariIniWIB());
  const hari = (input.hariMinggu ?? []).filter((h) => Number.isInteger(h) && h >= 0 && h <= 6);
  const hariMinggu =
    input.pengulangan === "MINGGUAN" ? (hari.length ? hari : [mulai.getUTCDay()]) : [];

  return { judul, jam, seharian, mulai, hariMinggu, pengulangan: input.pengulangan };
}

// Batas akun gratis: maksimal BATAS_GRATIS jadwal yang muncul dalam satu hari
async function cekBatas(
  userId: string,
  v: ReturnType<typeof validasi>,
  opsi: { abaikanId?: string; sampaiTanggal?: Date | null; pengecualian?: Date[] } = {},
): Promise<string | null> {
  if (await apakahPro(userId)) return null;
  return cariHariPenuh(
    userId,
    {
      pengulangan: v.pengulangan,
      tanggalMulai: v.mulai,
      hariMinggu: v.hariMinggu,
      sampaiTanggal: opsi.sampaiTanggal ?? null,
      pengecualian: opsi.pengecualian ?? [],
    },
    opsi.abaikanId,
  );
}

function segarkan() {
  revalidatePath("/beranda");
  revalidatePath("/kalender");
  revalidatePath("/riwayat");
}

// Mengirim jadwal yang dibuat sebelum Google Calendar dihubungkan (atau yang dulu gagal terkirim)
export async function kirimJadwalTertinggal(): Promise<{ gagal: number }> {
  const { user } = await wajibLogin();
  const hariIni = keDate(hariIniWIB());
  const daftar = await prisma.jadwal.findMany({
    where: syaratBelumTerkirim(user.id, hariIni),
    include: {
      kejadian: { where: { status: { in: ["BATAL", "DITUNDA"] }, tanggal: { gte: hariIni } } },
    },
    take: 50,
  });

  let terkirim = 0;
  for (const j of daftar) {
    try {
      const eventId = await buatEventGoogle(user.id, j);
      await prisma.jadwal.update({ where: { id: j.id }, data: { googleEventId: eventId } });
      terkirim++;
      // Tanggal yang sudah dibatalkan / dipindah tidak perlu berbunyi
      if (j.pengulangan !== "SEKALI") {
        for (const k of j.kejadian) await hapusInstansiGoogle(user.id, eventId, keISO(k.tanggal));
      }
    } catch (e) {
      console.error("KIRIM TERTINGGAL GAGAL:", e instanceof Error ? e.message : e);
      if (e instanceof GalatKalender && e.kode === "IZIN") break;
    }
  }

  segarkan();
  return { gagal: daftar.length - terkirim };
}

export async function buatJadwal(input: BuatJadwalInput): Promise<HasilBuat> {
  const { user } = await wajibLogin();
  const v = validasi(input);

  const penuh = await cekBatas(user.id, v);
  if (penuh) return { sinkron: "batas", tanggalPenuh: penuh };

  const dibuat = await prisma.jadwal.create({
    data: {
      userId: user.id,
      judul: v.judul,
      jamMulai: v.jam,
      seharian: v.seharian,
      tanggalMulai: v.mulai,
      pengulangan: v.pengulangan,
      hariMinggu: v.hariMinggu,
    },
  });

  // Sinkron ke Google Calendar. Kalau gagal, jadwal tetap tersimpan di Routinely.
  let sinkron: HasilBuat["sinkron"] = "ok";
  try {
    const eventId = await buatEventGoogle(user.id, dibuat);
    await prisma.jadwal.update({ where: { id: dibuat.id }, data: { googleEventId: eventId } });
  } catch (e) {
    sinkron = e instanceof GalatKalender && e.kode === "IZIN" ? "izin" : "gagal";
    console.error("SINKRON KALENDER GAGAL:", e instanceof Error ? e.message : e);
  }

  segarkan();
  return { sinkron };
}

// Mengubah SELURUH jadwal (termasuk semua kemunculan berulangnya)
export async function ubahJadwal(jadwalId: string, input: BuatJadwalInput): Promise<HasilBuat> {
  const { user } = await wajibLogin();
  const v = validasi(input);

  const lama = await prisma.jadwal.findFirst({ where: { id: jadwalId, userId: user.id } });
  if (!lama) throw new Error("Jadwal tidak ditemukan");

  const penuh = await cekBatas(user.id, v, {
    abaikanId: jadwalId,
    sampaiTanggal: lama.sampaiTanggal,
    pengecualian: lama.pengecualian,
  });
  if (penuh) return { sinkron: "batas", tanggalPenuh: penuh };

  const baru = await prisma.jadwal.update({
    where: { id: jadwalId },
    data: {
      judul: v.judul,
      jamMulai: v.jam,
      seharian: v.seharian,
      tanggalMulai: v.mulai,
      pengulangan: v.pengulangan,
      hariMinggu: v.hariMinggu,
    },
  });

  // Event Google dibuat ulang supaya sesuai. Jadwal lama yang belum punya event ikut tersinkron.
  let sinkron: HasilBuat["sinkron"] = "ok";
  let eventLamaTerhapus = !lama.googleEventId;
  try {
    if (lama.googleEventId) {
      await hapusEventGoogle(user.id, lama.googleEventId);
      eventLamaTerhapus = true;
    }
    const eventId = await buatEventGoogle(user.id, baru);
    await prisma.jadwal.update({ where: { id: jadwalId }, data: { googleEventId: eventId } });
  } catch (e) {
    sinkron = e instanceof GalatKalender && e.kode === "IZIN" ? "izin" : "gagal";
    console.error("SINKRON UBAH GAGAL:", e instanceof Error ? e.message : e);
    if (eventLamaTerhapus && lama.googleEventId) {
      await prisma.jadwal.update({ where: { id: jadwalId }, data: { googleEventId: null } });
    }
  }

  segarkan();
  return { sinkron };
}

export async function tandaiSelesai(jadwalId: string, tanggalISO: string, selesai: boolean) {
  const { user } = await wajibLogin();
  const tanggal = tanggalValid(tanggalISO);

  // Pastikan jadwal ini milik pengguna yang sedang login
  const milik = await prisma.jadwal.findFirst({
    where: { id: jadwalId, userId: user.id },
    select: { id: true },
  });
  if (!milik) throw new Error("Jadwal tidak ditemukan");

  if (selesai) {
    await prisma.kejadian.upsert({
      where: { jadwalId_tanggal: { jadwalId, tanggal } },
      create: { jadwalId, tanggal, status: "SELESAI" },
      update: { status: "SELESAI" },
    });
  } else {
    await prisma.kejadian.deleteMany({ where: { jadwalId, tanggal, status: "SELESAI" } });
  }

  segarkan();
}

// lingkup "ini"   = hanya pada tanggalISO (jadwal berulang tetap jalan di tanggal lain)
// lingkup "semua" = seluruh jadwal dihentikan
export async function hapusJadwal(
  jadwalId: string,
  tanggalISO: string,
  lingkup: "ini" | "semua" = "semua",
) {
  const { user } = await wajibLogin();
  const tanggal = tanggalValid(tanggalISO);

  const milik = await prisma.jadwal.findFirst({
    where: { id: jadwalId, userId: user.id },
    select: { id: true, pengulangan: true, googleEventId: true },
  });
  if (!milik) throw new Error("Jadwal tidak ditemukan");

  const semua = lingkup === "semua" || milik.pengulangan === "SEKALI";

  if (semua) {
    await prisma.$transaction([
      prisma.jadwal.updateMany({ where: { id: jadwalId, userId: user.id }, data: { aktif: false } }),
      prisma.kejadian.upsert({
        where: { jadwalId_tanggal: { jadwalId, tanggal } },
        create: { jadwalId, tanggal, status: "BATAL", keterangan: "Dibatalkan oleh pengguna" },
        update: { status: "BATAL", keterangan: "Dibatalkan oleh pengguna" },
      }),
    ]);
  } else {
    await prisma.kejadian.upsert({
      where: { jadwalId_tanggal: { jadwalId, tanggal } },
      create: { jadwalId, tanggal, status: "BATAL", keterangan: "Dibatalkan hanya pada tanggal ini" },
      update: { status: "BATAL", keterangan: "Dibatalkan hanya pada tanggal ini" },
    });
  }

  // Samakan dengan Google Calendar. Kalau gagal, pembatalan di Routinely tetap berlaku.
  if (milik.googleEventId) {
    try {
      if (semua) {
        await hapusEventGoogle(user.id, milik.googleEventId);
        await prisma.jadwal.update({ where: { id: jadwalId }, data: { googleEventId: null } });
      } else {
        await hapusInstansiGoogle(user.id, milik.googleEventId, tanggalISO);
      }
    } catch (e) {
      console.error("HAPUS DI KALENDER GAGAL:", e instanceof Error ? e.message : e);
    }
  }

  segarkan();
}

export type JadwalUlangInput = {
  jadwalId: string;
  dariISO: string; // tanggal kemunculan yang dipindahkan
  keISO: string; // tanggal baru
  jam: string; // jam baru "HH:MM" (diabaikan untuk jadwal seharian)
};

// Memindahkan SATU kemunculan jadwal ke tanggal dan jam baru.
// - Jadwal sekali   : jadwalnya sendiri yang dipindah
// - Jadwal berulang : kemunculan tanggal ini ditandai DITUNDA dan dibuatkan jadwal sekali baru.
//                     Jadwal berulangnya tetap berjalan seperti biasa.
export async function jadwalkanUlang(input: JadwalUlangInput): Promise<HasilBuat> {
  const { user } = await wajibLogin();
  const dari = tanggalValid(input.dariISO);
  const ke = tanggalValid(input.keISO);

  const lama = await prisma.jadwal.findFirst({
    where: { id: input.jadwalId, userId: user.id, aktif: true },
  });
  if (!lama) throw new Error("Jadwal tidak ditemukan");

  const jam = lama.seharian ? "00:00" : input.jam;
  if (!POLA_JAM.test(jam)) throw new Error("Jam tidak valid");

  // Waktu baru harus belum lewat
  const hariIni = hariIniWIB();
  if (input.keISO < hariIni) throw new Error("Tanggal sudah lewat");
  if (input.keISO === hariIni && !lama.seharian && jamKeMenit(jam) <= menitSekarangWIB()) {
    throw new Error("Jam sudah lewat");
  }
  if (input.keISO === input.dariISO && jam === lama.jamMulai) {
    throw new Error("Waktunya sama dengan sebelumnya");
  }

  const catatan = await prisma.kejadian.findUnique({
    where: { jadwalId_tanggal: { jadwalId: lama.id, tanggal: dari } },
    select: { status: true },
  });
  if (catatan?.status === "SELESAI") throw new Error("Jadwal ini sudah selesai");

  // Jadwal sekali baru di tanggal tujuan ikut dihitung dalam kuota akun gratis
  const penuh = await cekBatas(
    user.id,
    validasi({
      judul: lama.judul,
      jam,
      tanggalISO: input.keISO,
      pengulangan: "SEKALI",
      seharian: lama.seharian,
    }),
    { abaikanId: lama.pengulangan === "SEKALI" ? lama.id : undefined },
  );
  if (penuh) return { sinkron: "batas", tanggalPenuh: penuh };

  let barisBaru: JadwalUntukGoogle & { id: string };

  if (lama.pengulangan === "SEKALI") {
    const [diperbarui] = await prisma.$transaction([
      prisma.jadwal.update({
        where: { id: lama.id },
        data: { tanggalMulai: ke, jamMulai: jam },
      }),
      prisma.kejadian.upsert({
        where: { jadwalId_tanggal: { jadwalId: lama.id, tanggal: dari } },
        create: { jadwalId: lama.id, tanggal: dari, status: "DITUNDA", dipindahKe: ke },
        update: { status: "DITUNDA", dipindahKe: ke, keterangan: null },
      }),
      // Kalau dipindah ke tanggal yang pernah tercatat (termasuk tanggal yang sama,
      // hanya beda jam), catatan itu dihapus supaya jadwal tetap tampil
      prisma.kejadian.deleteMany({
        where: { jadwalId: lama.id, tanggal: ke, status: { not: "SELESAI" } },
      }),
    ]);
    barisBaru = diperbarui;
  } else {
    const [dibuat] = await prisma.$transaction([
      prisma.jadwal.create({
        data: {
          userId: user.id,
          judul: lama.judul,
          lokasi: lama.lokasi,
          jamMulai: jam,
          durasiMenit: lama.durasiMenit,
          zonaWaktu: lama.zonaWaktu,
          seharian: lama.seharian,
          tanggalMulai: ke,
          pengulangan: "SEKALI",
          hariMinggu: [],
          esensial: lama.esensial,
        },
      }),
      prisma.kejadian.upsert({
        where: { jadwalId_tanggal: { jadwalId: lama.id, tanggal: dari } },
        create: { jadwalId: lama.id, tanggal: dari, status: "DITUNDA", dipindahKe: ke },
        update: { status: "DITUNDA", dipindahKe: ke, keterangan: null },
      }),
    ]);
    barisBaru = dibuat;
  }

  // Samakan dengan Google Calendar. Kalau gagal, perubahan di Routinely tetap berlaku.
  let sinkron: HasilBuat["sinkron"] = "ok";
  let eventLamaTerhapus = false;
  try {
    if (lama.googleEventId) {
      if (lama.pengulangan === "SEKALI") {
        await hapusEventGoogle(user.id, lama.googleEventId);
        eventLamaTerhapus = true;
      } else {
        await hapusInstansiGoogle(user.id, lama.googleEventId, input.dariISO);
      }
    }
    const eventId = await buatEventGoogle(user.id, barisBaru);
    await prisma.jadwal.update({ where: { id: barisBaru.id }, data: { googleEventId: eventId } });
  } catch (e) {
    sinkron = e instanceof GalatKalender && e.kode === "IZIN" ? "izin" : "gagal";
    console.error("SINKRON JADWAL ULANG GAGAL:", e instanceof Error ? e.message : e);
    if (eventLamaTerhapus) {
      await prisma.jadwal.update({ where: { id: lama.id }, data: { googleEventId: null } });
    }
  }

  segarkan();
  return { sinkron };
}