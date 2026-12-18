import { useCallback, useEffect, useState } from 'react';
import { AppShell } from './components/AppShell';
import { AccessDeniedPage } from './pages/AccessDeniedPage';
import { AdminBarangFormPage } from './pages/admin/AdminBarangFormPage';
import { AdminBarangMasukPage } from './pages/admin/AdminBarangMasukPage';
import { AdminBarangPage } from './pages/admin/AdminBarangPage';
import { AdminBerandaPage } from './pages/admin/AdminBerandaPage';
import { AdminLaporanPenjualanPage } from './pages/admin/AdminLaporanPenjualanPage';
import { AdminLaporanStokPage } from './pages/admin/AdminLaporanStokPage';
import { AdminPenyesuaianPage } from './pages/admin/AdminPenyesuaianPage';
import { KasirCekStokPage } from './pages/kasir/KasirCekStokPage';
import { KasirTransaksiPage } from './pages/kasir/KasirTransaksiPage';
import { LoginPage } from './pages/LoginPage';
import {
  ensureDbReady,
  getSessionState,
  logoutSession,
  subscribeDb,
  touchSessionActivity,
} from './services/db';
import { SesiAktif } from './types/models';

function getCurrentHash(): string {
  const h = window.location.hash;
  return h && h.startsWith('#/') ? h : '#/login';
}

function navigateTo(hash: string): void {
  if (window.location.hash !== hash) {
    window.location.hash = hash;
  }
}

