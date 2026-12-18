import { createExtraTestItems, createInitialSeedData } from '../data/seed';
import {
  Barang,
  BarangMasuk,
  DetailBarangMasuk,
  DetailTransaksi,
  MutasiStok,
  Pemasok,
  Pengguna,
  SesiAktif,
  Transaksi,
} from '../types/models';
import { verifyPassword } from '../utils/crypto';
import { getLocalIsoDate } from '../utils/format';

export const SESSION_TIMEOUT_MS = 15 * 60 * 1000;

const KEYS = {
  pengguna: 'tbj_pengguna',
  barang: 'tbj_barang',
  pemasok: 'tbj_pemasok',
  barang_masuk: 'tbj_barang_masuk',
  detail_barang_masuk: 'tbj_detail_barang_masuk',
  transaksi: 'tbj_transaksi',
  detail_transaksi: 'tbj_detail_transaksi',
  mutasi_stok: 'tbj_mutasi_stok',
  session: 'tbj_session',
  seeded: 'tbj_seeded_v1',
} as const;

export interface KasirBarangView {
  id_barang: number;
  kode_barang: string;
  nama_barang: string;
  kategori: string;
  satuan: string;
  harga_jual: number;
  stok: number;
  stok_minimum: number;
  aktif: boolean;
}

interface DatabaseState {
  pengguna: Pengguna[];
  barang: Barang[];
  pemasok: Pemasok[];
  barang_masuk: BarangMasuk[];
  detail_barang_masuk: DetailBarangMasuk[];
  transaksi: Transaksi[];
  detail_transaksi: DetailTransaksi[];
  mutasi_stok: MutasiStok[];
}

let state: DatabaseState = {
  pengguna: [],
  barang: [],
  pemasok: [],
  barang_masuk: [],
  detail_barang_masuk: [],
  transaksi: [],
  detail_transaksi: [],
  mutasi_stok: [],
};

let initialized = false;
const listeners = new Set<() => void>();

function notifyListeners() {
  listeners.forEach((fn) => fn());
}

export function subscribeDb(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  localStorage.setItem(key, JSON.stringify(value));
}

function persistAll(): void {
  writeJson(KEYS.pengguna, state.pengguna);
  writeJson(KEYS.barang, state.barang);
  writeJson(KEYS.pemasok, state.pemasok);
  writeJson(KEYS.barang_masuk, state.barang_masuk);
  writeJson(KEYS.detail_barang_masuk, state.detail_barang_masuk);
  writeJson(KEYS.transaksi, state.transaksi);
  writeJson(KEYS.detail_transaksi, state.detail_transaksi);
  writeJson(KEYS.mutasi_stok, state.mutasi_stok);
}

function nextId<T>(items: T[], selector: (item: T) => number): number {
  let max = 0;
  for (let i = 0; i < items.length; i++) {
    const id = selector(items[i]);
    if (id > max) max = id;
  }
  return max + 1;
}

export async function ensureDbReady(): Promise<void> {
  if (initialized) return;

  const isSeeded = localStorage.getItem(KEYS.seeded) === 'true';
  const existingUsers = readJson<Pengguna[]>(KEYS.pengguna, []);

  if (!isSeeded || existingUsers.length === 0) {
    const seed = await createInitialSeedData();
    state = {
      pengguna: seed.pengguna,
      pemasok: seed.pemasok,
      barang: seed.barang,
      barang_masuk: [],
      detail_barang_masuk: [],
      transaksi: [],
      detail_transaksi: [],
      mutasi_stok: seed.mutasi_stok,
    };
    persistAll();
    localStorage.setItem(KEYS.seeded, 'true');
  } else {
    state = {
      pengguna: existingUsers,
      barang: readJson<Barang[]>(KEYS.barang, []),
      pemasok: readJson<Pemasok[]>(KEYS.pemasok, []),
      barang_masuk: readJson<BarangMasuk[]>(KEYS.barang_masuk, []),
      detail_barang_masuk: readJson<DetailBarangMasuk[]>(KEYS.detail_barang_masuk, []),
      transaksi: readJson<Transaksi[]>(KEYS.transaksi, []),
      detail_transaksi: readJson<DetailTransaksi[]>(KEYS.detail_transaksi, []),
      mutasi_stok: readJson<MutasiStok[]>(KEYS.mutasi_stok, []),
    };
  }

  initialized = true;
}

