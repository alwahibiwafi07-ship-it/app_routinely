const ZONA = "Asia/Jakarta";
const p2 = (n: number) => String(n).padStart(2, "0");

// Berapa menit setelah jam mulai, jadwal dianggap terlewat
export const TOLERANSI_TERLEWAT_MENIT = 15;

// Menit sejak tengah malam di WIB. 08:30 menjadi 510
export function menitSekarangWIB(sekarang = new Date()): number {
  const bagian = new Intl.DateTimeFormat("en-GB", {
    timeZone: ZONA,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(sekarang);

  const jam = Number(bagian.find((b) => b.type === "hour")?.value ?? 0);
  const menit = Number(bagian.find((b) => b.type === "minute")?.value ?? 0);
  return jam * 60 + menit;
}

// "08:30" menjadi 510
export function jamKeMenit(jam: string): number {
  const [h, m] = jam.split(":").map(Number);
  return h * 60 + m;
}

// 510 menjadi "08:30" (lebih dari 24 jam dibulatkan ke hari berikutnya)
export function menitKeJam(menit: number): string {
  const m = ((menit % 1440) + 1440) % 1440;
  return `${p2(Math.floor(m / 60))}:${p2(m % 60)}`;
}

export function sudahTerlewat(
  jamMulai: string,
  menitSekarang: number,
  toleransi = TOLERANSI_TERLEWAT_MENIT,
): boolean {
  return menitSekarang > jamKeMenit(jamMulai) + toleransi;
}