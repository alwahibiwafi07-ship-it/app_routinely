"use client";

import { useEffect, useOptimistic, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CalendarPlus, ChevronRight, Crown, LogOut, Plus } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import TambahJadwalSheet from "@/components/TambahJadwalSheet";
import BarisJadwal from "@/components/BarisJadwal";
import HubungkanKalender from "@/components/HubungkanKalender";
import { BATAS_GRATIS, HARGA, rupiah } from "@/lib/paket";
import { formatTanggalPanjang } from "@/lib/kalender";
import { sudahTerlewat } from "@/lib/waktu";
import { useMenitSekarang } from "@/lib/useMenitSekarang";
import type { ItemJadwal } from "@/lib/tipe";
import { tandaiSelesai } from "./actions";

type Props = {
  namaDepan: string;
  tanggalISO: string;
  hariIni: ItemJadwal[];
  besok: ItemJadwal[];
  pro: boolean;
  email: string;
  kalenderTerhubung: boolean;
  belumTerkirim: number;
};

// menit = menit sejak tengah malam WIB, -1 kalau belum diketahui (saat render di server)
function sapaan(menit: number): string {
  if (menit < 0) return "Halo";
  if (menit < 11 * 60) return "Selamat pagi";
  if (menit < 15 * 60) return "Selamat siang";
  if (menit < 18 * 60) return "Selamat sore";
  return "Selamat malam";
}