// --- Session & Auth ---

export function getSessionState(): { session: SesiAktif | null; expired: boolean } {
  const session = readJson<SesiAktif | null>(KEYS.session, null);
  if (!session) return { session: null, expired: false };
  const now = Date.now();
  if (now - session.last_activity_at > SESSION_TIMEOUT_MS) {
    localStorage.removeItem(KEYS.session);
    return { session: null, expired: true };
  }
  return { session, expired: false };
}

export function touchSessionActivity(): boolean {
  const session = readJson<SesiAktif | null>(KEYS.session, null);
  if (!session) return false;
  const now = Date.now();
  if (now - session.last_activity_at > SESSION_TIMEOUT_MS) {
    localStorage.removeItem(KEYS.session);
    return false;
  }
  session.last_activity_at = now;
  writeJson(KEYS.session, session);
  return true;
}

export function logoutSession(): void {
  localStorage.removeItem(KEYS.session);
  notifyListeners();
}

export async function loginWithCredentials(
  namaPengguna: string,
  kataSandi: string
): Promise<{ ok: true; session: SesiAktif } | { ok: false; error: string }> {
  await ensureDbReady();
  const normalized = namaPengguna.trim();
  const user = state.pengguna.find(
    (u) => u.nama_pengguna === normalized && u.aktif
  );
  if (!user) {
    return { ok: false, error: 'Nama pengguna atau kata sandi salah' };
  }
  const valid = await verifyPassword(kataSandi, user.kata_sandi_hash);
  if (!valid) {
    return { ok: false, error: 'Nama pengguna atau kata sandi salah' };
  }
  const now = Date.now();
  const session: SesiAktif = {
    id_pengguna: user.id_pengguna,
    nama_pengguna: user.nama_pengguna,
    nama_lengkap: user.nama_lengkap,
    peran: user.peran,
    login_at: now,
    last_activity_at: now,
  };
  writeJson(KEYS.session, session);
  notifyListeners();
  return { ok: true, session };
}

// --- Read Queries ---

export function getAllPengguna(): Pengguna[] {
  return state.pengguna;
}

export function getAllBarang(): Barang[] {
  return state.barang;
}

export function getBarangById(idBarang: number): Barang | undefined {
  return state.barang.find((b) => b.id_barang === idBarang);
}

export function getBarangAktifUntukKasir(): KasirBarangView[] {
  return state.barang
    .filter((b) => b.aktif)
    .map((b) => ({
      id_barang: b.id_barang,
      kode_barang: b.kode_barang,
      nama_barang: b.nama_barang,
      kategori: b.kategori,
      satuan: b.satuan,
      harga_jual: b.harga_jual,
      stok: b.stok,
      stok_minimum: b.stok_minimum,
      aktif: b.aktif,
    }));
}

export function getAllPemasok(): Pemasok[] {
  return state.pemasok;
}

export function getPemasokAktif(): Pemasok[] {
  return state.pemasok.filter((p) => p.aktif);
}

export function getStokMenipis(): Barang[] {
  return state.barang
    .filter((b) => b.aktif && b.stok <= b.stok_minimum)
    .sort((a, b) => a.stok - b.stok || a.nama_barang.localeCompare(b.nama_barang));
}

export function getRingkasanHariIni(): { totalPenjualan: number; jumlahTransaksi: number } {
  const today = getLocalIsoDate();
  let totalPenjualan = 0;
  let jumlahTransaksi = 0;
  for (const t of state.transaksi) {
    if (getLocalIsoDate(new Date(t.waktu_transaksi)) === today) {
      totalPenjualan += t.total;
      jumlahTransaksi++;
    }
  }
  return { totalPenjualan, jumlahTransaksi };
}

