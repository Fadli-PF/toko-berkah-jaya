import React from 'react';
import {
  ClipboardCheck,
  FileBarChart2,
  Home,
  LogOut,
  Package,
  PackageCheck,
  PackagePlus,
  ShoppingCart,
} from 'lucide-react';
import { SesiAktif } from '../types/models';

interface NavItem {
  label: string;
  href: string;
  matchPrefixes: string[];
  icon: React.ComponentType<{ className?: string }>;
}

const ADMIN_NAV: NavItem[] = [
  {
    label: 'Beranda',
    href: '#/admin/beranda',
    matchPrefixes: ['#/admin/beranda'],
    icon: Home,
  },
  {
    label: 'Barang',
    href: '#/admin/barang',
    matchPrefixes: ['#/admin/barang', '#/admin/pemasok'],
    icon: Package,
  },
  {
    label: 'Masuk',
    href: '#/admin/barang-masuk',
    matchPrefixes: ['#/admin/barang-masuk'],
    icon: PackagePlus,
  },
  {
    label: 'Stok',
    href: '#/admin/penyesuaian',
    matchPrefixes: ['#/admin/penyesuaian'],
    icon: ClipboardCheck,
  },
  {
    label: 'Laporan',
    href: '#/admin/laporan/penjualan',
    matchPrefixes: ['#/admin/laporan'],
    icon: FileBarChart2,
  },
];

const KASIR_NAV: NavItem[] = [
  {
    label: 'Transaksi',
    href: '#/kasir/transaksi',
    matchPrefixes: ['#/kasir/transaksi'],
    icon: ShoppingCart,
  },
  {
    label: 'Cek Stok',
    href: '#/kasir/cek-stok',
    matchPrefixes: ['#/kasir/cek-stok'],
    icon: PackageCheck,
  },
];

interface AppShellProps {
  title: string;
  session: SesiAktif;
  currentHash: string;
  onLogout: () => void;
  children: React.ReactNode;
}

export function AppShell({
  title,
  session,
  currentHash,
  onLogout,
  children,
}: AppShellProps) {
  const navItems = session.peran === 'admin' ? ADMIN_NAV : KASIR_NAV;

  const isNavActive = (item: NavItem): boolean => {
    if (item.href === '#/admin/barang' && currentHash.startsWith('#/admin/barang-masuk')) {
      return false;
    }
    return item.matchPrefixes.some((p) => currentHash.startsWith(p));
  };

  return (
    <div className="min-h-dvh flex flex-col bg-[#F4F6F9]">
      {/* App bar biru tua (#1F4E79) */}
      <header className="sticky top-0 z-30 h-12 bg-[#1F4E79] text-white border-b border-[#173c5e]">
        <div className="max-w-5xl mx-auto h-full px-3 sm:px-6 flex items-center justify-between gap-3">
          <h1 className="text-sm sm:text-base font-semibold tracking-tight truncate min-w-0">
            {title}
          </h1>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <span className="text-xs sm:text-sm text-white/90 truncate max-w-[110px] sm:max-w-[200px]">
              {session.nama_lengkap}
            </span>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 min-h-[34px] rounded-md bg-white/10 hover:bg-white/20 active:bg-white/25 text-xs sm:text-sm font-medium text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-3 sm:px-6 pt-4 pb-20">
        {children}
      </main>

      {/* Menu Bawah */}
      <nav
        aria-label="Navigasi utama"
        className="fixed bottom-0 left-0 right-0 z-40 h-14 bg-white border-t border-slate-200"
      >
        <div
          className={`max-w-5xl mx-auto h-full grid ${
            navItems.length === 5 ? 'grid-cols-5' : 'grid-cols-2'
          }`}
        >
          {navItems.map((item) => {
            const active = isNavActive(item);
            const Icon = item.icon;
            return (
              <a
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] px-1 transition-colors whitespace-nowrap ${
                  active
                    ? 'text-[#1F4E79] font-semibold bg-[#2E75B6]/8'
                    : 'text-slate-500 hover:text-slate-800 font-medium'
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span className="text-[11px] leading-tight truncate max-w-full">
                  {item.label}
                </span>
              </a>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
