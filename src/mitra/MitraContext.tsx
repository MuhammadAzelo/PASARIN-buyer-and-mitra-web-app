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
    <div className="pointer-events-none absolute top-4 inset-x-4 z-50 flex flex-col gap-2">
      {toasts.map((t) => (
        <div key={t.id} className={`pointer-events-auto rounded-xl px-4 py-3 text-sm font-semibold shadow-lg text-white ${t.type === 'success' ? 'bg-emerald-600' : 'bg-red-500'}`}>
          {t.text}
        </div>
      ))}
    </div>
  );
}
