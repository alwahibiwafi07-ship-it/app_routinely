"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, LayoutGrid, Palette } from "lucide-react";

const menu = [
  { href: "/kalender", label: "Kalender", Icon: CalendarDays, cocok: ["/kalender"] },
  { href: "/beranda", label: "Beranda", Icon: LayoutGrid, cocok: ["/beranda", "/riwayat"] },
  { href: "/tema", label: "Tema", Icon: Palette, cocok: ["/tema"] },
];

export default function BottomNav() {
  const pathname = usePathname(); // alamat halaman yang sedang dibuka

  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 mx-auto w-full max-w-sm border-t border-line bg-nav pb-[env(safe-area-inset-bottom)] backdrop-blur-lg">
      <ul className="flex justify-around px-2 py-2">
        {menu.map(({ href, label, Icon, cocok }) => {
          const aktif = cocok.some((p) => pathname.startsWith(p));
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={aktif ? "page" : undefined}
                className={`mx-auto flex w-fit flex-col items-center gap-1 rounded-2xl px-5 py-1.5 text-[11px] font-semibold transition-colors ${
                  aktif ? "bg-soft text-primary" : "text-muted hover:text-foreground"
                }`}
              >
                <Icon className="size-5" strokeWidth={aktif ? 2.4 : 2} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
