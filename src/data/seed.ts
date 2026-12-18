import {
  Barang,
  KategoriBarang,
  MutasiStok,
  Pemasok,
  Pengguna,
} from '../types/models';
import { hashPassword } from '../utils/crypto';

export const KATEGORI_LIST: KategoriBarang[] = [
  'Sembako',
  'Minuman',
  'Makanan Ringan',
  'Kebersihan',
  'Kebutuhan Rumah Tangga',
];

export const SATUAN_LIST: string[] = [
  'pcs',
  'bungkus',
  'botol',
  'sachet',
  'kg',
  'liter',
  'pouch',
  'sak',
  'kaleng',
  'kotak',
  'renceng',
  'roll',
  'batang',
  'tube',
  'dus',
];

interface ItemTemplate {
  nama: string;
  kategori: KategoriBarang;
  satuan: string;
  beli: number;
  jual: number;
  stok: number;
  min: number;
}

const TEMPLATE_ITEMS: ItemTemplate[] = [
  // 3 barang wajib pertama (BRG-001 s.d. BRG-003)
  { nama: 'Beras 5 kg', kategori: 'Sembako', satuan: 'sak', beli: 62000, jual: 68000, stok: 30, min: 5 },
  { nama: 'Minyak Goreng 1 L', kategori: 'Sembako', satuan: 'pouch', beli: 15500, jual: 18000, stok: 3, min: 5 }, // menipis 1
  { nama: 'Gula Pasir 1 kg', kategori: 'Sembako', satuan: 'kg', beli: 14500, jual: 17000, stok: 12, min: 5 },

  // Sembako (27 tambahan -> total 30)
  { nama: 'Beras Ramos 10 kg', kategori: 'Sembako', satuan: 'sak', beli: 122000, jual: 132000, stok: 14, min: 4 },
  { nama: 'Minyak Goreng 2 L', kategori: 'Sembako', satuan: 'pouch', beli: 31000, jual: 35000, stok: 18, min: 6 },
  { nama: 'Telur Ayam Ras 1 kg', kategori: 'Sembako', satuan: 'kg', beli: 25500, jual: 29000, stok: 4, min: 5 }, // menipis 2
  { nama: 'Tepung Terigu Segitiga 1 kg', kategori: 'Sembako', satuan: 'bungkus', beli: 11000, jual: 13000, stok: 24, min: 6 },
  { nama: 'Tepung Beras 500 g', kategori: 'Sembako', satuan: 'bungkus', beli: 7000, jual: 8500, stok: 16, min: 5 },
  { nama: 'Tepung Tapioka 500 g', kategori: 'Sembako', satuan: 'bungkus', beli: 6500, jual: 8000, stok: 15, min: 5 },
  { nama: 'Mie Instan Goreng 85 g', kategori: 'Sembako', satuan: 'bungkus', beli: 2700, jual: 3200, stok: 80, min: 20 },
  { nama: 'Mie Instan Soto 70 g', kategori: 'Sembako', satuan: 'bungkus', beli: 2600, jual: 3100, stok: 65, min: 20 },
  { nama: 'Mie Instan Ayam Bawang 69 g', kategori: 'Sembako', satuan: 'bungkus', beli: 2600, jual: 3100, stok: 54, min: 15 },
  { nama: 'Kecap Manis Refill 550 ml', kategori: 'Sembako', satuan: 'pouch', beli: 17500, jual: 20500, stok: 2, min: 4 }, // menipis 3
  { nama: 'Kecap Manis Botol 135 ml', kategori: 'Sembako', satuan: 'botol', beli: 6500, jual: 8000, stok: 22, min: 6 },
  { nama: 'Saus Sambal Botol 335 ml', kategori: 'Sembako', satuan: 'botol', beli: 12000, jual: 14500, stok: 19, min: 5 },
  { nama: 'Saus Tomat Botol 335 ml', kategori: 'Sembako', satuan: 'botol', beli: 11500, jual: 14000, stok: 14, min: 5 },
  { nama: 'Garam Dapur Halus 250 g', kategori: 'Sembako', satuan: 'bungkus', beli: 2200, jual: 3000, stok: 40, min: 10 },
  { nama: 'Gula Merah 500 g', kategori: 'Sembako', satuan: 'bungkus', beli: 9500, jual: 12000, stok: 11, min: 4 },
  { nama: 'Mentega Kemasan 200 g', kategori: 'Sembako', satuan: 'bungkus', beli: 7800, jual: 9500, stok: 20, min: 6 },
  { nama: 'Santan Kelapa Instan 65 ml', kategori: 'Sembako', satuan: 'kotak', beli: 2800, jual: 3500, stok: 45, min: 12 },
  { nama: 'Kaldu Ayam Bubuk Renceng', kategori: 'Sembako', satuan: 'renceng', beli: 4500, jual: 5500, stok: 28, min: 8 },
  { nama: 'Kaldu Sapi Bubuk Renceng', kategori: 'Sembako', satuan: 'renceng', beli: 4500, jual: 5500, stok: 25, min: 8 },
  { nama: 'Bumbu Nasi Goreng Instan', kategori: 'Sembako', satuan: 'sachet', beli: 1800, jual: 2500, stok: 36, min: 10 },
  { nama: 'Sarden Kaleng Saus Tomat 155 g', kategori: 'Sembako', satuan: 'kaleng', beli: 8500, jual: 10500, stok: 18, min: 6 },
  { nama: 'Sarden Kaleng Pedas 425 g', kategori: 'Sembako', satuan: 'kaleng', beli: 20500, jual: 24000, stok: 10, min: 4 },
  { nama: 'Kopi Bubuk Hitam 165 g', kategori: 'Sembako', satuan: 'bungkus', beli: 13500, jual: 16000, stok: 17, min: 5 },
  { nama: 'Teh Celup Isi 25', kategori: 'Sembako', satuan: 'kotak', beli: 6200, jual: 7500, stok: 23, min: 6 },
  { nama: 'Kental Manis Putih Pouch 545 g', kategori: 'Sembako', satuan: 'pouch', beli: 14500, jual: 17000, stok: 15, min: 5 },
  { nama: 'Kental Manis Cokelat Kaleng 370 g', kategori: 'Sembako', satuan: 'kaleng', beli: 11000, jual: 13000, stok: 19, min: 5 },
  { nama: 'Bihun Jagung 160 g', kategori: 'Sembako', satuan: 'bungkus', beli: 5000, jual: 6500, stok: 21, min: 6 },

  // Minuman (30)
  { nama: 'Air Mineral Botol 600 ml', kategori: 'Minuman', satuan: 'botol', beli: 2200, jual: 3000, stok: 72, min: 24 },
  { nama: 'Air Mineral Botol 1500 ml', kategori: 'Minuman', satuan: 'botol', beli: 4200, jual: 5500, stok: 36, min: 12 },
  { nama: 'Air Mineral Galon Isi Ulang', kategori: 'Minuman', satuan: 'pcs', beli: 16000, jual: 20000, stok: 4, min: 5 }, // menipis 4
  { nama: 'Teh Melati Botol 350 ml', kategori: 'Minuman', satuan: 'botol', beli: 3200, jual: 4000, stok: 48, min: 12 },
  { nama: 'Teh Melati Kotak 250 ml', kategori: 'Minuman', satuan: 'kotak', beli: 2800, jual: 3500, stok: 40, min: 12 },
  { nama: 'Teh Hijau Botol 500 ml', kategori: 'Minuman', satuan: 'botol', beli: 4800, jual: 6000, stok: 24, min: 8 },
  { nama: 'Kopi Susu Botol 250 ml', kategori: 'Minuman', satuan: 'botol', beli: 5500, jual: 7000, stok: 20, min: 6 },
  { nama: 'Kopi Hitam Botol 250 ml', kategori: 'Minuman', satuan: 'botol', beli: 5200, jual: 6500, stok: 18, min: 6 },
  { nama: 'Kopi Instan 3in1 Renceng', kategori: 'Minuman', satuan: 'renceng', beli: 12500, jual: 15000, stok: 22, min: 6 },
  { nama: 'Kopi Gula Aren Renceng', kategori: 'Minuman', satuan: 'renceng', beli: 13500, jual: 16000, stok: 19, min: 6 },
  { nama: 'Susu UHT Cokelat 250 ml', kategori: 'Minuman', satuan: 'kotak', beli: 4800, jual: 6000, stok: 32, min: 10 },
  { nama: 'Susu UHT Full Cream 250 ml', kategori: 'Minuman', satuan: 'kotak', beli: 4800, jual: 6000, stok: 30, min: 10 },
  { nama: 'Susu UHT Stroberi 250 ml', kategori: 'Minuman', satuan: 'kotak', beli: 4800, jual: 6000, stok: 24, min: 8 },
  { nama: 'Susu UHT Full Cream 1 L', kategori: 'Minuman', satuan: 'kotak', beli: 17500, jual: 20500, stok: 12, min: 4 },
  { nama: 'Susu Steril Kaleng 189 ml', kategori: 'Minuman', satuan: 'kaleng', beli: 9000, jual: 10500, stok: 3, min: 6 }, // menipis 5
  { nama: 'Minuman Isotonik 500 ml', kategori: 'Minuman', satuan: 'botol', beli: 5500, jual: 7000, stok: 24, min: 8 },
  { nama: 'Minuman Isotonik Kaleng 330 ml', kategori: 'Minuman', satuan: 'kaleng', beli: 5000, jual: 6500, stok: 18, min: 6 },
  { nama: 'Minuman Soda Cola 390 ml', kategori: 'Minuman', satuan: 'botol', beli: 4200, jual: 5500, stok: 24, min: 8 },
  { nama: 'Minuman Soda Jeruk 390 ml', kategori: 'Minuman', satuan: 'botol', beli: 4200, jual: 5500, stok: 22, min: 8 },
  { nama: 'Minuman Soda Lemon 390 ml', kategori: 'Minuman', satuan: 'botol', beli: 4200, jual: 5500, stok: 20, min: 8 },
  { nama: 'Jus Jeruk Kotak 250 ml', kategori: 'Minuman', satuan: 'kotak', beli: 4500, jual: 5500, stok: 18, min: 6 },
  { nama: 'Jus Jambu Kotak 250 ml', kategori: 'Minuman', satuan: 'kotak', beli: 4500, jual: 5500, stok: 16, min: 6 },
  { nama: 'Minuman Vitamin C Botol 140 ml', kategori: 'Minuman', satuan: 'botol', beli: 6000, jual: 7500, stok: 24, min: 8 },
  { nama: 'Larutan Penyegar Kaleng 320 ml', kategori: 'Minuman', satuan: 'kaleng', beli: 5500, jual: 7000, stok: 20, min: 6 },
  { nama: 'Sirup Cocopandan Botol 460 ml', kategori: 'Minuman', satuan: 'botol', beli: 19500, jual: 23000, stok: 10, min: 3 },
  { nama: 'Sirup Jeruk Botol 460 ml', kategori: 'Minuman', satuan: 'botol', beli: 18500, jual: 22000, stok: 9, min: 3 },
  { nama: 'Minuman Cokelat Sachet Renceng', kategori: 'Minuman', satuan: 'renceng', beli: 13000, jual: 15500, stok: 14, min: 5 },
  { nama: 'Susu Kedelai Kotak 300 ml', kategori: 'Minuman', satuan: 'kotak', beli: 4000, jual: 5000, stok: 22, min: 6 },
  { nama: 'Yogurt Minum Stroberi 240 ml', kategori: 'Minuman', satuan: 'botol', beli: 7200, jual: 9000, stok: 14, min: 5 },
  { nama: 'Minuman Energi Botol 150 ml', kategori: 'Minuman', satuan: 'botol', beli: 4800, jual: 6000, stok: 20, min: 6 },

  // Makanan Ringan (30)
  { nama: 'Keripik Kentang Original 68 g', kategori: 'Makanan Ringan', satuan: 'bungkus', beli: 9200, jual: 11000, stok: 20, min: 6 },
  { nama: 'Keripik Kentang Rumput Laut 68 g', kategori: 'Makanan Ringan', satuan: 'bungkus', beli: 9200, jual: 11000, stok: 18, min: 6 },
  { nama: 'Keripik Singkong Balado 150 g', kategori: 'Makanan Ringan', satuan: 'bungkus', beli: 8500, jual: 10500, stok: 16, min: 5 },
  { nama: 'Wafer Cokelat 130 g', kategori: 'Makanan Ringan', satuan: 'bungkus', beli: 7500, jual: 9500, stok: 25, min: 6 },
  { nama: 'Wafer Keju 130 g', kategori: 'Makanan Ringan', satuan: 'bungkus', beli: 7500, jual: 9500, stok: 21, min: 6 },
  { nama: 'Wafer Stik Cokelat Toples', kategori: 'Makanan Ringan', satuan: 'pcs', beli: 14000, jual: 17000, stok: 12, min: 4 },
  { nama: 'Biskuit Kelapa 300 g', kategori: 'Makanan Ringan', satuan: 'bungkus', beli: 9500, jual: 11500, stok: 18, min: 5 },
  { nama: 'Biskuit Marie Susu 225 g', kategori: 'Makanan Ringan', satuan: 'bungkus', beli: 9000, jual: 11000, stok: 16, min: 5 },
  { nama: 'Biskuit Krim Cokelat 120 g', kategori: 'Makanan Ringan', satuan: 'bungkus', beli: 7000, jual: 8500, stok: 24, min: 8 },
  { nama: 'Biskuit Krim Vanila 120 g', kategori: 'Makanan Ringan', satuan: 'bungkus', beli: 7000, jual: 8500, stok: 22, min: 8 },
  { nama: 'Krekers Gurih 250 g', kategori: 'Makanan Ringan', satuan: 'bungkus', beli: 8000, jual: 10000, stok: 19, min: 5 },
  { nama: 'Kacang Tanah Panggang 140 g', kategori: 'Makanan Ringan', satuan: 'bungkus', beli: 10500, jual: 12500, stok: 15, min: 5 },
  { nama: 'Kacang Atom Gurih 130 g', kategori: 'Makanan Ringan', satuan: 'bungkus', beli: 7500, jual: 9500, stok: 17, min: 5 },
  { nama: 'Kacang Polong Pedas 100 g', kategori: 'Makanan Ringan', satuan: 'bungkus', beli: 6500, jual: 8000, stok: 14, min: 5 },
  { nama: 'Cokelat Batang Kacang 62 g', kategori: 'Makanan Ringan', satuan: 'pcs', beli: 12500, jual: 15000, stok: 5, min: 5 }, // menipis 6 (sama dengan min)
  { nama: 'Cokelat Susu Batang 58 g', kategori: 'Makanan Ringan', satuan: 'pcs', beli: 11500, jual: 14000, stok: 16, min: 5 },
  { nama: 'Permen Mint Bungkus 125 g', kategori: 'Makanan Ringan', satuan: 'bungkus', beli: 7200, jual: 9000, stok: 20, min: 6 },
  { nama: 'Permen Kopi Bungkus 135 g', kategori: 'Makanan Ringan', satuan: 'bungkus', beli: 7500, jual: 9500, stok: 18, min: 6 },
  { nama: 'Permen Asam Jawa 120 g', kategori: 'Makanan Ringan', satuan: 'bungkus', beli: 6800, jual: 8500, stok: 15, min: 5 },
  { nama: 'Snack Jagung Bakar 75 g', kategori: 'Makanan Ringan', satuan: 'bungkus', beli: 4800, jual: 6000, stok: 26, min: 8 },
  { nama: 'Snack Keju Ring 60 g', kategori: 'Makanan Ringan', satuan: 'bungkus', beli: 4500, jual: 5500, stok: 28, min: 8 },
  { nama: 'Makaroni Pedas 100 g', kategori: 'Makanan Ringan', satuan: 'bungkus', beli: 5500, jual: 7000, stok: 20, min: 6 },
  { nama: 'Kuaci Biji Bunga Matahari 150 g', kategori: 'Makanan Ringan', satuan: 'bungkus', beli: 11000, jual: 13500, stok: 14, min: 4 },
  { nama: 'Roti Tawar Kupas', kategori: 'Makanan Ringan', satuan: 'bungkus', beli: 12000, jual: 14500, stok: 8, min: 4 },
  { nama: 'Roti Sobek Cokelat', kategori: 'Makanan Ringan', satuan: 'bungkus', beli: 13500, jual: 16500, stok: 7, min: 3 },
  { nama: 'Bolu Kukus Kemasan', kategori: 'Makanan Ringan', satuan: 'pcs', beli: 2500, jual: 3500, stok: 24, min: 8 },
  { nama: 'Agar-Agar Jelly Cup Isi 12', kategori: 'Makanan Ringan', satuan: 'bungkus', beli: 9500, jual: 11500, stok: 14, min: 4 },
  { nama: 'Pilus Gurih 100 g', kategori: 'Makanan Ringan', satuan: 'bungkus', beli: 4500, jual: 6000, stok: 20, min: 6 },
  { nama: 'Emping Melinjo Manis 150 g', kategori: 'Makanan Ringan', satuan: 'bungkus', beli: 14000, jual: 17000, stok: 10, min: 4 },
  { nama: 'Kerupuk Udang Mentah 250 g', kategori: 'Makanan Ringan', satuan: 'bungkus', beli: 9500, jual: 12000, stok: 13, min: 4 },

  // Kebersihan (30)
  { nama: 'Sabun Mandi Batang 85 g', kategori: 'Kebersihan', satuan: 'batang', beli: 3500, jual: 4500, stok: 40, min: 10 },
  { nama: 'Sabun Mandi Cair Refill 450 ml', kategori: 'Kebersihan', satuan: 'pouch', beli: 18500, jual: 22000, stok: 16, min: 5 },
  { nama: 'Sabun Antiseptik Batang 105 g', kategori: 'Kebersihan', satuan: 'batang', beli: 5200, jual: 6500, stok: 30, min: 8 },
  { nama: 'Sampo Anti Ketombe 170 ml', kategori: 'Kebersihan', satuan: 'botol', beli: 19000, jual: 22500, stok: 14, min: 5 },
  { nama: 'Sampo Rambut Halus Renceng', kategori: 'Kebersihan', satuan: 'renceng', beli: 9500, jual: 11500, stok: 22, min: 6 },
  { nama: 'Pasta Gigi Herbal 190 g', kategori: 'Kebersihan', satuan: 'tube', beli: 13500, jual: 16000, stok: 20, min: 6 },
  { nama: 'Pasta Gigi Mint 120 g', kategori: 'Kebersihan', satuan: 'tube', beli: 9000, jual: 11000, stok: 24, min: 6 },
  { nama: 'Sikat Gigi Dewasa Lembut', kategori: 'Kebersihan', satuan: 'pcs', beli: 6500, jual: 8500, stok: 25, min: 6 },
  { nama: 'Sikat Gigi Anak Karakter', kategori: 'Kebersihan', satuan: 'pcs', beli: 5500, jual: 7500, stok: 18, min: 5 },
  { nama: 'Detergen Bubuk 770 g', kategori: 'Kebersihan', satuan: 'bungkus', beli: 16500, jual: 19500, stok: 2, min: 5 }, // menipis 7
  { nama: 'Detergen Cair Refill 750 ml', kategori: 'Kebersihan', satuan: 'pouch', beli: 17500, jual: 21000, stok: 15, min: 5 },
  { nama: 'Pelembut Pakaian Refill 650 ml', kategori: 'Kebersihan', satuan: 'pouch', beli: 14500, jual: 17500, stok: 16, min: 5 },
  { nama: 'Pelembut Pakaian Sachet Renceng', kategori: 'Kebersihan', satuan: 'renceng', beli: 5000, jual: 6000, stok: 28, min: 8 },
  { nama: 'Pemutih Pakaian Botol 500 ml', kategori: 'Kebersihan', satuan: 'botol', beli: 7500, jual: 9500, stok: 14, min: 4 },
  { nama: 'Sabun Cuci Piring Jeruk Nipis 650 ml', kategori: 'Kebersihan', satuan: 'pouch', beli: 11500, jual: 14000, stok: 22, min: 6 },
  { nama: 'Sabun Cuci Piring Sachet 105 ml', kategori: 'Kebersihan', satuan: 'pouch', beli: 1800, jual: 2500, stok: 35, min: 10 },
  { nama: 'Pembersih Lantai Lavender 780 ml', kategori: 'Kebersihan', satuan: 'pouch', beli: 12000, jual: 14500, stok: 18, min: 5 },
  { nama: 'Pembersih Lantai Sereh 780 ml', kategori: 'Kebersihan', satuan: 'pouch', beli: 12500, jual: 15000, stok: 14, min: 5 },
  { nama: 'Pembersih Kloset Botol 500 ml', kategori: 'Kebersihan', satuan: 'botol', beli: 14000, jual: 17000, stok: 12, min: 4 },
  { nama: 'Pembersih Kaca Semprot 400 ml', kategori: 'Kebersihan', satuan: 'botol', beli: 11000, jual: 13500, stok: 10, min: 4 },
  { nama: 'Sabun Cuci Tangan Refill 400 ml', kategori: 'Kebersihan', satuan: 'pouch', beli: 13500, jual: 16500, stok: 14, min: 4 },
  { nama: 'Tisu Wajah Kotak 200 Lembar', kategori: 'Kebersihan', satuan: 'kotak', beli: 9500, jual: 12000, stok: 24, min: 6 },
  { nama: 'Tisu Gulung Toilet', kategori: 'Kebersihan', satuan: 'roll', beli: 3200, jual: 4500, stok: 30, min: 10 },
  { nama: 'Tisu Dapur Gulung', kategori: 'Kebersihan', satuan: 'roll', beli: 8500, jual: 10500, stok: 15, min: 5 },
  { nama: 'Kapas Wajah 50 g', kategori: 'Kebersihan', satuan: 'bungkus', beli: 6000, jual: 8000, stok: 18, min: 5 },
  { nama: 'Cotton Bud Isi 100', kategori: 'Kebersihan', satuan: 'kotak', beli: 4500, jual: 6000, stok: 20, min: 5 },
  { nama: 'Pembalut Wanita Isi 10', kategori: 'Kebersihan', satuan: 'bungkus', beli: 8500, jual: 10500, stok: 22, min: 6 },
  { nama: 'Deodoran Roll On 50 ml', kategori: 'Kebersihan', satuan: 'botol', beli: 16000, jual: 19500, stok: 11, min: 4 },
  { nama: 'Pencuci Muka Pria 100 g', kategori: 'Kebersihan', satuan: 'tube', beli: 21000, jual: 25000, stok: 10, min: 3 },
  { nama: 'Pencuci Muka Wanita 100 g', kategori: 'Kebersihan', satuan: 'tube', beli: 20500, jual: 24500, stok: 12, min: 3 },

  // Kebutuhan Rumah Tangga (30)
  { nama: 'Spons Cuci Piring Kawat & Busa', kategori: 'Kebutuhan Rumah Tangga', satuan: 'pcs', beli: 3500, jual: 5000, stok: 28, min: 8 },
  { nama: 'Sikat Cuci Baju Plastik', kategori: 'Kebutuhan Rumah Tangga', satuan: 'pcs', beli: 6500, jual: 8500, stok: 14, min: 4 },
  { nama: 'Sapu Ijuk Lantai', kategori: 'Kebutuhan Rumah Tangga', satuan: 'pcs', beli: 22000, jual: 28000, stok: 8, min: 3 },
  { nama: 'Pel Lantai Katun Gagang', kategori: 'Kebutuhan Rumah Tangga', satuan: 'pcs', beli: 26000, jual: 32000, stok: 7, min: 3 },
  { nama: 'Pengki Plastik Bertutup', kategori: 'Kebutuhan Rumah Tangga', satuan: 'pcs', beli: 14000, jual: 18000, stok: 9, min: 3 },
  { nama: 'Kantong Sampah Hitam Isi 24', kategori: 'Kebutuhan Rumah Tangga', satuan: 'roll', beli: 11000, jual: 14000, stok: 20, min: 5 },
  { nama: 'Kantong Plastik Kresek Putih 1 Pack', kategori: 'Kebutuhan Rumah Tangga', satuan: 'bungkus', beli: 7000, jual: 9000, stok: 25, min: 6 },
  { nama: 'Korek Api Gas Biasa', kategori: 'Kebutuhan Rumah Tangga', satuan: 'pcs', beli: 2000, jual: 3000, stok: 45, min: 12 },
  { nama: 'Lilin Putih Isi 8 Batang', kategori: 'Kebutuhan Rumah Tangga', satuan: 'kotak', beli: 8500, jual: 11000, stok: 16, min: 5 },
  { nama: 'Baterai AA Isi 2', kategori: 'Kebutuhan Rumah Tangga', satuan: 'pcs', beli: 9500, jual: 12000, stok: 1, min: 4 }, // menipis 8
  { nama: 'Baterai AAA Isi 2', kategori: 'Kebutuhan Rumah Tangga', satuan: 'pcs', beli: 9500, jual: 12000, stok: 14, min: 4 },
  { nama: 'Lampu LED Putih 9 Watt', kategori: 'Kebutuhan Rumah Tangga', satuan: 'pcs', beli: 19500, jual: 25000, stok: 12, min: 4 },
  { nama: 'Lampu LED Putih 12 Watt', kategori: 'Kebutuhan Rumah Tangga', satuan: 'pcs', beli: 24500, jual: 30000, stok: 10, min: 3 },
  { nama: 'Obat Nyamuk Bakar Isi 10', kategori: 'Kebutuhan Rumah Tangga', satuan: 'kotak', beli: 4500, jual: 6000, stok: 30, min: 8 },
  { nama: 'Obat Nyamuk Semprot 600 ml', kategori: 'Kebutuhan Rumah Tangga', satuan: 'kaleng', beli: 29000, jual: 35000, stok: 11, min: 4 },
  { nama: 'Kamper Bola Isi 6', kategori: 'Kebutuhan Rumah Tangga', satuan: 'bungkus', beli: 8500, jual: 11000, stok: 18, min: 5 },
  { nama: 'Pengharum Ruangan Gantung', kategori: 'Kebutuhan Rumah Tangga', satuan: 'pcs', beli: 10500, jual: 13000, stok: 16, min: 5 },
  { nama: 'Lem Serbaguna Tube 15 ml', kategori: 'Kebutuhan Rumah Tangga', satuan: 'tube', beli: 5500, jual: 7500, stok: 20, min: 5 },
  { nama: 'Lakban Bening 48 mm', kategori: 'Kebutuhan Rumah Tangga', satuan: 'roll', beli: 9000, jual: 11500, stok: 18, min: 5 },
  { nama: 'Lakban Hitam Kain 48 mm', kategori: 'Kebutuhan Rumah Tangga', satuan: 'roll', beli: 12000, jual: 15000, stok: 12, min: 4 },
  { nama: 'Tali Rafia Gulungan 500 g', kategori: 'Kebutuhan Rumah Tangga', satuan: 'roll', beli: 11500, jual: 14500, stok: 14, min: 4 },
  { nama: 'Penjepit Jemuran Isi 12', kategori: 'Kebutuhan Rumah Tangga', satuan: 'bungkus', beli: 9500, jual: 12000, stok: 15, min: 4 },
  { nama: 'Gantungan Baju Plastik Isi 6', kategori: 'Kebutuhan Rumah Tangga', satuan: 'bungkus', beli: 13000, jual: 16500, stok: 11, min: 4 },
  { nama: 'Kertas Nasi Cokelat Isi 50', kategori: 'Kebutuhan Rumah Tangga', satuan: 'bungkus', beli: 8000, jual: 10500, stok: 20, min: 5 },
  { nama: 'Tusuk Gigi Bambu Botol', kategori: 'Kebutuhan Rumah Tangga', satuan: 'botol', beli: 3500, jual: 5000, stok: 22, min: 6 },
  { nama: 'Sedotan Plastik Steril Isi 100', kategori: 'Kebutuhan Rumah Tangga', satuan: 'bungkus', beli: 5000, jual: 7000, stok: 18, min: 5 },
  { nama: 'Gelas Plastik 220 ml Isi 50', kategori: 'Kebutuhan Rumah Tangga', satuan: 'bungkus', beli: 8500, jual: 11000, stok: 16, min: 5 },
  { nama: 'Piring Kertas Pesta Isi 10', kategori: 'Kebutuhan Rumah Tangga', satuan: 'bungkus', beli: 6500, jual: 8500, stok: 14, min: 4 },
  { nama: 'Kain Lap Dapur Microfiber', kategori: 'Kebutuhan Rumah Tangga', satuan: 'pcs', beli: 6000, jual: 8500, stok: 22, min: 6 },
  { nama: 'Sarung Tangan Karet Dapur', kategori: 'Kebutuhan Rumah Tangga', satuan: 'pcs', beli: 13500, jual: 17000, stok: 10, min: 3 },
];

