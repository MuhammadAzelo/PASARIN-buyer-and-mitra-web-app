import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { BuyerApp } from './BuyerApp';
import { MitraAppRoutes } from './mitra/MitraApp';
import { MitraProvider } from './mitra/MitraContext';

export function App() {
  return (
    <MitraProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<BuyerApp />} />
          <Route path="/mitra/*" element={<MitraAppRoutes />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </MitraProvider>
  );
}

export default App;
