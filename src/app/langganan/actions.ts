"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { wajibLogin } from "@/lib/sesi";
import { HARGA, NAMA_PAKET, type KodePaket } from "@/lib/paket";
import { ambilStatusMidtrans, buatTokenSnap } from "@/lib/midtrans";
import { terapkanStatus } from "@/lib/pembayaran";

export type HasilTransaksi =
  | { ok: true; token: string; orderId: string }
  | { ok: false; pesan: string };

export async function buatTransaksi(paket: KodePaket): Promise<HasilTransaksi> {
  const { user } = await wajibLogin();

  if (paket !== "BULANAN" && paket !== "TAHUNAN") {
    return { ok: false, pesan: "Paket tidak dikenal." };
  }

  const jumlah = HARGA[paket]; // selalu dari server
  const orderId = `RTN-${Date.now().toString(36)}-${randomBytes(4).toString("hex")}`;

  try {
    const token = await buatTokenSnap({
      orderId,
      jumlah,
      namaItem: `Routinely Pro ${NAMA_PAKET[paket]}`,
      nama: user.name ?? "",
      email: user.email,
    });
    await prisma.pembayaran.create({ data: { orderId, userId: user.id, paket, jumlah } });
    return { ok: true, token, orderId };
  } catch (e) {
    console.error("buatTransaksi gagal:", e);
    return { ok: false, pesan: "Gagal menyiapkan pembayaran. Coba lagi sebentar lagi." };
  }
}

// Dipanggil setelah jendela bayar ditutup: tanya status ke Midtrans lalu aktifkan Pro bila sudah lunas
export async function periksaPembayaran(orderId: string): Promise<{ status: string }> {
  const { user } = await wajibLogin();

  const p = await prisma.pembayaran.findUnique({ where: { orderId }, select: { userId: true } });
  if (!p || p.userId !== user.id) return { status: "tidak-ada" };

  try {
    const n = await ambilStatusMidtrans(orderId);
    const hasil = await terapkanStatus(n);
    revalidatePath("/langganan");
    revalidatePath("/beranda");
    return { status: hasil };
  } catch (e) {
    console.error("periksaPembayaran gagal:", e);
    return { status: "PENDING" };
  }
}
