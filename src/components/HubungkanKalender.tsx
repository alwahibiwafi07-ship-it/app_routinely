"use client";

import { useState, useTransition } from "react";
import { useSearchParams } from "next/navigation";
import { CalendarCheck } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { IZIN_KALENDER } from "@/lib/situs";
import { kirimJadwalTertinggal } from "@/app/(app)/beranda/actions";

type Props = {
  email: string;
  terhubung: boolean;
  belumTerkirim: number; // jadwal yang belum ada di Google Calendar
};

export default function HubungkanKalender({ email, terhubung, belumTerkirim }: Props) {
  // "selesai" / "gagal" = baru kembali dari halaman izin Google
  const kembali = useSearchParams().get("kalender");
  const [mengalihkan, setMengalihkan] = useState(false);
  const [mengirim, mulaiKirim] = useTransition();
  const [galat, setGalat] = useState("");

  if (terhubung && belumTerkirim === 0) return null;

  const pesanKembali =
    terhubung || !kembali
      ? ""
      : kembali === "selesai"
        ? "Izin kalender belum dicentang. Coba lagi, lalu centang izin Google Calendar."
        : `Google Calendar belum terhubung. Coba lagi dan pilih akun ${email}.`;

  async function hubungkan() {
    setGalat("");
    setMengalihkan(true);
    try {
      const { error } = await authClient.linkSocial({
        provider: "google",
        scopes: [IZIN_KALENDER],
        loginHint: email,
        // consent: supaya Google selalu memberi refresh token
        additionalParams: { prompt: "consent" },
        callbackURL: "/beranda?kalender=selesai",
        errorCallbackURL: "/beranda?kalender=gagal",
      });
      if (error) throw error;
    } catch {
      setMengalihkan(false);
      setGalat("Tidak bisa terhubung ke Google. Coba lagi.");
    }
  }

  function kirim() {
    setGalat("");
    mulaiKirim(async () => {
      try {
        const { gagal } = await kirimJadwalTertinggal();
        if (gagal > 0) setGalat(`${gagal} jadwal belum terkirim.`);
      } catch {
        setGalat("Gagal mengirim jadwal. Coba lagi.");
      }
    });
  }

  const sibuk = mengalihkan || mengirim;
  const pesan = galat || pesanKembali;

  return (
    <section className="mt-3 rounded-2xl border border-line bg-card px-4 py-3 shadow-sm">
      <div className="flex items-center gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-info-soft text-info-ink">
          <CalendarCheck className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">
            {terhubung ? `${belumTerkirim} jadwal belum di kalender` : "Hubungkan Google Calendar"}
          </p>
          <p className="text-xs text-muted">
            {terhubung
              ? "Kirim sekarang supaya pengingatnya berbunyi."
              : "Supaya pengingat berbunyi di HP kamu."}
          </p>
        </div>
        <button
          type="button"
          onClick={terhubung ? kirim : hubungkan}
          disabled={sibuk}
          className="shrink-0 rounded-full bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground transition active:scale-95 disabled:opacity-60"
        >
          {sibuk ? "Sebentar..." : terhubung ? "Kirim" : "Hubungkan"}
        </button>
      </div>
      {pesan && (
        <p role="alert" className="mt-2 text-xs font-medium text-danger-ink">
          {pesan}
        </p>
      )}
    </section>
  );
}
