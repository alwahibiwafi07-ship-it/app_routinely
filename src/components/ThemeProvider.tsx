"use client";

import { useEffect } from "react";
import { ThemeProvider as NextThemes, useTheme } from "next-themes";
import { daftarTema, TEMA_DEFAULT } from "@/lib/tema";

// Samakan warna bilah browser HP dengan latar tema yang dipakai
function WarnaBilah() {
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    const tema = daftarTema.find((t) => t.id === resolvedTheme) ?? daftarTema[0];
    let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "theme-color";
      document.head.appendChild(meta);
    }
    meta.content = tema.warnaBar;
  }, [resolvedTheme]);

  return null;
}

export default function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemes
      attribute="data-theme"
      defaultTheme={TEMA_DEFAULT}
      themes={daftarTema.map((t) => t.id)}
      enableSystem={false}
      disableTransitionOnChange
    >
      <WarnaBilah />
      {children}
    </NextThemes>
  );
}