export function getLaporanPenjualan(dariTanggal: string, sampaiTanggal: string): {
  daftar: Transaksi[];
  totalPenjualan: number;
  jumlahTransaksi: number;
} {
  const daftar = state.transaksi
    .filter((t) => {
      const tgl = getLocalIsoDate(new Date(t.waktu_transaksi));
      if (dariTanggal && tgl < dariTanggal) return false;
      if (sampaiTanggal && tgl > sampaiTanggal) return false;
      return true;
    })
    .sort((a, b) => new Date(b.waktu_transaksi).getTime() - new Date(a.waktu_transaksi).getTime());

  const totalPenjualan = daftar.reduce((acc, t) => acc + t.total, 0);
  return {
    daftar,
    totalPenjualan,
    jumlahTransaksi: daftar.length,
  };
}

export function getDetailTransaksi(idTransaksi: number): Array<DetailTransaksi & { nama_barang: string; kode_barang: string; satuan: string }> {
  return state.detail_transaksi
    .filter((d) => d.id_transaksi === idTransaksi)
    .map((d) => {
      const brg = state.barang.find((b) => b.id_barang === d.id_barang);
      return {
        ...d,
        nama_barang: brg?.nama_barang ?? `Barang #${d.id_barang}`,
        kode_barang: brg?.kode_barang ?? '-',
        satuan: brg?.satuan ?? 'pcs',
      };
    });
}

export function getMutasiByBarang(idBarang: number): MutasiStok[] {
  return state.mutasi_stok
    .filter((m) => m.id_barang === idBarang)
    .sort(
      (a, b) =>
        new Date(a.waktu_mutasi).getTime() - new Date(b.waktu_mutasi).getTime() ||
        a.id_mutasi - b.id_mutasi
    );
}

export function getRecentBarangMasuk(limit = 10): Array<
  BarangMasuk & { nama_pemasok: string; total_item: number; total_qty: number }
> {
  return [...state.barang_masuk]
    .sort((a, b) => b.id_barang_masuk - a.id_barang_masuk)
    .slice(0, limit)
    .map((bm) => {
      const p = state.pemasok.find((pm) => pm.id_pemasok === bm.id_pemasok);
      const details = state.detail_barang_masuk.filter(
        (d) => d.id_barang_masuk === bm.id_barang_masuk
      );
      return {
        ...bm,
        nama_pemasok: p?.nama_pemasok ?? '-',
        total_item: details.length,
        total_qty: details.reduce((s, d) => s + d.jumlah, 0),
      };
    });
}

// --- Write Operations ---

export function tambahBarang(
  input: {
    kode_barang: string;
    nama_barang: string;
    kategori: string;
    satuan: string;
    harga_beli: number;
    harga_jual: number;
    stok_awal: number;
    stok_minimum: number;
  },
  idPengguna: number
): { ok: true; barang: Barang } | { ok: false; field?: string; error: string } {
  const kode = input.kode_barang.trim();
  const nama = input.nama_barang.trim();
  if (!kode) return { ok: false, field: 'kode_barang', error: 'Kolom ini wajib diisi' };
  if (!nama) return { ok: false, field: 'nama_barang', error: 'Kolom ini wajib diisi' };

  const duplicate = state.barang.some(
    (b) => b.kode_barang.trim().toLowerCase() === kode.toLowerCase()
  );
  if (duplicate) {
    return { ok: false, field: 'kode_barang', error: 'Kode barang sudah terdaftar' };
  }

  if (input.harga_beli < 0) return { ok: false, field: 'harga_beli', error: 'Nilai tidak boleh negatif' };
  if (input.harga_jual < 0) return { ok: false, field: 'harga_jual', error: 'Nilai tidak boleh negatif' };
  if (input.stok_awal < 0) return { ok: false, field: 'stok_awal', error: 'Nilai tidak boleh negatif' };
  if (input.stok_minimum < 0) return { ok: false, field: 'stok_minimum', error: 'Nilai tidak boleh negatif' };

  const newId = nextId(state.barang, (b) => b.id_barang);
  const barangBaru: Barang = {
    id_barang: newId,
    kode_barang: kode,
    nama_barang: nama,
    kategori: input.kategori.trim(),
    satuan: input.satuan.trim(),
    harga_beli: Math.round(input.harga_beli),
    harga_jual: Math.round(input.harga_jual),
    stok: Math.round(input.stok_awal),
    stok_minimum: Math.round(input.stok_minimum),
    aktif: true,
  };

  const mutasiBaru: MutasiStok = {
    id_mutasi: nextId(state.mutasi_stok, (m) => m.id_mutasi),
    id_barang: newId,
    id_pengguna: idPengguna,
    waktu_mutasi: new Date().toISOString(),
    jenis: 'awal',
    jumlah: barangBaru.stok,
    stok_akhir: barangBaru.stok,
    alasan: 'Stok awal',
    referensi: barangBaru.kode_barang,
  };

  state.barang = [...state.barang, barangBaru];
  state.mutasi_stok = [...state.mutasi_stok, mutasiBaru];
  writeJson(KEYS.barang, state.barang);
  writeJson(KEYS.mutasi_stok, state.mutasi_stok);
  notifyListeners();

  return { ok: true, barang: barangBaru };
}

