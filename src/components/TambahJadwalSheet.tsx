"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUp, CalendarDays, Clock, Lock, Pencil, RotateCcw, Sparkles, Type, X } from "lucide-react";
import { BATAS_GRATIS, HARGA, rupiah } from "@/lib/paket";
import { buatJadwal } from "@/app/(app)/beranda/actions";

type Props = {
  onTutup: () => void;
};

// "info" hanya tampilan (mis. "tersimpan"), tidak dikirim ke AI
type Pesan = { peran: "user" | "model" | "info"; teks: string };

type Draf = {
  judul: string;
  tanggalISO: string;
  jam: string;
  pengulangan: "SEKALI" | "HARIAN" | "MINGGUAN" | "BULANAN" | "TAHUNAN";
  hariMinggu: number[];
  seharian: boolean;
};

const NAMA_HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

const SARAN = [
  "Minum vitamin, setiap hari 08.00",
  "Rapat tim, tiap Senin 09.00",
  "Bayar kos tanggal 13 Desember jam 10",
];

const formatTanggal = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

function labelTanggal(iso: string) {
  return formatTanggal.format(new Date(`${iso}T00:00:00.000Z`));
}

function labelUlang(d: Draf) {
  switch (d.pengulangan) {
    case "HARIAN":
      return "Setiap hari";
    case "TAHUNAN":
      return "Setiap tahun";
    case "BULANAN":
      return "Setiap bulan";
    case "MINGGUAN":
      return d.hariMinggu.length
        ? "Setiap " + d.hariMinggu.map((h) => NAMA_HARI[h]).join(", ")
        : "Setiap minggu";
    default:
      return "Sekali";
  }
}

