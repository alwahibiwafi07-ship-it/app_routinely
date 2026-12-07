import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import ThemeProvider from "@/components/ThemeProvider";
import { ALAMAT_SITUS, KODE_VERIFIKASI_GOOGLE } from "@/lib/situs";

const font = Plus_Jakarta_Sans({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Routinely",
  description: "Jangan lewatkan yang rutin.",
  // Saat dipasang di layar utama iPhone, buka layar penuh seperti aplikasi
  appleWebApp: { capable: true, title: "Routinely", statusBarStyle: "default" },
  metadataBase: new URL(ALAMAT_SITUS),
  // Bukti kepemilikan situs untuk Google Search Console (syarat verifikasi Google OAuth)
  ...(KODE_VERIFIKASI_GOOGLE ? { verification: { google: KODE_VERIFIKASI_GOOGLE } } : {}),
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body className={font.className}>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}