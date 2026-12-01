import { useEffect, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Storefront } from './components/Storefront';
import { CafeDataProvider } from './context/CafeDataContext';

type AppView = 'storefront' | 'admin';

function resolveInitialView(): AppView {
  if (typeof window === 'undefined') return 'storefront';
  const path = window.location.pathname.toLowerCase();
  const hash = window.location.hash.toLowerCase();
  if (path.startsWith('/admin') || hash === '#admin') {
    return 'admin';
  }
  return 'storefront';
}

export default function App() {
  const [view, setView] = useState<AppView>(resolveInitialView);

  useEffect(() => {
    const handlePopState = () => {
      setView(resolveInitialView());
    };
    window.addEventListener('popstate', handlePopState);
    window.addEventListener('hashchange', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('hashchange', handlePopState);
    };
  }, []);

  const navigate = (next: AppView) => {
    setView(next);
    const nextHash = next === 'admin' ? '#admin' : '#';
    if (window.location.hash !== nextHash) {
      window.history.pushState(null, '', next === 'admin' ? '#admin' : '/');
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  return (
    <ErrorBoundary>
      <CafeDataProvider>
        {view === 'admin' ? (
          <AdminDashboard onBackToStorefront={() => navigate('storefront')} />
        ) : (
          <Storefront onOpenAdmin={() => navigate('admin')} />
        )}
      </CafeDataProvider>
    </ErrorBoundary>
  );
}
