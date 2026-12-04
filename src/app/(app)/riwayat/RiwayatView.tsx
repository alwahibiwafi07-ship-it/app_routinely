"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, CalendarClock, History, X } from "lucide-react";
import type { ItemRiwayat } from "@/lib/tipe";

type Status = "selesai" | "ulang" | "batal";
type Filter = "semua" | Status;

// Warna dari token tema, jadi ikut berganti saat tema diganti
const statusConfig = {
  selesai: { label: "Selesai", Icon: Check, bulatan: "bg-success-soft text-success-ink", teks: "text-success-ink" },
  ulang: { label: "Jadwal Ulang", Icon: CalendarClock, bulatan: "bg-warning-soft text-warning-ink", teks: "text-warning-ink" },
  batal: { label: "Batal", Icon: X, bulatan: "bg-danger-soft text-danger-ink", teks: "text-danger-ink" },
} as const;

export default function RiwayatView({ data }: { data: ItemRiwayat[] }) {
  const [filter, setFilter] = useState<Filter>("semua");

  // Nilai turunan dari data
  const hitung = {
    selesai: data.filter((r) => r.status === "selesai").length,
    ulang: data.filter((r) => r.status === "ulang").length,
    batal: data.filter((r) => r.status === "batal").length,
  };

  const tersaring = filter === "semua" ? data : data.filter((r) => r.status === filter);
  const tanggalUnik = [...new Set(tersaring.map((r) => r.tanggal))];

  const chips: { key: Filter; label: string; jumlah: number }[] = [
    { key: "semua", label: "Semua", jumlah: data.length },
    { key: "selesai", label: "Selesai", jumlah: hitung.selesai },
    { key: "ulang", label: "Jadwal Ulang", jumlah: hitung.ulang },
    { key: "batal", label: "Batal", jumlah: hitung.batal },
  ];

  return (
    <div className="px-5 pt-8">
      {/* Header */}
      <header className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-muted">Arsip rutinitas</p>
          <h1 className="text-3xl font-extrabold tracking-tight">Riwayat</h1>
        </div>
        <Link
          href="/beranda"
          aria-label="Kembali ke Beranda"
          className="flex size-10 items-center justify-center rounded-full bg-soft text-soft-foreground"
        >
          <ArrowLeft className="size-5" />
        </Link>
      </header>

      {/* Kartu statistik */}
      <section className="mt-5 grid grid-cols-3 gap-2">
        {(Object.keys(statusConfig) as Status[]).map((s) => {
          const { label, Icon, bulatan } = statusConfig[s];
          return (
            <div key={s} className="rounded-2xl border border-line bg-card p-3 shadow-sm">
              <span className={`flex size-8 items-center justify-center rounded-full ${bulatan}`}>
                <Icon className="size-4" strokeWidth={2.5} />
              </span>
              <p className="mt-2 text-2xl font-extrabold leading-none">{hitung[s]}</p>
              <p className="mt-1 text-xs text-muted">{s === "ulang" ? "Diulang" : label}</p>
            </div>
          );
        })}
      </section>

      {/* Chip filter (bisa digeser ke samping) */}
      <div className="tanpa-scrollbar -mx-5 mt-5 flex gap-2 overflow-x-auto px-5">
        {chips.map((c) => (
          <button
            key={c.key}
            onClick={() => setFilter(c.key)}
            aria-pressed={filter === c.key}
            className={`flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition ${
              filter === c.key
                ? "bg-primary text-primary-foreground shadow-md shadow-primary/25"
                : "bg-soft text-soft-foreground"
            }`}
          >
            {c.label}
            <span
              className={`rounded-full px-1.5 text-[11px] ${
                filter === c.key ? "bg-primary-foreground/20" : "bg-card"
              }`}
            >
              {c.jumlah}
            </span>
          </button>
        ))}
      </div>

      {/* Daftar per tanggal */}
      {tanggalUnik.length === 0 && (
        <div className="mt-8 flex flex-col items-center rounded-3xl border border-dashed border-line bg-card px-6 py-10 text-center">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-soft text-primary">
            <History className="size-7" />
          </span>
          <p className="mt-3 font-semibold">Belum ada riwayat</p>
          <p className="mt-1 text-sm text-muted">
            Jadwal yang selesai, dijadwal ulang, atau dibatalkan akan tercatat di sini.
          </p>
        </div>
      )}

      {tanggalUnik.map((tgl) => (
        <section key={tgl} className="mt-6">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-muted">{tgl}</h2>
          <ul className="mt-2 divide-y divide-line overflow-hidden rounded-3xl border border-line bg-card shadow-sm">
            {tersaring
              .filter((r) => r.tanggal === tgl)
              .map((r) => {
                const { label, Icon, bulatan, teks } = statusConfig[r.status];
                return (
                  <li key={r.id} className="flex items-center gap-3 px-4 py-3.5">
                    <span className={`flex size-9 shrink-0 items-center justify-center rounded-full ${bulatan}`}>
                      <Icon className="size-4" strokeWidth={2.5} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{r.judul}</p>
                      <p className="truncate text-xs text-muted">{r.keterangan}</p>
                    </div>
                    <span className={`shrink-0 text-xs font-semibold ${teks}`}>{label}</span>
                  </li>
                );
              })}
          </ul>
        </section>
      ))}

      <div className="h-6" />
    </div>
  );
}
