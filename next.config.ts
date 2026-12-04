import type { NextConfig } from "next";

// Header keamanan untuk semua halaman
const headerKeamanan = [
  // Jangan izinkan situs lain memuat Routinely di dalam iframe (mencegah clickjacking)
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  // Browser tidak boleh menebak-nebak jenis file
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Alamat lengkap halaman tidak dikirim ke situs lain
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Selalu pakai https selama 2 tahun
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  // Aplikasi tidak butuh kamera, mikrofon, atau lokasi
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  // cacheComponents: true,
  // partialPrefetching: true,
  reactCompiler: true,
  poweredByHeader: false, // jangan umumkan bahwa server memakai Next.js
  async headers() {
    return [{ source: "/(.*)", headers: headerKeamanan }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
