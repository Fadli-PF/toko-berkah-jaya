import React, { useMemo, useState } from 'react';
import { SearchableBarangSelect } from '../../components/SearchableBarangSelect';
import { getAllBarang, simpanPenyesuaianStok } from '../../services/db';
import { SesiAktif } from '../../types/models';
import { formatSelisih, parseStrictNonNegativeInt } from '../../utils/format';

interface AdminPenyesuaianPageProps {
  session: SesiAktif;
}

export function AdminPenyesuaianPage({ session }: AdminPenyesuaianPageProps) {
  const allBarang = getAllBarang();
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [stokFisikRaw, setStokFisikRaw] = useState('');
  const [alasan, setAlasan] = useState('');

  const [errBarang, setErrBarang] = useState('');
  const [errStokFisik, setErrStokFisik] = useState('');
  const [errAlasan, setErrAlasan] = useState('');
  const [errSelisih, setErrSelisih] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const selectedBarang = useMemo(
    () => allBarang.find((b) => b.id_barang === selectedId) ?? null,
    [allBarang, selectedId]
  );

  const parsedFisik = parseStrictNonNegativeInt(stokFisikRaw);
  const selisih =
    selectedBarang && parsedFisik !== null
      ? parsedFisik - selectedBarang.stok
      : null;

  const handleSelectBarang = (id: number | null) => {
    setSelectedId(id);
    setErrBarang('');
    setErrSelisih('');
    setSuccessMsg('');
    setStokFisikRaw('');
    setAlasan('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrSelisih('');

    let valid = true;
    if (!selectedBarang) {
      setErrBarang('Kolom ini wajib diisi');
      valid = false;
    } else {
      setErrBarang('');
    }

    if (!stokFisikRaw.trim()) {
      setErrStokFisik('Kolom ini wajib diisi');
      valid = false;
    } else if (parsedFisik === null) {
      setErrStokFisik('Nilai tidak boleh negatif');
      valid = false;
    } else {
      setErrStokFisik('');
    }

    if (!alasan.trim()) {
      setErrAlasan('Kolom ini wajib diisi');
      valid = false;
    } else {
      setErrAlasan('');
    }

    if (!valid || !selectedBarang || parsedFisik === null) return;

    if (parsedFisik - selectedBarang.stok === 0) {
      setErrSelisih('Tidak ada selisih');
      return;
    }

    const res = simpanPenyesuaianStok(
      {
        id_barang: selectedBarang.id_barang,
        stok_fisik: parsedFisik,
        alasan,
      },
      session.id_pengguna
    );

    if (!res.ok) {
      setErrSelisih(res.error);
      return;
    }

    setSuccessMsg(
      `Penyesuaian stok ${selectedBarang.nama_barang} berhasil disimpan (Selisih ${formatSelisih(
        res.selisih
      )}, stok akhir: ${res.stokAkhir}).`
    );
    setStokFisikRaw('');
    setAlasan('');
  };

  return (
    <div className="space-y-4">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 space-y-4"
      >
        <h2 className="text-base sm:text-lg font-semibold text-slate-900">
          Penyesuaian Stok (Stok Opname)
        </h2>

        {successMsg && (
          <div
            role="status"
            className="rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 px-3.5 py-2.5 text-sm font-medium"
          >
            {successMsg}
          </div>
        )}

        <div>
          <label
            htmlFor="adj-barang"
            className="block text-sm font-medium text-slate-700 mb-1"
          >
            Pilih barang
          </label>
          <SearchableBarangSelect
            id="adj-barang"
            items={allBarang}
            value={selectedId}
            onChange={handleSelectBarang}
            placeholder="Cari dan pilih barang..."
            error={errBarang}
          />
          {errBarang && (
            <p className="mt-1 text-xs font-medium text-[#C00000]">{errBarang}</p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <span className="block text-sm font-medium text-slate-700 mb-1">
              Stok sistem
            </span>
            <div className="min-h-[44px] px-3 rounded-lg border border-slate-200 bg-slate-50 flex items-center text-sm font-mono-num font-semibold text-slate-800">
              {selectedBarang
                ? `${selectedBarang.stok} ${selectedBarang.satuan}`
                : '-'}
            </div>
          </div>

          <div>
            <label
              htmlFor="adj-fisik"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Stok fisik
            </label>
            <input
              id="adj-fisik"
              type="text"
              inputMode="numeric"
              value={stokFisikRaw}
              onChange={(e) => {
                setStokFisikRaw(e.target.value);
                if (errStokFisik) setErrStokFisik('');
                if (errSelisih) setErrSelisih('');
              }}
              placeholder="0"
              className={`w-full min-h-[44px] px-3 rounded-lg border text-sm font-mono-num focus:outline-none ${
                errStokFisik
                  ? 'border-[#C00000]'
                  : 'border-slate-300 focus:border-[#2E75B6]'
              }`}
            />
            {errStokFisik && (
              <p className="mt-1 text-xs font-medium text-[#C00000]">
                {errStokFisik}
              </p>
            )}
          </div>

          <div>
            <span className="block text-sm font-medium text-slate-700 mb-1">
              Selisih
            </span>
            <div
              className={`min-h-[44px] px-3 rounded-lg border border-slate-200 bg-slate-50 flex items-center text-sm font-mono-num font-bold ${
                selisih === null
                  ? 'text-slate-400'
                  : selisih < 0
                  ? 'text-[#C00000]'
                  : selisih > 0
                  ? 'text-emerald-700'
                  : 'text-slate-600'
              }`}
            >
              {selisih === null ? '-' : formatSelisih(selisih)}
            </div>
          </div>
        </div>

        {errSelisih && (
          <p className="text-sm font-medium text-[#C55A11] bg-[#FBE5D6] px-3 py-2 rounded-lg">
            {errSelisih}
          </p>
        )}

        <div>
          <label
            htmlFor="adj-alasan"
            className="block text-sm font-medium text-slate-700 mb-1"
          >
            Alasan penyesuaian
          </label>
          <input
            id="adj-alasan"
            type="text"
            value={alasan}
            onChange={(e) => {
              setAlasan(e.target.value);
              if (errAlasan) setErrAlasan('');
            }}
            placeholder="Contoh: Barang rusak / hilang / selisih hitung"
            className={`w-full min-h-[44px] px-3 rounded-lg border text-sm focus:outline-none ${
              errAlasan
                ? 'border-[#C00000]'
                : 'border-slate-300 focus:border-[#2E75B6]'
            }`}
          />
          {errAlasan && (
            <p className="mt-1 text-xs font-medium text-[#C00000]">
              {errAlasan}
            </p>
          )}
        </div>

        <button
          type="submit"
          className="w-full sm:w-auto min-h-[44px] px-6 rounded-lg bg-[#2E75B6] hover:bg-[#245d91] text-white text-sm font-semibold cursor-pointer"
        >
          Simpan Penyesuaian
        </button>
      </form>
    </div>
  );
}
