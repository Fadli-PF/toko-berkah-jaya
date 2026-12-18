import React, { useDeferredValue, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { getBarangAktifUntukKasir } from '../../services/db';
import { formatRupiah } from '../../utils/format';

export function KasirCekStokPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const deferredQuery = useDeferredValue(searchQuery);
  const [showAllRows, setShowAllRows] = useState(false);

  const activeItems = getBarangAktifUntukKasir();

  const filtered = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    if (!q) return activeItems;
    return activeItems.filter(
      (b) =>
        b.kode_barang.toLowerCase().includes(q) ||
        b.nama_barang.toLowerCase().includes(q)
    );
  }, [activeItems, deferredQuery]);

  const displayed = useMemo(() => {
    if (showAllRows || deferredQuery.trim().length > 0) return filtered;
    return filtered.slice(0, 100);
  }, [filtered, showAllRows, deferredQuery]);

  return (
    <div className="space-y-4">
      <div className="relative">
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

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {displayed.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Barang aktif tidak ditemukan.
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {displayed.map((item) => {
              const isMenipis = item.stok <= item.stok_minimum;
              return (
                <li
                  key={item.id_barang}
                  className="px-4 py-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono-num text-slate-500">
                        {item.kode_barang}
                      </span>
                      {isMenipis && (
                        <span className="px-2 py-0.5 rounded bg-[#FBE5D6] text-[#C55A11] text-[11px] font-semibold">
                          Menipis
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-semibold text-slate-900 truncate mt-0.5">
                      {item.nama_barang}
                    </p>
                    <p
                      className={`text-xs mt-0.5 tabular-nums ${
                        isMenipis ? 'text-[#C55A11] font-semibold' : 'text-slate-600'
                      }`}
                    >
                      Stok: {item.stok} {item.satuan}
                    </p>
                  </div>

                  <span className="text-sm font-bold font-mono-num text-[#1F4E79] shrink-0">
                    {formatRupiah(item.harga_jual)}
                  </span>
                </li>
              );
            })}
          </ul>
        )}

        {!showAllRows &&
          deferredQuery.trim().length === 0 &&
          filtered.length > 100 && (
            <div className="p-3 border-t border-slate-100 bg-slate-50 text-center">
              <button
                type="button"
                onClick={() => setShowAllRows(true)}
                className="min-h-[44px] px-4 rounded-lg border border-slate-300 bg-white text-sm font-medium text-[#2E75B6] hover:bg-slate-50 cursor-pointer"
              >
                Tampilkan semua ({filtered.length} barang)
              </button>
            </div>
          )}
      </div>
    </div>
  );
}
