import React, { useEffect } from 'react';
import { ShieldAlert } from 'lucide-react';
import { PeranPengguna } from '../types/models';

interface AccessDeniedPageProps {
  peran: PeranPengguna;
  onRedirect: (targetHash: string) => void;
}

export function AccessDeniedPage({ peran, onRedirect }: AccessDeniedPageProps) {
  const target = peran === 'admin' ? '#/admin/beranda' : '#/kasir/transaksi';
  const targetLabel = peran === 'admin' ? 'Beranda Admin' : 'Halaman Kasir';

  useEffect(() => {
    const timer = window.setTimeout(() => {
      onRedirect(target);
    }, 1800);
    return () => window.clearTimeout(timer);
  }, [target, onRedirect]);

  return (
    <div className="min-h-dvh bg-[#F4F6F9] flex items-center justify-center px-4">
      <div className="w-full max-w-sm bg-white rounded-xl border border-slate-200 p-6 text-center shadow-sm">
        <div className="w-12 h-12 rounded-full bg-[#C00000]/10 text-[#C00000] flex items-center justify-center mx-auto">
          <ShieldAlert className="w-6 h-6" aria-hidden="true" />
        </div>
        <h1 className="mt-4 text-lg font-bold text-slate-900">Akses ditolak</h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Anda tidak memiliki hak akses untuk membuka halaman ini. Mengarahkan ke {targetLabel}...
        </p>
        <button
          type="button"
          onClick={() => onRedirect(target)}
          className="mt-5 w-full min-h-[44px] px-4 rounded-lg bg-[#2E75B6] hover:bg-[#245d91] text-white text-sm font-semibold cursor-pointer"
        >
          Kembali ke {targetLabel}
        </button>
      </div>
    </div>
  );
}
