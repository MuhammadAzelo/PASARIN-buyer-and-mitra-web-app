import { Navigate, Outlet } from 'react-router-dom';
import { useMitra } from './MitraContext';
import { MitraWebFrame, MitraSidebar, MitraMobileNav } from './components/shell';
import { Toasts } from './MitraContext';

export function MitraPublicLayout() {
  return (
    <MitraWebFrame>
      <Toasts />
      <Outlet />
    </MitraWebFrame>
  );
}

export function MitraProtectedLayout() {
  const { state } = useMitra();
  if (!state.isAuthenticated) return <Navigate to="/mitra/masuk" replace />;
  return (
    <MitraWebFrame>
      <Toasts />
      <MitraSidebar />
      <div className="md:pl-64 min-h-screen flex flex-col">
        <main className="flex-1 pb-20 md:pb-8">
          <Outlet />
        </main>
      </div>
      <MitraMobileNav />
    </MitraWebFrame>
  );
}

export function MitraGuestOnly({ children }: { children: React.ReactNode }) {
  const { state } = useMitra();
  if (state.isAuthenticated) return <Navigate to="/mitra/beranda" replace />;
  return <>{children}</>;
}
