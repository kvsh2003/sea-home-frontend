import { NearbyStation } from './apartmentService';

// Google Places API service for fetching nearby train stations
class NearbyStationsService {
  private apiKey: string = 'AIzaSyB41DRUbKWJHPxaFjMAwdrzWzbVKartNGg'; // Replace with your actual API key
  private baseUrl: string = 'https://maps.googleapis.com/maps/api/place';

  // Fetch nearby train stations using Google Places API
  async getNearbyStations(latitude: number, longitude: number, radius: number = 2000): Promise<NearbyStation[]> {
    try {
      // First, search for transit stations
      const transitResponse = await this.searchNearbyPlaces(latitude, longitude, radius, 'transit_station');
      
      // Then, search specifically for train stations
      const trainResponse = await this.searchNearbyPlaces(latitude, longitude, radius, 'train_station');
      
      // Combine and deduplicate results
      const allStations = [...transitResponse, ...trainResponse];
      const uniqueStations = this.deduplicateStations(allStations);
      
      // Calculate distances and walking times
      const stationsWithDetails = await Promise.all(
        uniqueStations.map(async (station) => {
          const distance = this.calculateDistance(latitude, longitude, station.geometry.location.lat, station.geometry.location.lng);
          const walkingTime = this.calculateWalkingTime(distance);
          
          return {
            name: station.name,
            line: this.extractTrainLine(station.name, station.vicinity),
            distance: Math.round(distance * 10) / 10, // Round to 1 decimal place
            walkingTime: Math.round(walkingTime)
          };
        })
      );
      
      // Sort by distance and return top 5
      return stationsWithDetails
        .sort((a, b) => a.distance - b.distance)
        .slice(0, 5);
        
    } catch (error) {
      console.error('Error fetching nearby stations:', error);
      return this.getFallbackStations(latitude, longitude);
    }
  }

  // Search for nearby places using Google Places API
  private async searchNearbyPlaces(latitude: number, longitude: number, radius: number, type: string): Promise<any[]> {
    const url = `${this.baseUrl}/nearbysearch/json?location=${latitude},${longitude}&radius=${radius}&type=${type}&key=${this.apiKey}`;
    
    try {
      const response = await fetch(url);
      const data = await response.json();
      
      if (data.status === 'OK') {
        return data.results || [];
      } else {
        console.warn(`Google Places API error: ${data.status}`, data.error_message);
        return [];
      }
    } catch (error) {
      console.error('Error calling Google Places API:', error);
      return [];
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

  // Fallback stations when API fails
  private getFallbackStations(latitude: number, longitude: number): NearbyStation[] {
    // Return mock data based on general Tokyo area
    const isTokyoArea = latitude > 35.5 && latitude < 36.0 && longitude > 139.5 && longitude < 140.0;
    
    if (isTokyoArea) {
      return [
        { name: "Shibuya", line: "JR Yamanote Line", distance: 0.8, walkingTime: 10 },
        { name: "Omotesando", line: "Tokyo Metro Ginza Line", distance: 1.2, walkingTime: 15 },
        { name: "Harajuku", line: "JR Yamanote Line", distance: 1.5, walkingTime: 18 }
      ];
    } else {
      return [
        { name: "Nearest Station", line: "Local Line", distance: 1.0, walkingTime: 12 },
        { name: "Central Station", line: "Main Line", distance: 1.5, walkingTime: 18 },
        { name: "Suburban Station", line: "Suburban Line", distance: 2.0, walkingTime: 24 }
      ];
    }
  }
}

export default new NearbyStationsService();
