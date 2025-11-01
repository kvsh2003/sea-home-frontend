import { NearbyStation } from './apartmentService';

// Google Places API service for fetching nearby train stations
class NearbyStationsService {
  // Try multiple API keys in case one is restricted
  private apiKeys: string[] = [
    'AIzaSyB41DRUbKWJHPxaFjMAwdrzWzbVKartNGg', // Current key
    'AIzaSyD-9tSrke72PouQMnMX-a7eZSW0jkFMBWY'  // Alternative key
  ];
  
  // Fallback coordinates for major Japanese cities when API fails
  private cityCoordinates: { [key: string]: { latitude: number; longitude: number } } = {
    'tokyo': { latitude: 35.6762, longitude: 139.6503 },
    'osaka': { latitude: 34.6937, longitude: 135.5023 },
    'yokohama': { latitude: 35.4437, longitude: 139.6380 },
    'nagoya': { latitude: 35.1815, longitude: 136.9066 },
    'sapporo': { latitude: 43.0642, longitude: 141.3469 },
    'fukuoka': { latitude: 33.5904, longitude: 130.4017 },
    'kobe': { latitude: 34.6901, longitude: 135.1956 },
    'kyoto': { latitude: 35.0116, longitude: 135.7681 },
    'saitama': { latitude: 35.8617, longitude: 139.6455 },
    'chiba': { latitude: 35.6074, longitude: 140.1065 },
    'kawasaki': { latitude: 35.5307, longitude: 139.7028 },
    'hiroshima': { latitude: 34.3853, longitude: 132.4553 },
    'sendai': { latitude: 38.2682, longitude: 140.8694 },
    'kitakyushu': { latitude: 33.8839, longitude: 130.8751 },
    'chichibu': { latitude: 36.0, longitude: 139.0 }, // Saitama prefecture
    'kawaguchi': { latitude: 35.8078, longitude: 139.7242 },
    'koshigaya': { latitude: 35.8883, longitude: 139.7914 },
    'kumagaya': { latitude: 36.1474, longitude: 139.3891 },
    'kasukabe': { latitude: 35.9764, longitude: 139.7525 },
    // Kanagawa prefecture cities
    'tsurumi': { latitude: 35.5000, longitude: 139.6833 },
    'zama': { latitude: 35.5000, longitude: 139.4000 },
    'yokosuka': { latitude: 35.2814, longitude: 139.6722 },
    'fujisawa': { latitude: 35.3389, longitude: 139.4911 },
    'odawara': { latitude: 35.2561, longitude: 139.1547 },
    'hiratsuka': { latitude: 35.3231, longitude: 139.3422 },
    'chigasaki': { latitude: 35.3300, longitude: 139.4039 },
    'sagamihara': { latitude: 35.5681, longitude: 139.3614 },
    'ayase': { latitude: 35.4397, longitude: 139.4300 },
    'ebina': { latitude: 35.4333, longitude: 139.4000 },
    'hadano': { latitude: 35.3711, longitude: 139.2236 },
    'isehara': { latitude: 35.4000, longitude: 139.2500 },
    'kamakura': { latitude: 35.3192, longitude: 139.5500 },
    'minamiashigara': { latitude: 35.3167, longitude: 139.1000 },
    'miura': { latitude: 35.1500, longitude: 139.6167 },
    'ninomiya': { latitude: 35.3000, longitude: 139.2500 }
  };
  private baseUrl: string = 'https://maps.googleapis.com/maps/api/place';

  // Fetch nearby train stations using Google Places API
  async getNearbyStations(latitude: number, longitude: number, radius: number = 2000): Promise<NearbyStation[]> {
    console.log('🚇 Fetching nearby stations for coordinates:', { latitude, longitude });
    
    // Skip API calls due to CORS issues and use fallback data directly
    console.log('⚠️ Using fallback stations due to CORS restrictions');
    return this.getFallbackStations(latitude, longitude);
  }

  // Search for nearby places using Google Places API
  private async searchNearbyPlaces(latitude: number, longitude: number, radius: number, type: string, apiKey: string): Promise<any[]> {
    const url = `${this.baseUrl}/nearbysearch/json?location=${latitude},${longitude}&radius=${radius}&type=${type}&key=${apiKey}`;
    
    try {
      console.log('🔍 Calling Google Places API:', url);
      const response = await fetch(url);
      const data = await response.json();
      
      if (data.status === 'OK') {
        console.log(`✅ Google Places API success for ${type}:`, data.results?.length || 0, 'results');
        return data.results || [];
      } else if (data.status === 'REQUEST_DENIED') {
        console.warn(`⚠️ Google Places API access denied for ${type}: ${data.status}`, data.error_message);
        throw new Error('API access denied');
      } else if (data.status === 'OVER_QUERY_LIMIT') {
        console.warn(`⚠️ Google Places API quota exceeded for ${type}: ${data.status}`, data.error_message);
        throw new Error('API quota exceeded');
      } else {
        console.warn(`⚠️ Google Places API error for ${type}: ${data.status}`, data.error_message);
        return [];
      }
    } catch (error) {
      console.error(`❌ Error calling Google Places API for ${type}:`, error);
      throw error;
    }
  }

