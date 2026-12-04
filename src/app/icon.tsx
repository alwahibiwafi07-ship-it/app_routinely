import { ImageResponse } from "next/og";
import { LogoRoutinely } from "@/lib/logo";

// Ikon aplikasi dalam beberapa ukuran: /icon/32 (tab browser), /icon/192 dan /icon/512 (layar utama HP),
// /icon/maskable (Android memotong ikon jadi bulat/kotak, jadi logonya diberi jarak lebih)
const DAFTAR = {
  "32": { ukuran: 32, padding: 14, bulat: true },
  "192": { ukuran: 192, padding: 18, bulat: true },
  "512": { ukuran: 512, padding: 18, bulat: true },
  maskable: { ukuran: 512, padding: 28, bulat: false },
} as const;

type IdIkon = keyof typeof DAFTAR;

export function generateImageMetadata() {
  return (Object.keys(DAFTAR) as IdIkon[]).map((id) => ({
    id,
    contentType: "image/png",
    size: { width: DAFTAR[id].ukuran, height: DAFTAR[id].ukuran },
  }));
}

export default async function Icon({ id }: { id: Promise<string> }) {
  const d = DAFTAR[(await id) as IdIkon] ?? DAFTAR["192"];
  return new ImageResponse(<LogoRoutinely ukuran={d.ukuran} padding={d.padding} bulat={d.bulat} />, {
    width: d.ukuran,
    height: d.ukuran,
  });
}
