// Service to fetch all train stations within a selected city/ward using
// OpenStreetMap Nominatim (for geocoding) and Overpass API (for stations).

const fallbackByCityPrefecture: Record<string, string[]> = {
  'kanagawa:kawasaki': [
    'Kawasaki', 'Shin-Kawasaki', 'Hama-Kawasaki', 'Shitte', 'Kashimada', 'Hirama',
    'Musashi-Kosugi', 'Musashi-Nakahara', 'Musashi-Shinjo', 'Tsudayama', 'Musashi-Mizonokuchi',
    'Shin-Maruko', 'Motosumiyoshi', 'Futako-Shinchi', 'Takatsu', 'Mizonokuchi', 'Kajigaya', 'Miyazakidai', 'Miyamaedaira', 'Saginuma',
    'Noborito', 'Mukogaoka-Yuen', 'Ikuta', 'Yomiuriland-mae', 'Yurigaoka', 'Shin-Yurigaoka', 'Kakio',
    'Keikyu Kawasaki', 'Minatocho', 'Asada', 'Kawasaki-Daishi', 'Higashi-Monzen', 'Sangyo-doro'
  ]
};

function toTitleCase(input: string): string {
  if (!input) return input;
  return input
    .split(/\s|-/)
    .map(part => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(' ');
}

export async function fetchStationsForCity(prefecture: string, cityOrWard: string): Promise<string[]> {
  try {
    const cityTC = toTitleCase(cityOrWard || '');
    const prefTC = toTitleCase(prefecture || '');
    const candidates = [
      `${cityTC}, ${prefTC}, Japan`,
      `${cityTC}-shi, ${prefTC}, Japan`,
      `${cityTC} City, ${prefTC}, Japan`,
      `${cityTC}, Japan`
    ];

    let bbox: string[] | undefined;
    for (const q of candidates) {
      const nominatimUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}&limit=1&addressdetails=1`;
      const nominatimResp = await fetch(nominatimUrl, { headers: { 'Accept': 'application/json' } });
      const nominatimJson = await nominatimResp.json();
      if (Array.isArray(nominatimJson) && nominatimJson.length > 0 && nominatimJson[0]?.boundingbox?.length >= 4) {
        bbox = nominatimJson[0].boundingbox;
        break;
      }
    }

    if (!bbox || bbox.length < 4) {
      const key = `${(prefecture || '').toLowerCase()}:${(cityOrWard || '').toLowerCase()}`;
      return (fallbackByCityPrefecture[key] || []).slice().sort((a, b) => a.localeCompare(b));
    }

    const south = bbox[0];
    const north = bbox[1];
    const west = bbox[2];
    const east = bbox[3];

    // Overpass query: railway=station and public_transport=station within bbox
    const overpassQuery = `
      [out:json][timeout:25];
      (
        node["railway"="station"](${south},${west},${north},${east});
        way["railway"="station"](${south},${west},${north},${east});
        relation["railway"="station"](${south},${west},${north},${east});
        node["public_transport"="station"](${south},${west},${north},${east});
      );
      out center;
    `;

    const overpassResp = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8'
      },
      body: new URLSearchParams({ data: overpassQuery })
    });
    const overpassJson = await overpassResp.json();

    const elements: Array<{ tags?: Record<string, string> }> = overpassJson?.elements || [];

    const resolveEnglishName = (tags: Record<string, string> | undefined): string | undefined => {
      if (!tags) return undefined;
      return (
        tags['name:en'] ||
        tags['official_name:en'] ||
        tags['alt_name:en'] ||
        tags['int_name'] ||
        tags['loc_name:en'] ||
        tags['name:ja_rm'] ||
        tags['name:romaji'] ||
        tags['name_rm'] ||
        tags['brand:en'] ||
        tags['operator:en'] ||
        tags['name']
      );
    };

    const names = elements
      .map(el => resolveEnglishName(el.tags))
      .filter((n): n is string => Boolean(n));

    const key = `${(prefecture || '').toLowerCase()}:${(cityOrWard || '').toLowerCase()}`;
    const fallback = fallbackByCityPrefecture[key] || [];
    const merged = Array.from(new Set([...names, ...fallback]));
    const unique = merged.sort((a, b) => a.localeCompare(b));
    return unique;
  } catch {
    const key = `${(prefecture || '').toLowerCase()}:${(cityOrWard || '').toLowerCase()}`;
    return (fallbackByCityPrefecture[key] || []).slice().sort((a, b) => a.localeCompare(b));
  }
}

export default { fetchStationsForCity };

export interface StationSearchItem {
  name: string;
  displayName: string;
  lat: number;
  lon: number;
  prefecture?: string;
  city?: string;
}

export async function searchStationsByName(query: string): Promise<StationSearchItem[]> {
  if (!query || query.trim().length < 2) return [];
  const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query + ' station, Japan')}&limit=10&addressdetails=1`;
  const resp = await fetch(url, { headers: { 'Accept': 'application/json' } });
  const json = await resp.json();
  if (!Array.isArray(json)) return [];

  return json.map((item: any) => {
    const address = item?.address || {};
    const displayName: string = item?.display_name || item?.name || query;
    const name: string = item?.namedetails?.['name:en'] || item?.namedetails?.name || item?.name || displayName;
    const prefecture = address?.state || address?.province || undefined;
    const city = address?.city || address?.town || address?.village || address?.municipality || address?.suburb || undefined;
    return {
      name,
      displayName,
      lat: parseFloat(item.lat),
      lon: parseFloat(item.lon),
      prefecture,
      city
    } as StationSearchItem;
  });
}


