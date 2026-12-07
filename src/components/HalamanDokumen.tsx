import Link from "next/link";
import { ArrowLeft, Infinity as InfinityIcon } from "lucide-react";
import { TANGGAL_BERLAKU } from "@/lib/situs";

// Kerangka halaman dokumen (Kebijakan Privasi, Syarat Layanan). Bisa dibuka tanpa login.
export default function HalamanDokumen({
  judul,
  ringkasan,
  children,
}: {
  judul: string;
  ringkasan: string;
  children: React.ReactNode;
}) {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto w-full max-w-2xl px-5 py-8">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-extrabold">
            <span className="flex size-8 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <InfinityIcon className="size-4" />
            </span>
            Routinely
          </Link>
          <Link
            href="/"
            className="flex items-center gap-1 rounded-full bg-soft px-3 py-1.5 text-xs font-semibold text-soft-foreground"
          >
            <ArrowLeft className="size-4" /> Beranda
          </Link>
        </div>

        <header className="mt-8">
          <h1 className="text-3xl font-extrabold tracking-tight">{judul}</h1>
          <p className="mt-2 text-sm text-muted">Berlaku sejak {TANGGAL_BERLAKU}</p>
          <p className="mt-4 rounded-2xl bg-soft p-4 text-sm leading-relaxed text-soft-foreground">
            {ringkasan}
          </p>
        </header>

        <article className="dokumen mt-8 space-y-8 text-[15px] leading-relaxed">{children}</article>

        <footer className="mt-12 flex flex-wrap gap-x-4 gap-y-2 border-t border-line pt-6 text-sm text-muted">
          <Link href="/privasi" className="hover:text-foreground">Kebijakan Privasi</Link>
          <Link href="/syarat" className="hover:text-foreground">Syarat Layanan</Link>
          <Link href="/login" className="hover:text-foreground">Masuk</Link>
        </footer>
      </div>
    </main>
  );
}

// Satu bagian bernomor di dalam dokumen
export function Bagian({ judul, children }: { judul: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="text-lg font-bold">{judul}</h2>
      <div className="mt-2 space-y-3 text-foreground/85">{children}</div>
    </section>
  );
}
