import { NearbyStation } from './apartmentService';

// Google Places API service for fetching nearby train stations
class NearbyStationsService {
  // Try multiple API keys in case one is restricted
  private apiKeys: string[] = [
    'AIzaSyB41DRUbKWJHPxaFjMAwdrzWzbVKartNGg', // Current key
    'AIzaSyD-9tSrke72PouQMnMX-a7eZSW0jkFMBWY'  // Alternative key
  ];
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
    
    // If all API keys fail, return empty to avoid mock data
    console.log('⚠️ All API keys failed; returning no stations to avoid mock data');
    return [];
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
    
    console.log('❌ All geocoding API keys failed for city:', cityName);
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

  // Fallback removed to ensure only real API data is used
}

export default new NearbyStationsService();