export function ubahBarang(
  idBarang: number,
  input: {
    kode_barang: string;
    nama_barang: string;
    kategori: string;
    satuan: string;
    harga_beli: number;
    harga_jual: number;
    stok_minimum: number;
    aktif: boolean;
  }
): { ok: true; barang: Barang } | { ok: false; field?: string; error: string } {
  const idx = state.barang.findIndex((b) => b.id_barang === idBarang);
  if (idx === -1) return { ok: false, error: 'Barang tidak ditemukan' };

  const kode = input.kode_barang.trim();
  const nama = input.nama_barang.trim();
  if (!kode) return { ok: false, field: 'kode_barang', error: 'Kolom ini wajib diisi' };
  if (!nama) return { ok: false, field: 'nama_barang', error: 'Kolom ini wajib diisi' };

  const duplicate = state.barang.some(
    (b) => b.id_barang !== idBarang && b.kode_barang.trim().toLowerCase() === kode.toLowerCase()
  );
  if (duplicate) {
    return { ok: false, field: 'kode_barang', error: 'Kode barang sudah terdaftar' };
  }

  if (input.harga_beli < 0) return { ok: false, field: 'harga_beli', error: 'Nilai tidak boleh negatif' };
  if (input.harga_jual < 0) return { ok: false, field: 'harga_jual', error: 'Nilai tidak boleh negatif' };
  if (input.stok_minimum < 0) return { ok: false, field: 'stok_minimum', error: 'Nilai tidak boleh negatif' };

  const updated: Barang = {
    ...state.barang[idx],
    kode_barang: kode,
    nama_barang: nama,
    kategori: input.kategori.trim(),
    satuan: input.satuan.trim(),
    harga_beli: Math.round(input.harga_beli),
    harga_jual: Math.round(input.harga_jual),
    stok_minimum: Math.round(input.stok_minimum),
    aktif: input.aktif,
  };

  const nextList = [...state.barang];
  nextList[idx] = updated;
  state.barang = nextList;
  writeJson(KEYS.barang, state.barang);
  notifyListeners();

  return { ok: true, barang: updated };
}

export function tambahPemasok(input: {
  nama_pemasok: string;
  no_telepon: string;
  alamat: string;
}): { ok: true; pemasok: Pemasok } | { ok: false; error: string } {
  const nama = input.nama_pemasok.trim();
  if (!nama) return { ok: false, error: 'Kolom ini wajib diisi' };

  const pemasokBaru: Pemasok = {
    id_pemasok: nextId(state.pemasok, (p) => p.id_pemasok),
    nama_pemasok: nama,
    no_telepon: input.no_telepon.trim(),
    alamat: input.alamat.trim(),
    aktif: true,
  };

  state.pemasok = [...state.pemasok, pemasokBaru];
  writeJson(KEYS.pemasok, state.pemasok);
  notifyListeners();
  return { ok: true, pemasok: pemasokBaru };
}

