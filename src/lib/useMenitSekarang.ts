import { useSyncExternalStore } from "react";
import { menitSekarangWIB } from "@/lib/waktu";

function langgan(beritahu: () => void) {
  const id = setInterval(beritahu, 30_000);
  const saatKembali = () => {
    if (document.visibilityState === "visible") beritahu();
  };
  document.addEventListener("visibilitychange", saatKembali);
  return () => {
    clearInterval(id);
    document.removeEventListener("visibilitychange", saatKembali);
  };
}

// Hanya untuk komponen client. -1 = belum diketahui
export function useMenitSekarang(): number {
  return useSyncExternalStore(langgan, () => menitSekarangWIB(), () => -1);
}