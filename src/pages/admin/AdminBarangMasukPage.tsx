import React, { useMemo, useState } from 'react';
import { Info, Plus, Trash2 } from 'lucide-react';
import { SearchableBarangSelect } from '../../components/SearchableBarangSelect';
import {
  getAllBarang,
  getPemasokAktif,
  getRecentBarangMasuk,
  simpanBarangMasuk,
} from '../../services/db';
import { SesiAktif } from '../../types/models';
import {
  formatTanggal,
  getLocalIsoDate,
  parseStrictPositiveInt,
} from '../../utils/format';

interface BarisMasuk {
  uid: number;
  id_barang: number | null;
  jumlahRaw: string;
}

interface AdminBarangMasukPageProps {
  session: SesiAktif;
}

export function AdminBarangMasukPage({ session }: AdminBarangMasukPageProps) {
  const pemasokAktif = getPemasokAktif();
  const barangAktif = useMemo(
    () => getAllBarang().filter((b) => b.aktif),
    [getAllBarang()]
  );
  const recentHistory = getRecentBarangMasuk(5);

  const [idPemasok, setIdPemasok] = useState<string>('');
  const [tanggal, setTanggal] = useState<string>(getLocalIsoDate());
  const [nomorNota, setNomorNota] = useState<string>('');
  const [rows, setRows] = useState<BarisMasuk[]>([
    { uid: 1, id_barang: null, jumlahRaw: '' },
  ]);
  const [nextUid, setNextUid] = useState(2);

  const [errPemasok, setErrPemasok] = useState('');
  const [errTanggal, setErrTanggal] = useState('');
  const [errList, setErrList] = useState('');
  const [rowErrors, setRowErrors] = useState<
    Record<number, { barang?: string; jumlah?: string }>
  >({});
  const [successMsg, setSuccessMsg] = useState('');

  const addRow = () => {
    setRows((prev) => [...prev, { uid: nextUid, id_barang: null, jumlahRaw: '' }]);
    setNextUid((u) => u + 1);
    setErrList('');
  };

  const removeRow = (uid: number) => {
    setRows((prev) => prev.filter((r) => r.uid !== uid));
    setRowErrors((prev) => {
      const next = { ...prev };
      delete next[uid];
      return next;
    });
  };

  const updateRow = (uid: number, patch: Partial<BarisMasuk>) => {
    setRows((prev) => prev.map((r) => (r.uid === uid ? { ...r, ...patch } : r)));
    setRowErrors((prev) => {
      if (!prev[uid]) return prev;
      const next = { ...prev };
      const copy = { ...next[uid] };
      if ('id_barang' in patch) delete copy.barang;
      if ('jumlahRaw' in patch) delete copy.jumlah;
      if (Object.keys(copy).length === 0) delete next[uid];
      else next[uid] = copy;
      return next;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg('');

    let valid = true;
    if (!idPemasok) {
      setErrPemasok('Kolom ini wajib diisi');
      valid = false;
    } else {
      setErrPemasok('');
    }

    if (!tanggal) {
      setErrTanggal('Kolom ini wajib diisi');
      valid = false;
    } else {
      setErrTanggal('');
    }

    if (rows.length === 0) {
      setErrList('Daftar barang masuk tidak boleh kosong');
      valid = false;
    } else {
      setErrList('');
    }

    const nextRowErrors: Record<number, { barang?: string; jumlah?: string }> = {};
    const validItems: Array<{ id_barang: number; jumlah: number }> = [];

    for (const row of rows) {
      const rErr: { barang?: string; jumlah?: string } = {};
      if (!row.id_barang) {
        rErr.barang = 'Kolom ini wajib diisi';
        valid = false;
      }
      const parsedQty = parseStrictPositiveInt(row.jumlahRaw);
      if (parsedQty === null) {
        rErr.jumlah = 'Jumlah harus lebih dari 0';
        valid = false;
      }
      if (rErr.barang || rErr.jumlah) {
        nextRowErrors[row.uid] = rErr;
      } else if (row.id_barang && parsedQty !== null) {
        validItems.push({ id_barang: row.id_barang, jumlah: parsedQty });
      }
    }

    setRowErrors(nextRowErrors);
    if (!valid) return;

    const res = simpanBarangMasuk(
      {
        id_pemasok: Number(idPemasok),
        tanggal,
        nomor_nota: nomorNota,
        items: validItems,
      },
      session.id_pengguna
    );

    if (!res.ok) {
      setErrList(res.error);
      return;
    }

    setSuccessMsg(
      `Barang masuk berhasil disimpan (${validItems.length} baris barang). Stok telah diperbarui.`
    );
    setIdPemasok('');
    setTanggal(getLocalIsoDate());
    setNomorNota('');
    setRows([{ uid: nextUid, id_barang: null, jumlahRaw: '' }]);
    setNextUid((u) => u + 1);
  };

  return (
    <div className="space-y-4">
      {/* Petunjuk */}
      <div className="bg-white rounded-xl border border-slate-200 px-4 py-3 flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
        <Info className="w-4 h-4 text-[#2E75B6] shrink-0 mt-0.5" aria-hidden="true" />
        <p>
          Barang belum terdaftar?{' '}
          <a
            href="#/admin/barang/tambah"
            className="font-semibold text-[#2E75B6] hover:underline"
          >
            Tambah dahulu di menu Barang.
          </a>
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 space-y-4"
      >
        <h2 className="text-base font-semibold text-slate-900">
          Catat Barang Masuk
        </h2>

        {successMsg && (
          <div
            role="status"
            className="rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 px-3.5 py-2.5 text-sm font-medium"
          >
            {successMsg}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label
              htmlFor="bm-pemasok"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Pemasok
            </label>
            <select
              id="bm-pemasok"
              value={idPemasok}
              onChange={(e) => {
                setIdPemasok(e.target.value);
                if (errPemasok) setErrPemasok('');
              }}
              className={`w-full min-h-[44px] px-3 rounded-lg border bg-white text-sm focus:outline-none ${
                errPemasok
                  ? 'border-[#C00000]'
                  : 'border-slate-300 focus:border-[#2E75B6]'
              }`}
            >
              <option value="">-- Pilih pemasok --</option>
              {pemasokAktif.map((p) => (
                <option key={p.id_pemasok} value={p.id_pemasok}>
                  {p.nama_pemasok}
                </option>
              ))}
            </select>
            {errPemasok && (
              <p className="mt-1 text-xs font-medium text-[#C00000]">
                {errPemasok}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="bm-tanggal"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Tanggal
            </label>
            <input
              id="bm-tanggal"
              type="date"
              value={tanggal}
              onChange={(e) => {
                setTanggal(e.target.value);
                if (errTanggal) setErrTanggal('');
              }}
              className={`w-full min-h-[44px] px-3 rounded-lg border bg-white text-sm focus:outline-none ${
                errTanggal
                  ? 'border-[#C00000]'
                  : 'border-slate-300 focus:border-[#2E75B6]'
              }`}
            />
            {errTanggal && (
              <p className="mt-1 text-xs font-medium text-[#C00000]">
                {errTanggal}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="bm-nota"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Nomor nota (opsional)
            </label>
            <input
              id="bm-nota"
              type="text"
              value={nomorNota}
              onChange={(e) => setNomorNota(e.target.value)}
              placeholder="Contoh: NOTA-001"
              className="w-full min-h-[44px] px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#2E75B6]"
            />
          </div>
        </div>

        {/* Daftar Barang Diterima */}
        <div className="pt-2 border-t border-slate-100 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-slate-800">
              Daftar barang diterima
            </h3>
            <button
              type="button"
              onClick={addRow}
              className="min-h-[40px] px-3 rounded-lg border border-[#2E75B6] text-[#2E75B6] hover:bg-[#2E75B6]/5 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Tambah Baris</span>
            </button>
          </div>

          {errList && (
            <p className="text-xs sm:text-sm font-medium text-[#C00000]">
              {errList}
            </p>
          )}

          {rows.length === 0 ? (
            <div className="p-4 rounded-lg bg-slate-50 border border-dashed border-slate-300 text-center text-sm text-slate-500">
              Belum ada baris barang. Klik &ldquo;Tambah Baris&rdquo; untuk menambahkan.
            </div>
          ) : (
            <div className="space-y-3">
              {rows.map((row, idx) => {
                const rErr = rowErrors[row.uid];
                return (
                  <div
                    key={row.uid}
                    className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-2.5 sm:space-y-0 sm:grid sm:grid-cols-12 sm:gap-3 sm:items-start"
                  >
                    <div className="sm:col-span-7">
                      <label className="block text-xs font-medium text-slate-600 mb-1">
                        Barang #{idx + 1}
                      </label>
                      <SearchableBarangSelect
                        items={barangAktif}
                        value={row.id_barang}
                        onChange={(id) => updateRow(row.uid, { id_barang: id })}
                        placeholder="Pilih barang aktif..."
                        error={rErr?.barang}
                      />
                      {rErr?.barang && (
                        <p className="mt-1 text-xs font-medium text-[#C00000]">
                          {rErr.barang}
                        </p>
                      )}
                    </div>

                    <div className="sm:col-span-3">
                      <label
                        htmlFor={`bm-qty-${row.uid}`}
                        className="block text-xs font-medium text-slate-600 mb-1"
                      >
                        Jumlah masuk
                      </label>
                      <input
                        id={`bm-qty-${row.uid}`}
                        type="text"
                        inputMode="numeric"
                        value={row.jumlahRaw}
                        onChange={(e) =>
                          updateRow(row.uid, { jumlahRaw: e.target.value })
                        }
                        placeholder="0"
                        className={`w-full min-h-[44px] px-3 rounded-lg border bg-white text-sm font-mono-num focus:outline-none ${
                          rErr?.jumlah
                            ? 'border-[#C00000]'
                            : 'border-slate-300 focus:border-[#2E75B6]'
                        }`}
                      />
                      {rErr?.jumlah && (
                        <p className="mt-1 text-xs font-medium text-[#C00000]">
                          {rErr.jumlah}
                        </p>
                      )}
                    </div>

                    <div className="sm:col-span-2 sm:pt-5 flex justify-end">
                      <button
                        type="button"
                        onClick={() => removeRow(row.uid)}
                        className="min-h-[44px] px-3 rounded-lg border border-slate-300 bg-white hover:bg-[#C00000]/5 text-[#C00000] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                        aria-label={`Hapus baris ${idx + 1}`}
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                        <span>Hapus</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="pt-2">
          <button
            type="submit"
            className="w-full sm:w-auto min-h-[44px] px-6 rounded-lg bg-[#2E75B6] hover:bg-[#245d91] text-white text-sm font-semibold cursor-pointer"
          >
            Simpan Barang Masuk
          </button>
        </div>
      </form>

      {/* Riwayat Terbaru Barang Masuk */}
      {recentHistory.length > 0 && (
        <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200">
            <h3 className="text-sm font-semibold text-slate-900">
              Riwayat Barang Masuk Terbaru
            </h3>
          </div>
          <ul className="divide-y divide-slate-100">
            {recentHistory.map((h) => (
              <li
                key={h.id_barang_masuk}
                className="px-4 py-3 flex items-center justify-between gap-3 text-sm"
              >
                <div className="min-w-0">
                  <p className="font-medium text-slate-900 truncate">
                    {h.nama_pemasok}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {formatTanggal(h.tanggal)}
                    {h.nomor_nota ? ` · Nota: ${h.nomor_nota}` : ''}
                  </p>
                </div>
                <span className="text-xs font-semibold text-[#1F4E79] whitespace-nowrap shrink-0 tabular-nums">
                  {h.total_item} item (+{h.total_qty})
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
