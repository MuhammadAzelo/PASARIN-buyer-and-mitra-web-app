import { createContext, useContext } from 'react';
import { useMitraStore } from './store';

type MitraCtx = ReturnType<typeof useMitraStore>;
const Ctx = createContext<MitraCtx | null>(null);

export function MitraProvider({ children }: { children: React.ReactNode }) {
  const store = useMitraStore();
  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useMitra() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useMitra must be used inside MitraProvider');
  return v;
}

export function Toasts() {
  const { toasts } = useMitra();
  return (
    <div className="pointer-events-none fixed inset-x-4 top-4 z-[60] flex flex-col gap-2">
      {toasts.map((t) => (
        <div key={t.id} className={`pointer-events-auto rounded-xl border px-4 py-3 text-sm font-semibold shadow-[0_12px_32px_rgba(24,59,86,0.16)] text-white ${t.type === 'success' ? 'bg-[#087E83] border-[#06666A]' : 'bg-red-500 border-red-600'}`}>
          {t.text}
        </div>
      ))}
    </div>
  );
}
