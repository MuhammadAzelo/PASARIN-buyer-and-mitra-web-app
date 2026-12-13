export interface GeoPoint {
  lat: number;
  lon: number;
}

export function haversineKm(a: GeoPoint, b: GeoPoint): number {
  const toRad = (v: number) => (v * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function estimateTransportCost(distanceKm: number): { cost: number; mode: string } {
  if (distanceKm <= 0.6) return { cost: 0, mode: 'Jalan kaki' };
  if (distanceKm <= 2) return { cost: 3000, mode: 'Motor / Angkot' };
  if (distanceKm <= 5) return { cost: 10000, mode: 'Ojek online' };
  return { cost: 15000, mode: 'Ojek / Angkot' };
}

export function getCurrentPosition(): Promise<GeoPoint> {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) {
      reject(new Error('Browser tidak mendukung GPS/lokasi.'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          reject(new Error('Izin lokasi ditolak. Aktifkan izin lokasi di browser lalu coba lagi.'));
        } else if (err.code === err.TIMEOUT) {
          reject(new Error('Waktu permintaan lokasi habis. Coba lagi.'));
        } else {
          reject(new Error('Lokasi tidak bisa dideteksi. Pastikan GPS aktif.'));
        }
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }
    );
  });
}

function normalizeName(name: string): string {
  return name.replace(/\s+/g, ' ').trim();
}

function makeStoreId(name: string, lat: number, lon: number): string {
  const slug = normalizeName(name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 28);
  return `osm-${slug}-${Math.round(lat * 10000)}-${Math.round(lon * 10000)}`;
}

type OverpassElement = {
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
};

type NearbyStore = {
  id: string;
  name: string;
  shortName: string;
  address: string;
  distanceKm: number;
  transportCost: number;
  transportMode: string;
  lat: number;
  lon: number;
};

const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
];

function buildQuery(point: GeoPoint, radiusMeters: number): string {
  // Fokus ke toko retail nyata yang relevan untuk belanja harian.
  return `
[out:json][timeout:25];
(
  node["shop"~"^(supermarket|convenience|department_store|general|wholesale|variety_store|greengrocer|bakery|butcher|seafood|mini_market|minimarket)$"](around:${radiusMeters},${point.lat},${point.lon});
  way["shop"~"^(supermarket|convenience|department_store|general|wholesale|variety_store|greengrocer|bakery|butcher|seafood|mini_market|minimarket)$"](around:${radiusMeters},${point.lat},${point.lon});
  relation["shop"~"^(supermarket|convenience|department_store|general|wholesale|variety_store)$"](around:${radiusMeters},${point.lat},${point.lon});
  node["amenity"="marketplace"](around:${radiusMeters},${point.lat},${point.lon});
  way["amenity"="marketplace"](around:${radiusMeters},${point.lat},${point.lon});
);
out body center;
`;
}

async function fetchOverpass(point: GeoPoint, radiusMeters: number): Promise<OverpassElement[]> {
  const query = buildQuery(point, radiusMeters);
  let lastError: Error | null = null;

  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 20000);
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
          Accept: 'application/json',
        },
        body: `data=${encodeURIComponent(query)}`,
        signal: controller.signal,
      });
      clearTimeout(timer);

      const text = await res.text();
      if (!res.ok) {
        lastError = new Error(`Gagal mengambil data toko terdekat (server peta ${res.status}).`);
        continue;
      }

      let data: { elements?: OverpassElement[]; remark?: string };
      try {
        data = JSON.parse(text) as { elements?: OverpassElement[]; remark?: string };
      } catch {
        lastError = new Error('Server peta sedang sibuk (respons tidak valid).');
        continue;
      }

      if (data.remark && !Array.isArray(data.elements)) {
        lastError = new Error('Server peta sedang sibuk.');
        continue;
      }

      return data.elements ?? [];
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') {
        lastError = new Error('Permintaan data toko timeout.');
      } else {
        lastError = e instanceof Error ? e : new Error('Gagal mengambil data toko.');
      }
    }
  }

  throw lastError ?? new Error('Gagal mengambil data toko dari OpenStreetMap.');
}

function pickName(tags: Record<string, string>): string | null {
  const name = normalizeName(tags.name || tags['name:id'] || tags.brand || tags.operator || '');
  if (name) return name;
  const brand = normalizeName(tags.brand || '');
  const shop = tags.shop;
  if (brand) return brand;
  if (shop === 'supermarket') return 'Supermarket';
  if (shop === 'convenience') return 'Minimarket';
  if (shop === 'marketplace' || tags.amenity === 'marketplace') return 'Pasar';
  return null;
}

function buildAddress(tags: Record<string, string>): string {
  const street = [tags['addr:street'], tags['addr:housenumber']].filter(Boolean).join(' ');
  const locality = [tags['addr:neighbourhood'], tags['addr:suburb'], tags['addr:village'], tags['addr:district']]
    .filter(Boolean)[0];
  const city = [tags['addr:city'], tags['addr:town'], tags['addr:regency']].filter(Boolean)[0];
  const parts = [street, locality, city].filter(Boolean);
  if (parts.length > 0) return parts.join(', ');
  if (tags['addr:full']) return tags['addr:full'];
  return 'Dekat lokasi Anda';
}

