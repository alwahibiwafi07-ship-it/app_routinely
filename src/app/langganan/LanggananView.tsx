"use client";

import { useState } from "react";
import Link from "next/link";
import Script from "next/script";
import { useRouter } from "next/navigation";
import { CircleCheck, Crown, ShieldCheck } from "lucide-react";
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
    <div className="px-5 pb-28 pt-8">
      <Script src={urlSnap} data-client-key={clientKey} strategy="afterInteractive" />

      <header>
        <p className="text-sm text-muted">Routinely</p>
        <h1 className="flex items-center gap-2 text-3xl font-bold">
          Pro <Crown className="size-6 text-primary" />
        </h1>
      </header>

      {pro && berakhirISO ? (
        <section className="mt-5 rounded-2xl bg-soft p-4">
          <p className="text-sm font-semibold text-primary">Pro kamu aktif</p>
          <p className="text-xs text-muted">Berlaku sampai {formatTanggal(berakhirISO)}.</p>
        </section>
      ) : (
        <section className="mt-5 flex items-center gap-3 rounded-2xl bg-soft p-4">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Crown className="size-4" />
          </span>
          <div>
            <p className="text-sm font-semibold text-primary">
              {terpakai >= BATAS_GRATIS ? "Batas harian tercapai" : "Akun gratis"}
            </p>
            <p className="text-xs text-muted">
              {terpakai} dari {BATAS_GRATIS} jadwal gratis hari ini telah digunakan.
            </p>
          </div>
        </section>
      )}

      <div className="mt-5 grid grid-cols-2 gap-3">
        {PAKET.map((k) => {
          const aktif = dipilih === k;
          return (
            <button
              key={k}
              type="button"
              onClick={() => setDipilih(k)}
              aria-pressed={aktif}
              className={`relative rounded-2xl p-4 text-left transition ${
                aktif
                  ? "border-2 border-primary bg-card shadow-md"
                  : "border-2 border-transparent bg-soft"
              }`}
            >
              {k === "TAHUNAN" && (
                <span className="absolute right-0 top-0 rounded-bl-lg rounded-tr-2xl bg-primary px-2 py-0.5 text-[10px] font-bold text-primary-foreground">
                  Hemat {HEMAT_TAHUNAN}%
                </span>
              )}
              <p className="text-xs text-muted">{NAMA_PAKET[k]}</p>
              <p className="mt-1 text-lg font-bold">{rupiah(HARGA[k])}</p>
              <p className="mt-1 text-xs text-muted">
                {k === "TAHUNAN" ? `≈ ${rupiah(PER_BULAN_TAHUNAN)}/bulan` : "per bulan"}
              </p>
            </button>
          );
        })}
      </div>

      <ul className="mt-5 flex flex-col gap-3">
        {KEUNGGULAN_PRO.map((t) => (
          <li key={t} className="flex items-center gap-3 text-sm">
            <CircleCheck className="size-5 shrink-0 text-emerald-600" />
            {t}
          </li>
        ))}
      </ul>

      <div className="mt-5 flex items-center justify-between rounded-xl bg-soft px-4 py-3 text-xs">
        <span className="text-muted">Metode: QRIS / VA / E-wallet / Kartu</span>
        <span className="flex items-center gap-1 font-bold">
          <ShieldCheck className="size-4 text-emerald-600" />
          Midtrans
        </span>
      </div>

      {pesan && (
        <p role="status" className="mt-4 rounded-xl bg-soft px-3 py-2.5 text-xs">
          {pesan}
        </p>
      )}
      {galat && (
        <p role="alert" className="mt-4 text-center text-xs font-medium text-red-500">
          {galat}
        </p>
      )}

      <div className="mt-6 flex flex-col items-center gap-3">
        <button
          type="button"
          onClick={bayar}
          disabled={memproses}
          className="h-12 w-full rounded-xl bg-primary font-semibold text-primary-foreground shadow-lg shadow-primary/30 transition active:scale-[0.98] disabled:opacity-60"
        >
          {memproses ? "Memproses..." : pro ? "Perpanjang Pro" : "Upgrade ke Pro"}
        </button>
        <Link href="/beranda" className="text-sm text-muted">
          Kembali ke Beranda
        </Link>
      </div>
    </div>
  );
}