export function ubahPemasok(
  idPemasok: number,
  input: {
    nama_pemasok: string;
    no_telepon: string;
    alamat: string;
    aktif: boolean;
  }
): { ok: true; pemasok: Pemasok } | { ok: false; error: string } {
  const idx = state.pemasok.findIndex((p) => p.id_pemasok === idPemasok);
  if (idx === -1) return { ok: false, error: 'Pemasok tidak ditemukan' };

  const nama = input.nama_pemasok.trim();
  if (!nama) return { ok: false, error: 'Kolom ini wajib diisi' };

  const updated: Pemasok = {
    ...state.pemasok[idx],
    nama_pemasok: nama,
    no_telepon: input.no_telepon.trim(),
    alamat: input.alamat.trim(),
    aktif: input.aktif,
  };

  const nextList = [...state.pemasok];
  nextList[idx] = updated;
  state.pemasok = nextList;
  writeJson(KEYS.pemasok, state.pemasok);
  notifyListeners();
  return { ok: true, pemasok: updated };
}

export function simpanBarangMasuk(
  input: {
    id_pemasok: number;
    tanggal: string;
    nomor_nota: string;
    items: Array<{ id_barang: number; jumlah: number }>;
  },
  idPengguna: number
): { ok: true; barangMasuk: BarangMasuk } | { ok: false; error: string } {
  const pemasok = state.pemasok.find((p) => p.id_pemasok === input.id_pemasok && p.aktif);
  if (!pemasok) return { ok: false, error: 'Pemasok aktif wajib dipilih' };
  if (!input.tanggal) return { ok: false, error: 'Tanggal wajib diisi' };
  if (input.items.length === 0) return { ok: false, error: 'Daftar barang masuk tidak boleh kosong' };

  for (const row of input.items) {
    if (!Number.isInteger(row.jumlah) || row.jumlah <= 0) {
      return { ok: false, error: 'Jumlah harus lebih dari 0' };
    }
    const brg = state.barang.find((b) => b.id_barang === row.id_barang && b.aktif);
    if (!brg) {
      return { ok: false, error: 'Ada barang tidak valid atau nonaktif' };
    }
  }

  const bmId = nextId(state.barang_masuk, (bm) => bm.id_barang_masuk);
  const notaTrim = input.nomor_nota.trim();
  const bmRecord: BarangMasuk = {
    id_barang_masuk: bmId,
    id_pemasok: input.id_pemasok,
    id_pengguna: idPengguna,
    tanggal: input.tanggal,
    nomor_nota: notaTrim,
  };

  let detailId = nextId(state.detail_barang_masuk, (d) => d.id_detail_masuk);
  let mutasiId = nextId(state.mutasi_stok, (m) => m.id_mutasi);
  const nextBarang = [...state.barang];
  const newDetails: DetailBarangMasuk[] = [];
  const newMutations: MutasiStok[] = [];
  const nowIso = new Date().toISOString();
  const ref = notaTrim || `BM-${String(bmId).padStart(4, '0')}`;

  for (const row of input.items) {
    const bIdx = nextBarang.findIndex((b) => b.id_barang === row.id_barang);
    const current = nextBarang[bIdx];
    const updatedStok = current.stok + row.jumlah;
    nextBarang[bIdx] = { ...current, stok: updatedStok };

    newDetails.push({
      id_detail_masuk: detailId++,
      id_barang_masuk: bmId,
      id_barang: row.id_barang,
      jumlah: row.jumlah,
    });

    newMutations.push({
      id_mutasi: mutasiId++,
      id_barang: row.id_barang,
      id_pengguna: idPengguna,
      waktu_mutasi: nowIso,
      jenis: 'masuk',
      jumlah: row.jumlah,
      stok_akhir: updatedStok,
      alasan: `Barang masuk (${pemasok.nama_pemasok})`,
      referensi: ref,
    });
  }

  state.barang = nextBarang;
  state.barang_masuk = [...state.barang_masuk, bmRecord];
  state.detail_barang_masuk = [...state.detail_barang_masuk, ...newDetails];
  state.mutasi_stok = [...state.mutasi_stok, ...newMutations];

  writeJson(KEYS.barang, state.barang);
  writeJson(KEYS.barang_masuk, state.barang_masuk);
  writeJson(KEYS.detail_barang_masuk, state.detail_barang_masuk);
  writeJson(KEYS.mutasi_stok, state.mutasi_stok);
  notifyListeners();

  return { ok: true, barangMasuk: bmRecord };
}