function isRelevantStore(tags: Record<string, string>, name: string): boolean {
  const shop = (tags.shop || '').toLowerCase();
  const amenity = (tags.amenity || '').toLowerCase();
  const n = name.toLowerCase();
  const retailShops = new Set(['supermarket', 'convenience', 'department_store', 'general', 'wholesale', 'variety_store', 'greengrocer', 'bakery', 'butcher', 'seafood', 'minimarket', 'mini_market']);
  if (amenity === 'marketplace') return true;
  if (retailShops.has(shop)) return true;
  if (/(alfamart|alfamidi|indomaret|superindo|hypermart|transmart|carrefour|lotte|giant|farmer|grand lucky|total buah|ranch market|yogya|borma|nata|warung|toko)/i.test(n)) return true;
  return false;
}

function mapOverpassElements(elements: OverpassElement[], point: GeoPoint): NearbyStore[] {
  return elements
    .map((el) => {
      const lat = el.lat ?? el.center?.lat;
      const lon = el.lon ?? el.center?.lon;
      const tags = el.tags ?? {};
      const nameRaw = pickName(tags);
      if (lat == null || lon == null || !nameRaw) return null;
      const name = normalizeName(nameRaw);
      if (!isRelevantStore(tags, name)) return null;
      const distanceKm = haversineKm(point, { lat, lon });
      const transport = estimateTransportCost(distanceKm);
      const address = buildAddress(tags);
      const shortName = name.length > 26 ? name.slice(0, 25).trim() + '?' : name;
      return {
        id: makeStoreId(name, lat, lon),
        name,
        shortName,
        address,
        distanceKm: Math.round(distanceKm * 10) / 10,
        transportCost: transport.cost,
        transportMode: transport.mode,
        lat,
        lon,
      };
    })
    .filter((v): v is NonNullable<typeof v> => v !== null);
}

type NominatimItem = {
  place_id?: number;
  lat: string;
  lon: string;
  name?: string;
  display_name?: string;
  type?: string;
  class?: string;
  address?: Record<string, string>;
};

async function fetchNominatimFallback(point: GeoPoint, radiusMeters: number): Promise<NearbyStore[]> {
  // Fallback: cari POI retail nyata via Nominatim bounded search (tanpa API key).
  const dLat = radiusMeters / 111320;
  const dLon = radiusMeters / (111320 * Math.cos((point.lat * Math.PI) / 180) || 1);
  const viewbox = `${point.lon - dLon},${point.lat + dLat},${point.lon + dLon},${point.lat - dLat}`; // left,top,right,bottom
  const terms = ['Alfamart', 'Indomaret', 'Alfamidi', 'supermarket', 'minimarket', 'swalayan'];
  const results: NearbyStore[] = [];

  for (const term of terms) {
    try {
      const url = new URL('https://nominatim.openstreetmap.org/search');
      url.searchParams.set('format', 'jsonv2');
      url.searchParams.set('q', term);
      url.searchParams.set('limit', '10');
      url.searchParams.set('bounded', '1');
      url.searchParams.set('viewbox', viewbox);
      url.searchParams.set('addressdetails', '1');
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 10000);
      const res = await fetch(url.toString(), {
        headers: { Accept: 'application/json', 'Accept-Language': 'id' },
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (!res.ok) continue;
      const data = (await res.json()) as NominatimItem[];
      for (const item of data) {
        const lat = Number(item.lat);
        const lon = Number(item.lon);
        if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;
        const nm = normalizeName(item.name || (item.display_name || '').split(',')[0] || term);
        if (!nm) continue;
        const cls = (item.class || '').toLowerCase();
        const typ = (item.type || '').toLowerCase();
        const looksRetail = ['shop', 'amenity'].includes(cls) ||
          ['supermarket', 'convenience', 'marketplace', 'grocery', 'general', 'department_store', 'retail'].includes(typ) ||
          /(alfamart|alfamidi|indomaret|supermarket|mart|toko|swalayan|hypermart)/i.test(nm);
        if (!looksRetail) continue;
        const distanceKm = haversineKm(point, { lat, lon });
        if (distanceKm * 1000 > radiusMeters * 1.2) continue;
        const transport = estimateTransportCost(distanceKm);
        const addrObj = item.address ?? {};
        const address = [addrObj.road, addrObj.neighbourhood || addrObj.suburb || addrObj.village, addrObj.city || addrObj.town || addrObj.county]
          .filter(Boolean)
          .join(', ') || (item.display_name || 'Dekat lokasi Anda').split(',').slice(0, 3).join(',').trim();
        const shortName = nm.length > 26 ? nm.slice(0, 25).trim() + '?' : nm;
        results.push({
          id: makeStoreId(nm, lat, lon),
          name: nm,
          shortName,
          address,
          distanceKm: Math.round(distanceKm * 10) / 10,
          transportCost: transport.cost,
          transportMode: transport.mode,
          lat,
          lon,
        });
      }
    } catch {
      // ignore term failure, try next
    }
  }
  return results;
}

type PhotonFeature = {
  geometry?: { coordinates?: [number, number] }; // [lon, lat]
  properties?: { name?: string; street?: string; city?: string; district?: string; suburb?: string; housenumber?: string; osm_value?: string; osm_key?: string; };
};

async function fetchPhotonFallback(point: GeoPoint, radiusMeters: number): Promise<NearbyStore[]> {
  // Fallback tambahan: Photon (komoot) berbasis OSM, CORS-friendly.
  const terms = ['alfamart', 'indomaret', 'supermarket', 'minimarket'];
  const results: NearbyStore[] = [];
  for (const term of terms) {
    try {
      const url = new URL('https://photon.komoot.io/api/');
      url.searchParams.set('q', term);
      url.searchParams.set('lat', String(point.lat));
      url.searchParams.set('lon', String(point.lon));
      url.searchParams.set('limit', '10');
      url.searchParams.set('lang', 'en');
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 10000);
      const res = await fetch(url.toString(), { headers: { Accept: 'application/json' }, signal: controller.signal });
      clearTimeout(timer);
      if (!res.ok) continue;
      const data = (await res.json()) as { features?: PhotonFeature[] };
      for (const f of data.features ?? []) {
        const coords = f.geometry?.coordinates;
        const lon = coords?.[0];
        const lat = coords?.[1];
        if (lat == null || lon == null) continue;
        const p = f.properties ?? {};
        const nm = normalizeName(p.name || term);
        if (!nm) continue;
        const key = (p.osm_key || '').toLowerCase();
        const val = (p.osm_value || '').toLowerCase();
        const looksRetail = key === 'shop' || ['supermarket', 'convenience', 'marketplace', 'department_store', 'general'].includes(val) || /(alfamart|alfamidi|indomaret|supermarket|mart|swalayan)/i.test(nm);
        if (!looksRetail) continue;
        const distanceKm = haversineKm(point, { lat, lon });
        if (distanceKm * 1000 > radiusMeters * 1.3) continue;
        const transport = estimateTransportCost(distanceKm);
        const address = [ [p.street, p.housenumber].filter(Boolean).join(' '), p.suburb || p.district, p.city ].filter(Boolean).join(', ') || 'Dekat lokasi Anda';
        const shortName = nm.length > 26 ? nm.slice(0, 25).trim() + '?' : nm;
        results.push({
          id: makeStoreId(nm, lat, lon),
          name: nm,
          shortName,
          address,
          distanceKm: Math.round(distanceKm * 10) / 10,
          transportCost: transport.cost,
          transportMode: transport.mode,
          lat,
          lon,
        });
      }
    } catch {
      // ignore
    }
  }
  return results;
}