export default function App() {
  const [ready, setReady] = useState(false);
  const [hash, setHash] = useState<string>(() => getCurrentHash());
  const [session, setSession] = useState<SesiAktif | null>(null);
  const [expiredMessage, setExpiredMessage] = useState<string | null>(null);
  const [, setDbRevision] = useState(0);

  // Initialize database & initial session
  useEffect(() => {
    let active = true;
    ensureDbReady().then(() => {
      if (!active) return;
      const s = getSessionState();
      setSession(s.session);
      if (s.expired) {
        setExpiredMessage('Sesi berakhir, silakan login kembali');
        navigateTo('#/login');
      }
      setReady(true);
    });
    return () => {
      active = false;
    };
  }, []);

  // Subscribe to DB changes so components re-render seamlessly
  useEffect(() => {
    return subscribeDb(() => {
      setDbRevision((r) => r + 1);
    });
  }, []);

  // Hash routing listener + idle timeout check on route changes
  useEffect(() => {
    const handleHashChange = () => {
      const s = getSessionState();
      if (s.expired) {
        setSession(null);
        setExpiredMessage('Sesi berakhir, silakan login kembali');
        navigateTo('#/login');
        setHash('#/login');
        return;
      }
      setSession(s.session);
      setHash(getCurrentHash());
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // 15-minute inactivity monitor
  useEffect(() => {
    if (!session) return;

    let lastTouch = Date.now();
    const recordActivity = () => {
      const now = Date.now();
      // Throttle localStorage writes to at most once every 5 seconds
      if (now - lastTouch < 5000) return;
      lastTouch = now;
      const ok = touchSessionActivity();
      if (!ok) {
        setSession(null);
        setExpiredMessage('Sesi berakhir, silakan login kembali');
        navigateTo('#/login');
      }
    };

    const events: Array<keyof WindowEventMap> = [
      'mousedown',
      'keydown',
      'touchstart',
      'scroll',
      'click',
    ];
    events.forEach((ev) => window.addEventListener(ev, recordActivity, { passive: true }));

    const intervalId = window.setInterval(() => {
      const s = getSessionState();
      if (s.expired || !s.session) {
        setSession(null);
        if (s.expired) {
          setExpiredMessage('Sesi berakhir, silakan login kembali');
        }
        navigateTo('#/login');
      }
    }, 10000);

    return () => {
      events.forEach((ev) => window.removeEventListener(ev, recordActivity));
      window.clearInterval(intervalId);
    };
  }, [session]);

  // Redirect unauthenticated users to #/login, or logged-in users away from #/login
  useEffect(() => {
    if (!ready) return;
    if (!session) {
      if (hash !== '#/login') {
        navigateTo('#/login');
      }
      return;
    }
    if (hash === '#/login' || hash === '#/' || hash === '') {
      const target =
        session.peran === 'admin' ? '#/admin/beranda' : '#/kasir/transaksi';
      navigateTo(target);
    }
  }, [ready, session, hash]);

  const handleLoginSuccess = useCallback((newSession: SesiAktif) => {
    setExpiredMessage(null);
    setSession(newSession);
    const target =
      newSession.peran === 'admin' ? '#/admin/beranda' : '#/kasir/transaksi';
    navigateTo(target);
    setHash(target);
  }, []);

  const handleLogout = useCallback(() => {
    logoutSession();
    setSession(null);
    setExpiredMessage(null);
    navigateTo('#/login');
    setHash('#/login');
  }, []);

  if (!ready) {
    return (
      <div className="min-h-dvh bg-[#F4F6F9] flex items-center justify-center p-4">
        <p className="text-sm font-medium text-slate-600">Memuat data toko...</p>
      </div>
    );
  }

  if (!session || hash === '#/login') {
    return (
      <LoginPage
        sessionExpiredMessage={expiredMessage}
        onLoginSuccess={handleLoginSuccess}
      />
    );
  }

  // Role Access Guards
  if (session.peran === 'kasir' && hash.startsWith('#/admin')) {
    return <AccessDeniedPage peran="kasir" onRedirect={navigateTo} />;
  }
  if (session.peran === 'admin' && hash.startsWith('#/kasir')) {
    return <AccessDeniedPage peran="admin" onRedirect={navigateTo} />;
  }

  // Resolve route & title
  let pageTitle = 'Toko Berkah Jaya';
  let pageContent: React.ReactNode = null;

  if (session.peran === 'admin') {
    if (hash === '#/admin/beranda') {
      pageTitle = 'Beranda Admin';
      pageContent = <AdminBerandaPage session={session} />;
    } else if (hash === '#/admin/barang') {
      pageTitle = 'Data Barang';
      pageContent = <AdminBarangPage activeTab="barang" onNavigate={navigateTo} />;
    } else if (hash === '#/admin/pemasok') {
      pageTitle = 'Data Pemasok';
      pageContent = <AdminBarangPage activeTab="pemasok" onNavigate={navigateTo} />;
    } else if (hash === '#/admin/barang/tambah') {
      pageTitle = 'Tambah Barang';
      pageContent = (
        <AdminBarangFormPage
          mode="tambah"
          session={session}
          onNavigate={navigateTo}
        />
      );
    } else if (hash.startsWith('#/admin/barang/ubah/')) {
      const idStr = hash.replace('#/admin/barang/ubah/', '');
      const idNum = Number(idStr);
      pageTitle = 'Ubah Barang';
      pageContent = (
        <AdminBarangFormPage
          mode="ubah"
          idBarang={Number.isInteger(idNum) ? idNum : undefined}
          session={session}
          onNavigate={navigateTo}
        />
      );
    } else if (hash === '#/admin/barang-masuk') {
      pageTitle = 'Barang Masuk';
      pageContent = <AdminBarangMasukPage session={session} />;
    } else if (hash === '#/admin/penyesuaian') {
      pageTitle = 'Penyesuaian Stok';
      pageContent = <AdminPenyesuaianPage session={session} />;
    } else if (hash === '#/admin/laporan/penjualan') {
      pageTitle = 'Laporan Penjualan';
      pageContent = <AdminLaporanPenjualanPage onNavigate={navigateTo} />;
    } else if (hash === '#/admin/laporan/stok') {
      pageTitle = 'Laporan Stok';
      pageContent = <AdminLaporanStokPage onNavigate={navigateTo} />;
    } else {
      pageTitle = 'Beranda Admin';
      pageContent = <AdminBerandaPage session={session} />;
    }
  } else {
    if (hash === '#/kasir/transaksi') {
      pageTitle = 'Transaksi Baru';
      pageContent = <KasirTransaksiPage session={session} />;
    } else if (hash === '#/kasir/cek-stok') {
      pageTitle = 'Cek Stok';
      pageContent = <KasirCekStokPage />;
    } else {
      pageTitle = 'Transaksi Baru';
      pageContent = <KasirTransaksiPage session={session} />;
    }
  }

  return (
    <AppShell
      title={pageTitle}
      session={session}
      currentHash={hash}
      onLogout={handleLogout}
    >
      {pageContent}
    </AppShell>
  );
}
