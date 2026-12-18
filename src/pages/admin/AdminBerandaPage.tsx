import React, { useState } from 'react';
import { AlertTriangle, Database, RotateCcw } from 'lucide-react';
import { ConfirmModal } from '../../components/ConfirmModal';
import {
  getAllBarang,
  getRingkasanHariIni,
  getStokMenipis,
  isi500BarangUji,
  resetDataUji,
} from '../../services/db';
import { SesiAktif } from '../../types/models';
import { formatRupiah } from '../../utils/format';

interface AdminBerandaPageProps {
  session: SesiAktif;
}

export function AdminBerandaPage({ session }: AdminBerandaPageProps) {
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const ringkasan = getRingkasanHariIni();
  const stokMenipis = getStokMenipis();
  const totalBarang = getAllBarang().length;

  const handleIsi500 = () => {
    const res = isi500BarangUji(session.id_pengguna);
    if (res.added === 0) {
      setInfoMsg(`Jumlah barang sudah mencapai ${res.total} item.`);
    } else {
      setInfoMsg(
        `Berhasil menambahkan ${res.added} barang uji. Total barang saat ini: ${res.total}.`
      );
    }
  };

  const handleConfirmReset = async () => {
    setConfirmResetOpen(false);
    await resetDataUji();
    setInfoMsg('Data uji berhasil dikembalikan ke data awal.');
  };

  return (
    <div className="space-y-5">
      {/* Kartu Ringkasan Hari Ini */}
      <section aria-label="Ringkasan penjualan hari ini" className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5">
          <p className="text-xs sm:text-sm font-medium text-slate-500">
            Penjualan hari ini
          </p>
          <p className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#1F4E79] font-mono-num">
            {formatRupiah(ringkasan.totalPenjualan)}
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5">
          <p className="text-xs sm:text-sm font-medium text-slate-500">
            Transaksi hari ini
          </p>
          <p className="mt-1.5 text-2xl sm:text-3xl font-bold text-slate-900 font-mono-num">
            {ringkasan.jumlahTransaksi}
          </p>
        </div>
      </section>

      {/* Peringatan Stok Minimum */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-4 py-3.5 border-b border-slate-200 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <AlertTriangle className="w-4 h-4 text-[#C55A11] shrink-0" aria-hidden="true" />
            <h2 className="text-sm sm:text-base font-semibold text-slate-900 truncate">
              Peringatan stok minimum ({stokMenipis.length})
            </h2>
          </div>
          <a
            href="#/admin/barang-masuk"
            className="text-xs sm:text-sm font-medium text-[#2E75B6] hover:underline whitespace-nowrap shrink-0"
          >
            Catat Masuk
          </a>
        </div>

        {stokMenipis.length === 0 ? (
          <div className="p-6 text-center text-sm text-slate-500">
            Semua stok barang aktif berada di atas batas minimum.
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {stokMenipis.map((item) => (
              <li
                key={item.id_barang}
                className="px-4 py-3 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">
                    {item.nama_barang}
                  </p>
                  <p className="text-xs text-slate-600 mt-0.5 tabular-nums">
                    Stok {item.stok} | Minimum {item.stok_minimum}
                  </p>
                </div>
                <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-[#FBE5D6] text-[#C55A11] text-xs font-semibold whitespace-nowrap shrink-0">
                  Menipis
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Alat Bantu Pengujian (Khusus Admin) */}
      <section className="bg-white rounded-xl border border-slate-200 p-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-slate-800">
              Alat bantu pengujian
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
              Total barang terdaftar saat ini: {totalBarang}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2 mt-2 sm:mt-0">
            <button
              type="button"
              onClick={handleIsi500}
              className="min-h-[44px] px-4 rounded-lg bg-[#2E75B6] hover:bg-[#245d91] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <Database className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Isi 500 barang uji</span>
            </button>

            <button
              type="button"
              onClick={() => setConfirmResetOpen(true)}
              className="min-h-[44px] px-4 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Reset data uji</span>
            </button>
          </div>
        </div>

        {infoMsg && (
          <p className="mt-3 text-xs sm:text-sm font-medium text-[#1F4E79] bg-[#2E75B6]/10 px-3 py-2 rounded-lg">
            {infoMsg}
          </p>
        )}
      </section>

      <ConfirmModal
        open={confirmResetOpen}
        title="Reset data uji?"
        message="Semua transaksi, barang masuk, mutasi, dan perubahan barang akan dihapus dan dikembalikan ke 150 barang awal."
        confirmLabel="Reset data"
        cancelLabel="Batal"
        danger
        onConfirm={handleConfirmReset}
        onCancel={() => setConfirmResetOpen(false)}
      />
    </div>
  );
}
