import { tandaTanganValid, type NotifMidtrans } from "@/lib/midtrans";
import { terapkanStatus } from "@/lib/pembayaran";

// Midtrans memanggil alamat ini setiap status pembayaran berubah.
// Daftarkan di dashboard Midtrans sebagai Payment Notification URL.

export async function POST(req: Request) {
  let n: NotifMidtrans;
  try {
    n = (await req.json()) as NotifMidtrans;
  } catch {
    return new Response("Permintaan tidak valid", { status: 400 });
  }

  if (!tandaTanganValid(n)) {
    return new Response("Tanda tangan tidak valid", { status: 403 });
  }

  // Kalau database bermasalah, error dibiarkan keluar (500) supaya Midtrans mengirim ulang
  await terapkanStatus(n);
  return Response.json({ ok: true });
}

// Untuk mengecek di browser bahwa alamat ini hidup
export async function GET() {
  return new Response("Routinely: endpoint notifikasi Midtrans aktif");
}
