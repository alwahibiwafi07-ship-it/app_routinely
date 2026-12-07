import Link from "next/link";
import { redirect } from "next/navigation";
import {
  CalendarCheck,
  CalendarClock,
  Check,
  Infinity as InfinityIcon,
  Palette,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { ambilSesi } from "@/lib/sesi";
import { BATAS_GRATIS, HARGA, HEMAT_TAHUNAN, rupiah } from "@/lib/paket";
import { EMAIL_KONTAK } from "@/lib/situs";

const FITUR = [
  {
    Icon: Sparkles,
    judul: "Ketik saja, AI yang mengisi",
    isi: "Tulis “besok jam 7 olahraga”, AI menyusun judul, tanggal, jam, dan pengulangannya.",
  },
  {
    Icon: CalendarCheck,
    judul: "Masuk ke Google Calendar",
    isi: "Jadwal tersinkron otomatis, jadi pengingat berbunyi di HP kamu tepat waktu.",
  },
  {
    Icon: CalendarClock,
    judul: "Terlewat? Satu ketukan beres",
    isi: "Tandai selesai, jadwal ulang ke “1 jam lagi”, atau batalkan dengan cepat.",
  },
  {
    Icon: Palette,
    judul: "Tiga tema gratis",
    isi: "Profesional, Elegan Midnight, atau Ceria Lavender. Pilih yang nyaman di matamu.",
  },
];

const LANGKAH = [
  "Masuk dengan akun Google kamu.",
  "Ketik jadwal dengan kalimat biasa, lalu periksa drafnya.",
  "Tekan Simpan. Jadwal masuk ke Google Calendar dan pengingat berbunyi saat waktunya tiba.",
];

export default async function Home() {
  // Yang sudah masuk langsung ke aplikasi
  if (await ambilSesi()) redirect("/beranda");

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto w-full max-w-5xl px-5">
        {/* Navigasi */}
        <nav className="flex items-center justify-between py-5">
          <Link href="/" className="flex items-center gap-2 text-lg font-extrabold">
            <span className="flex size-9 items-center justify-center rounded-xl bg-linear-to-br from-primary to-primary-strong text-primary-foreground">
              <InfinityIcon className="size-5" />
            </span>
            Routinely
          </Link>
          <Link
            href="/login"
            className="rounded-full bg-soft px-4 py-2 text-sm font-semibold text-soft-foreground"
          >
            Masuk
          </Link>
        </nav>

        {/* Hero */}
        <section className="grid items-center gap-10 py-10 md:grid-cols-2 md:py-16">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-soft px-3 py-1 text-xs font-semibold text-soft-foreground">
              <Sparkles className="size-3.5" /> Pengingat jadwal dengan AI
            </span>
            <h1 className="mt-4 text-4xl font-extrabold leading-tight tracking-tight md:text-5xl">
              Jangan lewatkan yang rutin.
            </h1>
            <p className="mt-4 text-lg text-muted">
              Routinely mengubah kalimat sehari-hari menjadi jadwal, lalu mengirimnya ke Google
              Calendar supaya HP kamu mengingatkan tepat waktu. Minum vitamin, bayar kos, rapat
              mingguan, sampai ulang tahun keluarga.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/login"
                className="rounded-2xl bg-primary px-6 py-3.5 font-semibold text-primary-foreground shadow-lg shadow-primary/25 transition active:scale-[0.98]"
              >
                Mulai gratis dengan Google
              </Link>
              <a href="#cara-kerja" className="px-2 py-3 text-sm font-semibold text-muted hover:text-foreground">
                Lihat cara kerjanya
              </a>
            </div>
          </div>

          {/* Contoh tampilan */}
          <div className="mx-auto w-full max-w-sm rounded-[32px] border border-line bg-card p-5 shadow-2xl shadow-primary/15">
            <div className="flex justify-end">
              <div className="max-w-[80%] rounded-2xl rounded-tr-md bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground">
                bayar kos tiap tanggal 1 jam 10 pagi
              </div>
            </div>
            <div className="mt-3 max-w-[85%] rounded-2xl rounded-tl-md bg-soft px-4 py-3 text-sm">
              Siap! Ini jadwal yang saya tangkap.
            </div>
            <div className="mt-3 rounded-2xl border border-line bg-soft p-4">
              <p className="text-xs font-bold tracking-wider text-soft-foreground">DRAF JADWAL</p>
              <div className="mt-3 space-y-2 text-sm">
                <div className="flex items-center justify-between rounded-xl bg-card px-3 py-2">
                  <span className="text-muted">Judul</span>
                  <span className="font-semibold">Bayar kos</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <span className="rounded-xl bg-card px-3 py-2">
                    <span className="block text-xs text-muted">Waktu</span>
                    <span className="mt-0.5 inline-block rounded-full bg-warning-soft px-2 text-xs font-semibold text-warning-ink">
                      10.00 WIB
                    </span>
                  </span>
                  <span className="rounded-xl bg-card px-3 py-2">
                    <span className="block text-xs text-muted">Ulang</span>
                    <span className="mt-0.5 inline-block rounded-full bg-info-soft px-2 text-xs font-semibold text-info-ink">
                      Setiap bulan
                    </span>
                  </span>
                </div>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-center gap-2 rounded-2xl bg-success-soft py-2.5 text-xs font-semibold text-success-ink">
              <Check className="size-4" /> Tersimpan dan masuk ke Google Calendar
            </div>
          </div>
        </section>

        {/* Fitur */}
        <section className="py-10">
          <h2 className="text-2xl font-extrabold tracking-tight">Kenapa Routinely?</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {FITUR.map(({ Icon, judul, isi }) => (
              <div key={judul} className="rounded-3xl border border-line bg-card p-5 shadow-sm">
                <span className="flex size-11 items-center justify-center rounded-2xl bg-soft text-primary">
                  <Icon className="size-5" />
                </span>
                <h3 className="mt-3 font-bold">{judul}</h3>
                <p className="mt-1 text-sm text-muted">{isi}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Cara kerja */}
        <section id="cara-kerja" className="scroll-mt-6 py-10">
          <h2 className="text-2xl font-extrabold tracking-tight">Cara kerjanya</h2>
          <ol className="mt-6 grid gap-4 md:grid-cols-3">
            {LANGKAH.map((l, i) => (
              <li key={l} className="flex gap-4 rounded-3xl border border-line bg-card p-5 shadow-sm">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary font-bold text-primary-foreground">
                  {i + 1}
                </span>
                <p className="text-sm">{l}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Harga */}
        <section className="py-10">
          <h2 className="text-2xl font-extrabold tracking-tight">Harga</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <div className="rounded-3xl border border-line bg-card p-5 shadow-sm">
              <p className="text-sm font-semibold text-muted">Gratis</p>
              <p className="mt-1 text-3xl font-extrabold">Rp0</p>
              <p className="mt-2 text-sm text-muted">
                Maksimal {BATAS_GRATIS} jadwal per hari, sinkron Google Calendar, semua tema.
              </p>
            </div>
            <div className="rounded-3xl border border-line bg-card p-5 shadow-sm">
              <p className="text-sm font-semibold text-muted">Pro Bulanan</p>
              <p className="mt-1 text-3xl font-extrabold">{rupiah(HARGA.BULANAN)}</p>
              <p className="mt-2 text-sm text-muted">Jadwal tanpa batas selama 30 hari.</p>
            </div>
            <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-primary to-primary-strong p-5 text-primary-foreground shadow-lg shadow-primary/25">
              <span className="absolute right-4 top-4 rounded-full bg-primary-foreground/20 px-2 py-0.5 text-xs font-bold">
                Hemat {HEMAT_TAHUNAN}%
              </span>
              <p className="text-sm font-semibold opacity-85">Pro Tahunan</p>
              <p className="mt-1 text-3xl font-extrabold">{rupiah(HARGA.TAHUNAN)}</p>
              <p className="mt-2 text-sm opacity-85">Jadwal tanpa batas selama 365 hari.</p>
            </div>
          </div>
          <p className="mt-3 text-xs text-muted">
            Pembayaran lewat Midtrans (QRIS, VA, e-wallet, kartu). Tidak diperpanjang otomatis.
          </p>
        </section>

        {/* Transparansi data Google */}
        <section className="py-10">
          <div className="flex gap-4 rounded-3xl border border-line bg-card p-5 shadow-sm">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-success-soft text-success-ink">
              <ShieldCheck className="size-5" />
            </span>
            <div className="text-sm">
              <h2 className="text-base font-bold">Data kamu aman</h2>
              <p className="mt-1 text-muted">
                Routinely meminta izin Google Calendar hanya untuk membuat, mengubah, dan menghapus
                jadwal yang kamu buat di Routinely. Kami tidak membaca acara lain di kalender kamu,
                tidak menjual data, dan tidak memakai data Google untuk iklan atau melatih AI. Baca
                selengkapnya di{" "}
                <Link href="/privasi" className="font-medium text-primary underline">
                  Kebijakan Privasi
                </Link>
                .
              </p>
            </div>
          </div>
        </section>

        {/* Ajakan */}
        <section className="py-10 text-center">
          <h2 className="text-3xl font-extrabold tracking-tight">Rutinitas terjaga, pikiran lega.</h2>
          <Link
            href="/login"
            className="mt-6 inline-block rounded-2xl bg-primary px-7 py-3.5 font-semibold text-primary-foreground shadow-lg shadow-primary/25 transition active:scale-[0.98]"
          >
            Mulai gratis dengan Google
          </Link>
        </section>

        <footer className="flex flex-col gap-3 border-t border-line py-8 text-sm text-muted md:flex-row md:items-center md:justify-between">
          <p>© 2026 Routinely · {EMAIL_KONTAK}</p>
          <div className="flex gap-4">
            <Link href="/privasi" className="hover:text-foreground">Kebijakan Privasi</Link>
            <Link href="/syarat" className="hover:text-foreground">Syarat Layanan</Link>
          </div>
        </footer>
      </div>
    </main>
  );
}