export default function TambahJadwalSheet({ onTutup }: Props) {
  const [pesan, setPesan] = useState<Pesan[]>([]);
  // Percakapan AI dimulai dari indeks ini (direset setiap jadwal tersimpan)
  const [mulaiKonteks, setMulaiKonteks] = useState(0);
  const [draf, setDraf] = useState<Draf | null>(null);
  const [input, setInput] = useState("");
  const [berpikir, setBerpikir] = useState(false);
  const [menyimpan, setMenyimpan] = useState(false);
  const [galat, setGalat] = useState("");
  // Tanggal yang sudah penuh (akun gratis). null = tidak ada masalah kuota.
  const [batas, setBatas] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const dasarRef = useRef<HTMLDivElement>(null);

  // Tutup dengan tombol Escape
  useEffect(() => {
    function tekan(e: KeyboardEvent) {
      if (e.key === "Escape") onTutup();
    }
    window.addEventListener("keydown", tekan);
    return () => window.removeEventListener("keydown", tekan);
  }, [onTutup]);

  // Gulir otomatis ke pesan terbaru
  useEffect(() => {
    dasarRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [pesan, draf, berpikir]);

  async function kirim(teksMentah: string) {
    const teks = teksMentah.trim();
    if (!teks || berpikir || menyimpan) return;

    const riwayat: Pesan[] = [...pesan, { peran: "user", teks }];
    setPesan(riwayat);
    setInput("");
    setGalat("");
    setBatas(null);
    setBerpikir(true);

    try {
      const konteks = riwayat
        .slice(mulaiKonteks)
        .filter((p) => p.peran !== "info")
        .slice(-12);
      const res = await fetch("/api/ai/jadwal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pesan: konteks }),
      });
      const data = await res.json().catch(() => null);

      if (!res.ok || !data) {
        setGalat(data?.galat ?? "Gagal menghubungi AI. Coba lagi.");
        return;
      }
      setPesan([...riwayat, { peran: "model", teks: data.balasan }]);
      setDraf(data.draf ?? null);
    } catch {
      setGalat("Koneksi bermasalah. Coba lagi.");
    } finally {
      setBerpikir(false);
    }
  }

  async function simpan() {
    if (!draf || menyimpan) return;
    setMenyimpan(true);
    setGalat("");
    try {
      const hasil = await buatJadwal({
        judul: draf.judul,
        jam: draf.jam,
        tanggalISO: draf.tanggalISO,
        pengulangan: draf.pengulangan,
        hariMinggu: draf.hariMinggu,
        seharian: draf.seharian,
      });

      // Akun gratis penuh: jadwal tidak disimpan, draf tetap ada supaya bisa diubah
      if (hasil.sinkron === "batas") {
        setBatas(hasil.tanggalPenuh ?? "");
        setMenyimpan(false);
        return;
      }
      // Tetap di sheet: kosongkan draf dan mulai percakapan baru untuk jadwal berikutnya
      const status =
        hasil.sinkron === "ok"
          ? "tersimpan dan sudah masuk ke Google Calendar-mu."
          : hasil.sinkron === "izin"
            ? "tersimpan, tapi belum masuk Google Calendar karena izin kalender belum aktif atau sudah kedaluwarsa. Coba keluar lalu login lagi."
            : "tersimpan, tapi belum bisa masuk Google Calendar saat ini. Coba lagi nanti.";
      const info: Pesan = {
        peran: "info",
        teks: `✓ "${draf.judul}" ${status} Mau tambah jadwal lain?`,
      };
      setPesan([...pesan, info]);
      setMulaiKonteks(pesan.length + 1);
      setDraf(null);
      setMenyimpan(false);
      inputRef.current?.focus();
    } catch {
      setGalat("Gagal menyimpan. Coba lagi.");
      setMenyimpan(false);
    }
  }

  function batalkanDraf() {
    setDraf(null);
    setPesan([]);
    setMulaiKonteks(0);
    setGalat("");
    inputRef.current?.focus();
  }

  return (
    // Latar gelap: klik di sini menutup sheet
    <div
      className="fixed inset-0 z-30 flex animate-pudar items-end justify-center bg-overlay"
      onClick={onTutup}
    >
      {/* Panel: klik di dalamnya TIDAK boleh menutup */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Tambahkan jadwal"
        onClick={(e) => e.stopPropagation()}
        className="flex h-[88vh] w-full max-w-sm animate-naik flex-col rounded-t-[28px] bg-card pb-5 text-foreground shadow-2xl"
      >
        <span className="mx-auto mt-3 h-1 w-10 shrink-0 rounded-full bg-line" />

        {/* Header */}
        <header className="flex shrink-0 items-center justify-between px-5 pt-3">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <span className="flex size-8 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <Sparkles className="size-4" />
              </span>
              Tambahkan jadwal
            </h2>
            <p className="mt-1 text-xs text-muted">Ketik saja, AI yang mengisi.</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5 rounded-full bg-soft px-2.5 py-1 text-xs font-medium text-soft-foreground">
              <span className="size-1.5 animate-pulse rounded-full bg-success-solid" />
              AI Asisten
            </span>
            <button
              onClick={onTutup}
              aria-label="Tutup"
              className="flex size-9 items-center justify-center rounded-full bg-soft text-muted transition hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          </div>
        </header>

        {/* Area chat */}
        <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
          <div className="max-w-[85%] rounded-2xl rounded-tl-md bg-soft px-4 py-3 text-sm leading-relaxed">
            Halo, senang bertemu kamu! 👋 Ceritakan saja jadwalmu dengan kalimat
            biasa, misalnya:{" "}
            <span className="font-medium">besok jam 7 olahraga</span>. Kalau
            masih bingung soal waktunya, kita bisa diskusi dulu.
            <span className="mt-2 block text-xs text-muted">
              Satu percakapan untuk satu jadwal ya. Setelah drafnya pas, tekan
              Simpan, lalu kita lanjut ke jadwal berikutnya.
            </span>
          </div>

          {pesan.map((p, i) =>
            p.peran === "info" ? (
              <p
                key={i}
                className="mx-auto w-fit animate-muncul rounded-2xl bg-success-soft px-3 py-2 text-center text-xs font-medium text-success-ink"
              >
                {p.teks}
              </p>
            ) : p.peran === "user" ? (
              <div key={i} className="flex animate-muncul justify-end">
                <div className="max-w-[85%] rounded-2xl rounded-tr-md bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground shadow-sm">
                  {p.teks}
                </div>
              </div>
            ) : (
              <div
                key={i}
                className="max-w-[85%] animate-muncul rounded-2xl rounded-tl-md bg-soft px-4 py-3 text-sm leading-relaxed"
              >
                {p.teks}
              </div>
            ),
          )}

          {berpikir && (
            <div className="flex w-fit items-center gap-1 rounded-2xl rounded-tl-md bg-soft px-4 py-3">
              <span className="size-1.5 animate-bounce rounded-full bg-primary/60" />
              <span className="size-1.5 animate-bounce rounded-full bg-primary/60 [animation-delay:150ms]" />
              <span className="size-1.5 animate-bounce rounded-full bg-primary/60 [animation-delay:300ms]" />
            </div>
          )}

          {/* Kartu draf */}
          {draf && !berpikir && (
            <section className="animate-muncul rounded-2xl border border-line bg-soft p-4">
              <h3 className="mb-3 text-xs font-bold tracking-wider text-soft-foreground">
                DRAF JADWAL
              </h3>
              <div className="space-y-2">
                <div className="flex items-center justify-between rounded-xl bg-card px-3 py-2.5">
                  <span className="flex items-center gap-2 text-sm text-muted">
                    <Type className="size-4" /> Judul
                  </span>
                  <span className="max-w-[60%] truncate rounded-full bg-soft px-2.5 py-0.5 text-sm font-semibold text-soft-foreground">
                    {draf.judul}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-xl bg-card px-3 py-2.5">
                    <span className="flex items-center gap-1.5 text-xs text-muted">
                      <CalendarDays className="size-3.5" /> Tanggal
                    </span>
                    <span className="mt-1 inline-block rounded-full bg-success-soft px-2 py-0.5 text-sm font-semibold text-success-ink">
                      {labelTanggal(draf.tanggalISO)}
                    </span>
                  </div>
                  <div className="rounded-xl bg-card px-3 py-2.5">
                    <span className="flex items-center gap-1.5 text-xs text-muted">
                      <Clock className="size-3.5" /> Waktu
                    </span>
                    <span className="mt-1 inline-block rounded-full bg-warning-soft px-2 py-0.5 text-sm font-semibold text-warning-ink">
                      {draf.seharian ? "Seharian" : `${draf.jam.replace(":", ".")} WIB`}
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-card px-3 py-2.5">
                  <span className="flex items-center gap-2 text-sm text-muted">
                    <RotateCcw className="size-4" /> Pengulangan
                  </span>
                  <span className="rounded-full bg-info-soft px-2.5 py-0.5 text-sm font-semibold text-info-ink">
                    {labelUlang(draf)}
                  </span>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={batalkanDraf}
                  className="px-3 py-2 text-sm text-muted"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => inputRef.current?.focus()}
                  className="flex items-center gap-1.5 rounded-xl bg-card px-3.5 py-2 text-sm font-semibold text-primary shadow-sm"
                >
                  <Pencil className="size-3.5" /> Ubah
                </button>
              </div>
              <p className="mt-2 text-right text-[11px] text-muted">
                Mau ubah? Ketik di bawah, misalnya &quot;ganti jadi jam 8&quot;.
              </p>
            </section>
          )}

          {batas !== null && (
            <section
              role="alert"
              className="animate-muncul rounded-2xl border border-line bg-soft p-4 text-sm"
            >
              <p className="flex items-center gap-2 font-bold text-soft-foreground">
                <Lock className="size-4" /> Batas {BATAS_GRATIS} jadwal per hari tercapai
              </p>
              <p className="mt-1 text-xs text-muted">
                {batas ? `Pada ${labelTanggal(batas)}` : "Pada salah satu harinya"} sudah ada{" "}
                {BATAS_GRATIS} jadwal. Jadwal ini belum disimpan. Ubah tanggalnya lewat chat
                (mis. &quot;pindah ke besok&quot;), atau upgrade ke Pro untuk jadwal tanpa batas.
              </p>
              <Link
                href="/langganan"
                className="mt-3 block rounded-xl bg-primary py-2.5 text-center text-sm font-semibold text-primary-foreground"
              >
                Upgrade ke Pro • {rupiah(HARGA.BULANAN)}/bln
              </Link>
              <button
                type="button"
                onClick={() => setBatas(null)}
                className="mt-1 w-full py-2 text-xs text-muted"
              >
                Nanti saja
              </button>
            </section>
          )}

          {galat && (
            <p role="alert" className="text-center text-xs font-medium text-danger-ink">
              {galat}
            </p>
          )}
          <div ref={dasarRef} />
        </div>

        {/* Saran cepat */}
        <div className="shrink-0 border-t border-line px-5 pt-3">
          <p className="text-xs text-muted">Saran cepat:</p>
          <div className="-mx-5 mt-2 tanpa-scrollbar flex gap-2 overflow-x-auto px-5 pb-1">
            {SARAN.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => kirim(s)}
                disabled={berpikir || menyimpan}
                className="shrink-0 rounded-full border border-line bg-soft px-3 py-1.5 text-xs font-medium text-soft-foreground transition active:scale-95 disabled:opacity-50"
              >
                {s}
              </button>
            ))}
          </div>

          {/* Kolom input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              kirim(input);
            }}
            className="mt-3 flex items-center gap-2 rounded-2xl border border-line bg-input py-1.5 pl-4 pr-1.5 shadow-sm transition focus-within:border-primary"
          >
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={500}
              autoFocus
              placeholder="Ketik jadwalmu, misalnya: besok jam 7 olahraga"
              aria-label="Tulis jadwal dengan kalimat biasa"
              className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted"
            />
            <button
              type="submit"
              aria-label="Kirim"
              disabled={!input.trim() || berpikir || menyimpan}
              className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground transition disabled:bg-soft disabled:text-muted"
            >
              <ArrowUp className="size-5" />
            </button>
          </form>

          {/* Tombol simpan */}
          <button
            type="button"
            onClick={simpan}
            disabled={!draf || berpikir || menyimpan}
            className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-primary font-semibold text-primary-foreground shadow-lg shadow-primary/25 transition active:scale-[0.98] disabled:bg-soft disabled:text-muted disabled:shadow-none"
          >
            {menyimpan ? "Menyimpan..." : "Simpan & Sinkronkan"}
          </button>
        </div>
      </div>
    </div>
  );
}
