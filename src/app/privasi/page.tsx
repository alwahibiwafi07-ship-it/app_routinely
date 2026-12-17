import type { Metadata } from "next";
import HalamanDokumen, { Bagian } from "@/components/HalamanDokumen";
import { EMAIL_KONTAK } from "@/lib/situs";

export const metadata: Metadata = {
  title: "Kebijakan Privasi — Routinely",
  description: "Bagaimana Routinely mengumpulkan, memakai, dan melindungi data kamu.",
};

const tautan = "font-medium text-primary underline";
const daftar = "list-disc space-y-1.5 pl-5";

export default function PrivasiPage() {
  return (
    <HalamanDokumen
      judul="Kebijakan Privasi"
      ringkasan="Singkatnya: Routinely hanya memakai data kamu untuk menjalankan fitur pengingat jadwal. Kami tidak menjual data, tidak memasang iklan, dan tidak memakai data Google Calendar kamu untuk melatih AI."
    >
      <Bagian judul="1. Tentang kebijakan ini">
        <p>
          Kebijakan ini menjelaskan data apa yang dikumpulkan aplikasi Routinely
          (&ldquo;kami&rdquo;), untuk apa data itu dipakai, dengan siapa data dibagikan, dan
          bagaimana kamu bisa menghapusnya. Dengan memakai Routinely, kamu menyetujui kebijakan ini.
        </p>
      </Bagian>

      <Bagian judul="2. Data yang kami kumpulkan">
        <p>
          <strong>Dari akun Google kamu:</strong>
        </p>
        <ul className={daftar}>
          <li>Saat masuk: nama, alamat email, dan foto profil, untuk membuat dan menampilkan akun kamu.</li>
          <li>
            Hanya jika kamu menekan &ldquo;Hubungkan Google Calendar&rdquo;: izin akses Google
            Calendar (<code>calendar.events</code>), untuk membuat, mengubah, dan
            menghapus acara jadwal yang kamu buat di Routinely.
          </li>
          <li>Token akses dan token penyegaran dari Google, supaya sinkronisasi kalender tetap berjalan.</li>
        </ul>
        <p>
          <strong>Data yang kamu masukkan sendiri:</strong> judul jadwal, tanggal, jam, pola
          pengulangan, status jadwal (selesai, dijadwal ulang, dibatalkan), dan pesan yang kamu ketik
          di chat AI.
        </p>
        <p>
          <strong>Data pembayaran:</strong> nomor pesanan, paket, jumlah, dan status pembayaran. Data
          kartu, rekening, atau dompet digital kamu diproses langsung oleh Midtrans dan{" "}
          <strong>tidak pernah</strong> kami simpan.
        </p>
        <p>
          <strong>Data teknis:</strong> cookie sesi untuk menjaga kamu tetap masuk, serta alamat IP
          dan jenis perangkat yang tercatat bersama sesi. Pilihan tema disimpan di perangkat kamu.
          Kami tidak memakai cookie iklan atau pelacak pihak ketiga.
        </p>
      </Bagian>

      <Bagian judul="3. Cara kami memakai data Google Calendar">
        <p>Routinely memakai akses Google Calendar hanya untuk:</p>
        <ul className={daftar}>
          <li>Menambahkan jadwal yang kamu simpan ke kalender utama kamu, termasuk pola pengulangannya.</li>
          <li>Memperbarui atau menghapus acara tersebut saat kamu mengedit, menjadwal ulang, atau menghapus jadwal di Routinely.</li>
          <li>Membuat pengingat bawaan Google Calendar berbunyi di perangkat kamu.</li>
        </ul>
        <p>
          Routinely <strong>tidak</strong> membaca, menyalin, atau menyimpan acara lain di kalender
          kamu yang tidak dibuat oleh Routinely. Data dari Google Calendar tidak dikirim ke layanan
          AI, tidak dijual, tidak dipakai untuk iklan, dan tidak dipakai untuk melatih model AI.
        </p>
        <p lang="en" className="rounded-2xl border border-line bg-card p-4 text-sm">
          Routinely&apos;s use and transfer to any other app of information received from Google APIs
          will adhere to the{" "}
          <a
            href="https://developers.google.com/terms/api-services-user-data-policy"
            className={tautan}
            target="_blank"
            rel="noopener noreferrer"
          >
            Google API Services User Data Policy
          </a>
          , including the Limited Use requirements.
        </p>
        <p className="text-sm text-muted">
          (Artinya: penggunaan dan pemindahan data yang Routinely terima dari Google API mematuhi
          Kebijakan Data Pengguna Layanan Google API, termasuk ketentuan Penggunaan Terbatas.)
        </p>
      </Bagian>

      <Bagian judul="4. Fitur AI">
        <p>
          Saat kamu mengetik jadwal di chat, teks pesan tersebut dikirim ke Google Gemini untuk diubah
          menjadi draf jadwal (judul, tanggal, jam, pengulangan). Hanya teks yang kamu ketik di chat
          yang dikirim. Data akun dan data Google Calendar kamu tidak ikut dikirim. Jangan menulis
          informasi rahasia, seperti kata sandi atau nomor kartu, di chat.
        </p>
      </Bagian>

      <Bagian judul="5. Dengan siapa data dibagikan">
        <p>Kami tidak menjual data kamu. Data hanya diproses oleh penyedia layanan yang dibutuhkan untuk menjalankan Routinely:</p>
        <ul className={daftar}>
          <li><strong>Google</strong>: login, Google Calendar, dan pemrosesan AI (Gemini).</li>
          <li><strong>Vercel</strong>: tempat aplikasi berjalan (hosting).</li>
          <li><strong>Neon</strong>: tempat database disimpan.</li>
          <li><strong>Midtrans</strong>: pemrosesan pembayaran langganan Pro.</li>
        </ul>
        <p>
          Kami juga dapat membuka data jika diwajibkan oleh hukum yang berlaku di Indonesia.
        </p>
      </Bagian>

      <Bagian judul="6. Penyimpanan dan keamanan">
        <p>
          Data dikirim melalui koneksi terenkripsi (HTTPS) dan disimpan di database yang hanya bisa
          diakses oleh sistem Routinely. Setiap pengguna hanya bisa melihat dan mengubah jadwalnya
          sendiri. Tidak ada sistem yang 100% aman, tetapi kami berusaha melindungi data kamu dengan
          wajar.
        </p>
        <p>
          Data disimpan selama akun kamu aktif. Riwayat pembayaran dapat disimpan lebih lama jika
          diperlukan untuk keperluan pembukuan dan hukum.
        </p>
      </Bagian>

      <Bagian judul="7. Hak kamu dan cara menghapus data">
        <ul className={daftar}>
          <li>
            <strong>Mencabut akses Google:</strong> buka{" "}
            <a
              href="https://myaccount.google.com/permissions"
              className={tautan}
              target="_blank"
              rel="noopener noreferrer"
            >
              myaccount.google.com/permissions
            </a>{" "}
            lalu hapus akses Routinely. Setelah itu Routinely tidak bisa lagi mengubah kalender kamu.
          </li>
          <li>
            <strong>Menghapus akun dan semua data:</strong> kirim email ke{" "}
            <a href={`mailto:${EMAIL_KONTAK}`} className={tautan}>{EMAIL_KONTAK}</a> dari alamat email
            akun kamu. Kami akan menghapus akun, jadwal, dan token Google kamu paling lambat 30 hari
            setelah permintaan diterima. Acara yang sudah ada di Google Calendar tetap milik kamu dan
            bisa kamu hapus sendiri.
          </li>
          <li>Kamu juga bisa meminta salinan atau koreksi data kamu lewat email yang sama.</li>
        </ul>
      </Bagian>

      <Bagian judul="8. Anak-anak">
        <p>
          Routinely tidak ditujukan untuk anak di bawah 13 tahun, dan kami tidak dengan sengaja
          mengumpulkan data mereka.
        </p>
      </Bagian>

      <Bagian judul="9. Perubahan kebijakan">
        <p>
          Jika kebijakan ini berubah, kami akan memperbarui tanggal berlaku di bagian atas halaman ini.
          Untuk perubahan penting, kami akan memberi tahu lewat aplikasi atau email.
        </p>
      </Bagian>

      <Bagian judul="10. Kontak">
        <p>
          Pertanyaan tentang privasi bisa dikirim ke{" "}
          <a href={`mailto:${EMAIL_KONTAK}`} className={tautan}>{EMAIL_KONTAK}</a>.
        </p>
      </Bagian>
    </HalamanDokumen>
  );
}
