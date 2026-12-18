import React, { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { KATEGORI_LIST, SATUAN_LIST } from '../../data/seed';
import { getBarangById, tambahBarang, ubahBarang } from '../../services/db';
import { SesiAktif } from '../../types/models';
import { parseStrictNonNegativeInt } from '../../utils/format';

interface AdminBarangFormPageProps {
  mode: 'tambah' | 'ubah';
  idBarang?: number;
  session: SesiAktif;
  onNavigate: (hash: string) => void;
}

export function AdminBarangFormPage({
  mode,
  idBarang,
  session,
  onNavigate,
}: AdminBarangFormPageProps) {
  const existing = mode === 'ubah' && idBarang ? getBarangById(idBarang) : undefined;

  const [kodeBarang, setKodeBarang] = useState(existing?.kode_barang ?? '');
  const [namaBarang, setNamaBarang] = useState(existing?.nama_barang ?? '');
  const [kategori, setKategori] = useState(existing?.kategori ?? KATEGORI_LIST[0]);
  const [satuan, setSatuan] = useState(existing?.satuan ?? SATUAN_LIST[0]);
  const [hargaBeli, setHargaBeli] = useState(
    existing ? String(existing.harga_beli) : ''
  );
  const [hargaJual, setHargaJual] = useState(
    existing ? String(existing.harga_jual) : ''
  );
  const [stokAwal, setStokAwal] = useState('');
  const [stokMinimum, setStokMinimum] = useState(
    existing ? String(existing.stok_minimum) : ''
  );
  const [aktif, setAktif] = useState(existing?.aktif ?? true);

  const [errors, setErrors] = useState<Record<string, string>>({});

  if (mode === 'ubah' && !existing) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-6 text-center space-y-4">
        <p className="text-sm font-medium text-[#C00000]">
          Data barang tidak ditemukan.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('#/admin/barang')}
          className="min-h-[44px] px-4 rounded-lg bg-[#2E75B6] text-white text-sm font-semibold cursor-pointer"
        >
          Kembali ke Daftar Barang
        </button>
      </div>
    );
  }

  const clearError = (key: string) => {
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErr: Record<string, string> = {};

    if (!kodeBarang.trim()) nextErr.kode_barang = 'Kolom ini wajib diisi';
    if (!namaBarang.trim()) nextErr.nama_barang = 'Kolom ini wajib diisi';
    if (!kategori.trim()) nextErr.kategori = 'Kolom ini wajib diisi';
    if (!satuan.trim()) nextErr.satuan = 'Kolom ini wajib diisi';

    let parsedBeli = 0;
    if (!hargaBeli.trim()) {
      nextErr.harga_beli = 'Kolom ini wajib diisi';
    } else {
      const val = parseStrictNonNegativeInt(hargaBeli);
      if (val === null) nextErr.harga_beli = 'Nilai tidak boleh negatif';
      else parsedBeli = val;
    }

    let parsedJual = 0;
    if (!hargaJual.trim()) {
      nextErr.harga_jual = 'Kolom ini wajib diisi';
    } else {
      const val = parseStrictNonNegativeInt(hargaJual);
      if (val === null) nextErr.harga_jual = 'Nilai tidak boleh negatif';
      else parsedJual = val;
    }

    let parsedStokAwal = 0;
    if (mode === 'tambah') {
      if (!stokAwal.trim()) {
        nextErr.stok_awal = 'Kolom ini wajib diisi';
      } else {
        const val = parseStrictNonNegativeInt(stokAwal);
        if (val === null) nextErr.stok_awal = 'Nilai tidak boleh negatif';
        else parsedStokAwal = val;
      }
    }

    let parsedMin = 0;
    if (!stokMinimum.trim()) {
      nextErr.stok_minimum = 'Kolom ini wajib diisi';
    } else {
      const val = parseStrictNonNegativeInt(stokMinimum);
      if (val === null) nextErr.stok_minimum = 'Nilai tidak boleh negatif';
      else parsedMin = val;
    }

    if (Object.keys(nextErr).length > 0) {
      setErrors(nextErr);
      return;
    }

    if (mode === 'tambah') {
      const res = tambahBarang(
        {
          kode_barang: kodeBarang,
          nama_barang: namaBarang,
          kategori,
          satuan,
          harga_beli: parsedBeli,
          harga_jual: parsedJual,
          stok_awal: parsedStokAwal,
          stok_minimum: parsedMin,
        },
        session.id_pengguna
      );
      if (!res.ok) {
        setErrors({ [res.field ?? 'form']: res.error });
        return;
      }
    } else if (existing) {
      const res = ubahBarang(existing.id_barang, {
        kode_barang: kodeBarang,
        nama_barang: namaBarang,
        kategori,
        satuan,
        harga_beli: parsedBeli,
        harga_jual: parsedJual,
        stok_minimum: parsedMin,
        aktif,
      });
      if (!res.ok) {
        setErrors({ [res.field ?? 'form']: res.error });
        return;
      }
    }

    onNavigate('#/admin/barang');
  };

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={() => onNavigate('#/admin/barang')}
        className="inline-flex items-center gap-1.5 min-h-[40px] text-sm font-medium text-[#1F4E79] hover:underline cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Kembali ke Daftar Barang</span>
      </button>

      <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-6">
        <h2 className="text-base sm:text-lg font-semibold text-slate-900">
          {mode === 'tambah' ? 'Tambah Barang Baru' : 'Ubah Data Barang'}
        </h2>

        <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
          {errors.form && (
            <p className="text-sm font-medium text-[#C00000] bg-[#C00000]/10 px-3 py-2 rounded-lg">
              {errors.form}
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="brg-kode"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Kode barang
              </label>
              <input
                id="brg-kode"
                type="text"
                value={kodeBarang}
                onChange={(e) => {
                  setKodeBarang(e.target.value);
                  clearError('kode_barang');
                }}
                placeholder="Contoh: BRG-151"
                className={`w-full min-h-[44px] px-3 rounded-lg border text-sm font-mono-num focus:outline-none ${
                  errors.kode_barang
                    ? 'border-[#C00000]'
                    : 'border-slate-300 focus:border-[#2E75B6]'
                }`}
              />
              {errors.kode_barang && (
                <p className="mt-1 text-xs font-medium text-[#C00000]">
                  {errors.kode_barang}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="brg-nama"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Nama barang
              </label>
              <input
                id="brg-nama"
                type="text"
                value={namaBarang}
                onChange={(e) => {
                  setNamaBarang(e.target.value);
                  clearError('nama_barang');
                }}
                placeholder="Contoh: Kopi Tubruk 150 g"
                className={`w-full min-h-[44px] px-3 rounded-lg border text-sm focus:outline-none ${
                  errors.nama_barang
                    ? 'border-[#C00000]'
                    : 'border-slate-300 focus:border-[#2E75B6]'
                }`}
              />
              {errors.nama_barang && (
                <p className="mt-1 text-xs font-medium text-[#C00000]">
                  {errors.nama_barang}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="brg-kategori"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Kategori
              </label>
              <select
                id="brg-kategori"
                value={kategori}
                onChange={(e) => {
                  setKategori(e.target.value);
                  clearError('kategori');
                }}
                className={`w-full min-h-[44px] px-3 rounded-lg border bg-white text-sm focus:outline-none ${
                  errors.kategori
                    ? 'border-[#C00000]'
                    : 'border-slate-300 focus:border-[#2E75B6]'
                }`}
              >
                {KATEGORI_LIST.map((kat) => (
                  <option key={kat} value={kat}>
                    {kat}
                  </option>
                ))}
              </select>
              {errors.kategori && (
                <p className="mt-1 text-xs font-medium text-[#C00000]">
                  {errors.kategori}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="brg-satuan"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Satuan
              </label>
              <select
                id="brg-satuan"
                value={satuan}
                onChange={(e) => {
                  setSatuan(e.target.value);
                  clearError('satuan');
                }}
                className={`w-full min-h-[44px] px-3 rounded-lg border bg-white text-sm focus:outline-none ${
                  errors.satuan
                    ? 'border-[#C00000]'
                    : 'border-slate-300 focus:border-[#2E75B6]'
                }`}
              >
                {SATUAN_LIST.map((sat) => (
                  <option key={sat} value={sat}>
                    {sat}
                  </option>
                ))}
              </select>
              {errors.satuan && (
                <p className="mt-1 text-xs font-medium text-[#C00000]">
                  {errors.satuan}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="brg-beli"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Harga beli (Rp)
              </label>
              <input
                id="brg-beli"
                type="text"
                inputMode="numeric"
                value={hargaBeli}
                onChange={(e) => {
                  setHargaBeli(e.target.value);
                  clearError('harga_beli');
                }}
                placeholder="0"
                className={`w-full min-h-[44px] px-3 rounded-lg border text-sm font-mono-num focus:outline-none ${
                  errors.harga_beli
                    ? 'border-[#C00000]'
                    : 'border-slate-300 focus:border-[#2E75B6]'
                }`}
              />
              {errors.harga_beli && (
                <p className="mt-1 text-xs font-medium text-[#C00000]">
                  {errors.harga_beli}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="brg-jual"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Harga jual (Rp)
              </label>
              <input
                id="brg-jual"
                type="text"
                inputMode="numeric"
                value={hargaJual}
                onChange={(e) => {
                  setHargaJual(e.target.value);
                  clearError('harga_jual');
                }}
                placeholder="0"
                className={`w-full min-h-[44px] px-3 rounded-lg border text-sm font-mono-num focus:outline-none ${
                  errors.harga_jual
                    ? 'border-[#C00000]'
                    : 'border-slate-300 focus:border-[#2E75B6]'
                }`}
              />
              {errors.harga_jual && (
                <p className="mt-1 text-xs font-medium text-[#C00000]">
                  {errors.harga_jual}
                </p>
              )}
            </div>

            {mode === 'tambah' ? (
              <div>
                <label
                  htmlFor="brg-stok-awal"
                  className="block text-sm font-medium text-slate-700 mb-1"
                >
                  Stok awal
                </label>
                <input
                  id="brg-stok-awal"
                  type="text"
                  inputMode="numeric"
                  value={stokAwal}
                  onChange={(e) => {
                    setStokAwal(e.target.value);
                    clearError('stok_awal');
                  }}
                  placeholder="0"
                  className={`w-full min-h-[44px] px-3 rounded-lg border text-sm font-mono-num focus:outline-none ${
                    errors.stok_awal
                      ? 'border-[#C00000]'
                      : 'border-slate-300 focus:border-[#2E75B6]'
                  }`}
                />
                {errors.stok_awal && (
                  <p className="mt-1 text-xs font-medium text-[#C00000]">
                    {errors.stok_awal}
                  </p>
                )}
              </div>
            ) : (
              <div>
                <span className="block text-sm font-medium text-slate-700 mb-1">
                  Stok saat ini
                </span>
                <div className="min-h-[44px] px-3 rounded-lg border border-slate-200 bg-slate-50 flex items-center text-sm font-mono-num text-slate-700">
                  {existing?.stok ?? 0} {existing?.satuan}
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="brg-stok-min"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Stok minimum
              </label>
              <input
                id="brg-stok-min"
                type="text"
                inputMode="numeric"
                value={stokMinimum}
                onChange={(e) => {
                  setStokMinimum(e.target.value);
                  clearError('stok_minimum');
                }}
                placeholder="0"
                className={`w-full min-h-[44px] px-3 rounded-lg border text-sm font-mono-num focus:outline-none ${
                  errors.stok_minimum
                    ? 'border-[#C00000]'
                    : 'border-slate-300 focus:border-[#2E75B6]'
                }`}
              />
              {errors.stok_minimum && (
                <p className="mt-1 text-xs font-medium text-[#C00000]">
                  {errors.stok_minimum}
                </p>
              )}
            </div>
          </div>

          {mode === 'ubah' && (
            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <div>
                <p className="text-sm font-medium text-slate-800">Status aktif</p>
                <p className="text-xs text-slate-500">
                  Barang nonaktif tidak tampil di kasir maupun barang masuk.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={aktif}
                onClick={() => setAktif((v) => !v)}
                className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                  aktif ? 'bg-[#2E75B6]' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                    aktif ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          )}

          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('#/admin/barang')}
              className="min-h-[44px] px-5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-5 rounded-lg bg-[#2E75B6] hover:bg-[#245d91] text-white text-sm font-semibold cursor-pointer"
            >
              Simpan Barang
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