export default function BerandaView({
  namaDepan,
  tanggalISO,
  hariIni,
  besok,
  pro,
  email,
  kalenderTerhubung,
  belumTerkirim,
}: Props) {
  const router = useRouter();
  const fokusId = useSearchParams().get("jadwal");
  const menit = useMenitSekarang();
  const [, mulaiTransisi] = useTransition();
  const [sheetBuka, setSheetBuka] = useState(false);
  const [menuAkun, setMenuAkun] = useState(false);
  const [galat, setGalat] = useState("");

  // Centang langsung berubah, lalu disamakan dengan data server setelah selesai
  const [daftar, ubahOptimis] = useOptimistic(hariIni, (lama: ItemJadwal[], id: string) =>
    lama.map((j) => (j.id === id ? { ...j, selesai: !j.selesai } : j))
  );

  // Muat data terbaru setiap kali tab atau aplikasi kembali dibuka
  useEffect(() => {
    function saatKembali() {
      if (document.visibilityState === "visible") router.refresh();
    }
    document.addEventListener("visibilitychange", saatKembali);
    return () => document.removeEventListener("visibilitychange", saatKembali);
  }, [router]);

  const terlewat = (j: ItemJadwal) =>
    menit >= 0 && !j.selesai && !j.seharian && sudahTerlewat(j.jam, menit);

  const jumlahSelesai = daftar.filter((j) => j.selesai).length;
  const jumlahTerlewat = daftar.filter(terlewat).length;
  const sisa = daftar.length - jumlahSelesai;
  const persen = daftar.length ? (jumlahSelesai / daftar.length) * 100 : 0;

  const pesanProgres =
    daftar.length === 0
      ? "Hari ini masih kosong"
      : sisa === 0
        ? "Semua beres hari ini! 🎉"
        : jumlahTerlewat > 0
          ? `Sisa ${sisa} jadwal, ${jumlahTerlewat} terlewat`
          : `Sisa ${sisa} jadwal lagi, semangat!`;

  function toggle(item: ItemJadwal) {
    setGalat("");
    mulaiTransisi(async () => {
      ubahOptimis(item.id);
      try {
        await tandaiSelesai(item.id, tanggalISO, !item.selesai);
      } catch {
        setGalat("Gagal menyimpan perubahan. Coba lagi.");
      }
    });
  }

  function keluar() {
    authClient.signOut({ fetchOptions: { onSuccess: () => router.push("/login") } });
  }

  return (
    <div className="px-5 pt-8">
      <header className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-muted">
            {sapaan(menit)}, {namaDepan} 👋
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight">Hari ini</h1>
          <p className="mt-0.5 text-xs text-muted">{formatTanggalPanjang(tanggalISO)}</p>
        </div>

        <div className="relative flex items-center gap-2">
          {pro && (
            <span className="flex items-center gap-1 rounded-full bg-soft px-2.5 py-1 text-xs font-bold text-soft-foreground">
              <Crown className="size-3.5" /> Pro
            </span>
          )}
          <button
            onClick={() => setMenuAkun(!menuAkun)}
            aria-label="Menu akun"
            aria-expanded={menuAkun}
            className="flex size-10 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground shadow-md shadow-primary/25"
          >
            {namaDepan.charAt(0).toUpperCase() || "?"}
          </button>

          {menuAkun && (
            <>
              {/* Klik di luar menu untuk menutup */}
              <button
                aria-hidden
                tabIndex={-1}
                className="fixed inset-0 z-20 cursor-default"
                onClick={() => setMenuAkun(false)}
              />
              <div className="absolute right-0 top-12 z-30 w-48 animate-muncul overflow-hidden rounded-2xl border border-line bg-card py-1 text-sm shadow-xl">
                <Link
                  href="/langganan"
                  className="flex items-center gap-2.5 px-4 py-2.5 font-medium hover:bg-soft"
                >
                  <Crown className="size-4 text-primary" />
                  {pro ? "Langganan Pro" : "Upgrade ke Pro"}
                </Link>
                <button
                  onClick={keluar}
                  className="flex w-full items-center gap-2.5 px-4 py-2.5 font-medium text-danger-ink hover:bg-danger-soft"
                >
                  <LogOut className="size-4" /> Keluar
                </button>
              </div>
            </>
          )}
        </div>
      </header>

      {/* Kartu progres */}
      <section className="relative mt-5 overflow-hidden rounded-3xl bg-linear-to-br from-primary to-primary-strong p-5 text-primary-foreground shadow-lg shadow-primary/25">
        <span className="pointer-events-none absolute -right-8 -top-10 size-32 rounded-full bg-primary-foreground/10" />
        <span className="pointer-events-none absolute -bottom-12 right-10 size-24 rounded-full bg-primary-foreground/10" />

        <div className="relative flex items-center gap-4">
          <div className="relative size-16 shrink-0">
            <svg viewBox="0 0 36 36" className="size-16 -rotate-90">
              <circle
                cx="18" cy="18" r="15.5" fill="none"
                className="stroke-primary-foreground/25" strokeWidth="3.5"
              />
              <circle
                cx="18" cy="18" r="15.5" fill="none"
                className="stroke-primary-foreground transition-all duration-500"
                strokeWidth="3.5" strokeLinecap="round"
                pathLength={100}
                strokeDasharray={`${persen} 100`}
              />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-sm font-extrabold">
              {jumlahSelesai}/{daftar.length}
            </span>
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-lg font-bold leading-tight">
              {jumlahSelesai} dari {daftar.length} selesai
            </p>
            <p className="mt-0.5 text-sm opacity-85">{pesanProgres}</p>
          </div>
        </div>

        <div className="relative mt-4 flex items-center justify-between border-t border-primary-foreground/20 pt-3 text-xs">
          <span className="opacity-85">Kuota harian</span>
          {pro ? (
            <span className="rounded-full bg-primary-foreground/15 px-2.5 py-1 font-semibold">
              Tanpa batas
            </span>
          ) : (
            <Link
              href="/langganan"
              className="rounded-full bg-primary-foreground/15 px-2.5 py-1 font-semibold"
            >
              {Math.min(daftar.length, BATAS_GRATIS)}/{BATAS_GRATIS} jadwal
            </Link>
          )}
        </div>
      </section>

      <HubungkanKalender
        email={email}
        terhubung={kalenderTerhubung}
        belumTerkirim={belumTerkirim}
      />

      {!pro && (
        <Link
          href="/langganan"
          className="mt-3 flex items-center gap-3 rounded-2xl border border-line bg-card px-4 py-3 shadow-sm transition active:scale-[0.99]"
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-soft text-primary">
            <Crown className="size-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold">Jadwal tanpa batas dengan Pro</span>
            <span className="block text-xs text-muted">
              Mulai {rupiah(HARGA.BULANAN)}/bulan atau {rupiah(HARGA.TAHUNAN)}/tahun
            </span>
          </span>
          <span className="flex items-center gap-0.5 rounded-full bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground">
            Upgrade <ChevronRight className="size-3.5" />
          </span>
        </Link>
      )}

      <div className="mt-5 grid grid-cols-2 rounded-2xl bg-soft p-1 text-sm font-semibold">
        <span className="rounded-xl bg-card py-2 text-center shadow-sm">Daftar Jadwal</span>
        <Link href="/riwayat" className="py-2 text-center text-muted transition hover:text-foreground">
          Riwayat
        </Link>
      </div>

      {galat && (
        <p role="alert" className="mt-3 text-center text-xs font-medium text-danger-ink">{galat}</p>
      )}

      <div className="mt-6 flex items-center justify-between">
        <h2 className="text-base font-bold">Hari Ini</h2>
        <div className="flex items-center gap-2">
          {jumlahTerlewat > 0 && (
            <span className="rounded-full bg-warning-soft px-2.5 py-1 text-xs font-semibold text-warning-ink">
              {jumlahTerlewat} terlewat
            </span>
          )}
          <span className="rounded-full bg-soft px-2.5 py-1 text-xs font-semibold text-soft-foreground">
            {daftar.length} Jadwal
          </span>
        </div>
      </div>

      {daftar.length === 0 ? (
        <div className="mt-3 flex flex-col items-center rounded-3xl border border-dashed border-line bg-card px-6 py-8 text-center">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-soft text-primary">
            <CalendarPlus className="size-7" />
          </span>
          <p className="mt-3 font-semibold">Belum ada jadwal hari ini</p>
          <p className="mt-1 text-sm text-muted">
            Ketik saja, misalnya &ldquo;besok jam 7 olahraga&rdquo;. AI yang mengisi.
          </p>
          <button
            onClick={() => setSheetBuka(true)}
            className="mt-4 rounded-full bg-soft px-4 py-2 text-sm font-semibold text-soft-foreground"
          >
            Tambah jadwal
          </button>
        </div>
      ) : (
        <ul className="mt-3 divide-y divide-line overflow-hidden rounded-3xl border border-line bg-card shadow-sm">
          {daftar.map((j) => (
            <BarisJadwal
              key={j.id}
              item={j}
              onToggle={toggle}
              terlewat={terlewat(j)}
              disorot={j.id === fokusId}
            />
          ))}
        </ul>
      )}

      {besok.length > 0 && (
        <>
          <div className="mt-7 flex items-center justify-between">
            <h2 className="text-base font-bold">Besok</h2>
            <span className="rounded-full bg-soft px-2.5 py-1 text-xs font-semibold text-soft-foreground">
              {besok.length} Jadwal
            </span>
          </div>
          <ul className="mt-3 divide-y divide-line overflow-hidden rounded-3xl border border-line bg-card shadow-sm">
            {besok.map((j) => (
              <BarisJadwal key={j.id} item={j} />
            ))}
          </ul>
        </>
      )}

      {/* Ruang agar daftar tidak tertutup tombol melayang */}
      <div className="h-28" />

      <div className="pointer-events-none fixed inset-x-0 bottom-24 z-10 mx-auto flex w-full max-w-sm justify-end px-5">
        <button
          onClick={() => setSheetBuka(true)}
          className="pointer-events-auto flex items-center gap-2 rounded-full bg-primary px-5 py-3.5 text-sm font-bold text-primary-foreground shadow-xl shadow-primary/35 transition active:scale-95"
        >
          <Plus className="size-5" strokeWidth={2.5} /> Jadwal baru
        </button>
      </div>

      {sheetBuka && <TambahJadwalSheet onTutup={() => setSheetBuka(false)} />}
    </div>
  );
}
