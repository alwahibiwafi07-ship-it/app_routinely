// Warna tiap tema ada di globals.css ([data-theme="..."]).
// File ini hanya berisi nama dan keterangan untuk halaman Tema.

export type TemaId = "profesional" | "midnight" | "lavender";

export const daftarTema = [
  {
    id: "profesional",
    nama: "Profesional",
    deskripsi: "Indigo minimalis, standar Linear/Things",
    premium: false,
    warnaBar: "#f6f7fb", // warna bilah browser di HP
  },
  {
    id: "midnight",
    nama: "Elegan Midnight",
    deskripsi: "Slate hitam mewah dengan aksen emas",
    premium: false,
    warnaBar: "#0b0d12",
  },
  {
    id: "lavender",
    nama: "Ceria Lavender",
    deskripsi: "Sentuhan lembut rose, pink & lavender",
    premium: false,
    warnaBar: "#fff6fa",
  },
] as const;

export const TEMA_DEFAULT: TemaId = "profesional";
