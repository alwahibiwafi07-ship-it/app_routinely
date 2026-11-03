import "server-only";
import { prisma } from "@/lib/prisma";

export type InfoLangganan = {
  pro: boolean;
  berakhirISO: string | null; // masih diisi walau sudah lewat, untuk info "berakhir pada"
  paket: "BULANAN" | "TAHUNAN" | null;
};

export async function ambilLangganan(userId: string): Promise<InfoLangganan> {
  const l = await prisma.langganan.findUnique({
    where: { userId },
    select: { berakhirPada: true, paket: true },
  });
  if (!l) return { pro: false, berakhirISO: null, paket: null };
  return {
    pro: l.berakhirPada.getTime() > Date.now(),
    berakhirISO: l.berakhirPada.toISOString(),
    paket: l.paket,
  };
}

// Pro = punya langganan yang belum berakhir
export async function apakahPro(userId: string): Promise<boolean> {
  return (await ambilLangganan(userId)).pro;
}
