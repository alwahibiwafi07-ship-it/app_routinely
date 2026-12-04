"use client";

import { useState, useTransition } from "react";
import { CalendarClock, X } from "lucide-react";
import { jadwalkanUlang } from "@/app/(app)/beranda/actions";
import { BATAS_GRATIS } from "@/lib/paket";
import { hariIniWIB, tambahHari } from "@/lib/tanggal";
import { jamKeMenit, menitKeJam, menitSekarangWIB } from "@/lib/waktu";
import type { ItemJadwal } from "@/lib/tipe";

type Props = {
  item: ItemJadwal;
  onTutup: () => void;
  setelahAksi?: () => void;
};

const tglPanjang = new Intl.DateTimeFormat("id-ID", {
  day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
});

// Usulan awal: satu jam dari sekarang, dibulatkan ke kelipatan 5 menit
function satuJamLagi() {
  const total = Math.ceil((menitSekarangWIB() + 60) / 5) * 5;
  return { tanggal: tambahHari(hariIniWIB(), Math.floor(total / 1440)), jam: menitKeJam(total) };
}

export default function JadwalUlangSheet({ item, onTutup, setelahAksi }: Props) {
  const hariIni = hariIniWIB();
  const [pilihan, setPilihan] = useState(satuJamLagi);
  const [galat, setGalat] = useState("");
  const [catatan, setCatatan] = useState("");
  const [sibuk, mulai] = useTransition();

  const waktuLewat =
    pilihan.tanggal < hariIni ||
    (pilihan.tanggal === hariIni && !item.seharian && jamKeMenit(pilihan.jam) <= menitSekarangWIB());
  const sama = pilihan.tanggal === item.iso && (item.seharian || pilihan.jam === item.jam);
  const tidakLengkap = !pilihan.tanggal || (!item.seharian && !pilihan.jam);
  const nonaktif = sibuk || waktuLewat || sama || tidakLengkap;

  function simpan() {
    setGalat("");
    setCatatan("");
    mulai(async () => {
      try {
        const hasil = await jadwalkanUlang({
          jadwalId: item.id,
          dariISO: item.iso,
          keISO: pilihan.tanggal,
          jam: pilihan.jam,
        });

        if (hasil.sinkron === "batas") {
          const tgl = hasil.tanggalPenuh ? tglPanjang.format(new Date(hasil.tanggalPenuh)) : "itu";
          setGalat(
            `Tanggal ${tgl} sudah penuh untuk akun gratis (maksimal ${BATAS_GRATIS} jadwal per hari). Pilih tanggal lain atau upgrade ke Pro.`,
          );
          return;
        }

        setelahAksi?.();
        if (hasil.sinkron === "ok") {
          onTutup();
        } else {
          setCatatan(
            hasil.sinkron === "izin"
              ? "Tersimpan di Routinely, tapi izin Google Calendar perlu diperbarui. Keluar lalu masuk lagi."
              : "Tersimpan di Routinely, tapi Google Calendar sedang bermasalah.",
          );
        }
      } catch {
        setGalat("Gagal menjadwalkan ulang. Periksa tanggal dan jam, lalu coba lagi.");
      }
    });
  }

  return (
    <div
      className="fixed inset-0 z-40 flex animate-pudar items-end justify-center bg-overlay p-4 sm:items-center"
      onClick={onTutup}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Jadwal ulang"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm animate-naik rounded-3xl bg-card p-5 text-foreground shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="flex size-11 items-center justify-center rounded-2xl bg-warning-soft text-warning-ink">
              <CalendarClock className="size-5" />
            </span>
            <h3 className="mt-3 text-lg font-bold">Jadwal ulang</h3>
            <p className="mt-1 text-sm text-muted">
              &ldquo;{item.judul}&rdquo; semula {item.waktu}
            </p>
          </div>
          <button onClick={onTutup} aria-label="Tutup" className="rounded-full bg-soft p-2 text-muted transition hover:text-foreground">
            <X className="size-4" />
          </button>
        </div>

        {item.kodeUlang !== "SEKALI" && (
          <p className="mt-3 rounded-xl bg-info-soft px-3 py-2 text-xs text-info-ink">
            Hanya kemunculan tanggal ini yang dipindah. Jadwal berulangnya tetap berjalan.
          </p>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          {!item.seharian && (
            <button
              onClick={() => setPilihan(satuJamLagi())}
              className="rounded-full border border-line bg-soft px-3.5 py-2 text-xs font-semibold text-soft-foreground transition active:scale-95"
            >
              1 jam lagi
            </button>
          )}
          <button
            onClick={() => setPilihan({ tanggal: tambahHari(hariIni, 1), jam: item.jam })}
            className="rounded-full border border-line bg-soft px-3.5 py-2 text-xs font-semibold text-soft-foreground transition active:scale-95"
          >
            Besok{item.seharian ? "" : ", jam sama"}
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1 text-xs text-muted">
            Tanggal
            <input
              type="date"
              min={hariIni}
              value={pilihan.tanggal}
              onChange={(e) => setPilihan({ ...pilihan, tanggal: e.target.value })}
              className="rounded-xl border border-line bg-input px-3 py-2.5 text-sm font-medium text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </label>
          {!item.seharian && (
            <label className="flex flex-col gap-1 text-xs text-muted">
              Jam
              <input
                type="time"
                value={pilihan.jam}
                onChange={(e) => setPilihan({ ...pilihan, jam: e.target.value })}
                className="rounded-xl border border-line bg-input px-3 py-2.5 text-sm font-medium text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </label>
          )}
        </div>

        {waktuLewat && !tidakLengkap && (
          <p className="mt-3 text-xs font-medium text-warning-ink">Pilih waktu yang belum lewat.</p>
        )}
        {galat && (
          <p role="alert" className="mt-3 text-xs font-medium text-danger-ink">{galat}</p>
        )}
        {catatan && (
          <p role="status" className="mt-3 text-xs font-medium text-warning-ink">{catatan}</p>
        )}

        <div className="mt-5 flex flex-col gap-2">
          {catatan ? (
            <button
              onClick={onTutup}
              className="rounded-2xl bg-primary py-3 text-sm font-semibold text-primary-foreground"
            >
              Tutup
            </button>
          ) : (
            <button
              onClick={simpan}
              disabled={nonaktif}
              className="rounded-2xl bg-primary py-3 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/25 transition active:scale-[0.98] disabled:opacity-50 disabled:shadow-none"
            >
              {sibuk ? "Menyimpan..." : "Jadwalkan ulang"}
            </button>
          )}
          <button onClick={onTutup} className="py-2 text-sm font-medium text-muted">Batal</button>
        </div>
      </div>
    </div>
  );
}