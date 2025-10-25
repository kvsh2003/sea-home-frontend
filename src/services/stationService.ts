// Service to fetch all train stations within a selected city/ward using
// OpenStreetMap Nominatim (for geocoding) and Overpass API (for stations).
// NO HARDCODED DATA - All stations are fetched dynamically from real APIs

// Translation mapping for common Japanese station names to English
const stationTranslations: Record<string, string> = {
  // Sapporo area stations
  'あいの里教育大': 'Ainosato-Kyōikudai',
  'あいの里公園': 'Ainosato-Kōen',
  'あいの里公園駅': 'Ainosato-Kōen Station',
  'さっぽろ': 'Sapporo',
  'さなえ橋': 'Sanae-bashi',
  'すすきの': 'Susukino',
  'バスセンター': 'Bus Center',
  'バスセンター前': 'Bus Center-mae',
  '大通': 'Ōdōri',
  '札幌': 'Sapporo',
  '新札幌': 'Shin-Sapporo',
  '新千歳空港': 'New Chitose Airport',
  '千歳': 'Chitose',
  '小樽': 'Otaru',
  '函館': 'Hakodate',
  '旭川': 'Asahikawa',
  '帯広': 'Obihiro',
  '釧路': 'Kushiro',
  '北見': 'Kitami',
  '室蘭': 'Muroran',
  '苫小牧': 'Tomakomai',
  '江別': 'Ebetsu',
  '岩見沢': 'Iwamizawa',
  '石狩': 'Ishikari',
  '北広島': 'Kitahiroshima',
  '恵庭': 'Eniwa',
  '登別': 'Noboribetsu',
  '伊達': 'Date',
  '砂川': 'Sunagawa',
  '滝川': 'Takikawa',
  '深川': 'Fukagawa',
  // Tokyo area stations
  '東京': 'Tokyo',
  '新宿': 'Shinjuku',
  '渋谷': 'Shibuya',
  '池袋': 'Ikebukuro',
  '上野': 'Ueno',
  '品川': 'Shinagawa',
  '新橋': 'Shimbashi',
  '有楽町': 'Yūrakuchō',
  '銀座': 'Ginza',
  '六本木': 'Roppongi',
  '赤坂': 'Akasaka',
  '恵比寿': 'Ebisu',
  '目黒': 'Meguro',
  '五反田': 'Gotanda',
  '大崎': 'Ōsaki',
  '武蔵小杉': 'Musashi-Kosugi',
  '横浜': 'Yokohama',
  '川崎': 'Kawasaki',
  '田町': 'Tamachi',
  '浜松町': 'Hamamatsuchō',
  '神田': 'Kanda',
  '秋葉原': 'Akihabara',
  '御徒町': 'Okachimachi',
  '鶯谷': 'Uguisudani',
  '日暮里': 'Nippori',
  '西日暮里': 'Nishi-Nippori',
  '田端': 'Tabata',
  '駒込': 'Komagome',
  '巣鴨': 'Sugamo',
  '大塚': 'Ōtsuka',
  '目白': 'Mejiro',
  '高田馬場': 'Takadanobaba',
  '新大久保': 'Shin-Ōkubo',
  '代々木': 'Yoyogi',
  '原宿': 'Harajuku',
  '新丸子': 'Shin-Maruko',
  '武蔵中原': 'Musashi-Nakahara',
  '武蔵新城': 'Musashi-Shinjō',
  '武蔵溝ノ口': 'Musashi-Mizonokuchi',
  '溝の口': 'Mizonokuchi',
  '久地': 'Kuji',
  '津田山': 'Tsudayama',
  '登戸': 'Noborito',
  '向ヶ丘遊園': 'Mukōgaoka-Yūen',
  '生田': 'Ikuta',
  '読売ランド前': 'Yomiuri-Land-mae',
  '新百合ヶ丘': 'Shin-Yurigaoka',
  '百合ヶ丘': 'Yurigaoka',
  '新川崎': 'Shin-Kawasaki',
  '鶴川': 'Tsurukawa',
  '玉川学園前': 'Tamagawa-Gakuen-mae',
  '町田': 'Machida',
  '相模大野': 'Sagamiono',
  '小田急相模原': 'Odakyū-Sagamihara',
  '相模原': 'Sagamihara',
  '橋本': 'Hashimoto',
  '相模湖': 'Sagami-Ko',
  '藤野': 'Fujino',
  '上野原': 'Uenohara',
  '四方津': 'Shikatsutsu',
  '東秋留': 'Higashi-Akiru',
  '秋川': 'Akiru',
  '武蔵増戸': 'Musashi-Masuko',
  '武蔵五日市': 'Musashi-Itsukaichi',
  '東福生': 'Higashi-Fussa',
  '福生': 'Fussa',
  '牛浜': 'Ushihama',
  '拝島': 'Haijima',
  '東大和市': 'Higashi-Yamato',
  '小作': 'Kozaku',
  '河辺': 'Kawabe',
  '東青梅': 'Higashi-Ōme',
  '青梅': 'Ōme',
  '宮ノ平': 'Miyano-hira',
  '日向和田': 'Hyūga-Wada',
  '石神前': 'Ishigami-mae',
  '二俣尾': 'Futamatao',
  '軍畑': 'Gunbata',
  '沢井': 'Sawai',
  '御嶽': 'Mitake',
  '川井': 'Kawai',
  '古里': 'Furusato',
  '鳩ノ巣': 'Hatonosu',
  '白丸': 'Shiromaru',
  '奥多摩': 'Okutama',
  // Yokohama area stations
  '桜木町': 'Sakuragichō',
  '関内': 'Kannai',
  '石川町': 'Ishikawachō',
  '山手': 'Yamate',
  '根岸': 'Negishi',
  '磯子': 'Isogo',
  '新杉田': 'Shin-Sugita',
  '杉田': 'Sugita',
  '本郷台': 'Hongōdai',
  '港南台': 'Kōnandai',
  '洋光台': 'Yōkōdai',
  '新大船': 'Shin-Ōfuna',
  '大船': 'Ōfuna',
  '北鎌倉': 'Kita-Kamakura',
  '鎌倉': 'Kamakura',
  '逗子': 'Zushi',
  '東逗子': 'Higashi-Zushi',
  '新逗子': 'Shin-Zushi',
  '田浦': 'Taura',
  '横須賀': 'Yokosuka',
  '衣笠': 'Kinugasa',
  '久里浜': 'Kurihama',
  '追浜': 'Oppama',
  '安針塚': 'Anjinzuka',
  '逸見': 'Hemi',
  '汐入': 'Shioiri',
  '横須賀中央': 'Yokosuka-Chūō',
  '県立大学': 'Kenritsu-Daigaku',
  'YRP野比': 'YRP-Nobi',
  '京急久里浜': 'Keikyū-Kurihama',
  '京急大津': 'Keikyū-Ōtsu',
  '馬堀海岸': 'Umahori-Kaigan',
  '浦賀': 'Uraga',
  // Additional Aomori area stations
  'あすなろ医療前': 'Asunaro Medical Center',
  'オリンパス工場前': 'Olympus Factory',
  'ぐみの木': 'Gumi-no-ki',
  'ぐみの木十文字': 'Gumi-no-ki Jūmonji',
  'マツダ自動車前': 'Mazda Factory',
  '柳町通り': 'Yanagimachi Dori',
  '蓬田': 'Yomogita',
  // More specific Aomori stations
  'あすなろ': 'Asunaro',
  'オリンパス': 'Olympus',
  'ぐみの木': 'Gumi-no-ki',
  'マツダ': 'Mazda',
  '柳町': 'Yanagimachi',
  '蓬田': 'Yomogita',
  // Common station suffixes and patterns
  '駅': 'Station',
  '前': 'Front',
  '工場前': 'Factory Front',
  '医療前': 'Medical Center Front',
  '自動車前': 'Auto Factory Front',
  '十文字': 'Jūmonji',
  '通り': 'Street',
  '町': 'Town',
  '市': 'City',
  '区': 'Ward',
  '村': 'Village',
  '駅前': 'Station Front',
  'バス停': 'Bus Stop',
  '停留所': 'Bus Stop',
  'ターミナル': 'Terminal',
  '空港': 'Airport',
  '港': 'Port',
  '大学': 'University',
  '病院': 'Hospital',
  '学校': 'School',
  '公園': 'Park',
  '中央': 'Central',
  '東': 'East',
  '西': 'West',
  '南': 'South',
  '北': 'North',
  '新': 'New',
  '旧': 'Old',
  '上': 'Upper',
  '下': 'Lower',
  '中': 'Middle',
  '本': 'Main',
  '支': 'Branch'
};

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
    console.log(`🌐 Language parameter received: "${language}"`);
    console.log(`🌐 Will translate to English: ${language === 'en'}`);
    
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

    // Apply translation mapping for English language
    console.log(`🌐 Station service language: ${language}`);
    console.log(`🌐 Will translate to English: ${language === 'en'}`);
    
    // Check if any station names contain Japanese characters
    const hasJapaneseStations = stationNames.some(name => /[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]/.test(name));
    console.log(`🌐 Has Japanese stations: ${hasJapaneseStations}`);
    
    // Force English translation if language is 'en' or if we detect Japanese characters
    const shouldTranslate = language === 'en' || language === 'en-US' || language === 'en-GB' || hasJapaneseStations;
    console.log(`🌐 Should translate to English: ${shouldTranslate}`);
    
    const translatedStations = shouldTranslate 
      ? stationNames.map(name => {
          console.log(`🔄 Processing station: "${name}"`);
          
          // First try exact match
          let translated = stationTranslations[name];
          console.log(`🔍 Exact match result: "${translated}"`);
          
          // If no exact match, try to translate common patterns
          if (!translated) {
            translated = name;
            
            // Check if the name contains Japanese characters
            const hasJapanese = /[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]/.test(name);
            console.log(`🔍 Contains Japanese characters: ${hasJapanese}`);
            
            if (hasJapanese) {
              // Try to translate common suffixes
              const suffixes = ['駅', '前', '工場前', '医療前', '自動車前', '十文字', '通り', '町', '市', '区', '村', '駅前', 'バス停', '停留所', 'ターミナル', '空港', '港', '大学', '病院', '学校', '公園', '中央', '東', '西', '南', '北', '新', '旧', '上', '下', '中', '本', '支'];
              
              for (const suffix of suffixes) {
                if (name.endsWith(suffix)) {
                  const baseName = name.slice(0, -suffix.length);
                  const suffixTranslation = stationTranslations[suffix];
                  if (suffixTranslation) {
                    translated = `${baseName} ${suffixTranslation}`;
                    console.log(`🔍 Pattern match: "${name}" → "${translated}" (suffix: ${suffix})`);
                    break;
                  }
                }
              }
              
              // If still no translation found, try to romanize the name
              if (translated === name) {
                // Simple romanization attempt for common Japanese characters
                const romanizationMap: Record<string, string> = {
                  'あ': 'a', 'い': 'i', 'う': 'u', 'え': 'e', 'お': 'o',
                  'か': 'ka', 'き': 'ki', 'く': 'ku', 'け': 'ke', 'こ': 'ko',
                  'さ': 'sa', 'し': 'shi', 'す': 'su', 'せ': 'se', 'そ': 'so',
                  'た': 'ta', 'ち': 'chi', 'つ': 'tsu', 'て': 'te', 'と': 'to',
                  'な': 'na', 'に': 'ni', 'ぬ': 'nu', 'ね': 'ne', 'の': 'no',
                  'は': 'ha', 'ひ': 'hi', 'ふ': 'fu', 'へ': 'he', 'ほ': 'ho',
                  'ま': 'ma', 'み': 'mi', 'む': 'mu', 'め': 'me', 'も': 'mo',
                  'や': 'ya', 'ゆ': 'yu', 'よ': 'yo',
                  'ら': 'ra', 'り': 'ri', 'る': 'ru', 'れ': 're', 'ろ': 'ro',
                  'わ': 'wa', 'を': 'wo', 'ん': 'n'
                };
                
                // Simple romanization (this is basic and may not be perfect)
                let romanized = name;
                for (const [japanese, roman] of Object.entries(romanizationMap)) {
                  romanized = romanized.replace(new RegExp(japanese, 'g'), roman);
                }
                
                if (romanized !== name) {
                  translated = romanized;
                  console.log(`🔍 Romanization: "${name}" → "${translated}"`);
                }
              }
            }
          }
          
          console.log(`✅ Final translation: "${name}" → "${translated}"`);
          return translated;
        })
      : stationNames;

    // Remove duplicates and sort
    const uniqueStations = Array.from(new Set(translatedStations)).sort((a, b) => a.localeCompare(b));
    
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


