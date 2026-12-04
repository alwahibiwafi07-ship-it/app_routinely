"use client";

import { useState } from "react";
import Link from "next/link";
import Script from "next/script";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, CircleCheck, Crown, ShieldCheck } from "lucide-react";
import {
  BATAS_GRATIS,
  HARGA,
  HEMAT_TAHUNAN,
  KEUNGGULAN_PRO,
  NAMA_PAKET,
  rupiah,
  type KodePaket,
} from "@/lib/paket";
import { buatTransaksi, periksaPembayaran } from "./actions";

type OpsiSnap = {
  onSuccess?: () => void;
  onPending?: () => void;
  onError?: () => void;
  onClose?: () => void;
};

declare global {
  interface Window {
    snap?: { pay: (token: string, opsi: OpsiSnap) => void };
  }
}

type Props = {
  pro: boolean;
  berakhirISO: string | null;
  terpakai: number; // jadwal yang muncul hari ini
  clientKey: string;
  urlSnap: string;
};

const PAKET: KodePaket[] = ["BULANAN", "TAHUNAN"];
const PER_BULAN_TAHUNAN = Math.round(HARGA.TAHUNAN / 12);

function formatTanggal(iso: string): string {
  return new Date(iso).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  });
}

export default function LanggananView({ pro, berakhirISO, terpakai, clientKey, urlSnap }: Props) {
  const router = useRouter();
  const [dipilih, setDipilih] = useState<KodePaket>("TAHUNAN");
  const [memproses, setMemproses] = useState(false);
  const [pesan, setPesan] = useState("");
  const [galat, setGalat] = useState("");

  async function bayar() {
    setGalat("");
    setPesan("");
    setMemproses(true);

    const h = await buatTransaksi(dipilih);
    if (!h.ok) {
      setGalat(h.pesan);
      setMemproses(false);
      return;
    }
    if (!window.snap) {
      setGalat("Jendela pembayaran belum siap. Tunggu sebentar lalu coba lagi.");
      setMemproses(false);
      return;
    }

    // Setelah jendela bayar berakhir (lunas, menunggu, atau ditutup), cek status ke server
    const selesai = async () => {
      const { status } = await periksaPembayaran(h.orderId);
      if (status === "PAID") setPesan("Pembayaran berhasil. Pro sudah aktif!");
      else if (status === "PENDING")
        setPesan(
          "Pembayaran belum selesai. Kalau kamu sudah membayar, Pro akan aktif otomatis dalam beberapa saat."
        );
      setMemproses(false);
      router.refresh();
    };

    window.snap.pay(h.token, {
      onSuccess: selesai,
      onPending: selesai,
      onClose: selesai,
      onError: () => {
        setGalat("Pembayaran gagal. Silakan coba lagi.");
        setMemproses(false);
      },
    });
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto w-full max-w-sm px-5 pb-12 pt-6">
        <Script src={urlSnap} data-client-key={clientKey} strategy="afterInteractive" />

        <Link
          href="/beranda"
          className="inline-flex items-center gap-1 rounded-full bg-soft px-3 py-1.5 text-xs font-semibold text-soft-foreground"
        >
          <ArrowLeft className="size-4" /> Beranda
        </Link>

        {/* Kartu utama */}
        <section className="relative mt-4 overflow-hidden rounded-3xl bg-linear-to-br from-primary to-primary-strong p-5 text-primary-foreground shadow-lg shadow-primary/25">
          <span className="pointer-events-none absolute -right-8 -top-10 size-32 rounded-full bg-primary-foreground/10" />
          <span className="flex size-11 items-center justify-center rounded-2xl bg-primary-foreground/15">
            <Crown className="size-6" />
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight">Routinely Pro</h1>
          {pro && berakhirISO ? (
            <p className="mt-1 text-sm opacity-90">
              Pro kamu aktif sampai {formatTanggal(berakhirISO)}.
            </p>
          ) : (
            <p className="mt-1 text-sm opacity-90">
              {terpakai >= BATAS_GRATIS ? "Batas harian tercapai. " : ""}
              {Math.min(terpakai, BATAS_GRATIS)} dari {BATAS_GRATIS} jadwal gratis hari ini sudah
              terpakai.
            </p>
          )}
          {!pro && (
            <div className="mt-3 h-1.5 rounded-full bg-primary-foreground/25">
              <div
                className="h-1.5 rounded-full bg-primary-foreground transition-all"
                style={{ width: `${Math.min(terpakai / BATAS_GRATIS, 1) * 100}%` }}
              />
            </div>
          )}
        </section>

        <h2 className="mt-6 text-base font-bold">{pro ? "Perpanjang paket" : "Pilih paket"}</h2>
        <div className="mt-3 grid grid-cols-2 gap-3">
          {PAKET.map((k) => {
            const aktif = dipilih === k;
            return (
              <button
                key={k}
                type="button"
                onClick={() => setDipilih(k)}
                aria-pressed={aktif}
                className={`relative overflow-hidden rounded-2xl bg-card p-4 text-left ring-2 transition active:scale-[0.98] ${
                  aktif ? "shadow-md shadow-primary/15 ring-primary" : "ring-line"
                }`}
              >
                {k === "TAHUNAN" && (
                  <span className="absolute right-0 top-0 rounded-bl-xl bg-primary px-2 py-0.5 text-[10px] font-bold text-primary-foreground">
                    Hemat {HEMAT_TAHUNAN}%
                  </span>
                )}
                <span
                  className={`flex size-5 items-center justify-center rounded-full border-2 ${
                    aktif ? "border-primary bg-primary text-primary-foreground" : "border-line"
                  }`}
                >
                  {aktif && <Check className="size-3" strokeWidth={3.5} />}
                </span>
                <p className="mt-3 text-xs font-medium text-muted">{NAMA_PAKET[k]}</p>
                <p className="mt-0.5 text-xl font-extrabold">{rupiah(HARGA[k])}</p>
                <p className="mt-0.5 text-xs text-muted">
                  {k === "TAHUNAN" ? `≈ ${rupiah(PER_BULAN_TAHUNAN)}/bulan` : "per bulan"}
                </p>
              </button>
            );
          })}
        </div>

        <ul className="mt-5 flex flex-col gap-3 rounded-2xl border border-line bg-card p-4 shadow-sm">
          {KEUNGGULAN_PRO.map((t) => (
            <li key={t} className="flex items-center gap-3 text-sm font-medium">
              <CircleCheck className="size-5 shrink-0 text-success-ink" />
              {t}
            </li>
          ))}
        </ul>

        <div className="mt-3 flex items-center justify-between rounded-2xl bg-soft px-4 py-3 text-xs">
          <span className="text-muted">Metode: QRIS / VA / E-wallet / Kartu</span>
          <span className="flex items-center gap-1 font-bold">
            <ShieldCheck className="size-4 text-success-ink" />
            Midtrans
          </span>
        </div>

        {pesan && (
          <p role="status" className="mt-4 rounded-2xl bg-success-soft px-3 py-2.5 text-xs font-medium text-success-ink">
            {pesan}
          </p>
        )}
        {galat && (
          <p role="alert" className="mt-4 text-center text-xs font-medium text-danger-ink">
            {galat}
          </p>
        )}

        <button
          type="button"
          onClick={bayar}
          disabled={memproses}
          className="mt-6 h-12 w-full rounded-2xl bg-primary font-semibold text-primary-foreground shadow-lg shadow-primary/25 transition active:scale-[0.98] disabled:opacity-60"
        >
          {memproses
            ? "Memproses..."
            : `${pro ? "Perpanjang Pro" : "Upgrade ke Pro"} • ${rupiah(HARGA[dipilih])}`}
        </button>
        <p className="mt-3 text-center text-xs text-muted">
          Pro langsung aktif setelah pembayaran lunas.
        </p>
      </div>
    </div>
  );
}
