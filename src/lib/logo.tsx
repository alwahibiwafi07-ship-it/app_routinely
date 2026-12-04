// Logo Routinely (ikon ∞ di kotak indigo) untuk ikon aplikasi. Dipakai icon.tsx dan apple-icon.tsx.

// padding = jarak ikon dari tepi (dalam persen), lebih besar untuk ikon "maskable" Android
export function LogoRoutinely({ ukuran, padding = 18, bulat = true }: { ukuran: number; padding?: number; bulat?: boolean }) {
  const garis = Math.round(ukuran * (1 - (padding * 2) / 100));
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #4f46e5 0%, #3730a3 100%)",
        borderRadius: bulat ? ukuran * 0.22 : 0,
      }}
    >
      <svg width={garis} height={garis} viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 16c5 0 7-8 12-8a4 4 0 0 1 0 8c-5 0-7-8-12-8a4 4 0 1 0 0 8" />
      </svg>
    </div>
  );
}