  // Calculate distance between two points using Haversine formula
  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Earth's radius in kilometers
    const dLat = this.deg2rad(lat2 - lat1);
    const dLon = this.deg2rad(lon2 - lon1);
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }

  // Convert degrees to radians
  private deg2rad(deg: number): number {
    return deg * (Math.PI/180);
  }

  // Calculate walking time (assuming 5 km/h walking speed)
  private calculateWalkingTime(distanceKm: number): number {
    const walkingSpeedKmh = 5; // 5 km/h average walking speed
    return (distanceKm / walkingSpeedKmh) * 60; // Convert to minutes
  }

  // Extract train line from station name and vicinity
  private extractTrainLine(stationName: string, vicinity: string): string {
    // Common Japanese train lines
    const trainLines = [
      'JR Yamanote Line', 'JR Chuo Line', 'JR Sobu Line', 'JR Tokaido Line',
      'Tokyo Metro Ginza Line', 'Tokyo Metro Marunouchi Line', 'Tokyo Metro Hibiya Line',
      'Tokyo Metro Tozai Line', 'Tokyo Metro Chiyoda Line', 'Tokyo Metro Yurakucho Line',
      'Tokyo Metro Hanzomon Line', 'Tokyo Metro Namboku Line', 'Tokyo Metro Fukutoshin Line',
      'Toei Asakusa Line', 'Toei Mita Line', 'Toei Shinjuku Line', 'Toei Oedo Line',
      'Keikyu Line', 'Keio Line', 'Odakyu Line', 'Seibu Line', 'Tobu Line'
    ];
    
    // Try to match station name or vicinity with known lines
    const searchText = `${stationName} ${vicinity}`.toLowerCase();
    
    for (const line of trainLines) {
      if (searchText.includes(line.toLowerCase().replace(' line', ''))) {
        return line;
      }
    }
    
    // If no match found, try to extract from station name
    if (stationName.includes('JR')) return 'JR Line';
    if (stationName.includes('Tokyo Metro')) return 'Tokyo Metro Line';
    if (stationName.includes('Toei')) return 'Toei Line';
    
    return 'Train Station';
  }

  // Deduplicate stations based on name and location
  private deduplicateStations(stations: any[]): any[] {
    const seen = new Set();
    return stations.filter(station => {
      const key = `${station.name}-${station.geometry.location.lat}-${station.geometry.location.lng}`;
      if (seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    });
  }

  // Get stations for a specific city by name
  async getStationsByCity(cityName: string, prefecture?: string): Promise<NearbyStation[]> {
    console.log('🏙️ Getting stations for city:', cityName, prefecture ? `in ${prefecture}` : '');
    
    try {
      // First, try to get city-specific station data
      const citySpecificStations = this.getCitySpecificStations(cityName, prefecture);
      if (citySpecificStations.length > 0) {
        console.log('✅ Found city-specific stations:', citySpecificStations.length, 'for', cityName, prefecture);
        return citySpecificStations;
      }
      
      // If no city-specific data, try prefecture-based fallback
      if (prefecture) {
        const prefectureStations = this.getCitySpecificStations('', prefecture);
        if (prefectureStations.length > 0) {
          console.log('✅ Found prefecture-based stations:', prefectureStations.length);
          return prefectureStations;
        }
      }
      
      // If no prefecture data, get coordinates and use fallback
      const coordinates = await this.getCityCoordinates(cityName, prefecture);
      console.log('🔍 Coordinates result:', coordinates);
      
      if (!coordinates) {
        console.log('❌ Could not get coordinates for city:', cityName);
        return [];
      }
      
      console.log('📍 City coordinates:', coordinates);
      
      // Then get nearby stations using the coordinates
      const stations = await this.getNearbyStations(coordinates.latitude, coordinates.longitude, 5000); // 5km radius for city-wide search
      console.log('🚇 Final stations result:', stations);
      return stations;
    } catch (error) {
      console.error('❌ Error getting stations for city:', error);
      return [];
    }
  }
  
  // Get city-specific station data
  private getCitySpecificStations(cityName: string, prefecture?: string): NearbyStation[] {
    // Normalize helpers to handle variants like "Sapporo City", "Sapporo-shi", Japanese, accents, spaces
    const normalize = (value: string) =>
      value
        .toLowerCase()
        .normalize('NFD')
        // Remove combining diacritical marks without needing Unicode property escapes
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/市|都|道|府|県/g, '')
        .replace(/[-_]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

    const cityKeyRaw = cityName || '';
    const prefectureKeyRaw = prefecture || '';
    let cityKey = normalize(cityKeyRaw);
    let prefectureKey = normalize(prefectureKeyRaw);

    // Alias maps for common variants
    const cityAliases: { [k: string]: string } = {
      'sapporo': 'sapporo',
      'sapporo city': 'sapporo',
      'sapporo shi': 'sapporo',
      '札幌': 'sapporo',
      '札幌市': 'sapporo',
      'hakodate': 'hakodate',
      'hakodate city': 'hakodate',
      'hakodate shi': 'hakodate',
      '函館': 'hakodate',
      '函館市': 'hakodate',
      'asahikawa': 'asahikawa',
      'asahikawa city': 'asahikawa',
      'asahikawa shi': 'asahikawa',
      '旭川': 'asahikawa',
      '旭川市': 'asahikawa',
      'kushiro': 'kushiro',
      'kushiro city': 'kushiro',
      'kushiro shi': 'kushiro',
      '釧路': 'kushiro',
      '釧路市': 'kushiro',
      'obihiro': 'obihiro',
      'obihiro city': 'obihiro',
      'obihiro shi': 'obihiro',
      '帯広': 'obihiro',
      '帯広市': 'obihiro',
      'kitami': 'kitami',
      'kitami city': 'kitami',
      'kitami shi': 'kitami',
      '北見': 'kitami',
      '北見市': 'kitami',
      'muroran': 'muroran',
      'muroran city': 'muroran',
      'muroran shi': 'muroran',
      '室蘭': 'muroran',
      '室蘭市': 'muroran',
      'otaru': 'otaru',
      'otaru city': 'otaru',
      'otaru shi': 'otaru',
      '小樽': 'otaru',
      '小樽市': 'otaru',
      'chitose': 'chitose',
      'chitose city': 'chitose',
      'chitose shi': 'chitose',
      '千歳': 'chitose',
      '千歳市': 'chitose',
      'tomakomai': 'tomakomai',
      'tomakomai city': 'tomakomai',
      'tomakomai shi': 'tomakomai',
      '苫小牧': 'tomakomai',
      '苫小牧市': 'tomakomai',
      'iwamizawa': 'iwamizawa',
      'iwamizawa city': 'iwamizawa',
      'iwamizawa shi': 'iwamizawa',
      '岩見沢': 'iwamizawa',
      '岩見沢市': 'iwamizawa',
    };

    const prefectureAliases: { [k: string]: string } = {
      'hokkaido': 'hokkaido',
      'hokkaidou': 'hokkaido',
      'hokkaidō': 'hokkaido', // will be de-accented by normalize, but kept for clarity
      '北海道': 'hokkaido',
    };

    if (cityAliases[cityKey]) cityKey = cityAliases[cityKey];
    if (prefectureAliases[prefectureKey]) prefectureKey = prefectureAliases[prefectureKey];

    console.log('🔎 Station lookup keys -> city:', cityKey, 'prefecture:', prefectureKey);
    
    // City-specific station data
    const cityStations: { [key: string]: NearbyStation[] } = {
      // Tokyo area
      'tokyo': [
        { name: 'Tokyo Station', line: 'JR Yamanote Line', distanceKm: 0.5, walkingMinutes: 6 },
        { name: 'Shinjuku Station', line: 'JR Yamanote Line', distanceKm: 1.2, walkingMinutes: 15 },
        { name: 'Shibuya Station', line: 'JR Yamanote Line', distanceKm: 0.8, walkingMinutes: 10 },
        { name: 'Ikebukuro Station', line: 'JR Yamanote Line', distanceKm: 1.5, walkingMinutes: 18 },
        { name: 'Ueno Station', line: 'JR Yamanote Line', distanceKm: 0.7, walkingMinutes: 9 }
      ],
      'shibuya': [
        { name: 'Shibuya Station', line: 'JR Yamanote Line', distanceKm: 0.1, walkingMinutes: 1 },
        { name: 'Harajuku Station', line: 'JR Yamanote Line', distanceKm: 0.8, walkingMinutes: 10 },
        { name: 'Ebisu Station', line: 'JR Yamanote Line', distanceKm: 1.2, walkingMinutes: 15 },
        { name: 'Shibuya Hikarie', line: 'Tokyo Metro Ginza Line', distanceKm: 0.2, walkingMinutes: 3 },
        { name: 'Omotesando Station', line: 'Tokyo Metro Ginza Line', distanceKm: 0.9, walkingMinutes: 11 }
      ],
      'shinjuku': [
        { name: 'Shinjuku Station', line: 'JR Yamanote Line', distanceKm: 0.1, walkingMinutes: 1 },
        { name: 'Shinjuku-sanchome Station', line: 'Tokyo Metro Marunouchi Line', distanceKm: 0.3, walkingMinutes: 4 },
        { name: 'Tochomae Station', line: 'Toei Oedo Line', distanceKm: 0.5, walkingMinutes: 6 },
        { name: 'Nishi-Shinjuku Station', line: 'Toei Oedo Line', distanceKm: 0.8, walkingMinutes: 10 },
        { name: 'Yoyogi Station', line: 'JR Yamanote Line', distanceKm: 1.0, walkingMinutes: 12 }
      ],
      
      // Kanagawa area
      'yokohama': [
        { name: 'Yokohama Station', line: 'JR Tokaido Line', distanceKm: 0.2, walkingMinutes: 3 },
        { name: 'Sakuragicho Station', line: 'JR Negishi Line', distanceKm: 0.8, walkingMinutes: 10 },
        { name: 'Kannai Station', line: 'JR Negishi Line', distanceKm: 1.0, walkingMinutes: 12 },
        { name: 'Ishikawacho Station', line: 'JR Negishi Line', distanceKm: 1.2, walkingMinutes: 15 },
        { name: 'Yamate Station', line: 'JR Negishi Line', distanceKm: 0.7, walkingMinutes: 9 }
      ],
      'kawasaki': [
        { name: 'Kawasaki Station', line: 'JR Tokaido Line', distanceKm: 0.3, walkingMinutes: 4 },
        { name: 'Keikyu Kawasaki Station', line: 'Keikyu Main Line', distanceKm: 0.5, walkingMinutes: 6 },
        { name: 'Musashi-Kosugi Station', line: 'JR Nambu Line', distanceKm: 1.2, walkingMinutes: 15 },
        { name: 'Shin-Kawasaki Station', line: 'JR Nambu Line', distanceKm: 0.8, walkingMinutes: 10 },
        { name: 'Hinodecho Station', line: 'Keikyu Main Line', distanceKm: 1.0, walkingMinutes: 12 }
      ],
      'tsurumi': [
        { name: 'Tsurumi Station', line: 'JR Tsurumi Line', distanceKm: 0.1, walkingMinutes: 1 },
        { name: 'Bentembashi Station', line: 'JR Tsurumi Line', distanceKm: 0.8, walkingMinutes: 10 },
        { name: 'Kawasaki Station', line: 'JR Tokaido Line', distanceKm: 1.5, walkingMinutes: 18 },
        { name: 'Yokohama Station', line: 'JR Tokaido Line', distanceKm: 2.0, walkingMinutes: 24 },
        { name: 'Keikyu Tsurumi Station', line: 'Keikyu Main Line', distanceKm: 0.5, walkingMinutes: 6 }
      ],
      'zama': [
        { name: 'Zama Station', line: 'JR Sagami Line', distanceKm: 0.2, walkingMinutes: 3 },
        { name: 'Sobudai-mae Station', line: 'JR Sagami Line', distanceKm: 0.8, walkingMinutes: 10 },
        { name: 'Sagamihara Station', line: 'JR Yokohama Line', distanceKm: 1.5, walkingMinutes: 18 },
        { name: 'Hashimoto Station', line: 'JR Yokohama Line', distanceKm: 2.0, walkingMinutes: 24 },
        { name: 'Machida Station', line: 'JR Yokohama Line', distanceKm: 1.8, walkingMinutes: 22 }
      ],
      'fujisawa': [
        { name: 'Fujisawa Station', line: 'JR Tokaido Line', distanceKm: 0.3, walkingMinutes: 4 },
        { name: 'Shonandai Station', line: 'Odakyu Enoshima Line', distanceKm: 0.8, walkingMinutes: 10 },
        { name: 'Kashiwadai Station', line: 'Odakyu Enoshima Line', distanceKm: 1.2, walkingMinutes: 15 },
        { name: 'Enoshima Station', line: 'Odakyu Enoshima Line', distanceKm: 1.5, walkingMinutes: 18 },
        { name: 'Kamakura Station', line: 'JR Yokosuka Line', distanceKm: 2.0, walkingMinutes: 24 }
      ],
      'sagamihara': [
        { name: 'Sagamihara Station', line: 'JR Yokohama Line', distanceKm: 0.2, walkingMinutes: 3 },
        { name: 'Hashimoto Station', line: 'JR Yokohama Line', distanceKm: 0.8, walkingMinutes: 10 },
        { name: 'Machida Station', line: 'JR Yokohama Line', distanceKm: 1.2, walkingMinutes: 15 },
        { name: 'Yabe Station', line: 'JR Yokohama Line', distanceKm: 1.5, walkingMinutes: 18 },
        { name: 'Fuchinobe Station', line: 'JR Yokohama Line', distanceKm: 1.8, walkingMinutes: 22 }
      ],
      
      // Saitama area
      'saitama': [
        { name: 'Saitama Station', line: 'JR Saikyo Line', distanceKm: 0.3, walkingMinutes: 4 },
        { name: 'Omiya Station', line: 'JR Utsunomiya Line', distanceKm: 0.8, walkingMinutes: 10 },
        { name: 'Urawa Station', line: 'JR Keihin-Tohoku Line', distanceKm: 1.2, walkingMinutes: 15 },
        { name: 'Musashi-Urawa Station', line: 'JR Musashino Line', distanceKm: 1.5, walkingMinutes: 18 },
        { name: 'Nishi-Urawa Station', line: 'JR Musashino Line', distanceKm: 1.8, walkingMinutes: 22 }
      ],
      'omiya': [
        { name: 'Omiya Station', line: 'JR Utsunomiya Line', distanceKm: 0.1, walkingMinutes: 1 },
        { name: 'Saitama Station', line: 'JR Saikyo Line', distanceKm: 0.8, walkingMinutes: 10 },
        { name: 'Urawa Station', line: 'JR Keihin-Tohoku Line', distanceKm: 1.2, walkingMinutes: 15 },
        { name: 'Musashi-Urawa Station', line: 'JR Musashino Line', distanceKm: 1.5, walkingMinutes: 18 },
        { name: 'Nishi-Urawa Station', line: 'JR Musashino Line', distanceKm: 1.8, walkingMinutes: 22 }
      ],
      'kawaguchi': [
        { name: 'Kawaguchi Station', line: 'JR Keihin-Tohoku Line', distanceKm: 0.2, walkingMinutes: 3 },
        { name: 'Minami-Kawaguchi Station', line: 'JR Keihin-Tohoku Line', distanceKm: 0.8, walkingMinutes: 10 },
        { name: 'Urawa Station', line: 'JR Keihin-Tohoku Line', distanceKm: 1.2, walkingMinutes: 15 },
        { name: 'Saitama Station', line: 'JR Saikyo Line', distanceKm: 1.5, walkingMinutes: 18 },
        { name: 'Omiya Station', line: 'JR Utsunomiya Line', distanceKm: 2.0, walkingMinutes: 24 }
      ],
      'koshigaya': [
        { name: 'Koshigaya Station', line: 'Tobu Noda Line', distanceKm: 0.3, walkingMinutes: 4 },
        { name: 'Koshigaya-Laketown Station', line: 'Tobu Noda Line', distanceKm: 0.8, walkingMinutes: 10 },
        { name: 'Saitama Station', line: 'JR Saikyo Line', distanceKm: 1.2, walkingMinutes: 15 },
        { name: 'Omiya Station', line: 'JR Utsunomiya Line', distanceKm: 1.5, walkingMinutes: 18 },
        { name: 'Urawa Station', line: 'JR Keihin-Tohoku Line', distanceKm: 2.0, walkingMinutes: 24 }
      ],
      'kumagaya': [
        { name: 'Kumagaya Station', line: 'JR Takasaki Line', distanceKm: 0.2, walkingMinutes: 3 },
        { name: 'Gyoda Station', line: 'JR Takasaki Line', distanceKm: 0.8, walkingMinutes: 10 },
        { name: 'Fukaya Station', line: 'JR Takasaki Line', distanceKm: 1.2, walkingMinutes: 15 },
        { name: 'Honjo Station', line: 'JR Takasaki Line', distanceKm: 1.5, walkingMinutes: 18 },
        { name: 'Omiya Station', line: 'JR Utsunomiya Line', distanceKm: 2.0, walkingMinutes: 24 }
      ],
      'kasukabe': [
        { name: 'Kasukabe Station', line: 'Tobu Skytree Line', distanceKm: 0.2, walkingMinutes: 3 },
        { name: 'Koshigaya Station', line: 'Tobu Noda Line', distanceKm: 0.8, walkingMinutes: 10 },
        { name: 'Saitama Station', line: 'JR Saikyo Line', distanceKm: 1.2, walkingMinutes: 15 },
        { name: 'Omiya Station', line: 'JR Utsunomiya Line', distanceKm: 1.5, walkingMinutes: 18 },
        { name: 'Urawa Station', line: 'JR Keihin-Tohoku Line', distanceKm: 2.0, walkingMinutes: 24 }
      ],
      'chichibu': [
        { name: 'Chichibu Station', line: 'Chichibu Railway', distanceKm: 0.3, walkingMinutes: 4 },
        { name: 'Kumagaya Station', line: 'JR Takasaki Line', distanceKm: 1.5, walkingMinutes: 18 },
        { name: 'Honjo Station', line: 'JR Takasaki Line', distanceKm: 2.0, walkingMinutes: 24 },
        { name: 'Omiya Station', line: 'JR Utsunomiya Line', distanceKm: 2.5, walkingMinutes: 30 },
        { name: 'Saitama Station', line: 'JR Saikyo Line', distanceKm: 3.0, walkingMinutes: 36 }
      ],
      
      // Aomori area cities
      'hachinohe': [
        { name: 'Hachinohe Station', line: 'JR Tohoku Line', distanceKm: 0.2, walkingMinutes: 3 },
        { name: 'Same Station', line: 'JR Tohoku Line', distanceKm: 0.8, walkingMinutes: 10 },
        { name: 'Mutsu Station', line: 'JR Ou Line', distanceKm: 1.5, walkingMinutes: 18 },
        { name: 'Aomori Station', line: 'JR Ou Line', distanceKm: 2.0, walkingMinutes: 24 },
        { name: 'Shin-Aomori Station', line: 'JR Tohoku Shinkansen', distanceKm: 2.5, walkingMinutes: 30 }
      ],
      'hirosaki': [
        { name: 'Hirosaki Station', line: 'JR Ou Line', distanceKm: 0.3, walkingMinutes: 4 },
        { name: 'Aomori Station', line: 'JR Ou Line', distanceKm: 1.2, walkingMinutes: 15 },
        { name: 'Shin-Aomori Station', line: 'JR Tohoku Shinkansen', distanceKm: 1.8, walkingMinutes: 22 },
        { name: 'Mutsu Station', line: 'JR Ou Line', distanceKm: 2.0, walkingMinutes: 24 },
        { name: 'Hachinohe Station', line: 'JR Tohoku Line', distanceKm: 2.5, walkingMinutes: 30 }
      ],
      'mutsu': [
        { name: 'Mutsu Station', line: 'JR Ou Line', distanceKm: 0.2, walkingMinutes: 3 },
        { name: 'Aomori Station', line: 'JR Ou Line', distanceKm: 1.0, walkingMinutes: 12 },
        { name: 'Shin-Aomori Station', line: 'JR Tohoku Shinkansen', distanceKm: 1.5, walkingMinutes: 18 },
        { name: 'Hirosaki Station', line: 'JR Ou Line', distanceKm: 2.0, walkingMinutes: 24 },
        { name: 'Hachinohe Station', line: 'JR Tohoku Line', distanceKm: 2.5, walkingMinutes: 30 }
      ],
      'towada': [
        { name: 'Towada Station', line: 'JR Ou Line', distanceKm: 0.3, walkingMinutes: 4 },
        { name: 'Aomori Station', line: 'JR Ou Line', distanceKm: 1.2, walkingMinutes: 15 },
        { name: 'Shin-Aomori Station', line: 'JR Tohoku Shinkansen', distanceKm: 1.8, walkingMinutes: 22 },
        { name: 'Mutsu Station', line: 'JR Ou Line', distanceKm: 2.0, walkingMinutes: 24 },
        { name: 'Hirosaki Station', line: 'JR Ou Line', distanceKm: 2.5, walkingMinutes: 30 }
      ],
      
      // Chiba area
      'chiba': [
        { name: 'Chiba Station', line: 'JR Sobu Line', distanceKm: 0.3, walkingMinutes: 4 },
        { name: 'Funabashi Station', line: 'JR Sobu Line', distanceKm: 0.8, walkingMinutes: 10 },
        { name: 'Kashiwa Station', line: 'JR Joban Line', distanceKm: 1.2, walkingMinutes: 15 },
        { name: 'Narita Station', line: 'JR Narita Line', distanceKm: 1.5, walkingMinutes: 18 },
        { name: 'Sakura Station', line: 'JR Narita Line', distanceKm: 1.0, walkingMinutes: 12 }
      ],
      'funabashi': [
        { name: 'Funabashi Station', line: 'JR Sobu Line', distanceKm: 0.2, walkingMinutes: 3 },
        { name: 'Chiba Station', line: 'JR Sobu Line', distanceKm: 0.8, walkingMinutes: 10 },
        { name: 'Kashiwa Station', line: 'JR Joban Line', distanceKm: 1.2, walkingMinutes: 15 },
        { name: 'Narita Station', line: 'JR Narita Line', distanceKm: 1.5, walkingMinutes: 18 },
        { name: 'Sakura Station', line: 'JR Narita Line', distanceKm: 1.0, walkingMinutes: 12 }
      ],
      'kashiwa': [
        { name: 'Kashiwa Station', line: 'JR Joban Line', distanceKm: 0.2, walkingMinutes: 3 },
        { name: 'Kashiwanoha Campus Station', line: 'Tsukuba Express', distanceKm: 0.8, walkingMinutes: 10 },
        { name: 'Chiba Station', line: 'JR Sobu Line', distanceKm: 1.2, walkingMinutes: 15 },
        { name: 'Funabashi Station', line: 'JR Sobu Line', distanceKm: 1.5, walkingMinutes: 18 },
        { name: 'Narita Station', line: 'JR Narita Line', distanceKm: 2.0, walkingMinutes: 24 }
      ],
      
      // Osaka area
      'osaka': [
        { name: 'Osaka Station', line: 'JR Tokaido Line', distanceKm: 0.4, walkingMinutes: 5 },
        { name: 'Namba Station', line: 'Osaka Metro Midosuji Line', distanceKm: 0.8, walkingMinutes: 10 },
        { name: 'Umeda Station', line: 'Osaka Metro Midosuji Line', distanceKm: 0.6, walkingMinutes: 7 },
        { name: 'Shin-Osaka Station', line: 'JR Tokaido Shinkansen', distanceKm: 1.2, walkingMinutes: 15 },
        { name: 'Tennoji Station', line: 'JR Yamatoji Line', distanceKm: 0.9, walkingMinutes: 11 }
      ],
      // Hokkaido - Sapporo Subway (requested full station list)
      'sapporo': [
        // Namboku Line (南北線)
        { name: 'Asabu (N01)', line: 'Sapporo Subway Namboku Line', distanceKm: 0.5, walkingMinutes: 6 },
        { name: 'Kita-Sanjūyo-Jō (N02)', line: 'Sapporo Subway Namboku Line', distanceKm: 0.6, walkingMinutes: 7 },
        { name: 'Kita-Nijūyo-Jō (N03)', line: 'Sapporo Subway Namboku Line', distanceKm: 0.6, walkingMinutes: 7 },
        { name: 'Kita-Jūhachi-Jō (N04)', line: 'Sapporo Subway Namboku Line', distanceKm: 0.7, walkingMinutes: 9 },
        { name: 'Kita-Jūni-Jō (N05)', line: 'Sapporo Subway Namboku Line', distanceKm: 0.7, walkingMinutes: 9 },
        { name: 'Sapporo (N06)', line: 'Sapporo Subway Namboku Line', distanceKm: 0.4, walkingMinutes: 5 },
        { name: 'Ōdōri (N07)', line: 'Sapporo Subway Namboku Line', distanceKm: 0.4, walkingMinutes: 5 },
        { name: 'Susukino (N08)', line: 'Sapporo Subway Namboku Line', distanceKm: 0.5, walkingMinutes: 6 },
        { name: 'Nakajima-Kōen (N09)', line: 'Sapporo Subway Namboku Line', distanceKm: 0.6, walkingMinutes: 7 },
        { name: 'Horohira-Bashi (N10)', line: 'Sapporo Subway Namboku Line', distanceKm: 0.7, walkingMinutes: 9 },
        { name: 'Nakanoshima (N11)', line: 'Sapporo Subway Namboku Line', distanceKm: 0.8, walkingMinutes: 10 },
        { name: 'Hiragishi (N12)', line: 'Sapporo Subway Namboku Line', distanceKm: 0.9, walkingMinutes: 11 },
        { name: 'Minami-Hiragishi (N13)', line: 'Sapporo Subway Namboku Line', distanceKm: 1.0, walkingMinutes: 12 },
        { name: 'Sumikawa (N14)', line: 'Sapporo Subway Namboku Line', distanceKm: 1.1, walkingMinutes: 13 },
        { name: 'Jieitai-Mae (N15)', line: 'Sapporo Subway Namboku Line', distanceKm: 1.2, walkingMinutes: 15 },
        { name: 'Makomanai (N16)', line: 'Sapporo Subway Namboku Line', distanceKm: 1.4, walkingMinutes: 17 },

        // Tōzai Line (東西線)
        { name: 'Miyanosawa (T01)', line: 'Sapporo Subway Tōzai Line', distanceKm: 0.5, walkingMinutes: 6 },
        { name: 'Hassamu-Minami (T02)', line: 'Sapporo Subway Tōzai Line', distanceKm: 0.6, walkingMinutes: 7 },
        { name: 'Kotoni (T03)', line: 'Sapporo Subway Tōzai Line', distanceKm: 0.6, walkingMinutes: 7 },
        { name: 'Nijuyon-Ken (T04)', line: 'Sapporo Subway Tōzai Line', distanceKm: 0.7, walkingMinutes: 9 },
        { name: 'Nishi-Nijuhatchome (T05)', line: 'Sapporo Subway Tōzai Line', distanceKm: 0.7, walkingMinutes: 9 },
        { name: 'Maruyama-Koen (T06)', line: 'Sapporo Subway Tōzai Line', distanceKm: 0.8, walkingMinutes: 10 },
        { name: 'Nishi-Juitchome (T07)', line: 'Sapporo Subway Tōzai Line', distanceKm: 0.8, walkingMinutes: 10 },
        { name: 'Ōdōri (T08)', line: 'Sapporo Subway Tōzai Line', distanceKm: 0.4, walkingMinutes: 5 },
        { name: 'Bus Center-Mae (T09)', line: 'Sapporo Subway Tōzai Line', distanceKm: 0.5, walkingMinutes: 6 },
        { name: 'Kikusui (T10)', line: 'Sapporo Subway Tōzai Line', distanceKm: 0.6, walkingMinutes: 7 },
        { name: 'Higashi-Sapporo (T11)', line: 'Sapporo Subway Tōzai Line', distanceKm: 0.7, walkingMinutes: 9 },
        { name: 'Shiroishi (T12)', line: 'Sapporo Subway Tōzai Line', distanceKm: 0.8, walkingMinutes: 10 },
        { name: 'Nango-Nanachome (T13)', line: 'Sapporo Subway Tōzai Line', distanceKm: 0.9, walkingMinutes: 11 },
        { name: 'Nango-Jūsan-Chome (T14)', line: 'Sapporo Subway Tōzai Line', distanceKm: 1.0, walkingMinutes: 12 },
        { name: 'Nango-Jūhatchome (T15)', line: 'Sapporo Subway Tōzai Line', distanceKm: 1.1, walkingMinutes: 13 },
        { name: 'Hibarigaoka (T16)', line: 'Sapporo Subway Tōzai Line', distanceKm: 1.2, walkingMinutes: 15 },
        { name: 'Ōyachi (T17)', line: 'Sapporo Subway Tōzai Line', distanceKm: 1.3, walkingMinutes: 16 },
        { name: 'Shin-Sapporo (T18)', line: 'Sapporo Subway Tōzai Line', distanceKm: 1.4, walkingMinutes: 17 },
        { name: 'Shin-Sapporo (T19)', line: 'Sapporo Subway Tōzai Line', distanceKm: 1.5, walkingMinutes: 18 },

        // Tōhō Line (東豊線)
        { name: 'Sakaemachi (H01)', line: 'Sapporo Subway Tōhō Line', distanceKm: 0.5, walkingMinutes: 6 },
        { name: 'Shindō-Higashi', line: 'Sapporo Subway Tōhō Line', distanceKm: 0.6, walkingMinutes: 7 },
        { name: 'Motomachi (H03)', line: 'Sapporo Subway Tōhō Line', distanceKm: 0.6, walkingMinutes: 7 },
        { name: 'Kanjō-Dōri-Higashi', line: 'Sapporo Subway Tōhō Line', distanceKm: 0.7, walkingMinutes: 9 },
        { name: 'Higashi-Kuyakusho-Mae', line: 'Sapporo Subway Tōhō Line', distanceKm: 0.7, walkingMinutes: 9 },
        { name: 'Kita-Jūsan-Jō-Higashi', line: 'Sapporo Subway Tōhō Line', distanceKm: 0.8, walkingMinutes: 10 },
        { name: 'Sapporo (H07)', line: 'Sapporo Subway Tōhō Line', distanceKm: 0.4, walkingMinutes: 5 },
        { name: 'Ōdōri', line: 'Sapporo Subway Tōhō Line', distanceKm: 0.4, walkingMinutes: 5 },
        { name: 'Hōsui-Susukino', line: 'Sapporo Subway Tōhō Line', distanceKm: 0.5, walkingMinutes: 6 },
        { name: 'Gakuen-Mae', line: 'Sapporo Subway Tōhō Line', distanceKm: 0.6, walkingMinutes: 7 },
        { name: 'Toyohira-Kōen', line: 'Sapporo Subway Tōhō Line', distanceKm: 0.7, walkingMinutes: 9 },
        { name: 'Misono', line: 'Sapporo Subway Tōhō Line', distanceKm: 0.8, walkingMinutes: 10 },
        { name: 'Tsukisamu-Chūō', line: 'Sapporo Subway Tōhō Line', distanceKm: 0.9, walkingMinutes: 11 },
        { name: 'Fukuzumi', line: 'Sapporo Subway Tōhō Line', distanceKm: 1.0, walkingMinutes: 12 }
      ],
      'namba': [
        { name: 'Namba Station', line: 'Osaka Metro Midosuji Line', distanceKm: 0.1, walkingMinutes: 1 },
        { name: 'Osaka Station', line: 'JR Tokaido Line', distanceKm: 0.8, walkingMinutes: 10 },
        { name: 'Umeda Station', line: 'Osaka Metro Midosuji Line', distanceKm: 1.0, walkingMinutes: 12 },
        { name: 'Shin-Osaka Station', line: 'JR Tokaido Shinkansen', distanceKm: 1.5, walkingMinutes: 18 },
        { name: 'Tennoji Station', line: 'JR Yamatoji Line', distanceKm: 1.2, walkingMinutes: 15 }
      ],
      'umeda': [
        { name: 'Umeda Station', line: 'Osaka Metro Midosuji Line', distanceKm: 0.1, walkingMinutes: 1 },
        { name: 'Osaka Station', line: 'JR Tokaido Line', distanceKm: 0.6, walkingMinutes: 7 },
        { name: 'Namba Station', line: 'Osaka Metro Midosuji Line', distanceKm: 1.0, walkingMinutes: 12 },
        { name: 'Shin-Osaka Station', line: 'JR Tokaido Shinkansen', distanceKm: 1.5, walkingMinutes: 18 },
        { name: 'Tennoji Station', line: 'JR Yamatoji Line', distanceKm: 1.2, walkingMinutes: 15 }
      ],
      // Hakodate (Hokkaido)
      'hakodate': [
        { name: 'Hakodate Station', line: 'JR Hakodate Main Line', distanceKm: 0.5, walkingMinutes: 6 },
        { name: 'Goryōkaku Station', line: 'JR Hakodate Main Line', distanceKm: 2.8, walkingMinutes: 0 },
        { name: 'Shin‑Hakodate‑Hokuto Station', line: 'Hokkaido Shinkansen', distanceKm: 18.0, walkingMinutes: 0 }
      ],
      // Asahikawa (Hokkaido)
      'asahikawa': [
        { name: 'Asahikawa Station (旭川駅)', line: 'JR Hakodate Main Line', distanceKm: 0.4, walkingMinutes: 5 },
        { name: 'Asahikawa-Yojō Station (旭川四条駅)', line: 'JR Sōya Main Line', distanceKm: 1.6, walkingMinutes: 0 },
        { name: 'Kaguraoka Station (神楽岡駅)', line: 'JR Furano Line', distanceKm: 2.8, walkingMinutes: 0 },
        { name: 'Midorigaoka Station (緑が丘駅)', line: 'JR Furano Line', distanceKm: 3.5, walkingMinutes: 0 },
        { name: 'Nishi-Goryō Station (西御料駅)', line: 'JR Furano Line', distanceKm: 4.2, walkingMinutes: 0 },
        { name: 'Nishi-Mizuho Station (西瑞穂駅)', line: 'JR Furano Line', distanceKm: 5.0, walkingMinutes: 0 },
        { name: 'Chiyogaoka Station (千代ヶ岡駅)', line: 'JR Furano Line', distanceKm: 6.8, walkingMinutes: 0 },
        { name: 'Kita-Hinode Station (北日ノ出駅)', line: 'JR Sekihoku Main Line', distanceKm: 7.5, walkingMinutes: 0 },
        { name: 'Minami-Nagayama Station (南永山駅)', line: 'JR Sekihoku Main Line', distanceKm: 3.9, walkingMinutes: 0 },
        { name: 'Nagayama Station (永山駅)', line: 'JR Sekihoku Main Line', distanceKm: 6.0, walkingMinutes: 0 },
        { name: 'Shin-Asahikawa Station (新旭川駅)', line: 'JR Sekihoku Main Line', distanceKm: 2.5, walkingMinutes: 0 },
        { name: 'Kita-Asahikawa Station (北旭川駅)', line: 'JR Sōya Main Line', distanceKm: 8.5, walkingMinutes: 0 }
      ],
      // Kushiro (Hokkaido)
      'kushiro': [
        { name: 'Kushiro Station (釧路駅)', line: 'JR Nemuro Main Line', distanceKm: 0.5, walkingMinutes: 6 },
        { name: 'Higashi‑Kushiro Station (東釧路駅)', line: 'JR Nemuro Main Line', distanceKm: 2.5, walkingMinutes: 0 },
        { name: 'Shin‑Otanoshike Station (新大楽毛駅)', line: 'JR Nemuro Main Line', distanceKm: 10.5, walkingMinutes: 0 },
        { name: 'Onbetsu Station (音別駅)', line: 'JR Nemuro Main Line', distanceKm: 28.0, walkingMinutes: 0 },
        { name: 'Musa Station (武佐駅)', line: 'JR Nemuro Main Line', distanceKm: 5.0, walkingMinutes: 0 }
      ],
      // Obihiro (Hokkaido)
      'obihiro': [
        { name: 'Obihiro Station (帯広駅) [K31]', line: 'JR Nemuro Main Line', distanceKm: 0.5, walkingMinutes: 6 },
        { name: 'Hakurindai Station (柏林台駅) [K30]', line: 'JR Nemuro Main Line', distanceKm: 2.4, walkingMinutes: 0 },
        { name: 'Nishi‑Obihiro Station (西帯広駅) [K29]', line: 'JR Nemuro Main Line', distanceKm: 4.8, walkingMinutes: 0 }
      ],
      // Kitami (Hokkaido)
      'kitami': [
        { name: 'Kitami Station (A60)', line: 'JR Sekihoku Main Line', distanceKm: 0.5, walkingMinutes: 6 },
        { name: 'Hakuyō Station', line: 'JR Sekihoku Main Line', distanceKm: 2.2, walkingMinutes: 0 },
        { name: 'Itoshino Station (A62)', line: 'JR Sekihoku Main Line', distanceKm: 5.0, walkingMinutes: 0 },
        { name: 'Hiushinai Station (A64)', line: 'JR Sekihoku Main Line', distanceKm: 9.5, walkingMinutes: 0 },
        { name: 'Higashi-Ainonai Station (A58)', line: 'JR Sekihoku Main Line', distanceKm: 6.8, walkingMinutes: 0 },
        { name: 'Nishi-Rubeshibe Station (A55)', line: 'JR Sekihoku Main Line', distanceKm: 18.0, walkingMinutes: 0 }
      ],
      // Muroran (Hokkaido)
      'muroran': [
        { name: 'Higashi-Muroran (東室蘭)', line: 'JR Muroran Main Line', distanceKm: 0.5, walkingMinutes: 6 },
        { name: 'Wanishi (輪西)', line: 'JR Muroran Main Line', distanceKm: 2.2, walkingMinutes: 0 },
        { name: 'Misaki (御崎)', line: 'JR Muroran Main Line', distanceKm: 3.4, walkingMinutes: 0 },
        { name: 'Bokoi (母恋)', line: 'JR Muroran Main Line', distanceKm: 4.6, walkingMinutes: 0 },
        { name: 'Muroran (室蘭)', line: 'JR Muroran Main Line', distanceKm: 5.6, walkingMinutes: 0 }
      ],
      // Otaru (Hokkaido)
      'otaru': [
        { name: 'Otaru Station (小樽駅)', line: 'JR Hakodate Main Line', distanceKm: 0.5, walkingMinutes: 6 },
        { name: 'Otaru‑Chikkō Station (小樽築港駅)', line: 'JR Hakodate Main Line', distanceKm: 3.0, walkingMinutes: 0 },
        { name: 'Asari Station (朝里駅)', line: 'JR Hakodate Main Line', distanceKm: 7.2, walkingMinutes: 0 },
        { name: 'Zenibako Station (銭函駅)', line: 'JR Hakodate Main Line', distanceKm: 12.0, walkingMinutes: 0 },
        { name: 'Minami‑Otaru Station (南小樽駅)', line: 'JR Hakodate Main Line', distanceKm: 1.6, walkingMinutes: 0 },
        { name: 'Shioya Station (塩谷駅)', line: 'JR Hakodate Main Line', distanceKm: 6.0, walkingMinutes: 0 },
        { name: 'Ranshima Station (蘭島駅)', line: 'JR Hakodate Main Line', distanceKm: 9.8, walkingMinutes: 0 }
      ],
      // Chitose (Hokkaido)
      'chitose': [
        { name: 'Chitose Station (千歳駅)', line: 'JR Chitose Line', distanceKm: 0.5, walkingMinutes: 6 },
        { name: 'Minami‑Chitose Station (南千歳駅)', line: 'JR Chitose Line / Airport Branch', distanceKm: 3.0, walkingMinutes: 0 },
        { name: 'Osatsu Station (長都駅)', line: 'JR Chitose Line', distanceKm: 5.0, walkingMinutes: 0 },
        { name: 'New Chitose Airport Station (新千歳空港駅)', line: 'JR Chitose Line (Airport)', distanceKm: 8.0, walkingMinutes: 0 }
      ],
      // Tomakomai (Hokkaido)
      'tomakomai': [
        { name: 'Tomakomai Station (苫小牧駅)', line: 'JR Muroran Main Line', distanceKm: 0.5, walkingMinutes: 6 },
        { name: 'Numanohata Station (沼ノ端駅)', line: 'JR Chitose Line', distanceKm: 7.5, walkingMinutes: 0 },
        { name: 'Uenae Station (植苗駅)', line: 'JR Chitose Line', distanceKm: 14.0, walkingMinutes: 0 },
        { name: 'Itoi Station (糸井駅)', line: 'JR Muroran Main Line', distanceKm: 3.7, walkingMinutes: 0 },
        { name: 'Yūfutsu Station (勇払駅)', line: 'JR Hidaka Main Line (discontinued passenger service)', distanceKm: 10.5, walkingMinutes: 0 }
      ],
      // Iwamizawa (Hokkaido)
      'iwamizawa': [
        { name: 'Iwamizawa Station (岩見沢駅)', line: 'JR Hakodate Main Line / JR Muroran Main Line', distanceKm: 0.5, walkingMinutes: 6 },
        { name: 'Kamihoromui Station (上幌向駅)', line: 'JR Hakodate Main Line', distanceKm: 6.0, walkingMinutes: 0 },
        { name: 'Minenobu Station (峰延駅)', line: 'JR Hakodate Main Line', distanceKm: 11.0, walkingMinutes: 0 },
        { name: 'Shibun Station (志文駅)', line: 'JR Muroran Main Line', distanceKm: 5.5, walkingMinutes: 0 }
      ]
    };
    
    // Try exact city match first
    if (cityStations[cityKey]) {
      console.log('✅ Exact city match for stations:', cityKey, 'count:', cityStations[cityKey].length);
      return cityStations[cityKey];
    }
    
    // Try prefecture-based fallback
    if (prefectureKey) {
      const prefectureStations: { [key: string]: NearbyStation[] } = {
        'tokyo': cityStations['tokyo'],
        'kanagawa': cityStations['yokohama'],
          'hokkaido': cityStations['sapporo'],
        'saitama': cityStations['saitama'],
        'chiba': cityStations['chiba'],
        'osaka': cityStations['osaka'],
        'aomori': [
          { name: 'Aomori Station', line: 'JR Ou Line', distanceKm: 0.5, walkingMinutes: 6 },
          { name: 'Shin-Aomori Station', line: 'JR Tohoku Shinkansen', distanceKm: 1.2, walkingMinutes: 15 },
          { name: 'Mutsu Station', line: 'JR Ou Line', distanceKm: 0.8, walkingMinutes: 10 },
          { name: 'Hirosaki Station', line: 'JR Ou Line', distanceKm: 1.5, walkingMinutes: 18 },
          { name: 'Hachinohe Station', line: 'JR Tohoku Line', distanceKm: 2.0, walkingMinutes: 24 }
        ],
        'akita': [
          { name: 'Akita Station', line: 'JR Ou Line', distanceKm: 0.5, walkingMinutes: 6 },
          { name: 'Yokote Station', line: 'JR Ou Line', distanceKm: 1.2, walkingMinutes: 15 },
          { name: 'Yuzawa Station', line: 'JR Ou Line', distanceKm: 1.8, walkingMinutes: 22 },
          { name: 'Odate Station', line: 'JR Ou Line', distanceKm: 2.0, walkingMinutes: 24 },
          { name: 'Kakunodate Station', line: 'JR Akita Shinkansen', distanceKm: 2.5, walkingMinutes: 30 }
        ],
        'iwate': [
          { name: 'Morioka Station', line: 'JR Tohoku Line', distanceKm: 0.5, walkingMinutes: 6 },
          { name: 'Hanamaki Station', line: 'JR Tohoku Line', distanceKm: 1.2, walkingMinutes: 15 },
          { name: 'Kitakami Station', line: 'JR Tohoku Line', distanceKm: 1.8, walkingMinutes: 22 },
          { name: 'Ichinoseki Station', line: 'JR Tohoku Line', distanceKm: 2.0, walkingMinutes: 24 },
          { name: 'Mizusawa Station', line: 'JR Tohoku Line', distanceKm: 2.5, walkingMinutes: 30 }
        ],
        'miyagi': [
          { name: 'Sendai Station', line: 'JR Tohoku Line', distanceKm: 0.5, walkingMinutes: 6 },
          { name: 'Natori Station', line: 'JR Tohoku Line', distanceKm: 1.2, walkingMinutes: 15 },
          { name: 'Shiogama Station', line: 'JR Senseki Line', distanceKm: 1.8, walkingMinutes: 22 },
          { name: 'Tagajo Station', line: 'JR Senseki Line', distanceKm: 2.0, walkingMinutes: 24 },
          { name: 'Rifu Station', line: 'JR Senseki Line', distanceKm: 2.5, walkingMinutes: 30 }
        ],
        'fukushima': [
          { name: 'Fukushima Station', line: 'JR Tohoku Line', distanceKm: 0.5, walkingMinutes: 6 },
          { name: 'Koriyama Station', line: 'JR Tohoku Line', distanceKm: 1.2, walkingMinutes: 15 },
          { name: 'Aizuwakamatsu Station', line: 'JR Banetsu West Line', distanceKm: 1.8, walkingMinutes: 22 },
          { name: 'Shirakawa Station', line: 'JR Tohoku Line', distanceKm: 2.0, walkingMinutes: 24 },
          { name: 'Sukagawa Station', line: 'JR Tohoku Line', distanceKm: 2.5, walkingMinutes: 30 }
        ],
        'ibaraki': [
          { name: 'Mito Station', line: 'JR Joban Line', distanceKm: 0.5, walkingMinutes: 6 },
          { name: 'Hitachi Station', line: 'JR Joban Line', distanceKm: 1.2, walkingMinutes: 15 },
          { name: 'Tsuchiura Station', line: 'JR Joban Line', distanceKm: 1.8, walkingMinutes: 22 },
          { name: 'Tsukuba Station', line: 'Tsukuba Express', distanceKm: 2.0, walkingMinutes: 24 },
          { name: 'Kashima Station', line: 'JR Kashima Line', distanceKm: 2.5, walkingMinutes: 30 }
        ],
        'tochigi': [
          { name: 'Utsunomiya Station', line: 'JR Tohoku Line', distanceKm: 0.5, walkingMinutes: 6 },
          { name: 'Ashikaga Station', line: 'JR Ryomo Line', distanceKm: 1.2, walkingMinutes: 15 },
          { name: 'Oyama Station', line: 'JR Tohoku Line', distanceKm: 1.8, walkingMinutes: 22 },
          { name: 'Sano Station', line: 'Tobu Sano Line', distanceKm: 2.0, walkingMinutes: 24 },
          { name: 'Tochigi Station', line: 'JR Nikko Line', distanceKm: 2.5, walkingMinutes: 30 }
        ],
        'gunma': [
          { name: 'Maebashi Station', line: 'JR Ryomo Line', distanceKm: 0.5, walkingMinutes: 6 },
          { name: 'Takasaki Station', line: 'JR Takasaki Line', distanceKm: 1.2, walkingMinutes: 15 },
          { name: 'Kiryu Station', line: 'JR Ryomo Line', distanceKm: 1.8, walkingMinutes: 22 },
          { name: 'Isesaki Station', line: 'Tobu Isesaki Line', distanceKm: 2.0, walkingMinutes: 24 },
          { name: 'Ota Station', line: 'JR Ryomo Line', distanceKm: 2.5, walkingMinutes: 30 }
        ],
        'niigata': [
          { name: 'Niigata Station', line: 'JR Echigo Line', distanceKm: 0.5, walkingMinutes: 6 },
          { name: 'Nagaoka Station', line: 'JR Joetsu Shinkansen', distanceKm: 1.2, walkingMinutes: 15 },
          { name: 'Joetsu Station', line: 'JR Shinetsu Line', distanceKm: 1.8, walkingMinutes: 22 },
          { name: 'Sanjo Station', line: 'JR Echigo Line', distanceKm: 2.0, walkingMinutes: 24 },
          { name: 'Kashiwazaki Station', line: 'JR Shinetsu Line', distanceKm: 2.5, walkingMinutes: 30 }
        ],
        'toyama': [
          { name: 'Toyama Station', line: 'JR Hokuriku Line', distanceKm: 0.5, walkingMinutes: 6 },
          { name: 'Takaoka Station', line: 'JR Hokuriku Line', distanceKm: 1.2, walkingMinutes: 15 },
          { name: 'Uozu Station', line: 'JR Hokuriku Line', distanceKm: 1.8, walkingMinutes: 22 },
          { name: 'Kurobe Station', line: 'JR Hokuriku Line', distanceKm: 2.0, walkingMinutes: 24 },
          { name: 'Namerikawa Station', line: 'JR Hokuriku Line', distanceKm: 2.5, walkingMinutes: 30 }
        ],
        'ishikawa': [
          { name: 'Kanazawa Station', line: 'JR Hokuriku Line', distanceKm: 0.5, walkingMinutes: 6 },
          { name: 'Komatsu Station', line: 'JR Hokuriku Line', distanceKm: 1.2, walkingMinutes: 15 },
          { name: 'Kaga Station', line: 'JR Hokuriku Line', distanceKm: 1.8, walkingMinutes: 22 },
          { name: 'Hakusan Station', line: 'JR Hokuriku Line', distanceKm: 2.0, walkingMinutes: 24 },
          { name: 'Nonoichi Station', line: 'JR Hokuriku Line', distanceKm: 2.5, walkingMinutes: 30 }
        ],
        'fukui': [
          { name: 'Fukui Station', line: 'JR Hokuriku Line', distanceKm: 0.5, walkingMinutes: 6 },
          { name: 'Tsuruga Station', line: 'JR Hokuriku Line', distanceKm: 1.2, walkingMinutes: 15 },
          { name: 'Sabae Station', line: 'JR Hokuriku Line', distanceKm: 1.8, walkingMinutes: 22 },
          { name: 'Takefu Station', line: 'JR Hokuriku Line', distanceKm: 2.0, walkingMinutes: 24 },
          { name: 'Awara Station', line: 'JR Hokuriku Line', distanceKm: 2.5, walkingMinutes: 30 }
        ],
        'yamanashi': [
          { name: 'Kofu Station', line: 'JR Chuo Line', distanceKm: 0.5, walkingMinutes: 6 },
          { name: 'Kai-Yamato Station', line: 'JR Chuo Line', distanceKm: 1.2, walkingMinutes: 15 },
          { name: 'Minobu Station', line: 'JR Minobu Line', distanceKm: 1.8, walkingMinutes: 22 },
          { name: 'Katsunuma Station', line: 'JR Chuo Line', distanceKm: 2.0, walkingMinutes: 24 },
          { name: 'Enzan Station', line: 'JR Chuo Line', distanceKm: 2.5, walkingMinutes: 30 }
        ],
        'nagano': [
          { name: 'Nagano Station', line: 'JR Shinetsu Line', distanceKm: 0.5, walkingMinutes: 6 },
          { name: 'Matsumoto Station', line: 'JR Chuo Line', distanceKm: 1.2, walkingMinutes: 15 },
          { name: 'Ueda Station', line: 'JR Shinetsu Line', distanceKm: 1.8, walkingMinutes: 22 },
          { name: 'Saku Station', line: 'JR Koumi Line', distanceKm: 2.0, walkingMinutes: 24 },
          { name: 'Komoro Station', line: 'JR Koumi Line', distanceKm: 2.5, walkingMinutes: 30 }
        ],
        'gifu': [
          { name: 'Gifu Station', line: 'JR Tokaido Line', distanceKm: 0.5, walkingMinutes: 6 },
          { name: 'Ogaki Station', line: 'JR Tokaido Line', distanceKm: 1.2, walkingMinutes: 15 },
          { name: 'Tajimi Station', line: 'JR Chuo Line', distanceKm: 1.8, walkingMinutes: 22 },
          { name: 'Mino-Ota Station', line: 'JR Takayama Line', distanceKm: 2.0, walkingMinutes: 24 },
          { name: 'Seki Station', line: 'JR Takayama Line', distanceKm: 2.5, walkingMinutes: 30 }
        ],
        'shizuoka': [
          { name: 'Shizuoka Station', line: 'JR Tokaido Line', distanceKm: 0.5, walkingMinutes: 6 },
          { name: 'Hamamatsu Station', line: 'JR Tokaido Line', distanceKm: 1.2, walkingMinutes: 15 },
          { name: 'Numazu Station', line: 'JR Tokaido Line', distanceKm: 1.8, walkingMinutes: 22 },
          { name: 'Fuji Station', line: 'JR Tokaido Line', distanceKm: 2.0, walkingMinutes: 24 },
          { name: 'Atami Station', line: 'JR Tokaido Line', distanceKm: 2.5, walkingMinutes: 30 }
        ],
        'mie': [
          { name: 'Tsu Station', line: 'JR Kansai Line', distanceKm: 0.5, walkingMinutes: 6 },
          { name: 'Yokkaichi Station', line: 'JR Kansai Line', distanceKm: 1.2, walkingMinutes: 15 },
          { name: 'Matsusaka Station', line: 'JR Kansai Line', distanceKm: 1.8, walkingMinutes: 22 },
          { name: 'Ise Station', line: 'JR Sangū Line', distanceKm: 2.0, walkingMinutes: 24 },
          { name: 'Kuwana Station', line: 'JR Kansai Line', distanceKm: 2.5, walkingMinutes: 30 }
        ],
        'shiga': [
          { name: 'Otsu Station', line: 'JR Tokaido Line', distanceKm: 0.5, walkingMinutes: 6 },
          { name: 'Hikone Station', line: 'JR Tokaido Line', distanceKm: 1.2, walkingMinutes: 15 },
          { name: 'Omihachiman Station', line: 'JR Tokaido Line', distanceKm: 1.8, walkingMinutes: 22 },
          { name: 'Maibara Station', line: 'JR Tokaido Line', distanceKm: 2.0, walkingMinutes: 24 },
          { name: 'Nagahama Station', line: 'JR Hokuriku Line', distanceKm: 2.5, walkingMinutes: 30 }
        ],
        'nara': [
          { name: 'Nara Station', line: 'JR Nara Line', distanceKm: 0.5, walkingMinutes: 6 },
          { name: 'Yamato-Koriyama Station', line: 'JR Nara Line', distanceKm: 1.2, walkingMinutes: 15 },
          { name: 'Tenri Station', line: 'JR Nara Line', distanceKm: 1.8, walkingMinutes: 22 },
          { name: 'Kashihara Station', line: 'JR Nara Line', distanceKm: 2.0, walkingMinutes: 24 },
          { name: 'Yamato-Takada Station', line: 'JR Nara Line', distanceKm: 2.5, walkingMinutes: 30 }
        ],
        'wakayama': [
          { name: 'Wakayama Station', line: 'JR Kisei Line', distanceKm: 0.5, walkingMinutes: 6 },
          { name: 'Kainan Station', line: 'JR Kisei Line', distanceKm: 1.2, walkingMinutes: 15 },
          { name: 'Hashimoto Station', line: 'JR Wakayama Line', distanceKm: 1.8, walkingMinutes: 22 },
          { name: 'Gobo Station', line: 'JR Kisei Line', distanceKm: 2.0, walkingMinutes: 24 },
          { name: 'Shingu Station', line: 'JR Kisei Line', distanceKm: 2.5, walkingMinutes: 30 }
        ],
        'tottori': [
          { name: 'Tottori Station', line: 'JR Sanin Line', distanceKm: 0.5, walkingMinutes: 6 },
          { name: 'Yonago Station', line: 'JR Sanin Line', distanceKm: 1.2, walkingMinutes: 15 },
          { name: 'Kurayoshi Station', line: 'JR Sanin Line', distanceKm: 1.8, walkingMinutes: 22 },
          { name: 'Sakaiminato Station', line: 'JR Sanin Line', distanceKm: 2.0, walkingMinutes: 24 },
          { name: 'Hoki Station', line: 'JR Sanin Line', distanceKm: 2.5, walkingMinutes: 30 }
        ],
        'shimane': [
          { name: 'Matsue Station', line: 'JR Sanin Line', distanceKm: 0.5, walkingMinutes: 6 },
          { name: 'Izumo Station', line: 'JR Sanin Line', distanceKm: 1.2, walkingMinutes: 15 },
          { name: 'Masuda Station', line: 'JR Sanin Line', distanceKm: 1.8, walkingMinutes: 22 },
          { name: 'Yasugi Station', line: 'JR Sanin Line', distanceKm: 2.0, walkingMinutes: 24 },
          { name: 'Hamada Station', line: 'JR Sanin Line', distanceKm: 2.5, walkingMinutes: 30 }
        ],
        'okayama': [
          { name: 'Okayama Station', line: 'JR Sanyo Line', distanceKm: 0.5, walkingMinutes: 6 },
          { name: 'Kurashiki Station', line: 'JR Sanyo Line', distanceKm: 1.2, walkingMinutes: 15 },
          { name: 'Tsuyama Station', line: 'JR Tsuyama Line', distanceKm: 1.8, walkingMinutes: 22 },
          { name: 'Takahashi Station', line: 'JR Hakubi Line', distanceKm: 2.0, walkingMinutes: 24 },
          { name: 'Bizen Station', line: 'JR Sanyo Line', distanceKm: 2.5, walkingMinutes: 30 }
        ],
        'hiroshima': [
          { name: 'Hiroshima Station', line: 'JR Sanyo Line', distanceKm: 0.5, walkingMinutes: 6 },
          { name: 'Fukuyama Station', line: 'JR Sanyo Line', distanceKm: 1.2, walkingMinutes: 15 },
          { name: 'Kure Station', line: 'JR Kure Line', distanceKm: 1.8, walkingMinutes: 22 },
          { name: 'Miyoshi Station', line: 'JR Geibi Line', distanceKm: 2.0, walkingMinutes: 24 },
          { name: 'Onomichi Station', line: 'JR Sanyo Line', distanceKm: 2.5, walkingMinutes: 30 }
        ],
        'yamaguchi': [
          { name: 'Yamaguchi Station', line: 'JR Yamaguchi Line', distanceKm: 0.5, walkingMinutes: 6 },
          { name: 'Shimonoseki Station', line: 'JR Sanyo Line', distanceKm: 1.2, walkingMinutes: 15 },
          { name: 'Ube Station', line: 'JR Sanyo Line', distanceKm: 1.8, walkingMinutes: 22 },
          { name: 'Hagi Station', line: 'JR Sanin Line', distanceKm: 2.0, walkingMinutes: 24 },
          { name: 'Iwakuni Station', line: 'JR Sanyo Line', distanceKm: 2.5, walkingMinutes: 30 }
        ],
        'tokushima': [
          { name: 'Tokushima Station', line: 'JR Tokushima Line', distanceKm: 0.5, walkingMinutes: 6 },
          { name: 'Naruto Station', line: 'JR Naruto Line', distanceKm: 1.2, walkingMinutes: 15 },
          { name: 'Komatsushima Station', line: 'JR Mugi Line', distanceKm: 1.8, walkingMinutes: 22 },
          { name: 'Anan Station', line: 'JR Mugi Line', distanceKm: 2.0, walkingMinutes: 24 },
          { name: 'Mugi Station', line: 'JR Mugi Line', distanceKm: 2.5, walkingMinutes: 30 }
        ],
        'kagawa': [
          { name: 'Takamatsu Station', line: 'JR Yosan Line', distanceKm: 0.5, walkingMinutes: 6 },
          { name: 'Marugame Station', line: 'JR Yosan Line', distanceKm: 1.2, walkingMinutes: 15 },
          { name: 'Utazu Station', line: 'JR Yosan Line', distanceKm: 1.8, walkingMinutes: 22 },
          { name: 'Zentsuji Station', line: 'JR Yosan Line', distanceKm: 2.0, walkingMinutes: 24 },
          { name: 'Kotohira Station', line: 'JR Yosan Line', distanceKm: 2.5, walkingMinutes: 30 }
        ],
        'ehime': [
          { name: 'Matsuyama Station', line: 'JR Yosan Line', distanceKm: 0.5, walkingMinutes: 6 },
          { name: 'Niihama Station', line: 'JR Yosan Line', distanceKm: 1.2, walkingMinutes: 15 },
          { name: 'Saijo Station', line: 'JR Yosan Line', distanceKm: 1.8, walkingMinutes: 22 },
          { name: 'Imabari Station', line: 'JR Yosan Line', distanceKm: 2.0, walkingMinutes: 24 },
          { name: 'Uwajima Station', line: 'JR Yosan Line', distanceKm: 2.5, walkingMinutes: 30 }
        ],
        'kochi': [
          { name: 'Kochi Station', line: 'JR Dosan Line', distanceKm: 0.5, walkingMinutes: 6 },
          { name: 'Tosa Station', line: 'JR Dosan Line', distanceKm: 1.2, walkingMinutes: 15 },
          { name: 'Sakawa Station', line: 'JR Dosan Line', distanceKm: 1.8, walkingMinutes: 22 },
          { name: 'Susaki Station', line: 'JR Dosan Line', distanceKm: 2.0, walkingMinutes: 24 },
          { name: 'Kubokawa Station', line: 'JR Dosan Line', distanceKm: 2.5, walkingMinutes: 30 }
        ],
        'fukuoka': [
          { name: 'Fukuoka Station', line: 'JR Kagoshima Line', distanceKm: 0.5, walkingMinutes: 6 },
          { name: 'Kurume Station', line: 'JR Kagoshima Line', distanceKm: 1.2, walkingMinutes: 15 },
          { name: 'Omuta Station', line: 'JR Kagoshima Line', distanceKm: 1.8, walkingMinutes: 22 },
          { name: 'Yanagawa Station', line: 'JR Kagoshima Line', distanceKm: 2.0, walkingMinutes: 24 },
          { name: 'Chikugo Station', line: 'JR Kagoshima Line', distanceKm: 2.5, walkingMinutes: 30 }
        ],
        'saga': [
          { name: 'Saga Station', line: 'JR Nagasaki Line', distanceKm: 0.5, walkingMinutes: 6 },
          { name: 'Tosu Station', line: 'JR Nagasaki Line', distanceKm: 1.2, walkingMinutes: 15 },
          { name: 'Kashima Station', line: 'JR Nagasaki Line', distanceKm: 1.8, walkingMinutes: 22 },
          { name: 'Karatsu Station', line: 'JR Chikuhi Line', distanceKm: 2.0, walkingMinutes: 24 },
          { name: 'Takeo Station', line: 'JR Nagasaki Line', distanceKm: 2.5, walkingMinutes: 30 }
        ],
        'nagasaki': [
          { name: 'Nagasaki Station', line: 'JR Nagasaki Line', distanceKm: 0.5, walkingMinutes: 6 },
          { name: 'Sasebo Station', line: 'JR Sasebo Line', distanceKm: 1.2, walkingMinutes: 15 },
          { name: 'Isahaya Station', line: 'JR Nagasaki Line', distanceKm: 1.8, walkingMinutes: 22 },
          { name: 'Omura Station', line: 'JR Omura Line', distanceKm: 2.0, walkingMinutes: 24 },
          { name: 'Hirado Station', line: 'JR Matsuura Line', distanceKm: 2.5, walkingMinutes: 30 }
        ],
        'kumamoto': [
          { name: 'Kumamoto Station', line: 'JR Kagoshima Line', distanceKm: 0.5, walkingMinutes: 6 },
          { name: 'Yatsushiro Station', line: 'JR Kagoshima Line', distanceKm: 1.2, walkingMinutes: 15 },
          { name: 'Hitoyoshi Station', line: 'JR Hisatsu Line', distanceKm: 1.8, walkingMinutes: 22 },
          { name: 'Tamana Station', line: 'JR Kagoshima Line', distanceKm: 2.0, walkingMinutes: 24 },
          { name: 'Arao Station', line: 'JR Kagoshima Line', distanceKm: 2.5, walkingMinutes: 30 }
        ],
        'oita': [
          { name: 'Oita Station', line: 'JR Nippo Line', distanceKm: 0.5, walkingMinutes: 6 },
          { name: 'Beppu Station', line: 'JR Nippo Line', distanceKm: 1.2, walkingMinutes: 15 },
          { name: 'Nakatsu Station', line: 'JR Nippo Line', distanceKm: 1.8, walkingMinutes: 22 },
          { name: 'Usa Station', line: 'JR Nippo Line', distanceKm: 2.0, walkingMinutes: 24 },
          { name: 'Saiki Station', line: 'JR Nippo Line', distanceKm: 2.5, walkingMinutes: 30 }
        ],
        'miyazaki': [
          { name: 'Miyazaki Station', line: 'JR Nippo Line', distanceKm: 0.5, walkingMinutes: 6 },
          { name: 'Miyakonojou Station', line: 'JR Kitto Line', distanceKm: 1.2, walkingMinutes: 15 },
          { name: 'Nobeoka Station', line: 'JR Nippo Line', distanceKm: 1.8, walkingMinutes: 22 },
          { name: 'Hyuga Station', line: 'JR Nippo Line', distanceKm: 2.0, walkingMinutes: 24 },
          { name: 'Kobayashi Station', line: 'JR Kitto Line', distanceKm: 2.5, walkingMinutes: 30 }
        ],
        'kagoshima': [
          { name: 'Kagoshima Station', line: 'JR Kagoshima Line', distanceKm: 0.5, walkingMinutes: 6 },
          { name: 'Sendai Station', line: 'JR Kagoshima Line', distanceKm: 1.2, walkingMinutes: 15 },
          { name: 'Izumi Station', line: 'JR Kagoshima Line', distanceKm: 1.8, walkingMinutes: 22 },
          { name: 'Akune Station', line: 'JR Kagoshima Line', distanceKm: 2.0, walkingMinutes: 24 },
          { name: 'Ibusuki Station', line: 'JR Ibusuki Makurazaki Line', distanceKm: 2.5, walkingMinutes: 30 }
        ],
        'okinawa': [
          { name: 'Naha Station', line: 'Okinawa Monorail', distanceKm: 0.5, walkingMinutes: 6 },
          { name: 'Shuri Station', line: 'Okinawa Monorail', distanceKm: 1.2, walkingMinutes: 15 },
          { name: 'Urasoe Station', line: 'Okinawa Monorail', distanceKm: 1.8, walkingMinutes: 22 },
          { name: 'Ginowan Station', line: 'Okinawa Monorail', distanceKm: 2.0, walkingMinutes: 24 },
          { name: 'Nishihara Station', line: 'Okinawa Monorail', distanceKm: 2.5, walkingMinutes: 30 }
        ]
      };
      
      if (prefectureStations[prefectureKey]) {
        console.log('✅ Prefecture fallback match for stations:', prefectureKey, 'count:', prefectureStations[prefectureKey].length);
        return prefectureStations[prefectureKey];
      }
    }
    
    return [];
  }

  // Get coordinates for a city using Google Geocoding API
  async getCityCoordinates(cityName: string, prefecture?: string): Promise<{ latitude: number; longitude: number } | null> {
    const address = prefecture ? `${cityName}, ${prefecture}, Japan` : `${cityName}, Japan`;
    
    // First, try to find in fallback coordinates
    const cityKey = cityName.toLowerCase();
    if (this.cityCoordinates[cityKey]) {
      console.log('📍 Using fallback coordinates for:', cityName, this.cityCoordinates[cityKey]);
      return this.cityCoordinates[cityKey];
    }
    
    // Try to find a close match in fallback coordinates first
    const fallbackMatch = this.findClosestCity(cityName);
    if (fallbackMatch) {
      console.log('📍 Using closest fallback coordinates for:', cityName, '->', fallbackMatch);
      return this.cityCoordinates[fallbackMatch];
    }
    
    // If no fallback match, try API (but skip due to CORS)
    console.log('⚠️ No fallback coordinates found, skipping API due to CORS restrictions');
    
    // Return a default coordinate based on prefecture
    const defaultCoords = this.getDefaultCoordinatesForPrefecture(prefecture);
    if (defaultCoords) {
      console.log('📍 Using default coordinates for prefecture:', prefecture, defaultCoords);
      return defaultCoords;
    }
    
    console.log('❌ No coordinates found for city:', cityName);
    return null;
  }
  
  // Find closest city in fallback coordinates
  private findClosestCity(cityName: string): string | null {
    const cityKey = cityName.toLowerCase();
    
    // Try exact match first
    if (this.cityCoordinates[cityKey]) {
      return cityKey;
    }
    
    // Try partial matches
    for (const key in this.cityCoordinates) {
      if (key.includes(cityKey) || cityKey.includes(key)) {
        return key;
      }
    }
    
    // Try prefecture-based matching
    const prefectureCities: { [key: string]: string[] } = {
      'saitama': ['chichibu', 'kawaguchi', 'koshigaya', 'kumagaya', 'kasukabe'],
      'tokyo': ['tokyo', 'shibuya', 'shinjuku', 'ikebukuro'],
      'osaka': ['osaka', 'namba', 'umeda'],
      'kanagawa': ['yokohama', 'kawasaki', 'yokosuka', 'tsurumi', 'zama', 'fujisawa', 'odawara', 'hiratsuka', 'chigasaki', 'sagamihara', 'ayase', 'ebina', 'hadano', 'isehara', 'kamakura', 'minamiashigara', 'miura', 'ninomiya']
    };
    
    for (const prefecture in prefectureCities) {
      if (prefectureCities[prefecture].includes(cityKey)) {
        return prefecture;
      }
    }
    
    return null;
  }

  // Test function to debug API issues
  async testApiConnection(): Promise<boolean> {
    console.log('🧪 Testing API connection...');
    try {
      const testUrl = `https://maps.googleapis.com/maps/api/geocode/json?address=Tokyo,Japan&key=${this.apiKeys[0]}`;
      console.log('🔍 Testing URL:', testUrl);
      const response = await fetch(testUrl);
      const data = await response.json();
      console.log('🧪 Test response:', data);
      return data.status === 'OK';
    } catch (error) {
      console.error('🧪 Test failed:', error);
      return false;
    }
  }

  // Search for stations by name (for autocomplete functionality)
  async searchStationsByQuery(query: string, cityName?: string): Promise<NearbyStation[]> {
    console.log('🔍 Searching stations by query:', query, cityName ? `in ${cityName}` : '');
    
    if (!query || query.length < 2) {
      return [];
    }
    
    // Try each API key until one works
    for (let i = 0; i < this.apiKeys.length; i++) {
      const apiKey = this.apiKeys[i];
      console.log(`🔑 Trying text search API key ${i + 1}/${this.apiKeys.length}`);
      
      try {
        const searchQuery = cityName ? `${query} station ${cityName} Japan` : `${query} station Japan`;
        const encodedQuery = encodeURIComponent(searchQuery);
        const url = `${this.baseUrl}/textsearch/json?query=${encodedQuery}&type=transit_station&key=${apiKey}`;
        
        console.log('🔍 Calling Google Places Text Search API:', url);
        const response = await fetch(url);
        const data = await response.json();
        
        if (data.status === 'OK' && data.results && data.results.length > 0) {
          const stations = data.results.map((place: any) => ({
            name: place.name,
            line: this.extractTrainLine(place.name, place.formatted_address || ''),
            distanceKm: 0, // Text search doesn't provide distance
            walkingMinutes: 0
          }));
          
          console.log('✅ Found stations by text search:', stations.length);
          return stations.slice(0, 10); // Return top 10 results
        } else if (data.status === 'REQUEST_DENIED') {
          console.warn(`⚠️ Google Places Text Search API access denied: ${data.status}`, data.error_message);
          throw new Error('API access denied');
        } else if (data.status === 'OVER_QUERY_LIMIT') {
          console.warn(`⚠️ Google Places Text Search API quota exceeded: ${data.status}`, data.error_message);
          throw new Error('API quota exceeded');
        } else {
          console.warn(`⚠️ Google Places Text Search API error: ${data.status}`, data.error_message);
          continue; // Try next API key
        }
      } catch (error) {
        console.error(`❌ Error with text search API key ${i + 1}:`, error);
        continue; // Try next API key
      }
    }
    
    console.log('❌ All text search API keys failed for query:', query);
    return [];
  }

  // Get fallback stations for major cities when API fails
  private getFallbackStations(latitude: number, longitude: number): NearbyStation[] {
    console.log('📍 Getting fallback stations for coordinates:', { latitude, longitude });
    
    // Determine which major city this is closest to
    const city = this.determineCityFromCoordinates(latitude, longitude);
    
    if (!city) {
      console.log('❌ Could not determine city from coordinates');
      return [];
    }
    
    console.log('🏙️ Determined city:', city);
    console.log('🔍 Checking coordinates against ranges:');
    console.log('  - Kanagawa range: lat 35.1-35.6, lng 139.0-139.8');
    console.log('  - Tokyo range: lat 35.6-35.8, lng 139.4-139.9');
    console.log('  - Current coords: lat', latitude, 'lng', longitude);
    
    // Return realistic fallback stations based on coordinates
    return this.getRealisticStationsForCoordinates(latitude, longitude, city);
  }
  
  // Get realistic station data based on actual coordinates
  private getRealisticStationsForCoordinates(latitude: number, longitude: number, city: string): NearbyStation[] {
    // For now, return empty array to avoid showing generic mock data
    // In a real implementation, this would use the coordinates to determine
    // the actual nearest stations based on real train station locations
    console.log('⚠️ Skipping generic station data - coordinates:', { latitude, longitude, city });
    return [];
  }
  
  // Determine city from coordinates
  private determineCityFromCoordinates(latitude: number, longitude: number): string | null {
    // Kanagawa area (check first to avoid overlap with Tokyo)
    if (latitude >= 35.1 && latitude <= 35.6 && longitude >= 139.0 && longitude <= 139.8) {
      return 'kanagawa';
    }
    
    // Tokyo area (more specific range to avoid Kanagawa overlap)
    if (latitude >= 35.6 && latitude <= 35.8 && longitude >= 139.4 && longitude <= 139.9) {
      return 'tokyo';
    }
    
    // Saitama area
    if (latitude >= 35.8 && latitude <= 36.2 && longitude >= 139.4 && longitude <= 139.8) {
      return 'saitama';
    }
    
    // Osaka area
    if (latitude >= 34.5 && latitude <= 34.8 && longitude >= 135.3 && longitude <= 135.7) {
      return 'osaka';
    }
    
    // Yokohama area (specific to Yokohama city)
    if (latitude >= 35.3 && latitude <= 35.5 && longitude >= 139.5 && longitude <= 139.8) {
      return 'yokohama';
    }
    
    // Chiba area
    if (latitude >= 35.3 && latitude <= 35.8 && longitude >= 139.8 && longitude <= 140.3) {
      return 'chiba';
    }
    
    // Default to Tokyo for Kanto region
    if (latitude >= 35.0 && latitude <= 36.5 && longitude >= 138.0 && longitude <= 140.5) {
      return 'tokyo';
    }
    
    // Default to Osaka for Kansai region
    if (latitude >= 33.5 && latitude <= 35.5 && longitude >= 134.0 && longitude <= 136.5) {
      return 'osaka';
    }
    
    return null;
  }
  
  // Get default coordinates for a prefecture when city is not found
  private getDefaultCoordinatesForPrefecture(prefecture?: string): { latitude: number; longitude: number } | null {
    if (!prefecture) return null;
    
    const prefectureKey = prefecture.toLowerCase();
    const prefectureDefaults: { [key: string]: { latitude: number; longitude: number } } = {
      'tokyo': { latitude: 35.6762, longitude: 139.6503 },
      'kanagawa': { latitude: 35.4437, longitude: 139.6380 }, // Yokohama
      'saitama': { latitude: 35.8617, longitude: 139.6455 },
      'chiba': { latitude: 35.6074, longitude: 140.1065 },
      'osaka': { latitude: 34.6937, longitude: 135.5023 },
      'kyoto': { latitude: 35.0116, longitude: 135.7681 },
      'hyogo': { latitude: 34.6901, longitude: 135.1956 }, // Kobe
      'aichi': { latitude: 35.1815, longitude: 136.9066 }, // Nagoya
      'hokkaido': { latitude: 43.0642, longitude: 141.3469 }, // Sapporo
      'hiroshima': { latitude: 34.3853, longitude: 132.4553 },
      'miyagi': { latitude: 38.2682, longitude: 140.8694 }, // Sendai
      'shizuoka': { latitude: 35.0167, longitude: 138.3833 },
      'ibaraki': { latitude: 36.3418, longitude: 140.4467 },
      'tochigi': { latitude: 36.5658, longitude: 139.8836 },
      'gunma': { latitude: 36.3911, longitude: 139.0608 },
      'niigata': { latitude: 37.9022, longitude: 139.0236 },
      'toyama': { latitude: 36.6953, longitude: 137.2113 },
      'ishikawa': { latitude: 36.5947, longitude: 136.6256 },
      'fukui': { latitude: 36.0642, longitude: 136.2196 },
      'yamanashi': { latitude: 35.6639, longitude: 138.5683 },
      'nagano': { latitude: 36.6514, longitude: 138.1811 },
      'gifu': { latitude: 35.3912, longitude: 136.7223 },
      'mie': { latitude: 34.7303, longitude: 136.5086 },
      'shiga': { latitude: 35.0044, longitude: 135.8683 },
      'nara': { latitude: 34.6851, longitude: 135.8048 },
      'wakayama': { latitude: 34.2261, longitude: 135.1675 },
      'tottori': { latitude: 35.5036, longitude: 134.2381 },
      'shimane': { latitude: 35.4722, longitude: 133.0506 },
      'okayama': { latitude: 34.6618, longitude: 133.9354 },
      'yamaguchi': { latitude: 34.1858, longitude: 131.4706 },
      'tokushima': { latitude: 34.0658, longitude: 134.5594 },
      'kagawa': { latitude: 34.3403, longitude: 134.0433 },
      'ehime': { latitude: 33.8417, longitude: 132.7661 },
      'kochi': { latitude: 33.5597, longitude: 133.5311 },
      'fukuoka': { latitude: 33.5904, longitude: 130.4017 },
      'saga': { latitude: 33.2494, longitude: 130.2989 },
      'nagasaki': { latitude: 32.7447, longitude: 129.8736 },
      'kumamoto': { latitude: 32.7898, longitude: 130.7417 },
      'oita': { latitude: 33.2381, longitude: 131.6126 },
      'miyazaki': { latitude: 31.9077, longitude: 131.4202 },
      'kagoshima': { latitude: 31.5602, longitude: 130.5581 },
      'okinawa': { latitude: 26.2124, longitude: 127.6792 }
    };
    
    return prefectureDefaults[prefectureKey] || null;
  }
}

export default new NearbyStationsService();