function rankAndDedupe(stores: NearbyStore[]): NearbyStore[] {
  const byKey = new Map<string, NearbyStore>();
  for (const s of stores) {
    const key = `${normalizeName(s.name).toLowerCase()}|${s.lat.toFixed(3)}|${s.lon.toFixed(3)}`;
    const prev = byKey.get(key);
    if (!prev || s.distanceKm < prev.distanceKm) byKey.set(key, s);
  }
  const unique = Array.from(byKey.values());
  unique.sort((a, b) => {
    const dist = a.distanceKm - b.distanceKm;
    if (Math.abs(dist) > 0.15) return dist;
    const score = (name: string) => /(alfamart|alfamidi|indomaret|superindo|hypermart|transmart|carrefour|lotte|giant)/i.test(name) ? 0 : 1;
    return score(a.name) - score(b.name);
  });
  return unique;
}

export async function fetchNearbyStores(
  point: GeoPoint,
  radiusMeters = 3000
): Promise<NearbyStore[]> {
  const radii = Array.from(new Set([Math.min(radiusMeters, 2000), radiusMeters, Math.max(radiusMeters, 5000)])).sort((a, b) => a - b);
  let collected: NearbyStore[] = [];
  let lastErr: Error | null = null;

  // 1) Overpass (utama)
  for (const r of radii) {
    try {
      const elements = await fetchOverpass(point, r);
      const mapped = mapOverpassElements(elements, point);
      if (mapped.length > 0) {
        collected = collected.concat(mapped);
        if (rankAndDedupe(collected).length >= 5) break;
      }
    } catch (e) {
      lastErr = e instanceof Error ? e : new Error('Gagal mengambil data toko.');
    }
  }

  // 2) Fallback Nominatim/Photon jika Overpass kosong/gagal (server peta sering sibuk)
  if (rankAndDedupe(collected).length < 3) {
    try {
      const nom = await fetchNominatimFallback(point, Math.max(radiusMeters, 4000));
      collected = collected.concat(nom);
    } catch {
      // ignore
    }
  }
  if (rankAndDedupe(collected).length < 3) {
    try {
      const photon = await fetchPhotonFallback(point, Math.max(radiusMeters, 4000));
      collected = collected.concat(photon);
    } catch {
      // ignore
    }
  }

  const unique = rankAndDedupe(collected);
  if (unique.length === 0) {
    if (lastErr) throw new Error(lastErr.message + ' Coba lagi sebentar.');
    return [];
  }
  return unique.slice(0, 8);
}
