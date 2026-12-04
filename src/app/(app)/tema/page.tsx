"use client";

import { useState, useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { Check, CircleCheck } from "lucide-react";
import { daftarTema, TEMA_DEFAULT } from "@/lib/tema";

// Contoh mini aplikasi. Warnanya otomatis ikut tema karena dibungkus data-theme.
function MiniApp() {
  return (
    <div className="w-[104px] shrink-0 rounded-2xl border border-line bg-background p-2 shadow-sm" aria-hidden>
      <p className="text-[7px] text-muted">Selamat pagi</p>
      <p className="text-[11px] font-extrabold leading-tight text-foreground">Hari ini</p>

      <div className="mt-1.5 rounded-lg bg-primary p-1.5 text-primary-foreground">
        <p className="text-[7px] font-semibold">2 dari 3 selesai</p>
        <div className="mt-1 h-1 rounded-full bg-primary-foreground/30">
          <div className="h-1 w-2/3 rounded-full bg-primary-foreground" />
        </div>
      </div>

      <div className="mt-1.5 space-y-1 rounded-lg border border-line bg-card p-1.5">
        <div className="flex items-center gap-1">
          <span className="flex size-2.5 items-center justify-center rounded-full bg-success-solid">
            <Check className="size-2 text-white" strokeWidth={4} />
          </span>
          <span className="h-1 flex-1 rounded-full bg-muted/40" />
        </div>
        <div className="flex items-center gap-1">
          <span className="size-2.5 rounded-full border border-line bg-soft" />
          <span className="h-1 w-3/5 rounded-full bg-foreground/60" />
          <span className="ml-auto h-1.5 w-3 rounded-full bg-soft" />
        </div>
      </div>
    </div>
  );
}

export default function TemaPage() {
  const { theme, setTheme } = useTheme();

  // true hanya di browser. Mencegah salah tampil karena server belum tahu tema tersimpan.
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const [dipilih, setDipilih] = useState<string | null>(null);
  const [diterapkan, setDiterapkan] = useState<string | null>(null);

  const aktif = mounted && theme ? theme : TEMA_DEFAULT; // tema yang sedang dipakai
  const pilihan = dipilih ?? aktif; // tema yang disorot (belum tentu diterapkan)
  const bisaTerapkan = pilihan !== aktif;

  function terapkan() {
    setTheme(pilihan);
    setDipilih(null);
    setDiterapkan(daftarTema.find((t) => t.id === pilihan)?.nama ?? null);
  }

  return (
    <div className="px-5 pt-8">
      <header>
        <p className="text-sm font-medium text-muted">Kustomisasi</p>
        <h1 className="text-3xl font-extrabold tracking-tight">Tema</h1>
        <p className="mt-1 text-sm text-muted">Pilih suasana yang paling nyaman untuk matamu.</p>
      </header>

      <ul className="mt-6 flex flex-col gap-3" role="radiogroup" aria-label="Pilihan tema">
        {daftarTema.map((t) => {
          const terpilih = t.id === pilihan;
          const dipakai = t.id === aktif;

          return (
            <li key={t.id}>
              {/* data-theme membuat isi kartu memakai warna tema ini, bukan tema aktif */}
              <button
                type="button"
                data-theme={t.id}
                role="radio"
                aria-checked={terpilih}
                onClick={() => {
                  setDipilih(t.id);
                  setDiterapkan(null);
                }}
                className={`flex w-full items-center gap-4 rounded-3xl bg-card p-3 text-left text-foreground shadow-sm ring-2 transition active:scale-[0.99] ${
                  terpilih ? "ring-primary" : "ring-line"
                }`}
              >
                <MiniApp />

                <span className="flex min-w-0 flex-1 flex-col gap-1.5 self-stretch py-1">
                  <span className="flex items-start justify-between gap-2">
                    <span className="text-base font-bold leading-tight">{t.nama}</span>
                    <span
                      className={`flex size-5 shrink-0 items-center justify-center rounded-full border-2 ${
                        terpilih ? "border-primary bg-primary text-primary-foreground" : "border-line"
                      }`}
                    >
                      {terpilih && <Check className="size-3" strokeWidth={3.5} />}
                    </span>
                  </span>
                  <span className="text-xs leading-snug text-muted">{t.deskripsi}</span>

                  <span className="mt-auto flex items-center gap-2">
                    <span className="flex -space-x-1">
                      <span className="size-4 rounded-full bg-primary ring-2 ring-card" />
                      <span className="size-4 rounded-full bg-soft ring-2 ring-card" />
                      <span className="size-4 rounded-full bg-background ring-2 ring-card" />
                    </span>
                    <span className="rounded-full bg-success-soft px-2 py-0.5 text-[10px] font-bold text-success-ink">
                      {t.premium ? "Premium" : "Gratis"}
                    </span>
                    {dipakai && (
                      <span className="rounded-full bg-soft px-2 py-0.5 text-[10px] font-bold text-soft-foreground">
                        Dipakai
                      </span>
                    )}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <button
        type="button"
        onClick={terapkan}
        disabled={!bisaTerapkan}
        className="mt-6 h-12 w-full rounded-2xl bg-primary font-semibold text-primary-foreground shadow-lg shadow-primary/25 transition active:scale-[0.98] disabled:bg-soft disabled:text-muted disabled:shadow-none"
      >
        {bisaTerapkan ? "Terapkan Tema Terpilih" : "Tema ini sedang dipakai"}
      </button>

      {diterapkan && (
        <p
          role="status"
          className="mt-3 flex animate-muncul items-center justify-center gap-1.5 text-sm font-medium text-success-ink"
        >
          <CircleCheck className="size-4" /> Tema {diterapkan} diterapkan
        </p>
      )}

      <p className="mt-4 pb-4 text-center text-xs text-muted">
        Tema tersimpan di perangkat ini dan langsung berlaku di semua halaman.
      </p>
    </div>
  );
}