export function simpanPenyesuaianStok(
  input: {
    id_barang: number;
    stok_fisik: number;
    alasan: string;
  },
  idPengguna: number
): { ok: true; selisih: number; stokAkhir: number } | { ok: false; error: string } {
  const bIdx = state.barang.findIndex((b) => b.id_barang === input.id_barang);
  if (bIdx === -1) return { ok: false, error: 'Barang tidak ditemukan' };

  if (!Number.isInteger(input.stok_fisik) || input.stok_fisik < 0) {
    return { ok: false, error: 'Nilai tidak boleh negatif' };
  }

  const alasan = input.alasan.trim();
  if (!alasan) return { ok: false, error: 'Kolom ini wajib diisi' };

  const current = state.barang[bIdx];
  const selisih = input.stok_fisik - current.stok;
  if (selisih === 0) {
    return { ok: false, error: 'Tidak ada selisih' };
  }

  const mutasiId = nextId(state.mutasi_stok, (m) => m.id_mutasi);
  const nextBarang = [...state.barang];
  nextBarang[bIdx] = { ...current, stok: input.stok_fisik };

  const mutasi: MutasiStok = {
    id_mutasi: mutasiId,
    id_barang: current.id_barang,
    id_pengguna: idPengguna,
    waktu_mutasi: new Date().toISOString(),
    jenis: 'penyesuaian',
    jumlah: selisih,
    stok_akhir: input.stok_fisik,
    alasan,
    referensi: `ADJ-${String(mutasiId).padStart(4, '0')}`,
  };

  state.barang = nextBarang;
  state.mutasi_stok = [...state.mutasi_stok, mutasi];
  writeJson(KEYS.barang, state.barang);
  writeJson(KEYS.mutasi_stok, state.mutasi_stok);
  notifyListeners();

  return { ok: true, selisih, stokAkhir: input.stok_fisik };
}

function generateNomorTransaksi(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const prefix = `TRX-${y}${m}${d}-`;
  let maxSeq = 0;
  for (const t of state.transaksi) {
    if (t.nomor_transaksi.startsWith(prefix)) {
      const suffix = t.nomor_transaksi.slice(prefix.length);
      const num = parseInt(suffix, 10);
      if (Number.isFinite(num) && num > maxSeq) {
        maxSeq = num;
      }
    }
  }
  return `${prefix}${String(maxSeq + 1).padStart(4, '0')}`;
}

