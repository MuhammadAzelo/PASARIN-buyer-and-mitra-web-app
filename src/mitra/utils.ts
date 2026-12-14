export function formatRupiah(n: number): string {
  return 'Rp ' + Math.round(n).toLocaleString('id-ID');
}

export function formatDateTime(ts: number): string {
  const d = new Date(ts);
  const months = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
  const day = d.getDate();
  const mon = months[d.getMonth()];
  const year = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${day} ${mon} ${year} • ${hh}.${mm}`;
}

export function formatViews(n: number): string {
  if (n >= 1000) {
    const v = n / 1000;
    return (Number.isInteger(v) ? String(v) : v.toFixed(1)) + 'K';
  }
  return String(n);
}

/**
 * Internal state still stores 'Aktif' / 'Nonaktif' (kept for saved data),
 * but the UI always talks about availability: Tersedia / Tidak Tersedia.
 */
export function statusLabel(status: 'Aktif' | 'Nonaktif'): string {
  return status === 'Aktif' ? 'Tersedia' : 'Tidak Tersedia';
}

