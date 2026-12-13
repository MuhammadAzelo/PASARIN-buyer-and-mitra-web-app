import { Routes, Route, Navigate } from 'react-router-dom';
import { MitraProvider } from './MitraContext';
import { MitraPublicLayout, MitraProtectedLayout } from './layouts';
import { MitraLanding } from './pages/Landing';
import { MitraRegister } from './pages/Register';
import { MitraLogin } from './pages/Login';
import { MitraDashboard } from './pages/Dashboard';
import { MitraProducts } from './pages/Products';
import { MitraProductForm } from './pages/ProductForm';
import { MitraProductDetail } from './pages/ProductDetail';
import { MitraPriceHistory } from './pages/PriceHistory';
import { MitraProfile } from './pages/Profile';

export function MitraAppRoutes() {
  return (
    <MitraProvider>
      <Routes>
        <Route element={<MitraPublicLayout />}>
          <Route index element={<MitraLanding />} />
          <Route path="daftar" element={<MitraRegister />} />
          <Route path="masuk" element={<MitraLogin />} />
        </Route>
        <Route element={<MitraProtectedLayout />}>
          <Route path="beranda" element={<MitraDashboard />} />
          <Route path="produk" element={<MitraProducts />} />
          <Route path="produk/tambah" element={<MitraProductForm mode="add" />} />
          <Route path="produk/:id" element={<MitraProductDetail />} />
          <Route path="produk/:id/edit" element={<MitraProductForm mode="edit" />} />
          <Route path="riwayat-harga" element={<MitraPriceHistory />} />
          <Route path="profil" element={<MitraProfile />} />
        </Route>
        <Route path="*" element={<Navigate to="/mitra" replace />} />
      </Routes>
    </MitraProvider>
  );
}
