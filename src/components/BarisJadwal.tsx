"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { CalendarClock, Check, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { hapusJadwal } from "@/app/(app)/beranda/actions";
import type { ItemJadwal } from "@/lib/tipe";
import EditJadwalSheet from "./EditJadwalSheet";
import JadwalUlangSheet from "./JadwalUlangSheet";

type Props = {
  item: ItemJadwal;
  // Kalau diisi, tampil lingkaran "selesai" (dipakai untuk jadwal hari ini)
  onToggle?: (item: ItemJadwal) => void;
  // Dipanggil setelah edit, jadwal ulang, atau hapus berhasil (mis. untuk memuat ulang kalender)
  setelahAksi?: () => void;
  // Waktunya sudah lewat dan belum diselesaikan
  terlewat?: boolean;
  // Disorot saat halaman dibuka dari tautan di Google Calendar
  disorot?: boolean;
};

// Satu baris jadwal lengkap dengan menu Edit / Jadwal ulang / Hapus. Pakai di dalam <ul>.
export default function BarisJadwal({ item: j, onToggle, setelahAksi, terlewat, disorot }: Props) {
  const [menu, setMenu] = useState(false);
  const [dialogHapus, setDialogHapus] = useState(false);
  const [edit, setEdit] = useState(false);
  const [ulang, setUlang] = useState(false);
  const [galat, setGalat] = useState("");
  const [sibuk, mulai] = useTransition();
  const baris = useRef<HTMLLIElement>(null);

  const perluTindakan = !!terlewat && !j.selesai;

  useEffect(() => {
    if (disorot) baris.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [disorot]);

  function hapus(lingkup: "ini" | "semua") {
    setGalat("");
    setDialogHapus(false);
    setMenu(false);
    mulai(async () => {
      try {
        await hapusJadwal(j.id, j.iso, lingkup);
        setelahAksi?.();
      } catch {
        setGalat("Gagal menghapus. Coba lagi.");
      }
    });
  }

  function klikHapus() {
    setMenu(false);
    if (j.kodeUlang === "SEKALI") hapus("semua");
    else setDialogHapus(true);
  }

  return (
    <li
      ref={baris}
      className={`px-4 py-3.5 transition ${sibuk ? "opacity-50" : ""} ${
        disorot ? "bg-soft ring-2 ring-inset ring-primary/50" : ""
      }`}
    >
      <div className="flex items-center gap-3">
        {onToggle ? (
          <button
            onClick={() => onToggle(j)}
            aria-label={j.selesai ? "Batalkan tanda selesai" : "Tandai selesai"}
            aria-pressed={j.selesai}
            className={`flex size-7 shrink-0 items-center justify-center rounded-full transition active:scale-90 ${
              j.selesai
                ? "bg-success-solid text-white"
                : perluTindakan
                  ? "border-2 border-warning-solid/60 bg-warning-soft"
                  : "border-2 border-line bg-background hover:border-primary"
            }`}
          >
            {j.selesai && <Check className="size-4" strokeWidth={3} />}
          </button>
        ) : (
          <span className="flex size-7 shrink-0 items-center justify-center">
            <span className="size-2 rounded-full bg-primary/50" />
          </span>
        )}

        <div className="min-w-0 flex-1">
          <p className={`line-clamp-2 break-words font-semibold leading-snug ${j.selesai ? "text-muted line-through" : ""}`}>
            {j.judul}
          </p>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-xs">
            <span className={`font-semibold ${j.selesai ? "text-muted" : "text-accent"}`}>
              {j.waktu}
            </span>
            {j.tanggal && <span className="text-muted">• {j.tanggal}</span>}
            {perluTindakan && <span className="font-semibold text-warning-ink">• Terlewat</span>}
          </p>
        </div>

        <span className="shrink-0 rounded-full bg-soft px-2.5 py-1 text-[11px] font-medium text-soft-foreground">
          {j.pengulangan}
        </span>
        <button
          onClick={() => setMenu(!menu)}
          aria-label="Menu"
          aria-expanded={menu}
          className={`flex size-8 shrink-0 items-center justify-center rounded-full transition ${
            menu ? "bg-primary text-primary-foreground" : "text-muted hover:bg-soft"
          }`}
        >
          <MoreHorizontal className="size-4" />
        </button>
      </div>

      {/* Tiga pilihan untuk jadwal yang terlewat */}
      {perluTindakan && (
        <div className="mt-3 animate-muncul rounded-2xl bg-warning-soft p-3">
          <p className="text-xs font-semibold text-warning-ink">
            Waktunya sudah lewat. Bagaimana jadwal ini?
          </p>
          <div className="mt-2 grid grid-cols-3 gap-2 text-xs font-semibold">
            <button
              onClick={() => onToggle?.(j)}
              className="rounded-xl bg-success-solid py-2 text-white transition active:scale-95"
            >
              Selesai
            </button>
            <button
              onClick={() => setUlang(true)}
              className="rounded-xl bg-card py-2 text-primary transition active:scale-95"
            >
              Jadwal ulang
            </button>
            <button
              onClick={() => hapus("ini")}
              className="rounded-xl bg-card py-2 text-danger-ink transition active:scale-95"
            >
              Batalkan
            </button>
          </div>
        </div>
      )}

      {menu && (
        <div className="mt-3 grid animate-muncul grid-cols-3 gap-2 text-xs font-semibold">
          <button
            onClick={() => {
              setMenu(false);
              setEdit(true);
            }}
            className="flex flex-col items-center gap-1 rounded-xl bg-soft py-2.5 text-primary"
          >
            <Pencil className="size-4" /> Edit
          </button>
          <button
            onClick={() => {
              setMenu(false);
              setUlang(true);
            }}
            className="flex flex-col items-center gap-1 rounded-xl bg-warning-soft py-2.5 text-warning-ink"
          >
            <CalendarClock className="size-4" /> Jadwal ulang
          </button>
          <button
            onClick={klikHapus}
            className="flex flex-col items-center gap-1 rounded-xl bg-danger-soft py-2.5 text-danger-ink"
          >
            <Trash2 className="size-4" /> Hapus
          </button>
        </div>
      )}

      {galat && (
        <p role="alert" className="mt-2 text-xs font-medium text-danger-ink">
          {galat}
        </p>
      )}

      {/* Pilihan hapus untuk jadwal berulang */}
      {dialogHapus && (
        <div
          className="fixed inset-0 z-40 flex animate-pudar items-end justify-center bg-overlay p-4 sm:items-center"
          onClick={() => setDialogHapus(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Hapus jadwal berulang"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm animate-naik rounded-3xl bg-card p-5 text-foreground shadow-2xl"
          >
            <span className="flex size-11 items-center justify-center rounded-2xl bg-danger-soft text-danger-ink">
              <Trash2 className="size-5" />
            </span>
            <h3 className="mt-3 text-lg font-bold">Hapus jadwal berulang</h3>
            <p className="mt-1 text-sm text-muted">
              &ldquo;{j.judul}&rdquo; berulang. Mau hapus yang mana?
            </p>
            <div className="mt-5 flex flex-col gap-2">
              <button
                onClick={() => hapus("ini")}
                className="rounded-2xl bg-soft py-3 text-sm font-semibold text-soft-foreground"
              >
                Hanya tanggal ini
              </button>
              <button
                onClick={() => hapus("semua")}
                className="rounded-2xl bg-danger-solid py-3 text-sm font-semibold text-white"
              >
                Semua jadwal ini
              </button>
              <button onClick={() => setDialogHapus(false)} className="py-2 text-sm font-medium text-muted">
                Batal
              </button>
            </div>
          </div>
        </div>
      )}

      {edit && (
        <EditJadwalSheet item={j} onTutup={() => setEdit(false)} setelahAksi={setelahAksi} />
      )}

      {ulang && (
        <JadwalUlangSheet item={j} onTutup={() => setUlang(false)} setelahAksi={setelahAksi} />
      )}
    </li>
  );
}
