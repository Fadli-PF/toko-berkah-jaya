import React, { useMemo, useState } from 'react';
import { SearchableBarangSelect } from '../../components/SearchableBarangSelect';
import { getAllBarang, getMutasiByBarang } from '../../services/db';
import { JenisMutasi } from '../../types/models';
import { formatSelisih, formatWaktu } from '../../utils/format';

interface AdminLaporanStokPageProps {
  onNavigate: (hash: string) => void;
}

const JENIS_LABEL: Record<JenisMutasi, string> = {
  awal: 'Awal',
  masuk: 'Masuk',
  keluar: 'Keluar',
  penyesuaian: 'Penyesuaian',
};

export function AdminLaporanStokPage({ onNavigate }: AdminLaporanStokPageProps) {
  const allBarang = getAllBarang();
  const [selectedId, setSelectedId] = useState<number | null>(
    allBarang[0]?.id_barang ?? null
  );

  const selectedBarang = useMemo(
    () => allBarang.find((b) => b.id_barang === selectedId) ?? null,
    [allBarang, selectedId]
  );

  const mutasiList = useMemo(
    () => (selectedId ? getMutasiByBarang(selectedId) : []),
    [selectedId, allBarang]
  );

  return (
    <div className="space-y-4">
      {/* Sub-tabs Laporan */}
      <div className="grid grid-cols-2 gap-1 p-1 bg-slate-200/80 rounded-xl">
        <button
          type="button"
          onClick={() => onNavigate('#/admin/laporan/penjualan')}
          className="min-h-[44px] rounded-lg text-sm font-semibold text-slate-600 hover:text-slate-900 cursor-pointer whitespace-nowrap"
        >
          Laporan Penjualan
        </button>
        <button
          type="button"
          onClick={() => onNavigate('#/admin/laporan/stok')}
          className="min-h-[44px] rounded-lg text-sm font-semibold bg-white text-[#1F4E79] shadow-sm cursor-pointer whitespace-nowrap"
        >
          Laporan Stok
        </button>
      </div>

      {/* Pemilih Barang & Stok Saat Ini */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
        <div className="sm:col-span-2">
          <label
            htmlFor="lap-stok-barang"
            className="block text-sm font-medium text-slate-700 mb-1"
          >
            Pilih barang
          </label>
          <SearchableBarangSelect
            id="lap-stok-barang"
            items={allBarang}
            value={selectedId}
            onChange={setSelectedId}
            placeholder="Cari dan pilih barang..."
          />
        </div>

        <div>
          <span className="block text-sm font-medium text-slate-700 mb-1">
            Stok saat ini
          </span>
          <div className="min-h-[44px] px-3.5 rounded-lg border border-slate-200 bg-slate-50 flex items-center text-base font-bold font-mono-num text-[#1F4E79]">
            {selectedBarang
              ? `${selectedBarang.stok} ${selectedBarang.satuan}`
              : '-'}
          </div>
        </div>
      </div>

      {/* Tabel Riwayat Mutasi */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200">
          <h2 className="text-sm font-semibold text-slate-900">
            Riwayat Mutasi Stok
          </h2>
        </div>

        {!selectedBarang ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Pilih barang terlebih dahulu untuk melihat riwayat mutasi stok.
          </div>
        ) : mutasiList.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Belum ada catatan mutasi untuk barang ini.
          </div>
        ) : (
          <>
            {/* Mobile View (< 640px) */}
            <ul className="divide-y divide-slate-100 sm:hidden">
              {mutasiList.map((m) => (
                <li key={m.id_mutasi} className="px-4 py-3 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-800">
                      {JENIS_LABEL[m.jenis]}
                    </span>
                    <span
                      className={`text-sm font-bold font-mono-num ${
                        m.jumlah < 0 ? 'text-[#C00000]' : 'text-emerald-700'
                      }`}
                    >
                      {formatSelisih(m.jumlah)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
                    <span className="tabular-nums">
                      {formatWaktu(m.waktu_mutasi)}
                    </span>
                    <span className="font-mono-num font-medium text-slate-800">
                      Stok akhir: {m.stok_akhir}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 break-words">
                    {m.alasan}
                    {m.referensi ? ` · Ref: ${m.referensi}` : ''}
                  </p>
                </li>
              ))}
            </ul>

            {/* Desktop Table (>= 640px) */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4">Tanggal</th>
                    <th className="py-3 px-4">Jenis</th>
                    <th className="py-3 px-4 text-right">Jumlah</th>
                    <th className="py-3 px-4 text-right">Stok Akhir</th>
                    <th className="py-3 px-4">Alasan</th>
                    <th className="py-3 px-4">Referensi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {mutasiList.map((m) => (
                    <tr key={m.id_mutasi} className="hover:bg-slate-50">
                      <td className="py-2.5 px-4 text-slate-600 tabular-nums whitespace-nowrap">
                        {formatWaktu(m.waktu_mutasi)}
                      </td>
                      <td className="py-2.5 px-4 font-medium text-slate-800 whitespace-nowrap">
                        {JENIS_LABEL[m.jenis]}
                      </td>
                      <td
                        className={`py-2.5 px-4 text-right font-mono-num font-semibold whitespace-nowrap ${
                          m.jumlah < 0 ? 'text-[#C00000]' : 'text-emerald-700'
                        }`}
                      >
                        {formatSelisih(m.jumlah)}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono-num font-semibold text-slate-900 whitespace-nowrap">
                        {m.stok_akhir}
                      </td>
                      <td className="py-2.5 px-4 text-slate-700">{m.alasan}</td>
                      <td className="py-2.5 px-4 font-mono-num text-xs text-slate-500 whitespace-nowrap">
                        {m.referensi || '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
