import type { Metadata } from "next";
import Link from "next/link";
import HalamanDokumen, { Bagian } from "@/components/HalamanDokumen";
import { BATAS_GRATIS, HARGA, HARI_PAKET, rupiah } from "@/lib/paket";
import { EMAIL_KONTAK } from "@/lib/situs";

export const metadata: Metadata = {
  title: "Syarat Layanan — Routinely",
  description: "Aturan pemakaian aplikasi Routinely.",
};

const tautan = "font-medium text-primary underline";
const daftar = "list-disc space-y-1.5 pl-5";

export default function SyaratPage() {
  return (
    <HalamanDokumen
      judul="Syarat Layanan"
      ringkasan="Singkatnya: Routinely membantu kamu mencatat jadwal dan mengirimnya ke Google Calendar. Pakailah dengan wajar, periksa draf dari AI sebelum menyimpan, dan hubungi kami kalau ada masalah."
    >
      <Bagian judul="1. Penerimaan syarat">
        <p>
          Dengan masuk dan memakai Routinely, kamu menyetujui Syarat Layanan ini dan{" "}
          <Link href="/privasi" className={tautan}>Kebijakan Privasi</Link>. Jika tidak setuju,
          mohon jangan memakai Routinely.
        </p>
      </Bagian>

      <Bagian judul="2. Layanan Routinely">
        <p>
          Routinely adalah aplikasi pengingat jadwal dan rutinitas. Kamu bisa menulis jadwal dengan
          kalimat biasa, AI menyusunnya menjadi draf, lalu jadwal yang kamu simpan dikirim ke Google
          Calendar kamu supaya pengingatnya berbunyi di perangkat kamu.
        </p>
      </Bagian>

      <Bagian judul="3. Akun">
        <ul className={daftar}>
          <li>Kamu masuk memakai akun Google dan bertanggung jawab menjaga keamanan akun tersebut.</li>
          <li>Kamu harus berusia minimal 13 tahun untuk memakai Routinely.</li>
          <li>Satu akun hanya untuk satu orang dan tidak boleh dipindahtangankan.</li>
        </ul>
      </Bagian>

      <Bagian judul="4. Draf dari AI dan pengingat">
        <ul className={daftar}>
          <li>
            AI hanya membuat <strong>draf</strong>. Jadwal baru tersimpan setelah kamu menekan
            Simpan. Periksa judul, tanggal, jam, dan pengulangan sebelum menyimpan, karena AI bisa
            keliru.
          </li>
          <li>
            Pengingat dikirim oleh Google Calendar, bukan oleh Routinely. Kami tidak menjamin
            pengingat selalu berbunyi, misalnya jika izin kalender dicabut, perangkat mati, atau
            notifikasi Google Calendar dimatikan.
          </li>
          <li>
            Jangan mengandalkan Routinely sebagai satu-satunya pengingat untuk hal yang sangat
            penting atau darurat, seperti jadwal obat yang kritis.
          </li>
        </ul>
      </Bagian>

      <Bagian judul="5. Paket Gratis dan Pro">
        <ul className={daftar}>
          <li>Akun gratis dapat memiliki maksimal {BATAS_GRATIS} jadwal per hari.</li>
          <li>
            Pro Bulanan seharga {rupiah(HARGA.BULANAN)} berlaku {HARI_PAKET.BULANAN} hari. Pro
            Tahunan seharga {rupiah(HARGA.TAHUNAN)} berlaku {HARI_PAKET.TAHUNAN} hari.          </li>
          <li>
            Pembayaran diproses oleh Midtrans. Pro aktif setelah pembayaran lunas. Langganan{" "}
            <strong>tidak diperpanjang otomatis</strong>. Jika kamu memperpanjang saat Pro masih
            aktif, masa aktif baru ditambahkan dari tanggal berakhir yang lama.
          </li>
          <li>
            Jika pembayaran kamu berhasil tetapi Pro tidak aktif, atau ada kendala pembayaran lain,
            hubungi kami di <a href={`mailto:${EMAIL_KONTAK}`} className={tautan}>{EMAIL_KONTAK}</a>{" "}
            dengan menyertakan nomor pesanan. Kami akan meninjau setiap permintaan.
          </li>
          <li>Harga dan fitur dapat berubah. Perubahan tidak memengaruhi masa aktif Pro yang sudah dibayar.</li>
        </ul>
      </Bagian>

      <Bagian judul="6. Larangan">
        <p>Kamu dilarang:</p>
        <ul className={daftar}>
          <li>Mencoba membobol, mengganggu, atau membebani sistem Routinely secara berlebihan.</li>
          <li>Memakai fitur AI untuk membuat konten yang melanggar hukum atau menyalahgunakan layanan.</li>
          <li>Mengakses akun atau data pengguna lain tanpa izin.</li>
          <li>Memakai celah pembayaran untuk mendapatkan Pro tanpa membayar.</li>
        </ul>
        <p>Kami dapat menangguhkan atau menutup akun yang melanggar aturan ini.</p>
      </Bagian>

      <Bagian judul="7. Ketersediaan layanan">
        <p>
          Routinely disediakan &ldquo;sebagaimana adanya&rdquo;. Kami berusaha menjaga layanan tetap
          berjalan, tetapi layanan bisa terganggu karena pemeliharaan atau gangguan dari penyedia
          layanan pihak ketiga seperti Google, Vercel, Neon, atau Midtrans.
        </p>
      </Bagian>

      <Bagian judul="8. Batas tanggung jawab">
        <p>
          Sejauh diizinkan hukum, Routinely tidak bertanggung jawab atas kerugian yang timbul karena
          jadwal terlewat, pengingat tidak berbunyi, kesalahan draf AI yang tidak diperiksa, atau
          gangguan layanan pihak ketiga.
        </p>
      </Bagian>

      <Bagian judul="9. Berhenti memakai Routinely">
        <p>
          Kamu bisa berhenti kapan saja dengan mencabut akses Routinely di akun Google kamu dan
          meminta penghapusan akun seperti dijelaskan di{" "}
          <Link href="/privasi" className={tautan}>Kebijakan Privasi</Link>.
        </p>
      </Bagian>

      <Bagian judul="10. Hukum yang berlaku">
        <p>Syarat Layanan ini tunduk pada hukum Republik Indonesia.</p>
      </Bagian>

      <Bagian judul="11. Perubahan dan kontak">
        <p>
          Kami dapat memperbarui Syarat Layanan ini, dan tanggal berlaku di atas akan ikut berubah.
          Pertanyaan bisa dikirim ke{" "}
          <a href={`mailto:${EMAIL_KONTAK}`} className={tautan}>{EMAIL_KONTAK}</a>.
        </p>
      </Bagian>
    </HalamanDokumen>
  );
}