export interface SeedPayload {
  pengguna: Pengguna[];
  pemasok: Pemasok[];
  barang: Barang[];
  mutasi_stok: MutasiStok[];
}

export async function createInitialSeedData(): Promise<SeedPayload> {
  const [adminHash, kasirHash] = await Promise.all([
    hashPassword('admin123'),
    hashPassword('kasir123'),
  ]);

  const pengguna: Pengguna[] = [
    {
      id_pengguna: 1,
      nama_pengguna: 'admin01',
      kata_sandi_hash: adminHash,
      nama_lengkap: 'Admin Toko',
      peran: 'admin',
      aktif: true,
    },
    {
      id_pengguna: 2,
      nama_pengguna: 'kasir01',
      kata_sandi_hash: kasirHash,
      nama_lengkap: 'Kasir Toko',
      peran: 'kasir',
      aktif: true,
    },
  ];

  const pemasok: Pemasok[] = [
    {
      id_pemasok: 1,
      nama_pemasok: 'UD Sumber Rejeki',
      no_telepon: '081234567801',
      alamat: 'Jl. Pasar Baru No. 18, Surabaya',
      aktif: true,
    },
    {
      id_pemasok: 2,
      nama_pemasok: 'CV Maju Bersama',
      no_telepon: '081398765402',
      alamat: 'Jl. Ahmad Yani No. 45, Sidoarjo',
      aktif: true,
    },
    {
      id_pemasok: 3,
      nama_pemasok: 'Toko Grosir Sentosa',
      no_telepon: '085611223303',
      alamat: 'Jl. Raya Darmo No. 102, Surabaya',
      aktif: true,
    },
  ];

  const nowIso = new Date().toISOString();
  const barang: Barang[] = [];
  const mutasi_stok: MutasiStok[] = [];

  TEMPLATE_ITEMS.forEach((tpl, idx) => {
    const id = idx + 1;
    const kode = `BRG-${String(id).padStart(3, '0')}`;
    barang.push({
      id_barang: id,
      kode_barang: kode,
      nama_barang: tpl.nama,
      kategori: tpl.kategori,
      satuan: tpl.satuan,
      harga_beli: tpl.beli,
      harga_jual: tpl.jual,
      stok: tpl.stok,
      stok_minimum: tpl.min,
      aktif: true,
    });
    mutasi_stok.push({
      id_mutasi: id,
      id_barang: id,
      id_pengguna: 1,
      waktu_mutasi: nowIso,
      jenis: 'awal',
      jumlah: tpl.stok,
      stok_akhir: tpl.stok,
      alasan: 'Stok awal',
      referensi: kode,
    });
  });

  return { pengguna, pemasok, barang, mutasi_stok };
}

