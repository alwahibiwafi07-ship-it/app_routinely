import { ImageResponse } from "next/og";
import { LogoRoutinely } from "@/lib/logo";

// Ikon saat dipasang di layar utama iPhone (iOS membulatkan sudutnya sendiri)
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(<LogoRoutinely ukuran={180} padding={20} bulat={false} />, size);
}
