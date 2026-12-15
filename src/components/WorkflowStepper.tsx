import { Check, Lock, Unlock } from 'lucide-react';
import type { PageId } from '../types';

interface WorkflowStepperProps {
  activePage: PageId;
  step1Ready: boolean;
  step2Ready: boolean;
  checklistCompleted: boolean;
  priceCompared: boolean;
  freeExploreMode: boolean;
  isPageUnlocked: (page: PageId) => boolean;
  onNavigate: (page: PageId) => void;
  onToggleFreeMode: () => void;
}

const STEPS: Array<{
  num: number;
  page: PageId;
  label: string;
}> = [
  { num: 1, page: 'budget', label: 'Atur Budget' },
  { num: 2, page: 'optimizer', label: 'Smart Optimizer' },
  { num: 3, page: 'price-comparison', label: 'Banding Harga' },
  { num: 4, page: 'shopping-list', label: 'Daftar Belanja' },
  { num: 5, page: 'history', label: 'Riwayat Belanja' },
];

export function WorkflowStepper({
  activePage,
  step1Ready,
  step2Ready,
  checklistCompleted,
  priceCompared,
  freeExploreMode,
  isPageUnlocked,
  onNavigate,
  onToggleFreeMode,
}: WorkflowStepperProps) {
  const isCompleted = (page: PageId) => {
    if (page === 'budget') return checklistCompleted || step1Ready;
    if (page === 'optimizer') return checklistCompleted || (step1Ready && step2Ready);
    if (page === 'price-comparison') {
      return checklistCompleted || (step1Ready && step2Ready && priceCompared);
    }
    if (page === 'shopping-list') return checklistCompleted;
    if (page === 'history') return checklistCompleted;
    return false;
  };

  return (
    <div
      aria-label="Alur langkah belanja"
      className="mb-6 rounded-2xl border border-[#DCEEEB] bg-white px-4 py-3 shadow-[0_2px_8px_rgba(24,59,86,0.03)]"
    >
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <ol className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5 xl:pb-0">
          {STEPS.map((step, idx) => {
            const unlocked = isPageUnlocked(step.page);
            const active = activePage === step.page;
            const completed = isCompleted(step.page);
            const done = completed && !active;

            return (
              <li key={step.page} className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onNavigate(step.page)}
                  aria-current={active ? 'step' : undefined}
                  className={`inline-flex min-h-[36px] items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                    active
                      ? 'border-[#087E83] bg-[#087E83] text-white'
                      : !unlocked
                      ? 'border-dashed border-[#DCEEEB] bg-[#F4FAF9] text-[#8AA0B2] hover:border-[#C5E5DF]'
                      : done
                      ? 'border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D] hover:bg-[#DCFCE7]'
                      : 'border-[#DCEEEB] bg-[#F4FAF9] text-[#183B56] hover:border-[#087E83]'
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-extrabold ${
                      active
                        ? 'bg-white/20 text-white'
                        : !unlocked
                        ? 'bg-[#E2E8F0] text-[#64748B]'
                        : done
                        ? 'bg-[#15803D] text-white'
                        : 'bg-white text-[#087E83]'
                    }`}
                  >
                    {!unlocked ? (
                      <Lock className="h-3 w-3" aria-hidden="true" />
                    ) : completed ? (
                      <Check className="h-3 w-3" aria-hidden="true" />
                    ) : (
                      step.num
                    )}
                  </span>
                  <span>{step.label}</span>
                </button>
                {idx < STEPS.length - 1 && (
                  <span className="text-xs font-bold text-[#C5D6E1]" aria-hidden="true">
                    →
                  </span>
                )}
              </li>
            );
          })}
        </ol>

        <button
          type="button"
          onClick={onToggleFreeMode}
          className={`inline-flex min-h-[34px] shrink-0 items-center justify-center gap-1.5 self-start rounded-xl border px-3 py-1.5 text-[11px] font-bold transition-colors xl:self-auto ${
            freeExploreMode
              ? 'border-[#087E83] bg-[#E6F4F4] text-[#087E83]'
              : 'border-[#DCEEEB] bg-[#F4FAF9] text-[#526D82] hover:border-[#087E83] hover:text-[#183B56]'
          }`}
          title="Alihkan antara panduan bertahap (terkunci) dan akses bebas semua tahap"
        >
          {freeExploreMode ? (
            <>
              <Unlock className="h-3.5 w-3.5" aria-hidden="true" />
              Akses Bebas: Aktif
            </>
          ) : (
            <>
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              Alur Bertahap: Aktif
            </>
          )}
        </button>
      </div>
    </div>
  );
}
