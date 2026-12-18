import React, { useDeferredValue, useMemo, useState } from 'react';
import { Pencil, Plus, Search, X } from 'lucide-react';
import {
  getAllBarang,
  getAllPemasok,
  tambahPemasok,
  ubahPemasok,
} from '../../services/db';
import { Pemasok } from '../../types/models';
import { formatRupiah } from '../../utils/format';

interface AdminBarangPageProps {
  activeTab: 'barang' | 'pemasok';
  onNavigate: (hash: string) => void;
}

export function AdminBarangPage({ activeTab, onNavigate }: AdminBarangPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const deferredQuery = useDeferredValue(searchQuery);
  const [showAllRows, setShowAllRows] = useState(false);

  // State modal form Pemasok
  const [pemasokModalOpen, setPemasokModalOpen] = useState(false);
  const [editingPemasok, setEditingPemasok] = useState<Pemasok | null>(null);
  const [namaPemasok, setNamaPemasok] = useState('');
  const [noTelepon, setNoTelepon] = useState('');
  const [alamat, setAlamat] = useState('');
  const [aktifPemasok, setAktifPemasok] = useState(true);
  const [errNamaPemasok, setErrNamaPemasok] = useState('');

  const allBarang = getAllBarang();
  const allPemasok = getAllPemasok();

  const filteredBarang = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    if (!q) return allBarang;
    return allBarang.filter(
      (b) =>
        b.kode_barang.toLowerCase().includes(q) ||
        b.nama_barang.toLowerCase().includes(q)
    );
  }, [allBarang, deferredQuery]);

  const displayedBarang = useMemo(() => {
    if (showAllRows || deferredQuery.trim().length > 0) return filteredBarang;
    return filteredBarang.slice(0, 100);
  }, [filteredBarang, showAllRows, deferredQuery]);

  const openTambahPemasok = () => {
    setEditingPemasok(null);
    setNamaPemasok('');
    setNoTelepon('');
    setAlamat('');
    setAktifPemasok(true);
    setErrNamaPemasok('');
    setPemasokModalOpen(true);
  };

  const openUbahPemasok = (p: Pemasok) => {
    setEditingPemasok(p);
    setNamaPemasok(p.nama_pemasok);
    setNoTelepon(p.no_telepon);
    setAlamat(p.alamat);
    setAktifPemasok(p.aktif);
    setErrNamaPemasok('');
    setPemasokModalOpen(true);
  };

  const handleSavePemasok = (e: React.FormEvent) => {
    e.preventDefault();
    if (!namaPemasok.trim()) {
      setErrNamaPemasok('Kolom ini wajib diisi');
      return;
    }

    if (editingPemasok) {
      const res = ubahPemasok(editingPemasok.id_pemasok, {
        nama_pemasok: namaPemasok,
        no_telepon: noTelepon,
        alamat,
        aktif: aktifPemasok,
      });
      if (!res.ok) {
        setErrNamaPemasok(res.error);
        return;
      }
    } else {
      const res = tambahPemasok({
        nama_pemasok: namaPemasok,
        no_telepon: noTelepon,
        alamat,
      });
      if (!res.ok) {
        setErrNamaPemasok(res.error);
        return;
      }
    }
    setPemasokModalOpen(false);
  };

  return (
    <div className="space-y-4">
      {/* Tab Barang | Pemasok */}
      <div className="grid grid-cols-2 gap-1 p-1 bg-slate-200/80 rounded-xl">
        <button
          type="button"
          onClick={() => onNavigate('#/admin/barang')}
          className={`min-h-[44px] rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'barang'
              ? 'bg-white text-[#1F4E79] shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Barang ({allBarang.length})
        </button>
        <button
          type="button"
          onClick={() => onNavigate('#/admin/pemasok')}
          className={`min-h-[44px] rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'pemasok'
              ? 'bg-white text-[#1F4E79] shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Pemasok ({allPemasok.length})
        </button>
      </div>

      {activeTab === 'barang' ? (
        <div className="space-y-3">
          {/* Toolbar Cari & Tambah Barang */}
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari kode atau nama barang..."
                className="w-full min-h-[44px] pl-10 pr-3.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#2E75B6]"
              />
            </div>
            <button
              type="button"
              onClick={() => onNavigate('#/admin/barang/tambah')}
              className="min-h-[44px] px-4 rounded-lg bg-[#2E75B6] hover:bg-[#245d91] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>+ Tambah Barang</span>
            </button>
          </div>

          {/* Daftar Barang */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            {displayedBarang.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">
                Tidak ada barang yang cocok dengan pencarian.
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {displayedBarang.map((item) => {
                  const isMenipis = item.aktif && item.stok <= item.stok_minimum;
                  const isNonaktif = !item.aktif;

                  return (
                    <li
                      key={item.id_barang}
                      className={`px-3.5 sm:px-4 py-3 flex items-center justify-between gap-3 ${
                        isNonaktif ? 'bg-slate-50/80 text-slate-400' : ''
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className={`text-xs font-mono-num ${
                              isNonaktif ? 'text-slate-400' : 'text-slate-500'
                            }`}
                          >
                            {item.kode_barang}
                          </span>
                          {isNonaktif && (
                            <span className="px-2 py-0.5 rounded bg-slate-200 text-slate-600 text-[11px] font-semibold">
                              Nonaktif
                            </span>
                          )}
                          {isMenipis && (
                            <span className="px-2 py-0.5 rounded bg-[#FBE5D6] text-[#C55A11] text-[11px] font-semibold">
                              Menipis
                            </span>
                          )}
                        </div>

                        <p
                          className={`mt-0.5 text-sm font-semibold truncate ${
                            isNonaktif ? 'text-slate-500' : 'text-slate-900'
                          }`}
                        >
                          {item.nama_barang}
                        </p>

                        <div className="mt-1 flex items-center gap-3 text-xs tabular-nums flex-wrap">
                          <span
                            className={
                              isNonaktif
                                ? 'text-slate-400'
                                : isMenipis
                                ? 'text-[#C55A11] font-semibold'
                                : 'text-slate-600'
                            }
                          >
                            Stok: {item.stok} {item.satuan}
                          </span>
                          <span aria-hidden="true" className="text-slate-300">
                            &middot;
                          </span>
                          <span
                            className={`font-mono-num font-medium ${
                              isNonaktif ? 'text-slate-400' : 'text-slate-800'
                            }`}
                          >
                            {formatRupiah(item.harga_jual)}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onNavigate(`#/admin/barang/ubah/${item.id_barang}`)}
                        className="min-h-[44px] px-3.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Ubah</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}

            {!showAllRows &&
              deferredQuery.trim().length === 0 &&
              filteredBarang.length > 100 && (
                <div className="p-3 border-t border-slate-100 bg-slate-50 text-center">
                  <button
                    type="button"
                    onClick={() => setShowAllRows(true)}
                    className="min-h-[44px] px-4 rounded-lg border border-slate-300 bg-white text-sm font-medium text-[#2E75B6] hover:bg-slate-50 cursor-pointer"
                  >
                    Tampilkan semua ({filteredBarang.length} barang)
                  </button>
                </div>
              )}
          </div>
        </div>
      ) : (
        /* Tab Pemasok */
        <div className="space-y-3">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={openTambahPemasok}
              className="w-full sm:w-auto min-h-[44px] px-4 rounded-lg bg-[#2E75B6] hover:bg-[#245d91] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>+ Tambah Pemasok</span>
            </button>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            {allPemasok.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">
                Belum ada pemasok terdaftar.
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {allPemasok.map((p) => {
                  const isNonaktif = !p.aktif;
                  return (
                    <li
                      key={p.id_pemasok}
                      className={`px-4 py-3.5 flex items-center justify-between gap-3 ${
                        isNonaktif ? 'bg-slate-50/80 text-slate-400' : ''
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p
                            className={`text-sm font-semibold truncate ${
                              isNonaktif ? 'text-slate-500' : 'text-slate-900'
                            }`}
                          >
                            {p.nama_pemasok}
                          </p>
                          {isNonaktif && (
                            <span className="px-2 py-0.5 rounded bg-slate-200 text-slate-600 text-[11px] font-semibold">
                              Nonaktif
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {p.no_telepon || 'Tanpa nomor telepon'}
                        </p>
                        {p.alamat && (
                          <p className="text-xs text-slate-500 mt-0.5 break-words">
                            {p.alamat}
                          </p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => openUbahPemasok(p)}
                        className="min-h-[44px] px-3.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Ubah</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* Modal Tambah / Ubah Pemasok */}
      {pemasokModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-xl border border-slate-200 overflow-hidden shadow-xl">
            <div className="px-4 py-3.5 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">
                {editingPemasok ? 'Ubah Pemasok' : 'Tambah Pemasok'}
              </h2>
              <button
                type="button"
                onClick={() => setPemasokModalOpen(false)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                aria-label="Tutup form pemasok"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSavePemasok} noValidate className="p-4 space-y-4">
              <div>
                <label
                  htmlFor="pemasok-nama"
                  className="block text-sm font-medium text-slate-700 mb-1"
                >
                  Nama pemasok <span className="text-[#C00000]">*</span>
                </label>
                <input
                  id="pemasok-nama"
                  type="text"
                  value={namaPemasok}
                  onChange={(e) => {
                    setNamaPemasok(e.target.value);
                    if (errNamaPemasok) setErrNamaPemasok('');
                  }}
                  placeholder="Contoh: UD Sumber Rejeki"
                  className={`w-full min-h-[44px] px-3 rounded-lg border text-sm focus:outline-none ${
                    errNamaPemasok
                      ? 'border-[#C00000]'
                      : 'border-slate-300 focus:border-[#2E75B6]'
                  }`}
                />
                {errNamaPemasok && (
                  <p className="mt-1 text-xs font-medium text-[#C00000]">
                    {errNamaPemasok}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="pemasok-telp"
                  className="block text-sm font-medium text-slate-700 mb-1"
                >
                  No. telepon (opsional)
                </label>
                <input
                  id="pemasok-telp"
                  type="tel"
                  value={noTelepon}
                  onChange={(e) => setNoTelepon(e.target.value)}
                  placeholder="Contoh: 081234567890"
                  className="w-full min-h-[44px] px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#2E75B6]"
                />
              </div>

              <div>
                <label
                  htmlFor="pemasok-alamat"
                  className="block text-sm font-medium text-slate-700 mb-1"
                >
                  Alamat (opsional)
                </label>
                <textarea
                  id="pemasok-alamat"
                  rows={2}
                  value={alamat}
                  onChange={(e) => setAlamat(e.target.value)}
                  placeholder="Alamat lengkap pemasok"
                  className="w-full p-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#2E75B6]"
                />
              </div>

              {editingPemasok && (
                <div className="flex items-center justify-between py-2 border-t border-slate-100">
                  <div>
                    <p className="text-sm font-medium text-slate-800">Status aktif</p>
                    <p className="text-xs text-slate-500">
                      Pemasok nonaktif tidak muncul saat input barang masuk.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={aktifPemasok}
                    onClick={() => setAktifPemasok((v) => !v)}
                    className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                      aktifPemasok ? 'bg-[#2E75B6]' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                        aktifPemasok ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              )}

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setPemasokModalOpen(false)}
                  className="flex-1 min-h-[44px] px-4 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-semibold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 min-h-[44px] px-4 rounded-lg bg-[#2E75B6] hover:bg-[#245d91] text-white text-sm font-semibold cursor-pointer"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
