import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";

// Semua urusan bicara dengan Midtrans ada di file ini.

export type NotifMidtrans = {
  order_id: string;
  status_code?: string;
  gross_amount?: string;
  signature_key?: string;
  transaction_status?: string;
  fraud_status?: string;
};

function produksi(): boolean {
  return process.env.MIDTRANS_IS_PRODUCTION === "true";
}

function kunciServer(): string {
  const k = process.env.MIDTRANS_SERVER_KEY;
  if (!k) throw new Error("MIDTRANS_SERVER_KEY belum diatur");
  return k;
}

export function kunciKlien(): string {
  return process.env.MIDTRANS_CLIENT_KEY ?? process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY ?? "";
}

export function urlSnapJs(): string {
  return produksi()
    ? "https://app.midtrans.com/snap/snap.js"
    : "https://app.sandbox.midtrans.com/snap/snap.js";
}

function header(): HeadersInit {
  return {
    "Content-Type": "application/json",
    Accept: "application/json",
    Authorization: "Basic " + Buffer.from(kunciServer() + ":").toString("base64"),
  };
}

type DataTransaksi = {
  orderId: string;
  jumlah: number;
  namaItem: string;
  nama: string;
  email: string;
};

// Minta token Snap. Jumlah selalu dari server, bukan dari browser.
export async function buatTokenSnap(d: DataTransaksi): Promise<string> {
  const url = produksi()
    ? "https://app.midtrans.com/snap/v1/transactions"
    : "https://app.sandbox.midtrans.com/snap/v1/transactions";

  const res = await fetch(url, {
    method: "POST",
    headers: header(),
    body: JSON.stringify({
      transaction_details: { order_id: d.orderId, gross_amount: d.jumlah },
      item_details: [{ id: "pro", price: d.jumlah, quantity: 1, name: d.namaItem.slice(0, 50) }],
      customer_details: { first_name: d.nama.slice(0, 50) || "Pengguna", email: d.email },
    }),
    signal: AbortSignal.timeout(20_000),
  });

  const json = (await res.json().catch(() => ({}))) as { token?: string };
  if (!res.ok || !json.token) {
    throw new Error(`Midtrans menolak membuat transaksi (HTTP ${res.status})`);
  }
  return json.token;
}

// Tanyakan status langsung ke Midtrans (dipakai setelah jendela bayar ditutup,
// jadi Pro tetap aktif walau notifikasi otomatis terlambat)
export async function ambilStatusMidtrans(orderId: string): Promise<NotifMidtrans> {
  const base = produksi() ? "https://api.midtrans.com" : "https://api.sandbox.midtrans.com";
  const res = await fetch(`${base}/v2/${encodeURIComponent(orderId)}/status`, {
    headers: header(),
    signal: AbortSignal.timeout(20_000),
  });
  const json = (await res.json().catch(() => ({}))) as NotifMidtrans;
  return { ...json, order_id: orderId };
}

// Pastikan notifikasi benar-benar dari Midtrans
export function tandaTanganValid(n: NotifMidtrans): boolean {
  if (!n.order_id || !n.status_code || !n.gross_amount || !n.signature_key) return false;
  const harapan = createHash("sha512")
    .update(n.order_id + n.status_code + n.gross_amount + kunciServer())
    .digest("hex");
  const a = Buffer.from(harapan);
  const b = Buffer.from(n.signature_key);
  return a.length === b.length && timingSafeEqual(a, b);
}

export type StatusBayar = "PENDING" | "PAID" | "FAILED" | "EXPIRED";

export function petakanStatus(n: NotifMidtrans): StatusBayar {
  const s = n.transaction_status;
  if (s === "settlement") return "PAID";
  // Kartu kredit: hanya "accept" yang lunas. "deny" = ditolak sistem anti-penipuan Midtrans
  if (s === "capture") {
    if (n.fraud_status === "accept") return "PAID";
    if (n.fraud_status === "deny") return "FAILED";
    return "PENDING"; // challenge: menunggu keputusan Midtrans
  }
  if (s === "expire") return "EXPIRED";
  if (s === "deny" || s === "cancel" || s === "failure") return "FAILED";
  return "PENDING";
}
