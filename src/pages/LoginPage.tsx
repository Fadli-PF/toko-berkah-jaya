import React, { useState } from 'react';
import { Store } from 'lucide-react';
import { loginWithCredentials } from '../services/db';
import { SesiAktif } from '../types/models';

interface LoginPageProps {
  sessionExpiredMessage: string | null;
  onLoginSuccess: (session: SesiAktif) => void;
}

export function LoginPage({ sessionExpiredMessage, onLoginSuccess }: LoginPageProps) {
  const [namaPengguna, setNamaPengguna] = useState('');
  const [kataSandi, setKataSandi] = useState('');
  const [errNama, setErrNama] = useState('');
  const [errSandi, setErrSandi] = useState('');
  const [errAuth, setErrAuth] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrAuth('');

    let hasError = false;
    if (!namaPengguna.trim()) {
      setErrNama('Kolom ini wajib diisi');
      hasError = true;
    } else {
      setErrNama('');
    }

    if (!kataSandi) {
      setErrSandi('Kolom ini wajib diisi');
      hasError = true;
    } else {
      setErrSandi('');
    }

    if (hasError) return;

    setSubmitting(true);
    try {
      const result = await loginWithCredentials(namaPengguna, kataSandi);
      if (!result.ok) {
        setErrAuth(result.error);
        return;
      }
      onLoginSuccess(result.session);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-dvh bg-[#F4F6F9] flex flex-col justify-center items-center px-4 py-8">
      <div className="w-full max-w-sm">
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="bg-[#1F4E79] text-white px-5 py-5 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
              <Store className="w-5 h-5 text-white" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h1 className="text-lg font-bold leading-tight truncate">
                Toko Berkah Jaya
              </h1>
              <p className="text-xs text-white/85 mt-0.5">
                Sistem Penjualan &amp; Stok UMKM
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} noValidate className="p-5 space-y-4">
            {sessionExpiredMessage && (
              <div
                role="alert"
                className="rounded-lg bg-[#FBE5D6] text-[#C55A11] px-3.5 py-2.5 text-sm font-medium"
              >
                {sessionExpiredMessage}
              </div>
            )}

            {errAuth && (
              <div
                role="alert"
                className="rounded-lg bg-[#C00000]/10 text-[#C00000] px-3.5 py-2.5 text-sm font-medium"
              >
                {errAuth}
              </div>
            )}

            <div>
              <label
                htmlFor="login-username"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Nama pengguna
              </label>
              <input
                id="login-username"
                type="text"
                autoComplete="username"
                value={namaPengguna}
                onChange={(e) => {
                  setNamaPengguna(e.target.value);
                  if (errNama) setErrNama('');
                  if (errAuth) setErrAuth('');
                }}
                placeholder="Masukkan nama pengguna"
                className={`w-full min-h-[44px] px-3.5 rounded-lg border text-sm bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#2E75B6]/30 ${
                  errNama
                    ? 'border-[#C00000] focus:border-[#C00000]'
                    : 'border-slate-300 focus:border-[#2E75B6]'
                }`}
              />
              {errNama && (
                <p className="mt-1 text-xs font-medium text-[#C00000]">{errNama}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Kata sandi
              </label>
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                value={kataSandi}
                onChange={(e) => {
                  setKataSandi(e.target.value);
                  if (errSandi) setErrSandi('');
                  if (errAuth) setErrAuth('');
                }}
                placeholder="Masukkan kata sandi"
                className={`w-full min-h-[44px] px-3.5 rounded-lg border text-sm bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#2E75B6]/30 ${
                  errSandi
                    ? 'border-[#C00000] focus:border-[#C00000]'
                    : 'border-slate-300 focus:border-[#2E75B6]'
                }`}
              />
              {errSandi && (
                <p className="mt-1 text-xs font-medium text-[#C00000]">{errSandi}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[44px] px-4 rounded-lg bg-[#2E75B6] hover:bg-[#245d91] active:bg-[#1F4E79] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              {submitting ? 'Memeriksa...' : 'Masuk'}
            </button>
          </form>
        </div>

        <p className="mt-4 text-center text-xs text-slate-500 leading-relaxed">
          Akun simulasi: admin01 / admin123 &middot; kasir01 / kasir123
        </p>
      </div>
    </div>
  );
}
