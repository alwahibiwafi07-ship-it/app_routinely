import { wajibLogin } from "@/lib/sesi";
import { ambilJadwalHari } from "@/lib/jadwal";
import { ambilLangganan } from "@/lib/langganan";
import { kunciKlien, urlSnapJs } from "@/lib/midtrans";
import { hariIniWIB } from "@/lib/tanggal";
import LanggananView from "./LanggananView";
import { selesaikanPembayaranTertunda } from "@/lib/pembayaran";

export default async function LanggananPage() {
  const { user } = await wajibLogin();
  await selesaikanPembayaranTertunda(user.id);
  
  const [info, jadwalHariIni] = await Promise.all([
    ambilLangganan(user.id),
    ambilJadwalHari(user.id, hariIniWIB()),
  ]);

  return (
    <LanggananView
      pro={info.pro}
      berakhirISO={info.berakhirISO}
      terpakai={jadwalHariIni.length}
      clientKey={kunciKlien()}
      urlSnap={urlSnapJs()}
    />
  );
}
