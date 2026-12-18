import React, { useDeferredValue, useMemo, useState } from 'react';
import { CheckCircle2, Plus, Search, Trash2 } from 'lucide-react';
import {
  getBarangAktifUntukKasir,
  KasirBarangView,
  simpanTransaksi,
} from '../../services/db';
import { SesiAktif, Transaksi } from '../../types/models';
import {
  formatRupiah,
  formatWaktu,
  parseStrictNonNegativeInt,
  parseStrictPositiveInt,
} from '../../utils/format';

interface CartItem {
  id_barang: number;
  kode_barang: string;
  nama_barang: string;
  satuan: string;
  harga_satuan: number;
  stok_tersedia: number;
  jumlah: number;
}

interface RingkasanSukses {
  transaksi: Transaksi;
  rincian: Array<{
    nama_barang: string;
    satuan: string;
    jumlah: number;
    harga_satuan: number;
    subtotal: number;
  }>;
}

interface KasirTransaksiPageProps {
  session: SesiAktif;
}

export function KasirTransaksiPage({ session }: KasirTransaksiPageProps) {
  const activeItems = getBarangAktifUntukKasir();

  const [searchQuery, setSearchQuery] = useState('');
  const deferredQuery = useDeferredValue(searchQuery);
  const [selectedBarang, setSelectedBarang] = useState<KasirBarangView | null>(
    null
  );
  const [qtyRaw, setQtyRaw] = useState('1');
  const [errAdd, setErrAdd] = useState('');

  const [cart, setCart] = useState<CartItem[]>([]);
  const [uangDiterimaRaw, setUangDiterimaRaw] = useState('');
  const [errSimpan, setErrSimpan] = useState('');
  const [errUang, setErrUang] = useState('');
  const [ringkasan, setRingkasan] = useState<RingkasanSukses | null>(null);

  const searchResults = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    if (!q) return activeItems.slice(0, 20);
    const out: KasirBarangView[] = [];
    for (let i = 0; i < activeItems.length; i++) {
      const b = activeItems[i];
      if (
        b.kode_barang.toLowerCase().includes(q) ||
        b.nama_barang.toLowerCase().includes(q)
      ) {
        out.push(b);
        if (out.length >= 30) break;
      }
    }
    return out;
  }, [activeItems, deferredQuery]);

  const total = useMemo(
    () => cart.reduce((sum, item) => sum + item.harga_satuan * item.jumlah, 0),
    [cart]
  );

  const parsedUang = parseStrictNonNegativeInt(uangDiterimaRaw);
  const kembalian =
    parsedUang !== null && parsedUang >= total ? parsedUang - total : null;

  const handleSelectItem = (item: KasirBarangView) => {
    setSelectedBarang(item);
    setQtyRaw('1');
    setErrAdd('');
    setErrSimpan('');
  };

  const handleAddToCart = (e: React.FormEvent) => {
    e.preventDefault();
    setErrAdd('');
    setErrSimpan('');

    if (!selectedBarang) {
      setErrAdd('Pilih barang terlebih dahulu');
      return;
    }

    const qty = parseStrictPositiveInt(qtyRaw);
    if (qty === null) {
      setErrAdd('Jumlah harus lebih dari 0');
      return;
    }

    // Read latest stock snapshot
    const latest = activeItems.find((b) => b.id_barang === selectedBarang.id_barang);
    const stokTersedia = latest ? latest.stok : selectedBarang.stok;
    const existing = cart.find((c) => c.id_barang === selectedBarang.id_barang);
    const totalAfterAdd = (existing?.jumlah ?? 0) + qty;

    if (totalAfterAdd > stokTersedia) {
      setErrAdd(`Jumlah melebihi stok. Stok tersedia: ${stokTersedia}`);
      return;
    }

    setCart((prev) => {
      if (existing) {
        return prev.map((c) =>
          c.id_barang === selectedBarang.id_barang
            ? { ...c, jumlah: c.jumlah + qty, stok_tersedia: stokTersedia }
            : c
        );
      }
      return [
        ...prev,
        {
          id_barang: selectedBarang.id_barang,
          kode_barang: selectedBarang.kode_barang,
          nama_barang: selectedBarang.nama_barang,
          satuan: selectedBarang.satuan,
          harga_satuan: selectedBarang.harga_jual,
          stok_tersedia: stokTersedia,
          jumlah: qty,
        },
      ];
    });

    setQtyRaw('1');
    setSelectedBarang(null);
    setSearchQuery('');
  };

  const handleRemoveCartItem = (idBarang: number) => {
    setCart((prev) => prev.filter((c) => c.id_barang !== idBarang));
    setErrSimpan('');
    setErrUang('');
  };

  const handleBatal = () => {
    setCart([]);
    setSelectedBarang(null);
    setQtyRaw('1');
    setUangDiterimaRaw('');
    setErrAdd('');
    setErrSimpan('');
    setErrUang('');
  };

  const handleSimpanTransaksi = () => {
    setErrSimpan('');
    setErrUang('');

    if (cart.length === 0) {
      setErrSimpan('Daftar belanja kosong');
      return;
    }

    if (parsedUang === null || parsedUang < total) {
      setErrUang('Uang diterima kurang dari total');
      return;
    }

    const res = simpanTransaksi(
      {
        items: cart.map((c) => ({ id_barang: c.id_barang, jumlah: c.jumlah })),
        uang_diterima: parsedUang,
      },
      session.id_pengguna
    );

    if (!res.ok) {
      setErrSimpan(res.error);
      return;
    }

    setRingkasan({
      transaksi: res.transaksi,
      rincian: res.rincian,
    });
    setCart([]);
    setSelectedBarang(null);
    setQtyRaw('1');
    setUangDiterimaRaw('');
    setSearchQuery('');
  };

  const handleTransaksiBaru = () => {
    setRingkasan(null);
    handleBatal();
  };

  if (ringkasan) {
    return (
      <div className="max-w-lg mx-auto bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="px-5 py-4 bg-emerald-50 border-b border-emerald-200 flex items-center gap-3">
          <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0" aria-hidden="true" />
          <div>
            <h2 className="text-base font-bold text-emerald-900">
              Transaksi Berhasil Disimpan
            </h2>
            <p className="text-xs font-mono-num text-emerald-800 mt-0.5">
              {ringkasan.transaksi.nomor_transaksi}
            </p>
          </div>
        </div>

        <div className="p-5 space-y-4">
          <div className="text-xs text-slate-600 flex flex-wrap justify-between gap-2 pb-3 border-b border-slate-100">
            <span>Waktu: {formatWaktu(ringkasan.transaksi.waktu_transaksi)}</span>
            <span>Kasir: {session.nama_lengkap}</span>
          </div>

          <ul className="divide-y divide-slate-100">
            {ringkasan.rincian.map((item, idx) => (
              <li
                key={idx}
                className="py-2 flex items-start justify-between gap-3 text-sm"
              >
                <div className="min-w-0">
                  <p className="font-medium text-slate-900">{item.nama_barang}</p>
                  <p className="text-xs text-slate-500 font-mono-num">
                    {item.jumlah} {item.satuan} &times; {formatRupiah(item.harga_satuan)}
                  </p>
                </div>
                <span className="font-mono-num font-semibold text-slate-900 shrink-0">
                  {formatRupiah(item.subtotal)}
                </span>
              </li>
            ))}
          </ul>

          <div className="border-t border-slate-200 pt-3 space-y-1.5 text-sm">
            <div className="flex justify-between font-bold text-slate-900 text-base">
              <span>Total</span>
              <span className="font-mono-num">
                {formatRupiah(ringkasan.transaksi.total)}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Uang diterima</span>
              <span className="font-mono-num">
                {formatRupiah(ringkasan.transaksi.uang_diterima)}
              </span>
            </div>
            <div className="flex justify-between font-bold text-[#1F4E79] text-base">
              <span>Kembalian</span>
              <span className="font-mono-num">
                {formatRupiah(ringkasan.transaksi.kembalian)}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleTransaksiBaru}
            className="w-full min-h-[44px] px-4 rounded-lg bg-[#2E75B6] hover:bg-[#245d91] text-white text-sm font-semibold cursor-pointer"
          >
            Transaksi Baru
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      {/* Kolom Kiri: Cari & Pilih Barang */}
      <div className="lg:col-span-7 space-y-4">
        <section className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
          <h2 className="text-sm sm:text-base font-semibold text-slate-900">
            Cari Barang
          </h2>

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
              className="w-full min-h-[44px] pl-10 pr-3.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-[#2E75B6]"
            />
          </div>

          {/* Daftar Hasil Pencarian Barang Aktif */}
          <div className="max-h-60 overflow-y-auto border border-slate-200 rounded-lg divide-y divide-slate-100">
            {searchResults.length === 0 ? (
              <div className="p-4 text-center text-sm text-slate-500">
                Barang aktif tidak ditemukan.
              </div>
            ) : (
              searchResults.map((item) => {
                const isSelected = selectedBarang?.id_barang === item.id_barang;
                return (
                  <button
                    key={item.id_barang}
                    type="button"
                    onClick={() => handleSelectItem(item)}
                    className={`w-full text-left px-3.5 py-2.5 min-h-[48px] flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#2E75B6]/10'
                        : 'hover:bg-slate-50 bg-white'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate">
                        {item.nama_barang}
                      </p>
                      <p className="text-xs text-slate-500 font-mono-num">
                        {item.kode_barang} &middot; Stok: {item.stok} {item.satuan}
                      </p>
                    </div>
                    <span className="text-sm font-semibold font-mono-num text-[#1F4E79] shrink-0">
                      {formatRupiah(item.harga_jual)}
                    </span>
                  </button>
                );
              })
            )}
          </div>

          {/* Panel Tambah Jumlah */}
          <form
            onSubmit={handleAddToCart}
            noValidate
            className="pt-2 border-t border-slate-100 space-y-2"
          >
            {selectedBarang && (
              <div className="text-xs sm:text-sm bg-slate-50 px-3 py-2 rounded-lg border border-slate-200 flex items-center justify-between gap-2">
                <span className="font-medium text-slate-800 truncate">
                  {selectedBarang.nama_barang}
                </span>
                <span className="font-mono-num text-xs text-slate-600 shrink-0">
                  Stok: {selectedBarang.stok}
                </span>
              </div>
            )}

            <div className="flex gap-2 items-start">
              <div className="w-28 shrink-0">
                <label
                  htmlFor="kasir-qty"
                  className="block text-xs font-medium text-slate-600 mb-1"
                >
                  Jumlah
                </label>
                <input
                  id="kasir-qty"
                  type="text"
                  inputMode="numeric"
                  value={qtyRaw}
                  onChange={(e) => {
                    setQtyRaw(e.target.value);
                    if (errAdd) setErrAdd('');
                  }}
                  className={`w-full min-h-[44px] px-3 rounded-lg border text-sm font-mono-num focus:outline-none ${
                    errAdd
                      ? 'border-[#C00000]'
                      : 'border-slate-300 focus:border-[#2E75B6]'
                  }`}
                />
              </div>

              <div className="flex-1 pt-5">
                <button
                  type="submit"
                  className="w-full min-h-[44px] px-4 rounded-lg bg-[#2E75B6] hover:bg-[#245d91] text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>Tambah</span>
                </button>
              </div>
            </div>

            {errAdd && (
              <p className="text-xs sm:text-sm font-medium text-[#C00000]">
                {errAdd}
              </p>
            )}
          </form>
        </section>
      </div>

      {/* Kolom Kanan: Daftar Belanja & Pembayaran Tunai */}
      <div className="lg:col-span-5 space-y-4">
        <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-sm sm:text-base font-semibold text-slate-900">
              Daftar Belanja ({cart.length})
            </h2>
          </div>

          {cart.length === 0 ? (
            <div className="p-6 text-center text-sm text-slate-500">
              Belum ada barang di daftar belanja.
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {cart.map((item) => (
                <li
                  key={item.id_barang}
                  className="px-4 py-3 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-slate-900 truncate">
                      {item.nama_barang}
                    </p>
                    <p className="text-xs text-slate-500 font-mono-num mt-0.5">
                      {item.jumlah} &times; {formatRupiah(item.harga_satuan)} ={' '}
                      <span className="font-semibold text-slate-800">
                        {formatRupiah(item.jumlah * item.harga_satuan)}
                      </span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveCartItem(item.id_barang)}
                    className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-[#C00000] hover:bg-[#C00000]/10 shrink-0 cursor-pointer"
                    aria-label={`Hapus ${item.nama_barang}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}

          {/* Ringkasan Bayar Tunai */}
          <div className="p-4 border-t border-slate-200 bg-slate-50/70 space-y-3.5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-700">Total</span>
              <span className="text-xl font-bold text-[#1F4E79] font-mono-num">
                {formatRupiah(total)}
              </span>
            </div>

            <div>
              <label
                htmlFor="kasir-uang"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Uang diterima (Rp)
              </label>
              <input
                id="kasir-uang"
                type="text"
                inputMode="numeric"
                value={uangDiterimaRaw}
                onChange={(e) => {
                  setUangDiterimaRaw(e.target.value);
                  if (errUang) setErrUang('');
                  if (errSimpan) setErrSimpan('');
                }}
                placeholder="0"
                className={`w-full min-h-[44px] px-3 rounded-lg border bg-white text-sm font-mono-num focus:outline-none ${
                  errUang
                    ? 'border-[#C00000]'
                    : 'border-slate-300 focus:border-[#2E75B6]'
                }`}
              />
              {errUang && (
                <p className="mt-1 text-xs font-medium text-[#C00000]">
                  {errUang}
                </p>
              )}
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="text-sm font-medium text-slate-700">
                Kembalian
              </span>
              <span className="text-base font-bold font-mono-num text-slate-900">
                {kembalian !== null ? formatRupiah(kembalian) : '-'}
              </span>
            </div>

            {errSimpan && (
              <p className="text-xs sm:text-sm font-medium text-[#C00000]">
                {errSimpan}
              </p>
            )}

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleBatal}
                className="min-h-[44px] px-4 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleSimpanTransaksi}
                className="min-h-[44px] px-4 rounded-lg bg-[#2E75B6] hover:bg-[#245d91] text-white text-sm font-semibold cursor-pointer"
              >
                Simpan Transaksi
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
