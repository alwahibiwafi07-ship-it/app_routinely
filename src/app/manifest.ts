import type { MetadataRoute } from "next";

// Membuat Routinely bisa dipasang di layar utama HP dan terbuka seperti aplikasi
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Routinely",
    short_name: "Routinely",
    description: "Jangan lewatkan yang rutin.",
    lang: "id",
    start_url: "/beranda",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#f6f7fb",
    theme_color: "#4f46e5",
    icons: [
      { src: "/icon/192", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon/512", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon/maskable", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
