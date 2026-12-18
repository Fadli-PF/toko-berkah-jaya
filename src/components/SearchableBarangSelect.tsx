import React, { useMemo, useState } from 'react';
import { ChevronDown, Search, X } from 'lucide-react';
import { Barang } from '../types/models';

interface SearchableBarangSelectProps {
  items: Barang[];
  value: number | null;
  onChange: (idBarang: number | null) => void;
  placeholder?: string;
  error?: string;
  id?: string;
}

export function SearchableBarangSelect({
  items,
  value,
  onChange,
  placeholder = 'Pilih barang...',
  error,
  id,
}: SearchableBarangSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  const selectedItem = useMemo(
    () => items.find((b) => b.id_barang === value) ?? null,
    [items, value]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items.slice(0, 60);
    const matches: Barang[] = [];
    for (let i = 0; i < items.length; i++) {
      const b = items[i];
      if (
        b.kode_barang.toLowerCase().includes(q) ||
        b.nama_barang.toLowerCase().includes(q)
      ) {
        matches.push(b);
        if (matches.length >= 60) break;
      }
    }
    return matches;
  }, [items, query]);

  return (
    <div className="relative">
      <button
        id={id}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={`w-full min-h-[44px] px-3 py-2 rounded-lg border bg-white text-left text-sm flex items-center justify-between gap-2 transition-colors cursor-pointer ${
          error
            ? 'border-[#C00000] focus:border-[#C00000]'
            : 'border-slate-300 hover:border-slate-400 focus:border-[#2E75B6]'
        }`}
      >
        <span className={`truncate ${selectedItem ? 'text-slate-900' : 'text-slate-400'}`}>
          {selectedItem
            ? `${selectedItem.kode_barang} — ${selectedItem.nama_barang}`
            : placeholder}
        </span>
        <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/40 sm:p-4">
          <div className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-xl border border-slate-200 shadow-xl flex flex-col max-h-[82dvh]">
            <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-slate-900">Pilih Barang</span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                aria-label="Tutup pilihan barang"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 border-b border-slate-100">
              <div className="relative">
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Ketik kode atau nama barang..."
                  className="w-full min-h-[44px] pl-9 pr-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#2E75B6]"
                />
              </div>
            </div>

            <div className="overflow-y-auto divide-y divide-slate-100 flex-1">
              {filtered.length === 0 ? (
                <div className="p-6 text-center text-sm text-slate-500">
                  Barang tidak ditemukan.
                </div>
              ) : (
                filtered.map((b) => {
                  const isSelected = b.id_barang === value;
                  return (
                    <button
                      key={b.id_barang}
                      type="button"
                      onClick={() => {
                        onChange(b.id_barang);
                        setOpen(false);
                        setQuery('');
                      }}
                      className={`w-full text-left px-4 py-3 min-h-[48px] flex items-center justify-between gap-3 hover:bg-slate-50 transition-colors cursor-pointer ${
                        isSelected ? 'bg-[#2E75B6]/10' : ''
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-slate-900 truncate">
                          {b.nama_barang}
                        </div>
                        <div className="text-xs text-slate-500 font-mono-num">
                          {b.kode_barang} &middot; {b.satuan}
                          {!b.aktif ? ' · Nonaktif' : ''}
                        </div>
                      </div>
                      <div className="text-xs font-medium text-slate-700 shrink-0 tabular-nums">
                        Stok: {b.stok}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
