import "server-only";
import { prisma } from "@/lib/prisma";
import { HARI_PAKET } from "@/lib/paket";
import { ambilStatusMidtrans, petakanStatus, type NotifMidtrans, type StatusBayar } from "@/lib/midtrans";

const HARI_MS = 24 * 60 * 60 * 1000;

// Dipakai bersama oleh webhook dan tombol "periksa status".
// Aman dipanggil berkali-kali: Pro hanya ditambah satu kali per pembayaran.
export async function terapkanStatus(n: NotifMidtrans): Promise<StatusBayar | "tidak-ada" | "jumlah-beda"> {
  if (!n.transaction_status) return "PENDING"; // transaksi belum pernah dibayar / belum dibuat

  const p = await prisma.pembayaran.findUnique({ where: { orderId: n.order_id } });
  if (!p) return "tidak-ada";

  // Jumlah yang dibayar harus sama dengan yang kita tagih
  if (Math.round(Number(n.gross_amount)) !== p.jumlah) return "jumlah-beda";

  const status = petakanStatus(n);

  if (status !== "PAID") {
    if (p.status === "PENDING" && status !== "PENDING") {
      await prisma.pembayaran.update({ where: { id: p.id }, data: { status } });
    }
    return status;
  }

  await prisma.$transaction(async (tx) => {
    // updateMany + syarat "belum PAID" mencegah dihitung dua kali
    const ubah = await tx.pembayaran.updateMany({
      where: { id: p.id, status: { not: "PAID" } },
      data: { status: "PAID" },
    });
    if (ubah.count === 0) return;

    const lama = await tx.langganan.findUnique({ where: { userId: p.userId } });
    // Kalau masih Pro, perpanjang dari tanggal berakhirnya, bukan dari hari ini
    const mulai = lama && lama.berakhirPada.getTime() > Date.now() ? lama.berakhirPada : new Date();
    const berakhirPada = new Date(mulai.getTime() + HARI_PAKET[p.paket] * HARI_MS);

    await tx.langganan.upsert({
      where: { userId: p.userId },
      create: { userId: p.userId, paket: p.paket, berakhirPada },
      update: { paket: p.paket, berakhirPada },
    });
  });

  return "PAID";
}

// Periksa pembayaran yang masih menunggu (mis. setelah bayar di tab lain)
export async function selesaikanPembayaranTertunda(userId: string): Promise<void> {
  const tertunda = await prisma.pembayaran.findMany({
    where: {
      userId,
      status: "PENDING",
      createdAt: { gte: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) },
    },
    orderBy: { createdAt: "desc" },
    take: 3,
  });
  for (const p of tertunda) {
    try {
      await terapkanStatus(await ambilStatusMidtrans(p.orderId));
    } catch { 
      // abaikan, akan dicoba lagi saat halaman dibuka berikutnya
    }
  }
}