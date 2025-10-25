// Service to fetch all train stations within a selected city/ward using
// OpenStreetMap Nominatim (for geocoding) and Overpass API (for stations).
// NO HARDCODED DATA - All stations are fetched dynamically from real APIs

function toTitleCase(input: string): string {
  if (!input) return input;
  return input
    .split(/\s|-/)
    .map(part => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(' ');
}

export async function fetchStationsForCity(prefecture: string, cityOrWard: string, language: string = 'ja'): Promise<string[]> {
  try {
    console.log(`🚉 Fetching stations for ${cityOrWard}, ${prefecture} (language: ${language})`);
    
    const cityTC = toTitleCase(cityOrWard || '');
    const prefTC = toTitleCase(prefecture || '');
    const candidates = [
      `${cityTC}, ${prefTC}, Japan`,
      `${cityTC}-shi, ${prefTC}, Japan`,
      `${cityTC} City, ${prefTC}, Japan`,
      `${cityTC}, Japan`,
      `${cityTC}-ku, ${prefTC}, Japan`,
      `${cityTC} Ward, ${prefTC}, Japan`
    ];

    let bbox: string[] | undefined;
    let foundLocation = '';
    
    // Try multiple location formats to find the city
    for (const q of candidates) {
      console.log(`🔍 Trying location: ${q}`);
      const nominatimUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}&limit=1&addressdetails=1`;
      const nominatimResp = await fetch(nominatimUrl, { 
        headers: { 
          'Accept': 'application/json',
          'User-Agent': 'SeaHome-Net/1.0'
        } 
      });
      const nominatimJson = await nominatimResp.json();
      if (Array.isArray(nominatimJson) && nominatimJson.length > 0 && nominatimJson[0]?.boundingbox?.length >= 4) {
        bbox = nominatimJson[0].boundingbox;
        foundLocation = q;
        console.log(`✅ Found location: ${foundLocation}`);
        break;
      }
    }

    if (!bbox || bbox.length < 4) {
      console.log(`❌ Could not find location for ${cityOrWard}, ${prefecture}`);
      return [];
    }

    const south = bbox[0];
    const north = bbox[1];
    const west = bbox[2];
    const east = bbox[3];

    console.log(`📍 Bounding box: ${south}, ${west}, ${north}, ${east}`);

    // Enhanced Overpass query to get more station types
    const overpassQuery = `
      [out:json][timeout:30];
      (
        node["railway"="station"](${south},${west},${north},${east});
        node["railway"="halt"](${south},${west},${north},${east});
        node["railway"="tram_stop"](${south},${west},${north},${east});
        node["public_transport"="station"](${south},${west},${north},${east});
        node["public_transport"="stop_position"](${south},${west},${north},${east});
        way["railway"="station"](${south},${west},${north},${east});
        way["railway"="halt"](${south},${west},${north},${east});
        way["railway"="tram_stop"](${south},${west},${north},${east});
        relation["railway"="station"](${south},${west},${north},${east});
        relation["public_transport"="station"](${south},${west},${north},${east});
      );
      out center;
    `;

    console.log(`🚉 Querying Overpass API for stations...`);
    const overpassResp = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8'
      },
      body: new URLSearchParams({ data: overpassQuery })
    });
    
    if (!overpassResp.ok) {
      throw new Error(`Overpass API error: ${overpassResp.status}`);
    }
    
    const overpassJson = await overpassResp.json();
    console.log(`📊 Overpass API returned ${overpassJson?.elements?.length || 0} elements`);

    const elements: Array<{ tags?: Record<string, string> }> = overpassJson?.elements || [];

    const resolveStationName = (tags: Record<string, string> | undefined): string | undefined => {
      if (!tags) return undefined;
      
      // Priority order for station names based on language
      console.log(`🌐 Language setting: ${language}, will prioritize ${language === 'ja' ? 'Japanese' : 'English'} names`);
      const namePriority = language === 'ja' ? [
        // Japanese language priority
        'name:ja',         // Japanese name (kanji/hiragana)
        'name',            // Default name (often Japanese)
        'name:ja_rm',      // Japanese romanized
        'name:romaji',     // Romaji
        'name_rm',         // Romanized name
        'int_name',        // International name
        'name:en',         // English name
        'official_name:en', // Official English name
        'alt_name:en',     // Alternative English name
        'loc_name:en',     // Local English name
        'brand:en',        // Brand name in English
        'operator:en'      // Operator name in English
      ] : [
        // English language priority
        'name:en',         // English name
        'official_name:en', // Official English name
        'alt_name:en',     // Alternative English name
        'loc_name:en',     // Local English name
        'brand:en',        // Brand name in English
        'operator:en',     // Operator name in English
        'int_name',        // International name
        'name',            // Default name
        'name:ja_rm',      // Japanese romanized
        'name:romaji',     // Romaji
        'name_rm',         // Romanized name
        'name:ja'          // Japanese name (fallback)
      ];
      
      for (const nameField of namePriority) {
        if (tags[nameField] && tags[nameField].trim()) {
          console.log(`🏷️ Selected name field: ${nameField} = "${tags[nameField].trim()}"`);
          return tags[nameField].trim();
        }
      }
      
      return undefined;
    };

    const stationNames = elements
      .map(el => resolveStationName(el.tags))
      .filter((name): name is string => Boolean(name && name.trim()))
      .map(name => name.trim());

    // Remove duplicates and sort
    const uniqueStations = Array.from(new Set(stationNames)).sort((a, b) => a.localeCompare(b));
    
    console.log(`✅ Found ${uniqueStations.length} unique stations for ${cityOrWard}, ${prefecture}`);
    console.log(`🚉 Stations:`, uniqueStations.slice(0, 10), uniqueStations.length > 10 ? '...' : '');
    
    return uniqueStations;
  } catch (error) {
    console.error(`❌ Error fetching stations for ${cityOrWard}, ${prefecture}:`, error);
    return [];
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


