// Aman dipakai di server maupun browser (tanpa akses database)

export const BATAS_GRATIS = 3; // jadwal yang muncul per hari untuk akun gratis

// Satu-satunya sumber harga. Server memakai ini untuk menagih,
// jadi harga tidak bisa diubah dari browser.
export const HARGA = {
  BULANAN: 20_000,
  TAHUNAN: 122_000,
} as const;

export type KodePaket = keyof typeof HARGA;

export const HARI_PAKET: Record<KodePaket, number> = {
  BULANAN: 30,
  TAHUNAN: 365,
};

export const NAMA_PAKET: Record<KodePaket, string> = {
  BULANAN: "Bulanan",
  TAHUNAN: "Tahunan",
};

// Hemat berapa persen dibanding membayar bulanan selama 12 bulan
export const HEMAT_TAHUNAN = Math.round((1 - HARGA.TAHUNAN / (HARGA.BULANAN * 12)) * 100);

export const KEUNGGULAN_PRO = [
  "Jadwal tanpa batas per hari",
  "Sinkron otomatis ke Google Calendar",
  "Pengingat jadwal di semua perangkat",
];

export function rupiah(n: number): string {
  return "Rp" + new Intl.NumberFormat("id-ID").format(n);
}
