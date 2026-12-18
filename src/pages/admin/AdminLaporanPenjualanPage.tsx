import React, { useMemo, useState } from 'react';
import { X } from 'lucide-react';
import {
  getAllPengguna,
  getDetailTransaksi,
  getLaporanPenjualan,
} from '../../services/db';
import { Transaksi } from '../../types/models';
import {
  formatRupiah,
  formatWaktu,
  getLocalIsoDate,
} from '../../utils/format';

interface AdminLaporanPenjualanPageProps {
  onNavigate: (hash: string) => void;
}

export function AdminLaporanPenjualanPage({
  onNavigate,
}: AdminLaporanPenjualanPageProps) {
  const today = getLocalIsoDate();
  const [dariTanggal, setDariTanggal] = useState(today);
  const [sampaiTanggal, setSampaiTanggal] = useState(today);
  const [appliedDari, setAppliedDari] = useState(today);
  const [appliedSampai, setAppliedSampai] = useState(today);
  const [selectedTrx, setSelectedTrx] = useState<Transaksi | null>(null);

  const users = getAllPengguna();
  const userNameMap = useMemo(() => {
    const m = new Map<number, string>();
    users.forEach((u) => m.set(u.id_pengguna, u.nama_lengkap));
    return m;
  }, [users]);

  const laporan = getLaporanPenjualan(appliedDari, appliedSampai);
  const selectedDetails = useMemo(
    () => (selectedTrx ? getDetailTransaksi(selectedTrx.id_transaksi) : []),
    [selectedTrx]
  );

  const handleTampilkan = (e: React.FormEvent) => {
    e.preventDefault();
    setAppliedDari(dariTanggal);
    setAppliedSampai(sampaiTanggal);
  };

  return (
    <div className="space-y-4">
      {/* Sub-tabs Laporan */}
      <div className="grid grid-cols-2 gap-1 p-1 bg-slate-200/80 rounded-xl">
        <button
          type="button"
          onClick={() => onNavigate('#/admin/laporan/penjualan')}
          className="min-h-[44px] rounded-lg text-sm font-semibold bg-white text-[#1F4E79] shadow-sm cursor-pointer whitespace-nowrap"
        >
          Laporan Penjualan
        </button>
        <button
          type="button"
          onClick={() => onNavigate('#/admin/laporan/stok')}
          className="min-h-[44px] rounded-lg text-sm font-semibold text-slate-600 hover:text-slate-900 cursor-pointer whitespace-nowrap"
        >
          Laporan Stok
        </button>
      </div>

      {/* Filter Tanggal */}
      <form
        onSubmit={handleTampilkan}
        className="bg-white rounded-xl border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 items-end"
      >
        <div>
          <label
            htmlFor="lap-dari"
            className="block text-xs font-medium text-slate-700 mb-1"
          >
            Dari tanggal
          </label>
          <input
            id="lap-dari"
            type="date"
            value={dariTanggal}
            onChange={(e) => setDariTanggal(e.target.value)}
            className="w-full min-h-[44px] px-3 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:border-[#2E75B6]"
          />
        </div>
        <div>
          <label
            htmlFor="lap-sampai"
            className="block text-xs font-medium text-slate-700 mb-1"
          >
            Sampai tanggal
          </label>
          <input
            id="lap-sampai"
            type="date"
            value={sampaiTanggal}
            onChange={(e) => setSampaiTanggal(e.target.value)}
            className="w-full min-h-[44px] px-3 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:border-[#2E75B6]"
          />
        </div>
        <button
          type="submit"
          className="w-full min-h-[44px] px-4 rounded-lg bg-[#2E75B6] hover:bg-[#245d91] text-white text-sm font-semibold cursor-pointer"
        >
          Tampilkan
        </button>
      </form>

      {/* Ringkasan */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <p className="text-xs sm:text-sm font-medium text-slate-500">
            Total penjualan
          </p>
          <p className="mt-1 text-2xl font-bold text-[#1F4E79] font-mono-num">
            {formatRupiah(laporan.totalPenjualan)}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <p className="text-xs sm:text-sm font-medium text-slate-500">
            Jumlah transaksi
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900 font-mono-num">
            {laporan.jumlahTransaksi}
          </p>
        </div>
      </div>

      {/* Daftar / Tabel Transaksi */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {laporan.daftar.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Tidak ada transaksi pada rentang tanggal ini.
          </div>
        ) : (
          <>
            {/* Mobile List (< 640px) */}
            <ul className="divide-y divide-slate-100 sm:hidden">
              {laporan.daftar.map((t) => (
                <li key={t.id_transaksi}>
                  <button
                    type="button"
                    onClick={() => setSelectedTrx(t)}
                    className="w-full text-left px-4 py-3 hover:bg-slate-50 flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#1F4E79] font-mono-num truncate">
                        {t.nomor_transaksi}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {formatWaktu(t.waktu_transaksi)} &middot;{' '}
                        {userNameMap.get(t.id_pengguna) ?? 'Kasir'}
                      </p>
                    </div>
                    <span className="text-sm font-bold text-slate-900 font-mono-num shrink-0">
                      {formatRupiah(t.total)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>

            {/* Desktop Table (>= 640px) */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4">Nomor Transaksi</th>
                    <th className="py-3 px-4">Waktu</th>
                    <th className="py-3 px-4">Kasir</th>
                    <th className="py-3 px-4 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {laporan.daftar.map((t) => (
                    <tr
                      key={t.id_transaksi}
                      onClick={() => setSelectedTrx(t)}
                      className="hover:bg-slate-50 cursor-pointer transition-colors"
                    >
                      <td className="py-3 px-4 font-mono-num font-semibold text-[#1F4E79]">
                        {t.nomor_transaksi}
                      </td>
                      <td className="py-3 px-4 text-slate-600 tabular-nums">
                        {formatWaktu(t.waktu_transaksi)}
                      </td>
                      <td className="py-3 px-4 text-slate-700">
                        {userNameMap.get(t.id_pengguna) ?? 'Kasir'}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-num font-semibold text-slate-900">
                        {formatRupiah(t.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Modal Rincian Transaksi */}
      {selectedTrx && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full sm:max-w-lg bg-white rounded-t-2xl sm:rounded-xl border border-slate-200 overflow-hidden shadow-xl max-h-[85dvh] flex flex-col">
            <div className="px-4 py-3.5 border-b border-slate-200 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h3 className="text-base font-semibold text-slate-900 font-mono-num truncate">
                  {selectedTrx.nomor_transaksi}
                </h3>
                <p className="text-xs text-slate-500">
                  {formatWaktu(selectedTrx.waktu_transaksi)} &middot;{' '}
                  {userNameMap.get(selectedTrx.id_pengguna) ?? 'Kasir'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTrx(null)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                aria-label="Tutup rincian transaksi"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto space-y-4">
              <ul className="divide-y divide-slate-100">
                {selectedDetails.map((d) => (
                  <li
                    key={d.id_detail_transaksi}
                    className="py-2.5 flex items-start justify-between gap-3 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-slate-900">
                        {d.nama_barang}
                      </p>
                      <p className="text-xs text-slate-500 font-mono-num mt-0.5">
                        {d.jumlah} {d.satuan} &times; {formatRupiah(d.harga_satuan)}
                      </p>
                    </div>
                    <span className="font-mono-num font-semibold text-slate-900 shrink-0">
                      {formatRupiah(d.subtotal)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="border-t border-slate-200 pt-3 space-y-1.5 text-sm">
                <div className="flex justify-between font-bold text-slate-900">
                  <span>Total</span>
                  <span className="font-mono-num">
                    {formatRupiah(selectedTrx.total)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Uang diterima</span>
                  <span className="font-mono-num">
                    {formatRupiah(selectedTrx.uang_diterima)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Kembalian</span>
                  <span className="font-mono-num">
                    {formatRupiah(selectedTrx.kembalian)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
