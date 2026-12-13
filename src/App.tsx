import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { BuyerApp } from './BuyerApp';
import { MitraAppRoutes } from './mitra/MitraApp';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<BuyerApp />} />
        <Route path="/mitra/*" element={<MitraAppRoutes />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
