export function formatRupiah(nominal: number): string {
  const safeVal = Number.isFinite(nominal) ? Math.round(nominal) : 0;
  const isNegative = safeVal < 0;
  const absFormatted = new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: 0,
  }).format(Math.abs(safeVal));
  return isNegative ? `-Rp ${absFormatted}` : `Rp ${absFormatted}`;
}

export function getLocalIsoDate(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatTanggal(input: string | Date): string {
  if (!input) return '-';
  let date: Date;
  if (input instanceof Date) {
    date = input;
  } else if (/^\d{4}-\d{2}-\d{2}$/.test(input)) {
    const [y, m, d] = input.split('-').map(Number);
    return `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${y}`;
  } else {
    date = new Date(input);
  }
  if (Number.isNaN(date.getTime())) return '-';
  const d = String(date.getDate()).padStart(2, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const y = date.getFullYear();
  return `${d}/${m}/${y}`;
}

export function formatWaktu(input: string | Date): string {
  const date = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(date.getTime())) return '-';
  const tgl = formatTanggal(date);
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${tgl} ${hh}:${mm}`;
}

export function formatSelisih(val: number): string {
  if (val > 0) return `+${val}`;
  return `${val}`;
}

export function parseStrictNonNegativeInt(raw: string): number | null {
  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const parsed = Number(trimmed);
  if (!Number.isSafeInteger(parsed) || parsed < 0) return null;
  return parsed;
}

export function parseStrictPositiveInt(raw: string): number | null {
  const parsed = parseStrictNonNegativeInt(raw);
  if (parsed === null || parsed <= 0) return null;
  return parsed;
}
