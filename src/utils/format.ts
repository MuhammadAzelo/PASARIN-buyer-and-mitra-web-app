import type { BudgetPeriod, Transaction, UnitType } from '../types';

export function formatRupiah(amount: number): string {
  const rounded = Math.round(amount);
  const abs = Math.abs(rounded);
  const formatted = abs.toLocaleString('id-ID');
  return rounded < 0 ? `-Rp${formatted}` : `Rp${formatted}`;
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'PS';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function formatNormalizedUnitPrice(
  price: number,
  unitSize: number,
  unitLabel: UnitType
): string {
  const safeSize = unitSize > 0 ? unitSize : 1;
  if (unitLabel === 'gr') {
    const perKg = (price / safeSize) * 1000;
    return `${formatRupiah(perKg)} / kg`;
  }
  if (unitLabel === 'ml') {
    const perLiter = (price / safeSize) * 1000;
    return `${formatRupiah(perLiter)} / L`;
  }
  const perUnit = price / safeSize;
  return `${formatRupiah(perUnit)} / ${unitLabel}`;
}

export function filterTransactionsByPeriod(
  transactions: Transaction[],
  period: BudgetPeriod,
  nowMs: number = Date.now()
): Transaction[] {
  if (period === 'Sesuai Kebutuhan') return transactions;

  const DAY_MS = 24 * 60 * 60 * 1000;
  const windowMs =
    period === 'Harian'
      ? DAY_MS
      : period === 'Mingguan'
      ? 7 * DAY_MS
      : 30 * DAY_MS;

  return transactions.filter((t) => nowMs - t.createdAt <= windowMs);
}
