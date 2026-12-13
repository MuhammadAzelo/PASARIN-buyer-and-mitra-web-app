export function getStorePhoto(name: string): string | undefined {
  const n = name.toLowerCase();
  if (n.includes('indomaret')) return '/stores/indomaret.svg';
  if (n.includes('alfamidi')) return '/stores/alfamidi.svg';
  if (n.includes('alfamart')) return '/stores/alfamart.svg';
  return undefined;
}

export function getStoreBrandLabel(name: string): string {
  const n = name.toLowerCase();
  if (n.includes('indomaret')) return 'Indomaret';
  if (n.includes('alfamidi')) return 'Alfamidi';
  if (n.includes('alfamart')) return 'Alfamart';
  return 'Toko';
}