export function simpanTransaksi(
  input: {
    items: Array<{ id_barang: number; jumlah: number }>;
    uang_diterima: number;
  },
  idPengguna: number
):
  | {
      ok: true;
      transaksi: Transaksi;
      rincian: Array<{ nama_barang: string; satuan: string; jumlah: number; harga_satuan: number; subtotal: number }>;
    }
  | { ok: false; error: string } {
  if (input.items.length === 0) {
    return { ok: false, error: 'Daftar belanja kosong' };
  }

  // Aggregate quantities per item to guarantee accurate stock verification
  const aggregated = new Map<number, number>();
  for (const row of input.items) {
    if (!Number.isInteger(row.jumlah) || row.jumlah <= 0) {
      return { ok: false, error: 'Jumlah harus lebih dari 0' };
    }
    aggregated.set(row.id_barang, (aggregated.get(row.id_barang) ?? 0) + row.jumlah);
  }

  let total = 0;
  for (const [idBarang, totalQty] of aggregated.entries()) {
    const brg = state.barang.find((b) => b.id_barang === idBarang && b.aktif);
    if (!brg) {
      return { ok: false, error: 'Barang tidak ditemukan atau sudah nonaktif' };
    }
    if (totalQty > brg.stok) {
      return {
        ok: false,
        error: `Jumlah melebihi stok. Stok tersedia: ${brg.stok}`,
      };
    }
    total += brg.harga_jual * totalQty;
  }

  if (!Number.isFinite(input.uang_diterima) || input.uang_diterima < total) {
    return { ok: false, error: 'Uang diterima kurang dari total' };
  }

  const now = new Date();
  const nowIso = now.toISOString();
  const trxId = nextId(state.transaksi, (t) => t.id_transaksi);
  const nomorTransaksi = generateNomorTransaksi(now);
  const uangDiterima = Math.round(input.uang_diterima);
  const kembalian = uangDiterima - total;

  const transaksiBaru: Transaksi = {
    id_transaksi: trxId,
    nomor_transaksi: nomorTransaksi,
    id_pengguna: idPengguna,
    waktu_transaksi: nowIso,
    total,
    uang_diterima: uangDiterima,
    kembalian,
  };

  let detailId = nextId(state.detail_transaksi, (d) => d.id_detail_transaksi);
  let mutasiId = nextId(state.mutasi_stok, (m) => m.id_mutasi);
  const nextBarang = [...state.barang];
  const newDetails: DetailTransaksi[] = [];
  const newMutations: MutasiStok[] = [];
  const rincian: Array<{
    nama_barang: string;
    satuan: string;
    jumlah: number;
    harga_satuan: number;
    subtotal: number;
  }> = [];

  for (const [idBarang, qty] of aggregated.entries()) {
    const bIdx = nextBarang.findIndex((b) => b.id_barang === idBarang);
    const current = nextBarang[bIdx];
    const newStock = current.stok - qty;
    if (newStock < 0) {
      return { ok: false, error: `Jumlah melebihi stok. Stok tersedia: ${current.stok}` };
    }

    nextBarang[bIdx] = { ...current, stok: newStock };
    const hargaSatuan = current.harga_jual;
    const subtotal = hargaSatuan * qty;

    newDetails.push({
      id_detail_transaksi: detailId++,
      id_transaksi: trxId,
      id_barang: idBarang,
      jumlah: qty,
      harga_satuan: hargaSatuan,
      subtotal,
    });

    newMutations.push({
      id_mutasi: mutasiId++,
      id_barang: idBarang,
      id_pengguna: idPengguna,
      waktu_mutasi: nowIso,
      jenis: 'keluar',
      jumlah: -qty,
      stok_akhir: newStock,
      alasan: 'Penjualan tunai',
      referensi: nomorTransaksi,
    });

    rincian.push({
      nama_barang: current.nama_barang,
      satuan: current.satuan,
      jumlah: qty,
      harga_satuan: hargaSatuan,
      subtotal,
    });
  }

  state.barang = nextBarang;
  state.transaksi = [...state.transaksi, transaksiBaru];
  state.detail_transaksi = [...state.detail_transaksi, ...newDetails];
  state.mutasi_stok = [...state.mutasi_stok, ...newMutations];

  writeJson(KEYS.barang, state.barang);
  writeJson(KEYS.transaksi, state.transaksi);
  writeJson(KEYS.detail_transaksi, state.detail_transaksi);
  writeJson(KEYS.mutasi_stok, state.mutasi_stok);
  notifyListeners();

  return { ok: true, transaksi: transaksiBaru, rincian };
}

// --- Testing Tools (Admin Only) ---

export function isi500BarangUji(idPengguna: number): { added: number; total: number } {
  const nextBId = nextId(state.barang, (b) => b.id_barang);
  const nextMId = nextId(state.mutasi_stok, (m) => m.id_mutasi);
  const { barangBaru, mutasiBaru } = createExtraTestItems(
    500,
    state.barang,
    nextBId,
    nextMId,
    idPengguna
  );

  if (barangBaru.length > 0) {
    state.barang = [...state.barang, ...barangBaru];
    state.mutasi_stok = [...state.mutasi_stok, ...mutasiBaru];
    writeJson(KEYS.barang, state.barang);
    writeJson(KEYS.mutasi_stok, state.mutasi_stok);
    notifyListeners();
  }

  return { added: barangBaru.length, total: state.barang.length };
}

export async function resetDataUji(): Promise<void> {
  const seed = await createInitialSeedData();
  state = {
    pengguna: seed.pengguna,
    pemasok: seed.pemasok,
    barang: seed.barang,
    barang_masuk: [],
    detail_barang_masuk: [],
    transaksi: [],
    detail_transaksi: [],
    mutasi_stok: seed.mutasi_stok,
  };
  persistAll();
  localStorage.setItem(KEYS.seeded, 'true');
  notifyListeners();
}
