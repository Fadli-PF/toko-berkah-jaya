export type PeranPengguna = 'admin' | 'kasir';

export type JenisMutasi = 'awal' | 'masuk' | 'keluar' | 'penyesuaian';

export interface Pengguna {
  id_pengguna: number;
  nama_pengguna: string;
  kata_sandi_hash: string;
  nama_lengkap: string;
  peran: PeranPengguna;
  aktif: boolean;
}

export interface Barang {
  id_barang: number;
  kode_barang: string;
  nama_barang: string;
  kategori: string;
  satuan: string;
  harga_beli: number;
  harga_jual: number;
  stok: number;
  stok_minimum: number;
  aktif: boolean;
}

export interface Pemasok {
  id_pemasok: number;
  nama_pemasok: string;
  no_telepon: string;
  alamat: string;
  aktif: boolean;
}

export interface BarangMasuk {
  id_barang_masuk: number;
  id_pemasok: number;
  id_pengguna: number;
  tanggal: string; // YYYY-MM-DD
  nomor_nota: string;
}

export interface DetailBarangMasuk {
  id_detail_masuk: number;
  id_barang_masuk: number;
  id_barang: number;
  jumlah: number;
}

export interface Transaksi {
  id_transaksi: number;
  nomor_transaksi: string;
  id_pengguna: number;
  waktu_transaksi: string; // ISO string
  total: number;
  uang_diterima: number;
  kembalian: number;
}

export interface DetailTransaksi {
  id_detail_transaksi: number;
  id_transaksi: number;
  id_barang: number;
  jumlah: number;
  harga_satuan: number;
  subtotal: number;
}

export interface MutasiStok {
  id_mutasi: number;
  id_barang: number;
  id_pengguna: number;
  waktu_mutasi: string; // ISO string
  jenis: JenisMutasi;
  jumlah: number; // positif atau negatif
  stok_akhir: number;
  alasan: string;
  referensi: string;
}

export interface SesiAktif {
  id_pengguna: number;
  nama_pengguna: string;
  nama_lengkap: string;
  peran: PeranPengguna;
  login_at: number;
  last_activity_at: number;
}

export type KategoriBarang =
  | 'Sembako'
  | 'Minuman'
  | 'Makanan Ringan'
  | 'Kebersihan'
  | 'Kebutuhan Rumah Tangga';