const VARIAN_KEMASAN = ['Kemasan Ekonomis', 'Kemasan Keluarga', 'Edisi Hemat', 'Isi Ulang', 'Ukuran Sedang'];

export function createExtraTestItems(
  targetTotalCount: number,
  existingBarang: Barang[],
  nextBarangIdStart: number,
  nextMutasiIdStart: number,
  idPengguna: number
): { barangBaru: Barang[]; mutasiBaru: MutasiStok[] } {
  const needed = Math.max(0, targetTotalCount - existingBarang.length);
  if (needed === 0) {
    return { barangBaru: [], mutasiBaru: [] };
  }

  const usedCodes = new Set(existingBarang.map((b) => b.kode_barang.toUpperCase()));
  const barangBaru: Barang[] = [];
  const mutasiBaru: MutasiStok[] = [];
  const nowIso = new Date().toISOString();

  let seqNum = existingBarang.length + 1;
  let bId = nextBarangIdStart;
  let mId = nextMutasiIdStart;

  for (let i = 0; i < needed; i++) {
    const tpl = TEMPLATE_ITEMS[i % TEMPLATE_ITEMS.length];
    const varian = VARIAN_KEMASAN[Math.floor(i / TEMPLATE_ITEMS.length) % VARIAN_KEMASAN.length];
    let kode = `BRG-${String(seqNum).padStart(3, '0')}`;
    while (usedCodes.has(kode.toUpperCase())) {
      seqNum++;
      kode = `BRG-${String(seqNum).padStart(3, '0')}`;
    }
    usedCodes.add(kode.toUpperCase());
    seqNum++;

    const stok = 10 + ((i * 7) % 45);
    const min = 4 + (i % 4);
    const item: Barang = {
      id_barang: bId++,
      kode_barang: kode,
      nama_barang: `${tpl.nama} (${varian} #${i + 1})`,
      kategori: tpl.kategori,
      satuan: tpl.satuan,
      harga_beli: tpl.beli,
      harga_jual: tpl.jual,
      stok,
      stok_minimum: min,
      aktif: true,
    };
    barangBaru.push(item);
    mutasiBaru.push({
      id_mutasi: mId++,
      id_barang: item.id_barang,
      id_pengguna: idPengguna,
      waktu_mutasi: nowIso,
      jenis: 'awal',
      jumlah: stok,
      stok_akhir: stok,
      alasan: 'Stok awal (data uji)',
      referensi: kode,
    });
  }

  return { barangBaru, mutasiBaru };
}
