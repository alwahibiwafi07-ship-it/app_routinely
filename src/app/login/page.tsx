"use client";

import { useState } from "react";
import Link from "next/link";
import { CalendarCheck, Check, Infinity as InfinityIcon } from "lucide-react";
import { authClient } from "@/lib/auth-client";

const jadwal = [
  { nama: "Minum vitamin", waktu: "08.00 WIB", warna: "bg-primary" },
  { nama: "Bayar kos bulanan", waktu: "Tgl 1", warna: "bg-success-solid" },
  { nama: "Pajak motor", waktu: "12 Nov", warna: "bg-warning-solid" },
];

export default function LoginPage() {
  const [setuju, setSetuju] = useState(false);
  const [coba, setCoba] = useState(false);
  const [loading, setLoading] = useState(false);
  const [galat, setGalat] = useState("");

  const perluSetuju = coba && !setuju;

  async function masukDenganGoogle() {
    setCoba(true);
    setGalat("");
    if (!setuju) return;

    setLoading(true);
    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/beranda",
      });
      if (error) throw error;
    } catch {
      setLoading(false);
      setGalat("Tidak bisa terhubung ke Google. Periksa koneksi lalu coba lagi.");
    }
  }

  return (
    <main className="flex min-h-screen justify-center bg-background text-foreground">
      <div className="flex w-full max-w-sm flex-col px-5 py-8">
        <header className="flex items-center gap-3">
          <div className="flex size-14 items-center justify-center rounded-2xl bg-linear-to-br from-primary to-primary-strong shadow-lg shadow-primary/30">
            <InfinityIcon className="size-7 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold leading-tight tracking-tight">Routinely</h1>
            <p className="text-sm font-medium text-muted">Jangan lewatkan yang rutin.</p>
          </div>
        </header>

        {/* Kartu pratinjau */}
        <section className="mt-6 rounded-3xl border border-line bg-card p-5 shadow-xl shadow-primary/10">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm font-semibold">Jadwal otomatis tersinkron</p>
            <span className="flex size-9 items-center justify-center rounded-full bg-soft text-primary">
              <CalendarCheck className="size-4" />
            </span>
          </div>
          <ul className="flex flex-col gap-3">
            {jadwal.map((j) => (
              <li
                key={j.nama}
                className="flex items-center justify-between rounded-2xl border border-line bg-background px-4 py-3 text-sm"
              >
                <span className="flex items-center gap-3 font-semibold">
                  <span className={`size-2.5 rounded-full ${j.warna}`} />
                  {j.nama}
                </span>
                <span className="font-semibold text-muted">{j.waktu}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Bagian tengah: mengisi ruang kosong dan memusatkan isinya */}
        <section className="flex flex-1 flex-col justify-center gap-4 py-8 text-center">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight">Selamat Datang</h2>
            <p className="mt-2 text-muted">
              Masuk dengan akun Google Anda untuk mulai mengelola rutinitas harian.
            </p>
          </div>

          <button
            type="button"
            onClick={masukDenganGoogle}
            disabled={loading}
            className="flex h-14 w-full items-center justify-center gap-3 rounded-2xl border border-line bg-card font-semibold shadow-sm transition hover:border-primary/50 active:scale-[0.98] disabled:opacity-60"
          >
            <svg viewBox="0 0 48 48" className="size-5" aria-hidden>
              <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
              <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z" />
              <path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z" />
              <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.9 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
            </svg>
            {loading ? "Mengalihkan..." : "Masuk dengan Google"}
          </button>

          <p className="text-sm text-muted">
            Akun Anda dibuat otomatis saat pertama kali masuk.
          </p>

          {/* Persetujuan */}
          <label className="mx-auto flex cursor-pointer items-start gap-3 text-left text-xs text-muted">
            <input
              type="checkbox"
              checked={setuju}
              onChange={(e) => setSetuju(e.target.checked)}
              className="peer sr-only"
            />
            <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md border-2 border-line bg-card text-transparent transition peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground peer-focus-visible:ring-2 peer-focus-visible:ring-primary/40">
              <Check className="size-3.5" strokeWidth={3} />
            </span>
            <span>
              Saya setuju dengan{" "}
              <Link href="/syarat" target="_blank" className="font-medium text-primary underline">
                Syarat Layanan
              </Link>{" "}
              dan{" "}
              <Link href="/privasi" target="_blank" className="font-medium text-primary underline">
                Kebijakan Privasi
              </Link>
              .
            </span>
          </label>

          {perluSetuju && (
            <p role="alert" className="text-xs font-medium text-danger-ink">
              Centang persetujuan dulu untuk melanjutkan.
            </p>
          )}
          {galat && (
            <p role="alert" className="text-xs font-medium text-danger-ink">
              {galat}
            </p>
          )}
        </section>

        {/* Catatan izin */}
        <footer className="text-center text-xs text-muted">
          Saat masuk, Routinely hanya memakai nama, email, dan foto profil Anda. Google Calendar bisa
          dihubungkan nanti dari Beranda.
        </footer>
      </div>
    </main>
  );
}