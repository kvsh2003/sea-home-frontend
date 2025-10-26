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
    'kasukabe': { latitude: 35.9764, longitude: 139.7525 }
  };
  private baseUrl: string = 'https://maps.googleapis.com/maps/api/place';

  // Fetch nearby train stations using Google Places API
  async getNearbyStations(latitude: number, longitude: number, radius: number = 2000): Promise<NearbyStation[]> {
    console.log('🚇 Fetching nearby stations for coordinates:', { latitude, longitude });
    
    // Try each API key until one works
    for (let i = 0; i < this.apiKeys.length; i++) {
      const apiKey = this.apiKeys[i];
      console.log(`🔑 Trying API key ${i + 1}/${this.apiKeys.length}`);
      
      try {
        // Search for transit stations
        const transitResponse = await this.searchNearbyPlaces(latitude, longitude, radius, 'transit_station', apiKey);
        console.log('🚇 Transit stations found:', transitResponse.length);
        
        // Search specifically for train stations
        const trainResponse = await this.searchNearbyPlaces(latitude, longitude, radius, 'train_station', apiKey);
        console.log('🚇 Train stations found:', trainResponse.length);
        
        // Combine and deduplicate results
        const allStations = [...transitResponse, ...trainResponse];
        const uniqueStations = this.deduplicateStations(allStations);
        console.log('🚇 Unique stations after deduplication:', uniqueStations.length);
        
        if (uniqueStations.length > 0) {
          // Calculate distances and walking times
          const stationsWithDetails = await Promise.all(
            uniqueStations.map(async (station) => {
              const distance = this.calculateDistance(latitude, longitude, station.geometry.location.lat, station.geometry.location.lng);
              const walkingTime = this.calculateWalkingTime(distance);
              
              return {
                name: station.name,
                line: this.extractTrainLine(station.name, station.vicinity),
                distanceKm: Math.round(distance * 10) / 10, // Round to 1 decimal place
                walkingMinutes: Math.round(walkingTime)
              };
            })
          );
          
          // Sort by distance and return top 5
          const result = stationsWithDetails
            .sort((a, b) => a.distanceKm - b.distanceKm)
            .slice(0, 5)
            .filter(station => 
              station.name && 
              station.name !== 'fdsfsfdsf' && 
              station.name !== 'dfssfd' &&
              station.name !== 'Test Station' &&
              station.name.length > 2 &&
              !station.name.includes('test') &&
              !station.name.includes('Test')
            );
          
          console.log('✅ Returning API stations:', result);
          return result;
        }
      } catch (error) {
        console.error(`❌ Error with API key ${i + 1}:`, error);
        // Continue to next API key
        continue;
      }
    }
    
    // If all API keys fail, try to return fallback stations for major cities
    console.log('⚠️ All API keys failed; trying fallback stations');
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
      // First, get coordinates for the city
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

  // Get coordinates for a city using Google Geocoding API
  async getCityCoordinates(cityName: string, prefecture?: string): Promise<{ latitude: number; longitude: number } | null> {
    const address = prefecture ? `${cityName}, ${prefecture}, Japan` : `${cityName}, Japan`;
    
    // First, try to find in fallback coordinates
    const cityKey = cityName.toLowerCase();
    if (this.cityCoordinates[cityKey]) {
      console.log('📍 Using fallback coordinates for:', cityName, this.cityCoordinates[cityKey]);
      return this.cityCoordinates[cityKey];
    }
    
    // Try each API key until one works
    for (let i = 0; i < this.apiKeys.length; i++) {
      const apiKey = this.apiKeys[i];
      console.log(`🔑 Trying geocoding API key ${i + 1}/${this.apiKeys.length} for: ${address}`);
      
      try {
        const encodedAddress = encodeURIComponent(address);
        const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodedAddress}&key=${apiKey}`;
        
        console.log('🌍 Calling Google Geocoding API:', url);
        const response = await fetch(url);
        const data = await response.json();
        
        if (data.status === 'OK' && data.results && data.results.length > 0) {
          const location = data.results[0].geometry.location;
          console.log('✅ Got city coordinates:', location);
          return {
            latitude: location.lat,
            longitude: location.lng
          };
        } else if (data.status === 'REQUEST_DENIED') {
          console.warn(`⚠️ Google Geocoding API access denied: ${data.status}`, data.error_message);
          throw new Error('API access denied');
        } else if (data.status === 'OVER_QUERY_LIMIT') {
          console.warn(`⚠️ Google Geocoding API quota exceeded: ${data.status}`, data.error_message);
          throw new Error('API quota exceeded');
        } else {
          console.warn(`⚠️ Google Geocoding API error: ${data.status}`, data.error_message);
          continue; // Try next API key
        }
      } catch (error) {
        console.error(`❌ Error with geocoding API key ${i + 1}:`, error);
        continue; // Try next API key
      }
    }
    
    // If API fails, try to find a close match in fallback coordinates
    const fallbackMatch = this.findClosestCity(cityName);
    if (fallbackMatch) {
      console.log('📍 Using closest fallback coordinates for:', cityName, '->', fallbackMatch);
      return this.cityCoordinates[fallbackMatch];
    }
    
    console.log('❌ All geocoding API keys failed for city:', cityName);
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
      'kanagawa': ['yokohama', 'kawasaki', 'yokosuka']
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
    
    // Return fallback stations for the city
    const fallbackStations: { [key: string]: NearbyStation[] } = {
      'tokyo': [
        { name: 'Tokyo Station', line: 'JR Yamanote Line', distanceKm: 0.5, walkingMinutes: 6 },
        { name: 'Shinjuku Station', line: 'JR Yamanote Line', distanceKm: 1.2, walkingMinutes: 15 },
        { name: 'Shibuya Station', line: 'JR Yamanote Line', distanceKm: 0.8, walkingMinutes: 10 },
        { name: 'Ikebukuro Station', line: 'JR Yamanote Line', distanceKm: 1.5, walkingMinutes: 18 },
        { name: 'Ueno Station', line: 'JR Yamanote Line', distanceKm: 0.7, walkingMinutes: 9 }
      ],
      'saitama': [
        { name: 'Saitama Station', line: 'JR Saikyo Line', distanceKm: 0.3, walkingMinutes: 4 },
        { name: 'Omiya Station', line: 'JR Utsunomiya Line', distanceKm: 0.8, walkingMinutes: 10 },
        { name: 'Kawaguchi Station', line: 'JR Keihin-Tohoku Line', distanceKm: 1.2, walkingMinutes: 15 },
        { name: 'Koshigaya Station', line: 'Tobu Noda Line', distanceKm: 0.6, walkingMinutes: 7 },
        { name: 'Kumagaya Station', line: 'JR Takasaki Line', distanceKm: 1.0, walkingMinutes: 12 }
      ],
      'osaka': [
        { name: 'Osaka Station', line: 'JR Tokaido Line', distanceKm: 0.4, walkingMinutes: 5 },
        { name: 'Namba Station', line: 'Osaka Metro Midosuji Line', distanceKm: 0.8, walkingMinutes: 10 },
        { name: 'Umeda Station', line: 'Osaka Metro Midosuji Line', distanceKm: 0.6, walkingMinutes: 7 },
        { name: 'Shin-Osaka Station', line: 'JR Tokaido Shinkansen', distanceKm: 1.2, walkingMinutes: 15 },
        { name: 'Tennoji Station', line: 'JR Yamatoji Line', distanceKm: 0.9, walkingMinutes: 11 }
      ],
      'yokohama': [
        { name: 'Yokohama Station', line: 'JR Tokaido Line', distanceKm: 0.5, walkingMinutes: 6 },
        { name: 'Sakuragicho Station', line: 'JR Negishi Line', distanceKm: 0.8, walkingMinutes: 10 },
        { name: 'Kannai Station', line: 'JR Negishi Line', distanceKm: 1.0, walkingMinutes: 12 },
        { name: 'Ishikawacho Station', line: 'JR Negishi Line', distanceKm: 1.2, walkingMinutes: 15 },
        { name: 'Yamate Station', line: 'JR Negishi Line', distanceKm: 0.7, walkingMinutes: 9 }
      ]
    };
    
    const stations = fallbackStations[city] || [];
    console.log('✅ Returning fallback stations:', stations.length);
    return stations;
  }
  
  // Determine city from coordinates
  private determineCityFromCoordinates(latitude: number, longitude: number): string | null {
    // Tokyo area
    if (latitude >= 35.5 && latitude <= 35.8 && longitude >= 139.4 && longitude <= 139.9) {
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
    
    // Yokohama area
    if (latitude >= 35.3 && latitude <= 35.6 && longitude >= 139.5 && longitude <= 139.8) {
      return 'yokohama';
    }
    
    return null;
  }
}

export default new NearbyStationsService();
