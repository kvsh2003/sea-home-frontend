import React, { useState, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import i18n from 'i18next';
import FooterComponent from '../components/Footer';
import { 
  Typography, 
  Row, 
  Col, 
  Card, 
  Button, 
  Input, 
  InputNumber,
  Select, 
  Space,
  Divider, 
  Tag,
  Carousel,
  Statistic,
  List,
  Avatar,
  Rate,
  message,
  Layout,
  Menu,
  Badge,
  Dropdown,
  Drawer,
  Form,
  Modal,
  Spin,
  DatePicker,
  Checkbox,
  Collapse
} from 'antd';
import { 
  SearchOutlined, 
  HomeOutlined, 
  UserOutlined,
  StarOutlined,
  EyeOutlined,
  HeartOutlined,
  PhoneOutlined,
  MailOutlined,
  EnvironmentOutlined,
  CalendarOutlined,
  DollarOutlined,
  GlobalOutlined,
  MessageOutlined,
  BuildOutlined,
  MenuOutlined,
  BellOutlined,
  SettingOutlined,
  LogoutOutlined,
  PlusOutlined,
  FilterOutlined,
  FacebookOutlined,
  TwitterOutlined,
  InstagramOutlined,
  LinkedinOutlined,
  RightOutlined,
  FlagOutlined,
  BankOutlined,
  TeamOutlined,
  IdcardOutlined,
  LockOutlined,
  ExclamationCircleOutlined,
  ArrowDownOutlined,
  CustomerServiceOutlined
} from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import PropertyCard from '../components/PropertyCard';
import { Property, SearchFilters } from '../types/Property';
import apartmentService from '../services/apartmentService';
import housingRequestService from '../services/housingRequestService';
import { furnitureService, Furniture } from '../services/furnitureService';
import { useAuth } from '../contexts/AuthContext';
import blogService from '../services/blogService';
import testimonialsService from '../services/testimonialsService';
import userService from '../services/userService';
import theme from '../constants/theme';
import paths from '../constants/paths';
import images from '../constants/images';
// Removed nearbyStationsService - now using Overpass API for dynamic station data
import { getUserId } from '../utils/userUtils';
import dayjs from 'dayjs';

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;
const { Header, Content, Footer } = Layout;

// Interface for prefecture data from API
// API uses: iso (pref_code), prefecture_romaji (pref_romaji), prefecture_kanji, prefecture_kana
interface PrefectureApiData {
  iso: string; // This is the pref_code
  prefecture_kanji: string;
  prefecture_kana: string;
  prefecture_romaji: string; // This is computed/looked up from iso (pref_code)
}

// Interface for municipality data from API
// API: https://raw.githubusercontent.com/piuccio/open-data-jp-municipalities/master/municipalities.json
interface MunicipalityApiData {
  code: string;
  name_kanji: string;
  name_kana: string;
  name_romaji: string;
  lat: string;
  lon: string;
  prefecture_kanji: string;
  prefecture_kana: string;
  prefecture_romaji: string;
}

// Helper function to get prefecture romaji from code
const getPrefRomajiFromCode = (prefCode: string, prefectures: PrefectureApiData[]): string | null => {
  const prefecture = prefectures.find(pref => pref.iso === prefCode);
  return prefecture ? prefecture.prefecture_romaji : null;
};

// Helper function to normalize prefecture romaji to key format
// Converts "Hokkaido" -> "hokkaido", "Tokyo To" -> "tokyo", etc.
const normalizePrefectureKey = (romaji: string): string => {
  return romaji
    .toLowerCase()
    .replace(/\s+(ken|to|fu|do)$/i, '') // Remove suffix like " Ken", " To", " Fu", " Do"
    .trim();
};

// Helper function to normalize municipality romaji to key format
// Converts "Sapporo Shi" -> "sapporo", "Tokyo To Shinjuku Ku" -> "tokyo", etc.
const normalizeMunicipalityKey = (romaji: string): string => {
  return romaji
    .toLowerCase()
    .replace(/\s+(shi|ku|cho|machi|son|gun)$/i, '') // Remove suffixes like " Shi", " Ku", " Cho", etc.
    .trim();
};

const HomePage: React.FC = () => {
  const { t } = useTranslation();
  
  // Helper function to get translation with fallback
  // Checks if translation result equals the key (meaning translation is missing)
  const translate = (key: string, fallback: string): string => {
    const result = t(key);
    // If result is null, undefined, empty, or equals the key itself, use fallback
    if (!result || result === key) return fallback;
    return result;
  };

  // Generate snowflakes
  const [snowflakes, setSnowflakes] = useState<Array<{ id: number; left: number; animationDuration: number; size: number; delay: number }>>([]);

  useEffect(() => {
    // Generate 50 snowflakes
    const flakes = Array.from({ length: 50 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      animationDuration: Math.random() * 3 + 2, // 2-5 seconds
      size: Math.random() * 10 + 5, // 5-15px
      delay: Math.random() * 5 // 0-5 seconds delay
    }));
    setSnowflakes(flakes);
  }, []);
  
  // Add custom CSS for FAQ collapse
  React.useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      .faq-collapse .ant-collapse-item {
        margin-bottom: 16px !important;
        background: white !important;
        border: none !important;
        border-radius: 12px !important;
        box-shadow: 0 2px 8px rgba(0,0,0,0.1) !important;
        overflow: hidden !important;
      }
      .faq-collapse .ant-collapse-header {
        padding: 20px 24px !important;
        background: white !important;
        border: none !important;
        border-radius: 12px !important;
      }
      .faq-collapse .ant-collapse-content-box {
        padding: 0 24px 20px !important;
      }
      .faq-collapse .ant-collapse-content {
        background: white !important;
        border: none !important;
      }
      @media (max-width: 768px) {
        .faq-collapse .ant-collapse-header {
          padding: 16px 20px !important;
        }
        .faq-collapse .ant-collapse-content-box {
          padding: 0 20px 16px !important;
        }
      }
      @keyframes snowfall {
        0% {
          transform: translateY(-100vh) rotate(0deg);
          opacity: 1;
        }
        100% {
          transform: translateY(100vh) rotate(360deg);
          opacity: 0;
        }
      }
      .snowflake {
        position: fixed;
        top: -10px;
        color: white;
        font-size: 1em;
        font-family: Arial, sans-serif;
        text-shadow: 0 0 5px rgba(255, 255, 255, 0.8);
        pointer-events: none;
        z-index: 9998;
        animation: snowfall linear infinite;
      }
    `;
    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  // Fetch prefectures from API on component mount
  useEffect(() => {
    const fetchPrefectures = async () => {
      try {
        setPrefecturesLoading(true);
        const response = await fetch('https://unpkg.com/open-data-jp-prefectures@1.0.1/prefectures.json');
        if (!response.ok) {
          throw new Error('Failed to fetch prefectures');
        }
        const data: PrefectureApiData[] = await response.json();
        setPrefectures(data);
      } catch (error) {
        console.error('Error fetching prefectures:', error);
        message.error(t('home.failedToLoadPrefectures'));
      } finally {
        setPrefecturesLoading(false);
      }
    };

    fetchPrefectures();
  }, []);

  // Fetch municipalities (cities/wards) from API on component mount
  useEffect(() => {
    const fetchMunicipalities = async () => {
      try {
        setMunicipalitiesLoading(true);
        // Create abort controller for timeout
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
        
        const response = await fetch('https://raw.githubusercontent.com/piuccio/open-data-jp-municipalities/master/municipalities.json', {
          signal: controller.signal
        });
        clearTimeout(timeoutId);
        
        if (!response.ok) {
          throw new Error('Failed to fetch municipalities');
        }
        const data: MunicipalityApiData[] = await response.json();
        setMunicipalities(data);
      } catch (error: any) {
        // Only log error, don't show intrusive message if it's a network issue
        if (error.name !== 'AbortError' && error.message !== 'Failed to fetch') {
          console.error('Error fetching municipalities:', error);
        }
        // Silently fail - the form will still work without municipalities
        setMunicipalities([]);
      } finally {
        setMunicipalitiesLoading(false);
      }
    };

    fetchMunicipalities();
  }, []);

  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const [searchFilters, setSearchFilters] = useState<SearchFilters>({});
  const [properties, setProperties] = useState<Property[]>([]);
  const [customerUserIdError, setCustomerUserIdError] = useState<string>('');
  const [validatingUserId, setValidatingUserId] = useState(false);
  
  // Prefectures from API
  const [prefectures, setPrefectures] = useState<PrefectureApiData[]>([]);
  const [prefecturesLoading, setPrefecturesLoading] = useState(true);
  
  // Municipalities (Cities/Wards) from API
  const [municipalities, setMunicipalities] = useState<MunicipalityApiData[]>([]);
  const [municipalitiesLoading, setMunicipalitiesLoading] = useState(true);
  
  // Station search state
  const [stationOptions, setStationOptions] = useState<Array<{name: string, name_ja?: string, name_en?: string, line?: string, distanceKm?: number, walkingMinutes?: number}>>([]);
  const [stationSearchLoading, setStationSearchLoading] = useState(false);
  const [selectedStations, setSelectedStations] = useState<string[]>([]);
  const [stationSearchQuery, setStationSearchQuery] = useState<string>('');
  const [otherStationInputVisible, setOtherStationInputVisible] = useState(false);
  const [otherStationName, setOtherStationName] = useState('');
  
  // Function to handle station selection
  const toggleStationSelection = (stationName: string) => {
    setSelectedStations(prev => {
      if (prev.includes(stationName)) {
        return prev.filter(name => name !== stationName);
      } else {
        return [...prev, stationName];
      }
    });
  };

  const handleAddOtherStation = () => {
    const trimmed = otherStationName.trim();
    if (!trimmed) return;
    setSelectedStations(prev => (prev.includes(trimmed) ? prev : [...prev, trimmed]));
    setOtherStationName('');
    setOtherStationInputVisible(false);
  };

  // Fetch stations from Overpass API using administrative boundary
  // This method searches for stations within the actual city/ward administrative boundary
  const fetchStationsByAdminBoundary = async (cityKey: string) => {
    try {
      // Check if municipalities are loaded
      if (municipalities.length === 0) {
        console.warn('⚠️ Municipalities not loaded yet');
        return [];
      }

      // Find the municipality from the selected city key
      const municipality = municipalities.find(muni => 
        normalizeMunicipalityKey(muni.name_romaji) === cityKey ||
        normalizeMunicipalityKey(muni.name_kanji) === cityKey
      );

      if (!municipality) {
        console.warn('⚠️ Municipality not found for city:', cityKey);
        return [];
      }

      const cityNameKanji = municipality.name_kanji;
      const cityNameRomaji = municipality.name_romaji;
      const lat = parseFloat(municipality.lat);
      const lon = parseFloat(municipality.lon);
      
      // Validate coordinates
      if (isNaN(lat) || isNaN(lon)) {
        console.error('❌ Invalid coordinates for city:', cityNameRomaji, 'lat:', municipality.lat, 'lon:', municipality.lon);
        return [];
      }
      
      console.log('📍 Using coordinates for', cityNameRomaji, ':', lat, ',', lon);

      // Step 1: Find the administrative boundary relation for the city
      // Search for admin_level=8 (city) or admin_level=9 (ward) boundaries
      // Use exact name matching instead of regex to avoid false matches
      const boundaryQuery = `[out:json][timeout:25];
(
  relation["boundary"="administrative"]["admin_level"~"^[89]$"]["name"="${cityNameKanji}"];
  relation["boundary"="administrative"]["admin_level"~"^[89]$"]["name"="${cityNameRomaji}"];
  relation["boundary"="administrative"]["admin_level"~"^[89]$"]["name:en"="${cityNameRomaji}"];
);
out ids;`;

      console.log('🔍 Step 1: Finding administrative boundary for:', cityNameRomaji, '(', cityNameKanji, ')');
      
      let encodedQuery = encodeURIComponent(boundaryQuery);
      let overpassUrl = `https://overpass-api.de/api/interpreter?data=${encodedQuery}`;
      
      let response = await fetch(overpassUrl);
      if (!response.ok) {
        throw new Error(`Overpass API error (boundary): ${response.statusText}`);
      }

      let data = await response.json();
      
      console.log('🔍 Boundary query returned', data.elements?.length || 0, 'relations');
      
      // Find the most relevant boundary relation
      let boundaryRelationId: number | null = null;
      
      if (data.elements && data.elements.length > 0) {
        // Find the relation that matches the city name exactly
        const matchedRelation = data.elements.find((rel: any) => 
          rel.tags && (
            rel.tags.name === cityNameKanji || 
            rel.tags.name === cityNameRomaji ||
            rel.tags['name:en'] === cityNameRomaji ||
            (rel.tags.name && rel.tags.name.includes(cityNameKanji)) ||
            (rel.tags.name && rel.tags.name.includes(cityNameRomaji))
          )
        );
        
        if (matchedRelation && matchedRelation.id) {
          boundaryRelationId = matchedRelation.id;
          console.log('✅ Found matching boundary relation:', boundaryRelationId, 'for', matchedRelation.tags?.name);
        } else {
          console.log('⚠️ No exact match found, skipping boundary query');
        }
      } else {
        console.log('⚠️ No boundary relations found for:', cityNameRomaji);
      }

      // Step 2: Query ALL stations - use large radius (30km) to ensure we get all stations in the city
      // This comprehensive search will find ALL stations including major ones like Yokohama Station
      console.log('🔍 Step 2: Querying ALL stations within 30km radius');
      
      // Use comprehensive search with large radius to get ALL stations
      // Query all station types with a generous radius (30km) to catch ALL stations in the city
      const stationsQuery = `[out:json][timeout:50];
(
  node["railway"="station"](around:30000,${lat},${lon});
  node["public_transport"="station"](around:30000,${lat},${lon});
  node["station"="subway"](around:30000,${lat},${lon});
  node["station"="light_rail"](around:30000,${lat},${lon});
  node["station"="rail"](around:30000,${lat},${lon});
  node["railway"="halt"](around:30000,${lat},${lon});
  node["railway"="platform"](around:30000,${lat},${lon});
  way["railway"="station"](around:30000,${lat},${lon});
  way["public_transport"="station"](around:30000,${lat},${lon});
);
out body;
>;
out skel qt;`;

      encodedQuery = encodeURIComponent(stationsQuery);
      overpassUrl = `https://overpass-api.de/api/interpreter?data=${encodedQuery}`;

      console.log('🔍 Fetching stations from Overpass API (by boundary)');
      
      response = await fetch(overpassUrl);
      if (!response.ok) {
        throw new Error(`Overpass API error (stations): ${response.statusText}`);
      }

      data = await response.json();
      
      if (!data.elements || data.elements.length === 0) {
        console.log('⚠️ No stations found from Overpass API');
        return [];
      }

      // Process Overpass API response
      const stations: Array<{name: string, name_ja?: string, name_en?: string, line?: string, distanceKm?: number, walkingMinutes?: number}> = [];
      
      // Helper function to detect if a string contains Japanese characters
      const hasJapaneseChars = (str: string): boolean => {
        // Check for Hiragana, Katakana, and Kanji unicode ranges
        return /[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]/.test(str);
      };

      console.log('🔍 Processing', data.elements?.length || 0, 'elements from Overpass API');
      
      let skippedCount = 0;
      let processedCount = 0;
      
      data.elements.forEach((element: any) => {
        // Process elements that have any name tag
        if (!element.tags) {
          skippedCount++;
          return;
        }
        
        // Get names - prioritize default name, then fallback to English or Japanese
        const defaultName = element.tags.name || element.tags['name:en'] || element.tags['name:ja'];
        if (!defaultName) {
          skippedCount++;
          return; // Skip if no name at all
        }
        
        processedCount++;
        
        // Extract station names in different languages
        // OpenStreetMap uses: name (local/default), name:ja (Japanese), name:en (English)
        const nameJa = element.tags['name:ja'];
        const nameEn = element.tags['name:en'];
        
        // Smart fallback logic for Japanese and English names
        let stationNameJa: string;
        let stationNameEn: string;
        
        if (nameJa) {
          // If explicit Japanese name exists, use it
          stationNameJa = nameJa;
        } else if (hasJapaneseChars(defaultName)) {
          // If default name is in Japanese, use it for Japanese
          stationNameJa = defaultName;
        } else {
          // Otherwise, use default as fallback
          stationNameJa = defaultName;
        }
        
        // Check for alternative English names
        const altEn = element.tags['name:en'] || element.tags['name:en_rm'] || element.tags['name:romaji'] || element.tags['name:en_RM'];
        
        if (altEn && !hasJapaneseChars(altEn)) {
          // If explicit English name exists and is not Japanese, use it
          stationNameEn = altEn;
        } else if (!hasJapaneseChars(defaultName)) {
          // If default name is NOT in Japanese (likely English/Romanized), use it for English
          stationNameEn = defaultName;
        } else if (nameJa && !hasJapaneseChars(nameJa)) {
          // If name:ja exists and is not Japanese (unlikely but possible), use it
          stationNameEn = nameJa;
        } else {
          // If only Japanese name exists, try to find Romanized version or transliterate
          // Check for romaji transliteration tags
          const romajiName = element.tags['name:romanized'] || element.tags['name:rm'] || element.tags['name:latin'];
          if (romajiName && !hasJapaneseChars(romajiName)) {
            stationNameEn = romajiName;
          } else {
            // Last resort: use default even if it's Japanese (data limitation)
            // This handles stations that only have Japanese names in OpenStreetMap
            stationNameEn = defaultName;
          }
        }
        
        const line = element.tags['line'] || element.tags['network'] || element.tags['operator'] || undefined;
        
        // Calculate distance from city center
        let distanceKm: number | undefined;
        let walkingMinutes: number | undefined;
        
        // Handle nodes (have direct lat/lon)
        let stationLat: number | undefined;
        let stationLon: number | undefined;
        
        if (element.type === 'node' && element.lat && element.lon) {
          stationLat = element.lat;
          stationLon = element.lon;
        } else if (element.type === 'way' && element.bounds) {
          // For ways, calculate center point from bounds
          stationLat = (element.bounds.minlat + element.bounds.maxlat) / 2;
          stationLon = (element.bounds.minlon + element.bounds.maxlon) / 2;
        } else if (element.type === 'way' && element.center) {
          // Some APIs provide center directly
          stationLat = element.center.lat;
          stationLon = element.center.lon;
        }
        
        if (stationLat && stationLon) {
          // Haversine formula to calculate distance
          const R = 6371; // Earth's radius in km
          const dLat = (stationLat - lat) * Math.PI / 180;
          const dLon = (stationLon - lon) * Math.PI / 180;
          const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                    Math.cos(lat * Math.PI / 180) * Math.cos(stationLat * Math.PI / 180) *
                    Math.sin(dLon / 2) * Math.sin(dLon / 2);
          const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
          distanceKm = Math.round(R * c * 10) / 10; // Round to 1 decimal place
          walkingMinutes = Math.round(distanceKm * 12); // Assume 5 km/h walking speed = 12 min/km
        }

        // Avoid duplicates - check by multiple criteria to catch variations
        // But be less strict for major stations (e.g., "Yokohama Station" vs "Yokohama")
        // Normalize station names by removing common suffixes
        const normalizeStationName = (name: string) => {
          return name?.trim().toLowerCase().replace(/\s*(駅|站|station|eki)$/i, '').trim() || '';
        };
        
        const normalizedNew = normalizeStationName(defaultName);
        const normalizedNewJa = normalizeStationName(stationNameJa);
        const normalizedNewEn = normalizeStationName(stationNameEn);
        
        const isDuplicate = stations.some(s => {
          // Check if same name (normalized)
          const normalizedExisting = normalizeStationName(s.name || '');
          if (normalizedExisting === normalizedNew && normalizedExisting.length > 0) return true;
          
          // Also check by Japanese and English names (normalize station suffixes)
          if (s.name_ja && stationNameJa) {
            const existingJa = normalizeStationName(s.name_ja);
            if (existingJa === normalizedNewJa && existingJa.length > 0) return true;
          }
          if (s.name_en && stationNameEn) {
            const existingEn = normalizeStationName(s.name_en);
            if (existingEn === normalizedNewEn && existingEn.length > 0) return true;
          }
          
          return false;
        });
        
        if (!isDuplicate) {
          // Store both Japanese and English names, use default as primary name
          // Include stations even if they don't have distance (coordinates might be missing)
          stations.push({
            name: defaultName, // Primary name for identification/selection
            name_ja: stationNameJa,
            name_en: stationNameEn,
            line: line,
            distanceKm: distanceKm, // May be undefined if coordinates unavailable
            walkingMinutes: walkingMinutes // May be undefined if coordinates unavailable
          });
        }
      });

      // Sort by distance (closest first)
      // Stations without distance go to the end, sorted alphabetically
      stations.sort((a, b) => {
        // Both have distance - sort by distance
        if (a.distanceKm !== undefined && b.distanceKm !== undefined) {
          return a.distanceKm - b.distanceKm;
        }
        // Only a has distance - a comes first
        if (a.distanceKm !== undefined && b.distanceKm === undefined) {
          return -1;
        }
        // Only b has distance - b comes first
        if (a.distanceKm === undefined && b.distanceKm !== undefined) {
          return 1;
        }
        // Neither has distance - sort alphabetically by name
        const nameA = (a.name_ja || a.name_en || a.name || '').toLowerCase();
        const nameB = (b.name_ja || b.name_en || b.name || '').toLowerCase();
        return nameA.localeCompare(nameB);
      });

      console.log('🚉 Processing complete:');
      console.log('  - Total elements:', data.elements?.length || 0);
      console.log('  - Processed:', processedCount);
      console.log('  - Skipped (no name):', skippedCount);
      console.log('  - Final unique stations:', stations.length);
      console.log('🚉 Station names (first 10):', stations.slice(0, 10).map(s => ({
        name: s.name,
        name_ja: s.name_ja,
        name_en: s.name_en,
        distance: s.distanceKm
      })));
      
      // Check specifically for Yokohama Station if searching Yokohama
      if (cityNameRomaji && cityNameRomaji.toLowerCase().includes('yokohama')) {
        const yokohamaStation = stations.find(s => 
          s.name.toLowerCase().includes('yokohama') ||
          s.name_en?.toLowerCase().includes('yokohama') ||
          s.name_ja?.includes('横浜')
        );
        if (yokohamaStation) {
          console.log('✅ Yokohama Station found:', yokohamaStation);
        } else {
          console.warn('⚠️ Yokohama Station NOT found in results');
          console.warn('⚠️ Searching in all station names:', stations.map(s => s.name).filter(n => n.toLowerCase().includes('yoko')));
        }
      }
      
      return stations;
      
    } catch (error) {
      console.error('❌ Error fetching stations from Overpass API (by boundary):', error);
      throw error;
    }
  };

  // Store current city to validate stations belong to it
  const [currentCityForStations, setCurrentCityForStations] = useState<string | null>(null);

  // Clear stations when city changes to prevent showing stale data
  useEffect(() => {
    if (searchFilters.city && searchFilters.city !== currentCityForStations) {
      console.log('🔄 City changed, clearing stations. Old city:', currentCityForStations, 'New city:', searchFilters.city);
      setStationOptions([]);
      setCurrentCityForStations(null);
      setSelectedStations([]);
      setStationSearchQuery(''); // Clear search query when city changes
    }
  }, [searchFilters.city, currentCityForStations]);

  const loadStationsForCity = async (city: string) => {
    // Clear existing stations immediately to prevent showing stale data
    setStationOptions([]);
    setCurrentCityForStations(null);
    setStationSearchLoading(true);
    
    try {
      console.log('🏙️ Loading stations for city:', city);
      console.log('🏙️ Prefecture:', searchFilters.prefecture);

      // Validate that city is provided
      if (!city) {
        console.warn('⚠️ No city provided for station search');
        setStationOptions([]);
        setCurrentCityForStations(null);
        return;
      }

      // Fetch stations from Overpass API using administrative boundary
      // This method searches for stations within the actual city/ward boundary
      const stations = await fetchStationsByAdminBoundary(city);
      
      console.log('🚉 API returned', stations?.length || 0, 'stations for city:', city);
      
      if (stations && stations.length > 0) {
        // Validate that stations are actually for this city (not default/hardcoded data)
        // Check if stations contain Sapporo-specific names (these should only appear for Sapporo)
        const hasSapporoStations = stations.some(s => 
          s.name.includes('Asabu') || 
          s.name.includes('Namboku') || 
          s.name.includes('Tōzai') ||
          s.line?.includes('Sapporo Subway')
        );
        
        if (hasSapporoStations && normalizeMunicipalityKey(city) !== 'sapporo') {
          console.error('❌ ERROR: Sapporo stations detected for non-Sapporo city:', city);
          console.error('❌ This indicates hardcoded data is being returned');
          setStationOptions([]);
          setCurrentCityForStations(null);
          message.error(t('home.invalidStationData'));
          return;
        }
        
        console.log('🚉 First few station names:', stations.slice(0, 5).map(s => s.name));
        setCurrentCityForStations(city);
        setStationOptions(stations);
      } else {
        console.log('⚠️ No stations found for city:', city);
        setStationOptions([]);
        setCurrentCityForStations(null);
      }
    } catch (error) {
      console.error('❌ Error loading stations:', error);
      console.error('❌ Error details:', error instanceof Error ? error.message : String(error));
      message.error(t('home.failedToLoadStations'));
      // Ensure stations are cleared on error
      setStationOptions([]);
      setCurrentCityForStations(null);
    } finally {
      setStationSearchLoading(false);
    }
  };

  const [loading, setLoading] = useState(false);
  const [furniture, setFurniture] = useState<Furniture[]>([]);
  const [furnitureLoading, setFurnitureLoading] = useState(false);
  const [mobileMenuVisible, setMobileMenuVisible] = useState(false);
  const [contactModalVisible, setContactModalVisible] = useState(false);
  const [contactForm] = Form.useForm();
  const [isMobile, setIsMobile] = useState(false);
  const [featuredPrefecture, setFeaturedPrefecture] = useState<string | undefined>(undefined);
  const [featuredCity, setFeaturedCity] = useState<string | undefined>(undefined);
  
  // Featured Properties Filter State
  const [featuredFilters, setFeaturedFilters] = useState({
    keyword: '',
    propertyType: undefined as string | undefined,
    prefecture: undefined as string | undefined,
    city: undefined as string | undefined,
    minPrice: undefined as number | undefined,
    maxPrice: undefined as number | undefined,
    minArea: undefined as number | undefined,
    maxArea: undefined as number | undefined,
    bedrooms: undefined as number | undefined,
    floorLevel: undefined as string | undefined,
    parking: undefined as string | undefined,
    furnishing: undefined as string | undefined,
    petPolicy: undefined as string | undefined,
    amenities: [] as string[],
    visaTypes: [] as string[],
    distanceToStation: undefined as string | undefined,
    buildingAge: undefined as string | undefined,
    viewType: undefined as string | undefined,
  });
  


  // Blog posts state
  const [blogPosts, setBlogPosts] = useState<any[]>([]);
  const [blogLoading, setBlogLoading] = useState(true);

  // Testimonials state
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [testimonialsLoading, setTestimonialsLoading] = useState(true);

  // Hero search bar state
  interface HeroSearchResult {
    _id: string;
    title: string;
    location: string;
    rent: number;
    layout: string;
    images: string[];
  }

  const [heroSearchValue, setHeroSearchValue] = useState('');
  const [heroSearchOptions, setHeroSearchOptions] = useState<HeroSearchResult[]>([]);
  const [heroLoadingSearch, setHeroLoadingSearch] = useState(false);
  const [heroSearchVisible, setHeroSearchVisible] = useState(false);
  
  // New Year countdown state
  const [newYearCountdown, setNewYearCountdown] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0
  });

  const handleHeroSearch = async (value: string) => {
    setHeroSearchValue(value);
    if (!value.trim()) {
      setHeroSearchOptions([]);
      setHeroSearchVisible(false);
      return;
    }
    
    try {
      setHeroLoadingSearch(true);
      setHeroSearchVisible(true);
      
      // Filter from existing properties array
      const searchTerm = value.toLowerCase().trim();
      const filtered = properties.filter((property) => {
        const titleMatch = property.title?.toLowerCase().includes(searchTerm);
        const locationMatch = property.location?.toLowerCase().includes(searchTerm) || 
                             property.city?.toLowerCase().includes(searchTerm);
        const descriptionMatch = property.description?.toLowerCase().includes(searchTerm);
        
        return titleMatch || locationMatch || descriptionMatch;
      }).slice(0, 10); // Limit to 10 results
      
      // Map to HeroSearchResult format
      const mappedResults: HeroSearchResult[] = filtered.map((property) => ({
        _id: property.id,
        title: property.title || '',
        location: property.location || '',
        rent: property.price || 0,
        layout: property.apartmentType || '',
        images: property.images || []
      }));
      
      setHeroSearchOptions(mappedResults);
    } catch (error) {
      console.error('Error searching properties from hero search:', error);
      setHeroSearchOptions([]);
    } finally {
      setHeroLoadingSearch(false);
    }
  };

  const handleHeroPropertySelect = (propertyId: string) => {
    navigate(`/property/${propertyId}`);
    setHeroSearchValue('');
    setHeroSearchOptions([]);
    setHeroSearchVisible(false);
  };

  const handleHeroSearchBlur = () => {
    setTimeout(() => setHeroSearchVisible(false), 200);
  };

  // New Year countdown effect
  useEffect(() => {
    const calculateCountdown = () => {
      const now = new Date();
      const currentYear = now.getFullYear();
      let newYear = new Date(currentYear + 1, 0, 1); // January 1st of next year (month is 0-indexed)
      
      // If we're already past January 1st this year, set it to next year
      const thisYearNewYear = new Date(currentYear, 0, 1);
      if (now > thisYearNewYear) {
        newYear = new Date(currentYear + 1, 0, 1);
      } else {
        newYear = thisYearNewYear;
      }
      
      const diff = newYear.getTime() - now.getTime();
      
      if (diff > 0) {
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        
        setNewYearCountdown({ days, hours, minutes, seconds });
      } else {
        setNewYearCountdown({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      }
    };
    
    // Calculate immediately
    calculateCountdown();
    
    // Update every second
    const interval = setInterval(calculateCountdown, 1000);
    
    return () => clearInterval(interval);
  }, []);

  // (Removed) Home search bar state


  // Agent data
  const agentsData = [
    {
      id: 1,
      profileId: 2,
      name: translate('agents.kurosawaShiiho.name', 'Kurosawa Shiiho'),
      title: translate('agents.kurosawaShiiho.title', 'Senior Real Estate Agent'),
      company: translate('agents.kurosawaShiiho.company', 'SeaHome Realty'),
      image: "/shiiho-kurosawa.jpg",
      description: translate('agents.kurosawaShiiho.description', 'Experienced agent specializing in luxury properties and international clients.'),
      fullBio: translate('agents.kurosawaShiiho.fullBio', 'Kurosawa Shiiho has been helping clients find their dream homes for over 15 years.'),
      email: "kurosawa.shiiho@modernhouse.com",
      phone: "+1 (555) 123-4567",
      experience: "15+ Years",
      properties: "500+ Properties Sold",
      rating: 4.9,
      specialties: t('agents.kurosawaShiiho.specialties', { returnObjects: true }) || [],
      languages: t('agents.kurosawaShiiho.languages', { returnObjects: true }) || []
    },
    {
      id: 2,
      profileId: 1,
      name: translate('agents.sahanAbeysinghe.name', 'Sahan Abeysinghe'),
      title: translate('agents.sahanAbeysinghe.title', 'Real Estate Specialist'),
      company: translate('agents.sahanAbeysinghe.company', 'SeaHome Realty'),
      image: "/sahan-abeysinghe.png",
      description: translate('agents.sahanAbeysinghe.description', 'Expert in helping international clients find the perfect property in Japan.'),
      fullBio: translate('agents.sahanAbeysinghe.fullBio', 'Sahan Abeysinghe specializes in international relocation and multilingual support.'),
      email: "sahan.abeysinghe@countryhouse.com",
      phone: "+1 (555) 234-5678",
      experience: "8+ Years",
      properties: "300+ Properties Sold",
      rating: 4.8,
      specialties: t('agents.sahanAbeysinghe.specialties', { returnObjects: true }) || [],
      languages: t('agents.sahanAbeysinghe.languages', { returnObjects: true }) || []
    },
    {
      id: 3,
      profileId: 4,
      name: translate('agents.kimuraYasushi.name', 'Kimura Yasushi'),
      title: translate('agents.kimuraYasushi.title', 'Investment Property Expert'),
      company: translate('agents.kimuraYasushi.company', 'SeaHome Realty'),
      image: "/kimura-yasushi.jpg",
      description: translate('agents.kimuraYasushi.description', 'Specializes in investment properties and real estate portfolio management.'),
      fullBio: translate('agents.kimuraYasushi.fullBio', 'Kimura Yasushi has a proven track record in investment property sales.'),
      email: "kimura.yasushi@allamerican.com",
      phone: "+1 (555) 345-6789",
      experience: "12+ Years",
      properties: "450+ Properties Sold",
      rating: 4.9,
      specialties: t('agents.kimuraYasushi.specialties', { returnObjects: true }) || [],
      languages: t('agents.kimuraYasushi.languages', { returnObjects: true }) || []
    },
    {
      id: 4,
      profileId: 3,
      name: translate('agents.nakayamaYuuki.name', 'Nakayama Yuuki'),
      title: translate('agents.nakayamaYuuki.title', 'Luxury Property Specialist'),
      company: translate('agents.nakayamaYuuki.company', 'SeaHome Realty'),
      image: "/yuuki-nakayama.jpg",
      description: translate('agents.nakayamaYuuki.description', 'Dedicated to finding premium properties for discerning clients.'),
      fullBio: translate('agents.nakayamaYuuki.fullBio', 'Nakayama Yuuki brings expertise in luxury real estate and high-end client services.'),
      email: "yuuki.nakayama@modernhouse.com",
      phone: "+1 (555) 456-7890",
      experience: "10+ Years",
      properties: "380+ Properties Sold",
      rating: 4.7,
      specialties: t('agents.nakayamaYuuki.specialties', { returnObjects: true }) || [],
      languages: t('agents.nakayamaYuuki.languages', { returnObjects: true }) || []
    }
  ];



  // Responsive hook
  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    checkIsMobile();
    window.addEventListener('resize', checkIsMobile);
    return () => window.removeEventListener('resize', checkIsMobile);
  }, []);

  useEffect(() => {
    const loadProperties = async () => {
      setLoading(true);
      try {
        const response = await apartmentService.getPublicApartments();
        console.log('API Response:', response); // Debug log
        
        if (response.success && response.data) {
          // Map backend apartment data to frontend Property format
          const mappedProperties: Property[] = response.data.map((apartment: any) => {
            console.log('Processing apartment:', apartment); // Debug log
            
            // Extract bedrooms from layout (e.g., "1R" -> 1, "2LDK" -> 2)
            const bedroomMatch = apartment.layout.match(/\d+/);
            const bedrooms = bedroomMatch ? parseInt(bedroomMatch[0]) : 1;
            
            // Clean location data to prevent undefined values
            const locationParts = apartment.location ? apartment.location.split(',').map((part: string) => part.trim()).filter((part: string) => part && part !== 'undefined') : [];
            const cleanLocation = locationParts[0] || t('home.locationTbd');
            const cleanCity = locationParts[1] || '';
            
            return {
              id: apartment._id,
              title: apartment.title || t('home.untitledProperty'),
              description: apartment.description || 'No description available',
              price: apartment.rent || 0,
              currency: 'JPY',
              location: cleanLocation,
              city: cleanCity,
              propertyType: 'apartment',
              apartmentType: apartment.layout as any,
              bedrooms: bedrooms,
              bathrooms: 0, // Backend doesn't have bathrooms field
              size: apartment.area || 0,
              sizeUnit: 'sqm',
              images: apartment.images || [],
              amenities: [], // Backend doesn't have amenities array
              availableFrom: apartment.createdAt || new Date().toISOString(),
              isAvailable: apartment.status === 'active',
              isFurnished: apartment.furnished || false,
              hasParking: false, // Default value
              hasGarden: false, // Default value
              hasBalcony: false, // Default value
              isPetFriendly: apartment.petFriendly || false,
              isStudentFriendly: apartment.visaFriendly || false,
              distanceToStation: undefined,
              visaTypes: apartment.visaFriendly ? ['student', 'work'] : [],
              contactInfo: {
                name: apartment.company?.name || 'SeaHome Net',
                email: apartment.company?.email || 'info@seahome.com',
                phone: '+81 46 876 6363'
              },
              createdAt: apartment.createdAt || new Date().toISOString(),
              updatedAt: apartment.updatedAt || new Date().toISOString()
            };
          });
          
          console.log('Mapped properties:', mappedProperties); // Debug log
          setProperties(mappedProperties);
        } else {
          console.log('No data in response:', response); // Debug log
          setProperties([]);
        }
      } catch (error) {
        console.error('Error loading properties:', error);
        message.error(t('home.failedToLoadProperties'));
        setProperties([]);
      } finally {
        setLoading(false);
      }
    };

    loadProperties();
  }, []);

  // Fetch furniture for homepage
  useEffect(() => {
    const loadFurniture = async () => {
      setFurnitureLoading(true);
      try {
        console.log('🪑 Fetching furniture for homepage...');
        const response = await furnitureService.getAllFurniture({
          limit: 6,
          sort: 'createdAt',
          order: 'desc'
        });
        console.log('🪑 Furniture API response:', response);
        const furnitureData = response.furniture || response.data || response || [];
        console.log('🪑 Furniture data:', furnitureData);
        setFurniture(furnitureData);
      } catch (error) {
        console.error('Error loading furniture:', error);
        // Don't show error message for furniture as it's optional
      } finally {
        setFurnitureLoading(false);
      }
    };

    loadFurniture();
  }, []);

  // Fetch blog posts for homepage
  useEffect(() => {
    const loadBlogPosts = async () => {
      setBlogLoading(true);
      try {
        console.log('📝 Fetching blog posts for homepage...');
        const currentLanguage = localStorage.getItem('i18nextLng') || 'en';
        const response = await blogService.getAllBlogPosts(currentLanguage, 4);
        console.log('📝 Blog posts API response:', response);
        setBlogPosts(response);
      } catch (error: any) {
        // Silently handle 404 or other API errors - blog posts are optional
        if (error?.response?.status !== 404) {
          console.error('Error loading blog posts:', error);
        }
        // Set empty array if API fails
        setBlogPosts([]);
      } finally {
        setBlogLoading(false);
      }
    };

    loadBlogPosts();
  }, []);

  // Fetch testimonials for homepage
  useEffect(() => {
    const loadTestimonials = async () => {
      setTestimonialsLoading(true);
      try {
        console.log('💬 Fetching testimonials for homepage...');
        const currentLanguage = localStorage.getItem('i18nextLng') || 'en';
        const response = await testimonialsService.getAllTestimonials(currentLanguage, 3);
        console.log('💬 Testimonials API response:', response);
        setTestimonials(response);
      } catch (error: any) {
        // Silently handle 404 or other API errors - testimonials are optional
        if (error?.response?.status !== 404) {
          console.error('Error loading testimonials:', error);
        }
        // Set empty array if API fails
        setTestimonials([]);
      } finally {
        setTestimonialsLoading(false);
      }
    };

    loadTestimonials();
  }, []);

  const handleSearch = async () => {
    // Check if user is authenticated
    if (!isAuthenticated) {
      // Trigger Header's auth modal using navigation state
      // Use replace: false to ensure state is set even if already on home page
      navigate('/', { state: { openAuth: true, mode: 'login' }, replace: false });
      return;
    }

    try {
      // Validate all required fields are filled
      const requiredFields = [
        'rentBudget',
        'initialCost', 
        'residents',
        'moveInDate'
      ];

      // If user is an agent, customerUserId and customerName are required
      if (user?.role === 'agent') {
        requiredFields.push('customerUserId', 'customerName');
        
        // Check if there's a validation error for customerUserId
        if (customerUserIdError) {
          message.error(customerUserIdError);
          return;
        }
      }

      // Add conditional required fields
      if (searchFilters.residents === 'family' || searchFilters.residents === 'friends') {
        requiredFields.push('numberOfPersons');
      }
      
      if (searchFilters.residents === 'family') {
        requiredFields.push('hasChildrenUnder10');
      }

      const missingFields = requiredFields.filter(field => 
        !searchFilters[field as keyof SearchFilters] || 
        searchFilters[field as keyof SearchFilters] === ''
      );

      if (missingFields.length > 0) {
        const fieldLabels: { [key: string]: string } = {
          'rentBudget': 'Rent Budget',
          'initialCost': 'Initial Cost',
          'residents': 'Residents',
          'moveInDate': 'Move-in Date',
          'numberOfPersons': 'Number of Persons',
          'hasChildrenUnder10': 'Children Under 10',
          'customerName': 'Customer Name',
          'customerEmail': 'Your Email',
          'customerUserId': 'Customer User ID'
        };
        
        const missingFieldLabels = missingFields.map(field => fieldLabels[field] || field);
        message.error(t('home.pleaseFillRequiredFields', { fields: missingFieldLabels.join(', ') }));
        return;
      }


      console.log('📝 Sending property request to company dashboard:', searchFilters);
      
      // Show loading state
      message.loading('Sending your request to our team...', 0);
      
      // Prepare request data for company dashboard
      const requestData: any = {
        customerId: getUserId(user) || 'anonymous',
        customerName: user?.name || searchFilters.customerName || 'Anonymous User',
        customerEmail: user?.email || searchFilters.customerEmail || 'anonymous@seahome.net',
        requestDate: new Date().toISOString(),
        status: 'pending' as const,
        applicationLocation: searchFilters.applicationLocation || '',
        rentBudget: searchFilters.rentBudget || '',
        initialCost: searchFilters.initialCost || '',
        residents: searchFilters.residents || '',
        moveInDate: searchFilters.moveInDate || '',
        layout: searchFilters.layout || '',
        japaneseLevel: searchFilters.japaneseLevel || '',
        visaType: searchFilters.visaType || '',
        city: searchFilters.city || '',
        numberOfPersons: searchFilters.numberOfPersons || '',
        hasChildrenUnder10: searchFilters.hasChildrenUnder10 || '',
        additionalNotes: searchFilters.additionalNotes || '',
        countryCode: searchFilters.countryCode || '',
        phoneNumber: searchFilters.phoneNumber || '',
        whatsappAvailable: searchFilters.whatsappAvailable || false,
        selectedStations: selectedStations
      };

      // If user is an agent, ALWAYS include customerUserId to mark as agent-submitted request
      if (user?.role === 'agent') {
        if (searchFilters.customerUserId && searchFilters.customerUserId.trim() !== '') {
          requestData.customerUserId = searchFilters.customerUserId.trim();
          requestData.customerName = searchFilters.customerName || requestData.customerName;
          requestData.customerEmail = searchFilters.customerEmail || requestData.customerEmail;
          console.log('🤵 Agent submitting request for customer:', searchFilters.customerUserId);
        } else {
          // Even if customerUserId is not provided, mark it as agent-submitted by using agent's ID
          // This ensures it shows in Agent Property Requests section
          requestData.customerUserId = user._id || getUserId(user) || 'agent-submitted';
          console.log('🤵 Agent submitting request (using agent ID as customerUserId):', requestData.customerUserId);
        }
      }
      
      console.log('📋 Request data for company dashboard:', requestData);
      console.log('📋 customerUserId in requestData:', requestData.customerUserId);
      
      // Make API request to send housing request
      const response = await housingRequestService.submitHousingRequest(requestData);
      
      // Hide loading message
      message.destroy();
      
      if (response.success) {
        console.log('✅ Request sent successfully to company dashboard');
        message.success(t('home.requestSent'));
        
        // Reset form
        setSearchFilters({});
        
        // Optionally redirect to user dashboard to see their requests
        navigate('/user-dashboard');
      } else {
        console.error('❌ Request failed:', response.message);
        message.error(t('home.requestFailed'));
      }
    } catch (error) {
      console.error('❌ Request error:', error);
      message.destroy();
      message.error(t('home.requestFailedConnection'));
    }
  };

  const handleContactSubmit = (values: any) => {
    console.log('Contact form submitted:', values);
    message.success(t('home.yourMessageSent'));
    setContactModalVisible(false);
    contactForm.resetFields();
  };

  const handleGoogleSignIn = () => {
    message.info('Google Sign In functionality will be implemented');
  };

  const menuItems = [
    { key: 'buy', label: 'Buy' },
    { key: 'rent', label: 'Rent' },
    { key: 'members', label: 'Members' },
    { key: 'contact', label: translate('home.contactUs', 'Contact') },
    { key: 'support', label: 'Support' }
  ];

  const userMenuItems = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: 'Profile'
    },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: 'Settings'
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: 'Logout'
    }
  ];

  // Filter featured properties based on all filters
  const featuredProperties = useMemo(() => {
    let filtered = properties.filter(property => property.isAvailable);
    
    // Keyword search
    if (featuredFilters.keyword) {
      const keyword = featuredFilters.keyword.toLowerCase();
      filtered = filtered.filter(property => 
        property.title?.toLowerCase().includes(keyword) ||
        property.description?.toLowerCase().includes(keyword) ||
        property.location?.toLowerCase().includes(keyword) ||
        property.city?.toLowerCase().includes(keyword)
      );
    }
    
    // Property Type
    if (featuredFilters.propertyType) {
      filtered = filtered.filter(property => property.propertyType === featuredFilters.propertyType);
    }
    
    // Prefecture (check if property city matches prefecture)
    if (featuredFilters.prefecture) {
      // This is a simplified check - in a real app, you'd map cities to prefectures
      filtered = filtered.filter(property => {
        // For now, we'll use the prefecture state to filter
        return true; // Will be enhanced with proper prefecture mapping
      });
    }
    
    // City
    if (featuredFilters.city) {
      filtered = filtered.filter(property => 
        property.city?.toLowerCase().includes(featuredFilters.city!.toLowerCase())
      );
    }
    
    // Price Range
    if (featuredFilters.minPrice !== undefined) {
      filtered = filtered.filter(property => property.price >= featuredFilters.minPrice!);
    }
    if (featuredFilters.maxPrice !== undefined) {
      filtered = filtered.filter(property => property.price <= featuredFilters.maxPrice!);
    }
    
    // Area Range
    if (featuredFilters.minArea !== undefined) {
      filtered = filtered.filter(property => (property.size || 0) >= featuredFilters.minArea!);
    }
    if (featuredFilters.maxArea !== undefined) {
      filtered = filtered.filter(property => (property.size || 0) <= featuredFilters.maxArea!);
    }
    
    // Bedrooms
    if (featuredFilters.bedrooms !== undefined) {
      filtered = filtered.filter(property => property.bedrooms >= featuredFilters.bedrooms!);
    }
    
    // Parking
    if (featuredFilters.parking === 'available') {
      filtered = filtered.filter(property => property.hasParking === true);
    } else if (featuredFilters.parking === 'not-available') {
      filtered = filtered.filter(property => property.hasParking === false);
    }
    
    // Furnishing
    if (featuredFilters.furnishing === 'furnished') {
      filtered = filtered.filter(property => property.isFurnished === true);
    } else if (featuredFilters.furnishing === 'unfurnished') {
      filtered = filtered.filter(property => property.isFurnished === false);
    }
    
    // Pet Policy
    if (featuredFilters.petPolicy === 'allowed') {
      filtered = filtered.filter(property => property.isPetFriendly === true);
    } else if (featuredFilters.petPolicy === 'not-allowed') {
      filtered = filtered.filter(property => property.isPetFriendly === false);
    }
    
    // Amenities (check if property has selected amenities)
    if (featuredFilters.amenities.length > 0) {
      filtered = filtered.filter(property => {
        const propertyAmenities = property.amenities || [];
        return featuredFilters.amenities.some(amenity => 
          propertyAmenities.some(prop => prop.toLowerCase().includes(amenity.toLowerCase()))
        );
      });
    }
    
    // Visa Types
    if (featuredFilters.visaTypes.length > 0 && !featuredFilters.visaTypes.includes('all')) {
      filtered = filtered.filter(property => {
        const propertyVisaTypes = property.visaTypes || [];
        return featuredFilters.visaTypes.some(visaType => 
          propertyVisaTypes.includes(visaType as any)
        );
      });
    }
    
    // Distance to Station
    if (featuredFilters.distanceToStation) {
      const range = featuredFilters.distanceToStation;
      let minDist = 0;
      let maxDist = Infinity;
      
      if (range.includes('-')) {
        const [min, max] = range.split('-');
        minDist = min ? parseFloat(min) : 0;
        maxDist = max ? parseFloat(max) : Infinity;
      } else if (range.includes('+')) {
        minDist = parseFloat(range.replace('+', ''));
        maxDist = Infinity;
      }
      
      filtered = filtered.filter(property => {
        const distance = property.distanceToStation;
        if (distance === undefined) return false;
        return distance >= minDist && distance <= maxDist;
      });
    }
    
    // Sort by createdAt date: newest first (descending order)
    const sorted = filtered.sort((a, b) => {
      const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return dateB - dateA; // Descending order (newest first)
    });
    
    return sorted.slice(0, 8); // Show up to 8 filtered properties
  }, [properties, featuredFilters]);

  // Debug furniture section
  

  return (
    <Layout className="home-page" style={{ position: 'relative', overflow: 'hidden' }}>
      {/* Snow Effect */}
      <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 9998 }}>
        {snowflakes.map((flake) => (
          <div
            key={flake.id}
            className="snowflake"
            style={{
              left: `${flake.left}%`,
              fontSize: `${flake.size}px`,
              animationDuration: `${flake.animationDuration}s`,
              animationDelay: `${flake.delay}s`
            }}
          >
            ❄
          </div>
        ))}
      </div>

      {/* Header */}
      <Header style={{ 
        background: '#fff', 
        padding: '0', 
        height: '0',
        boxShadow: 'none',
        position: 'sticky',
        top: 0,
        zIndex: 1000
      }}>
      </Header>



      <Content style={{ padding: 0, margin: 0 }}>
        {/* (Removed) Standalone Search Section (below nav, above hero) */}

        {/* Hero Section */}
        <div className="hero-section" style={{
          background: `linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.4)), url('/road-7704729_1280.jpg')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          color: 'white',
          padding: isMobile ? '40px 12px' : '120px 0',
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden',
          marginTop: 0,
          minHeight: isMobile ? '400px' : '700px',
          display: 'flex',
          alignItems: 'center'
        }}>
          {/* Hero Top Search */}
          <div style={{
            position: 'absolute',
            top: isMobile ? 24 : 96,
            left: isMobile ? 12 : 32,
            transform: 'none',
            width: isMobile ? 'calc(100vw - 144px)' : 'min(520px, calc(100vw - 400px))',
            padding: 0,
            zIndex: 3
          }}>
            <div style={{ position: 'relative' }}>
              <Input
                prefix={<SearchOutlined style={{ color: '#999' }} />}
                placeholder={translate('hero.searchPlaceholder', 'Search for properties, locations, or keywords...')}
                value={heroSearchValue}
                onChange={(e) => handleHeroSearch(e.target.value)}
                onBlur={handleHeroSearchBlur}
                size={isMobile ? 'middle' : 'middle'}
                allowClear
                style={{
                  borderRadius: 999,
                  height: isMobile ? 40 : 38,
                  backgroundColor: 'rgba(255,255,255,0.96)',
                  border: '1px solid #f0f0f0',
                  boxShadow: '0 4px 10px rgba(0,0,0,0.08)',
                  width: '100%'
                }}
              />
              {heroSearchVisible && (heroSearchValue.trim() !== '' || heroLoadingSearch) && (
                <div style={{
                  position: 'absolute',
                  top: '100%',
                  left: 0,
                  right: 0,
                  backgroundColor: '#fff',
                  border: '1px solid #d9d9d9',
                  borderRadius: 12,
                  boxShadow: '0 6px 20px rgba(0,0,0,0.12)',
                  zIndex: 4,
                  maxHeight: 320,
                  overflow: 'auto'
                }}>
                  {heroLoadingSearch ? (
                    <div style={{ padding: '12px', textAlign: 'center', color: '#999' }}>{t('home.searching')}</div>
                  ) : heroSearchOptions.length > 0 ? (
                    heroSearchOptions.map((property) => property && (
                      <div
                        key={property._id}
                        style={{ padding: '12px', cursor: 'pointer', borderBottom: '1px solid #f0f0f0', display: 'flex', alignItems: 'center', backgroundColor: '#fff' }}
                        onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.backgroundColor = '#f5f5f5'; }}
                        onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.backgroundColor = '#fff'; }}
                        onClick={() => handleHeroPropertySelect(property._id)}
                      >
                        {property.images && property.images.length > 0 && (
                          <img
                            src={property.images[0]}
                            alt={property.title || 'Property'}
                            style={{ width: 48, height: 36, objectFit: 'cover', borderRadius: 6, marginRight: 12 }}
                          />
                        )}
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 600, fontSize: '14px', color: '#000', marginBottom: 2 }}>
                            {property.title || t('home.untitledProperty')}
                          </div>
                          <div style={{ fontSize: '12px', color: '#666', marginBottom: 2 }}>
                            {(property.location || t('home.locationTbd'))} • {(property.layout || t('home.layoutTbd'))}
                          </div>
                          <div style={{ fontSize: '12px', color: '#dc2626', fontWeight: 600 }}>
                            ¥{(property.rent || 0).toLocaleString()}/month
                          </div>
                        </div>
                      </div>
                    ))
                  ) : heroSearchValue.trim() ? (
                    <div style={{ padding: '12px', textAlign: 'center', color: '#999' }}>{t('home.noPropertiesFound')}</div>
                  ) : null}
                </div>
              )}
            </div>
          </div>
          <div className="container" style={{ 
            maxWidth: '1200px', 
            margin: '0 auto', 
            padding: isMobile ? '0 4px' : '0 16px',
            width: '100%'
          }}>
            <Row gutter={isMobile ? [12, 12] : [24, 24]} align="middle">
              {/* Left Side - Content */}
              <Col xs={24} lg={24}>
                <div style={{ 
                  textAlign: 'center',
                  padding: isMobile ? '8px 0' : '0'
                }}>
                  <Title level={isMobile ? 3 : 1} style={{ 
                    color: 'white', 
                    marginBottom: isMobile ? 8 : 16,
                    fontSize: isMobile ? '1.8rem' : '3.5rem',
                    fontWeight: 'bold',
                    lineHeight: 1.2,
                    textShadow: '2px 2px 4px rgba(0,0,0,0.5)',
                    padding: isMobile ? '0 8px' : '0'
                  }}>
                    {translate('hero.title', 'Find Your')}{' '}
                    <span style={{ color: '#ffffff', textShadow: '2px 2px 4px rgba(220, 38, 38, 0.8)' }}>{translate('hero.titleHighlight', 'Dream Home')}</span>{' '}
                    {translate('hero.titleEnd', 'in Japan')}
                  </Title>
                  <Paragraph style={{ 
                    color: 'white', 
                    fontSize: isMobile ? '14px' : '20px', 
                    marginBottom: isMobile ? 20 : 32,
                    opacity: 0.95,
                    lineHeight: 1.6,
                    textShadow: '1px 1px 2px rgba(0,0,0,0.5)',
                    padding: isMobile ? '0 12px' : '0'
                  }}>
                    {translate('hero.subtitle', 'Discover beautiful properties across Japan with multilingual support and expert guidance')}
                  </Paragraph>
                  
                  {/* New Year Countdown */}
                  <div style={{
                    marginBottom: isMobile ? 20 : 32,
                    padding: isMobile ? '16px 12px' : '24px 20px',
                    background: 'rgba(255, 255, 255, 0.15)',
                    backdropFilter: 'blur(10px)',
                    borderRadius: '16px',
                    border: '2px solid rgba(255, 255, 255, 0.3)',
                    boxShadow: '0 4px 20px rgba(220, 38, 38, 0.3)',
                    display: 'inline-block'
                  }}>
                    <Text style={{
                      color: 'white',
                      fontSize: isMobile ? '12px' : '16px',
                      fontWeight: 600,
                      display: 'block',
                      marginBottom: isMobile ? '12px' : '16px',
                      textShadow: '1px 1px 2px rgba(0,0,0,0.5)',
                      textTransform: 'uppercase',
                      letterSpacing: '1px'
                    }}>
                      🎉 {translate('hero.newYearCountdown', 'January 1st New Year Countdown')} 🎉
                    </Text>
                    <div style={{
                      display: 'flex',
                      gap: isMobile ? '8px' : '12px',
                      justifyContent: 'center',
                      flexWrap: 'wrap'
                    }}>
                      <div style={{
                        background: 'rgba(255, 255, 255, 0.2)',
                        padding: isMobile ? '8px 12px' : '12px 16px',
                        borderRadius: '12px',
                        minWidth: isMobile ? '60px' : '80px',
                        textAlign: 'center',
                        border: '1px solid rgba(255, 255, 255, 0.3)'
                      }}>
                        <div style={{
                          color: '#ffffff',
                          fontSize: isMobile ? '24px' : '32px',
                          fontWeight: 'bold',
                          textShadow: '2px 2px 4px rgba(220, 38, 38, 0.8)',
                          lineHeight: 1.2
                        }}>
                          {newYearCountdown.days}
                        </div>
                        <div style={{
                          color: 'rgba(255, 255, 255, 0.9)',
                          fontSize: isMobile ? '10px' : '12px',
                          marginTop: '4px',
                          textTransform: 'uppercase',
                          letterSpacing: '0.5px'
                        }}>
                          {translate('hero.days', 'Days')}
                        </div>
                      </div>
                      <div style={{
                        background: 'rgba(255, 255, 255, 0.2)',
                        padding: isMobile ? '8px 12px' : '12px 16px',
                        borderRadius: '12px',
                        minWidth: isMobile ? '60px' : '80px',
                        textAlign: 'center',
                        border: '1px solid rgba(255, 255, 255, 0.3)'
                      }}>
                        <div style={{
                          color: '#ffffff',
                          fontSize: isMobile ? '24px' : '32px',
                          fontWeight: 'bold',
                          textShadow: '2px 2px 4px rgba(220, 38, 38, 0.8)',
                          lineHeight: 1.2
                        }}>
                          {newYearCountdown.hours}
                        </div>
                        <div style={{
                          color: 'rgba(255, 255, 255, 0.9)',
                          fontSize: isMobile ? '10px' : '12px',
                          marginTop: '4px',
                          textTransform: 'uppercase',
                          letterSpacing: '0.5px'
                        }}>
                          {translate('hero.hours', 'Hours')}
                        </div>
                      </div>
                      <div style={{
                        background: 'rgba(255, 255, 255, 0.2)',
                        padding: isMobile ? '8px 12px' : '12px 16px',
                        borderRadius: '12px',
                        minWidth: isMobile ? '60px' : '80px',
                        textAlign: 'center',
                        border: '1px solid rgba(255, 255, 255, 0.3)'
                      }}>
                        <div style={{
                          color: '#ffffff',
                          fontSize: isMobile ? '24px' : '32px',
                          fontWeight: 'bold',
                          textShadow: '2px 2px 4px rgba(220, 38, 38, 0.8)',
                          lineHeight: 1.2
                        }}>
                          {newYearCountdown.minutes}
                        </div>
                        <div style={{
                          color: 'rgba(255, 255, 255, 0.9)',
                          fontSize: isMobile ? '10px' : '12px',
                          marginTop: '4px',
                          textTransform: 'uppercase',
                          letterSpacing: '0.5px'
                        }}>
                          {translate('hero.minutes', 'Minutes')}
                        </div>
                      </div>
                      <div style={{
                        background: 'rgba(255, 255, 255, 0.2)',
                        padding: isMobile ? '8px 12px' : '12px 16px',
                        borderRadius: '12px',
                        minWidth: isMobile ? '60px' : '80px',
                        textAlign: 'center',
                        border: '1px solid rgba(255, 255, 255, 0.3)'
                      }}>
                        <div style={{
                          color: '#ffffff',
                          fontSize: isMobile ? '24px' : '32px',
                          fontWeight: 'bold',
                          textShadow: '2px 2px 4px rgba(220, 38, 38, 0.8)',
                          lineHeight: 1.2
                        }}>
                          {newYearCountdown.seconds}
                        </div>
                        <div style={{
                          color: 'rgba(255, 255, 255, 0.9)',
                          fontSize: isMobile ? '10px' : '12px',
                          marginTop: '4px',
                          textTransform: 'uppercase',
                          letterSpacing: '0.5px'
                        }}>
                          {translate('hero.seconds', 'Seconds')}
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Feature Tags */}
                  <Space wrap style={{ 
                    marginBottom: isMobile ? 20 : 32,
                    justifyContent: 'center',
                    gap: isMobile ? '8px' : '12px'
                  }}>
                    <Tag 
                      color="red" 
                      style={{ 
                        color: '#ffffff', 
                        fontSize: isMobile ? '11px' : '14px',
                        padding: isMobile ? '4px 8px' : '8px 16px',
                        borderRadius: '20px',
                        border: 'none',
                        backgroundColor: '#dc2626',
                        boxShadow: '0 2px 8px rgba(220, 38, 38, 0.3)'
                      }}
                    >
                      <GlobalOutlined /> {translate('hero.forForeigners', 'For Foreigners')}
                    </Tag>
                    <Tag 
                      color="red" 
                      style={{ 
                        color: '#ffffff', 
                        fontSize: isMobile ? '11px' : '14px',
                        padding: isMobile ? '4px 8px' : '8px 16px',
                        borderRadius: '20px',
                        border: 'none',
                        backgroundColor: '#dc2626',
                        boxShadow: '0 2px 8px rgba(220, 38, 38, 0.3)'
                      }}
                    >
                      <MessageOutlined /> {translate('hero.multilingual', 'Multilingual Support')}
                    </Tag>
                    

                    <Tag 
                      color="red" 
                      style={{ 
                        color: '#ffffff', 
                        fontSize: isMobile ? '11px' : '14px',
                        padding: isMobile ? '4px 8px' : '8px 16px',
                        borderRadius: '20px',
                        border: 'none',
                        backgroundColor: '#dc2626',
                        boxShadow: '0 2px 8px rgba(220, 38, 38, 0.3)'
                      }}
                    >
                      <BuildOutlined /> {translate('hero.topPartners', 'Top Partners')}
                    </Tag>
                  </Space>
                  

                </div>
              </Col>


            </Row>
          </div>
        </div>

        {/* Agent Service Section */}
        <div style={{
          background: 'linear-gradient(135deg, #ffffff 0%, #fee2e2 100%)',
          padding: isMobile ? '40px 16px' : '80px 32px',
          position: 'relative'
        }}>
          <div style={{
            maxWidth: '1200px',
            margin: '0 auto'
          }}>
            <Row gutter={isMobile ? [24, 24] : [48, 48]} align="middle">
              {/* Left Side - Description */}
              <Col xs={24} md={12}>
                <div style={{
                  padding: isMobile ? '0' : '20px'
                }}>
                  <Title level={isMobile ? 3 : 2} style={{
                    color: '#dc2626',
                    marginBottom: isMobile ? '16px' : '24px',
                    fontSize: isMobile ? '1.5rem' : '2.5rem',
                    fontWeight: 'bold'
                  }}>
                    {translate('home.agentService.title', 'Find Your Perfect Apartment in Japan')}
                  </Title>
                  <Paragraph style={{
                    fontSize: isMobile ? '14px' : '18px',
                    color: '#333',
                    lineHeight: 1.8,
                    marginBottom: isMobile ? '20px' : '32px'
                  }}>
                    {translate('home.agentService.description', 'For an agent to find your apartment in Japan anywhere you need, or by using the below property request section you can request directly to our companies to find you valuable living space in Japan. Our experienced real estate agents are here to help you navigate the Japanese rental market with ease.')}
                  </Paragraph>
                  <div style={{
                    marginTop: isMobile ? '20px' : '32px'
                  }}>
                    <Link to="/find-agent">
                      <Button
                        type="default"
                        size="large"
                        icon={<CustomerServiceOutlined />}
                        style={{
                          height: isMobile ? '44px' : '52px',
                          fontSize: isMobile ? '14px' : '16px',
                          fontWeight: 600,
                          borderRadius: '8px',
                          padding: isMobile ? '0 24px' : '0 32px',
                          background: '#ffffff',
                          color: '#000000',
                          border: '1px solid #dc2626',
                          boxShadow: '0 0 10px rgba(220, 38, 38, 0.5), 0 0 20px rgba(220, 38, 38, 0.3)',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px'
                        }}
                      >
                        {translate('home.agentService.contactAgents', 'Contact with Agents')}
                      </Button>
                    </Link>
                  </div>
                </div>
              </Col>
              
              {/* Right Side - Image */}
              <Col xs={24} md={12}>
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                  <img
                    src="/imgi_77_woman-pointing-temp-adju.png"
                    alt={translate('home.agentService.imageAlt', 'Real Estate Agent Service')}
                    style={{
                      width: isMobile ? '70%' : '60%',
                      height: 'auto',
                      display: 'block',
                      maxWidth: '400px'
                    }}
                    onError={(e) => {
                      // Fallback to placeholder if image doesn't exist
                      (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800&h=600&fit=crop';
                    }}
                  />
                </div>
              </Col>
            </Row>
            
            {/* Arrow pointing to Submit Request Section */}
            <div style={{
              textAlign: 'center',
              marginTop: isMobile ? '32px' : '48px',
              animation: 'bounce 2s infinite'
            }}>
              <Text style={{
                fontSize: isMobile ? '14px' : '16px',
                color: '#dc2626',
                fontWeight: 500,
                display: 'block',
                marginBottom: '12px'
              }}>
                {translate('home.agentService.scrollDown', 'Scroll down to submit your property request')}
              </Text>
              <ArrowDownOutlined style={{
                fontSize: isMobile ? '32px' : '48px',
                color: '#dc2626',
                cursor: 'pointer',
                animation: 'bounce 2s infinite'
              }} 
              onClick={() => {
                const submitPanel = document.querySelector('.submit-request-panel');
                if (submitPanel) {
                  submitPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
              }}
              />
            </div>
          </div>
          
          {/* Add CSS animation for bounce */}
          <style>{`
            @keyframes bounce {
              0%, 20%, 50%, 80%, 100% {
                transform: translateY(0);
              }
              40% {
                transform: translateY(-10px);
              }
              60% {
                transform: translateY(-5px);
              }
            }
          `}</style>
        </div>

        {/* Submit Request Panel */}
        <div className="submit-request-panel" style={{ 
          marginTop: isMobile ? '-20px' : '-40px',
          position: 'relative',
          zIndex: 10
        }}>
          <div style={{ 
            maxWidth: '1200px', 
            margin: '0 auto', 
            padding: isMobile ? '0 12px' : '0 32px'
          }}>
            <div style={{ 
              background: `linear-gradient(rgba(255, 255, 255, 0.95), rgba(255, 255, 255, 0.95)), url('${images.propertyRequestBackground}')`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat',
              borderRadius: isMobile ? '8px' : '12px',
              boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
              padding: isMobile ? '12px 8px' : '24px 20px',
              position: 'relative',
              overflow: 'hidden'
            }}>
              {/* Topic Heading */}
              <div style={{ 
                textAlign: 'center', 
                marginBottom: isMobile ? '16px' : '32px'
              }}>
                <Title level={isMobile ? 4 : 2} style={{ 
                  color: '#dc2626',
                  margin: 0,
                  fontSize: isMobile ? '1.2rem' : '2.2rem',
                  fontWeight: 'bold'
                }}>
                  {translate('requestPanel.title', 'Submit Your Property Request')}
                </Title>
                <Paragraph style={{ 
                  color: '#666',
                  fontSize: isMobile ? '12px' : '16px',
                  margin: '4px 0 0 0',
                  opacity: 0.8
                }}>
                  {translate('requestPanel.subtitle', 'Tell us what you\'re looking for and we\'ll find the perfect home for you')}
                </Paragraph>
              </div>
                
                {/* Agent-only fields: Customer Name and Customer User ID */}
                {isAuthenticated && user?.role === 'agent' && (
                  <Row gutter={isMobile ? [8, 8] : [24, 24]} style={{ marginBottom: isMobile ? '16px' : '24px' }}>
                    <Col xs={24} sm={12} md={12}>
                      <div style={{ marginBottom: isMobile ? '4px' : '8px' }}>
                        <Text style={{ 
                          fontSize: isMobile ? '10px' : '12px', 
                          color: '#666', 
                          fontWeight: 500 
                        }}>{translate('requestPanel.customerName', 'Customer Name')}</Text>
                      </div>
                      <Input
                        placeholder={translate('placeholders.customerName', 'Enter customer name')}
                        style={{ 
                          width: '100%',
                          height: isMobile ? '40px' : '48px',
                          borderRadius: isMobile ? '6px' : '12px',
                          border: '1px solid #e8e8e8',
                          boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                          fontSize: isMobile ? '12px' : '16px'
                        }}
                        value={searchFilters.customerName || ''}
                        onChange={(e) => setSearchFilters({ ...searchFilters, customerName: e.target.value })}
                        suffix={<UserOutlined style={{ color: '#dc2626' }} />}
                      />
                    </Col>
                    <Col xs={24} sm={12} md={12}>
                      <div style={{ marginBottom: isMobile ? '4px' : '8px' }}>
                        <Text style={{ 
                          fontSize: isMobile ? '10px' : '12px', 
                          color: '#666', 
                          fontWeight: 500 
                        }}>{translate('requestPanel.customerUserId', 'Customer User ID')}</Text>
                      </div>
                      <Input
                        placeholder={translate('placeholders.customerUserId', 'Enter customer user ID')}
                        style={{ 
                          width: '100%',
                          height: isMobile ? '40px' : '48px',
                          borderRadius: isMobile ? '6px' : '12px',
                          border: customerUserIdError ? '1px solid #ff4d4f' : '1px solid #e8e8e8',
                          boxShadow: customerUserIdError ? '0 2px 8px rgba(255, 77, 79, 0.2)' : '0 2px 8px rgba(0,0,0,0.04)',
                          fontSize: isMobile ? '12px' : '16px'
                        }}
                        value={searchFilters.customerUserId || ''}
                        onChange={(e) => {
                          setSearchFilters({ ...searchFilters, customerUserId: e.target.value });
                          // Clear error when user starts typing
                          if (customerUserIdError) {
                            setCustomerUserIdError('');
                          }
                        }}
                        onBlur={async (e) => {
                          const userId = e.target.value.trim();
                          if (!userId) {
                            setCustomerUserIdError('');
                            return;
                          }

                          // Validate user ID exists
                          setValidatingUserId(true);
                          setCustomerUserIdError(''); // Clear any previous error
                          
                          try {
                            const result = await userService.checkUserExists(userId);
                            console.log('🔍 Validation result:', result);
                            console.log('🔍 Result exists:', result.exists, 'Type:', typeof result.exists);
                            
                            // If result.exists is null, it means we couldn't verify (permission issue)
                            // Don't show error in this case - let the user proceed
                            if (result.exists === null || result.exists === undefined) {
                              console.log('⚠️ Could not verify user ID due to permissions - allowing to proceed');
                              setCustomerUserIdError('');
                            } else if (result.exists === true) {
                              console.log('✅ User ID is valid, clearing error');
                              setCustomerUserIdError('');
                              // Optionally auto-fill customer name if user data is available
                              if (result.user && result.user.name && !searchFilters.customerName) {
                                console.log('✅ Auto-filling customer name:', result.user.name);
                                setSearchFilters({ 
                                  ...searchFilters, 
                                  customerUserId: userId,
                                  customerName: result.user.name 
                                });
                              }
                            } else if (result.exists === false) {
                              console.log('❌ User ID not found, showing error');
                              setCustomerUserIdError(translate('requestPanel.userIdNotMatched', 'User ID is not matched with users'));
                            } else {
                              console.log('⚠️ Unexpected result.exists value:', result.exists);
                              setCustomerUserIdError('');
                            }
                          } catch (error) {
                            console.error('Error validating user ID:', error);
                            // Don't show error on network/API errors - let user proceed
                            setCustomerUserIdError('');
                          } finally {
                            setValidatingUserId(false);
                          }
                        }}
                        suffix={
                          validatingUserId ? (
                            <Spin size="small" />
                          ) : (
                            <UserOutlined style={{ color: customerUserIdError ? '#ff4d4f' : '#dc2626' }} />
                          )
                        }
                        status={customerUserIdError ? 'error' : ''}
                      />
                      {customerUserIdError && (
                        <div style={{ 
                          color: '#ff4d4f', 
                          fontSize: '12px', 
                          marginTop: '4px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}>
                          <ExclamationCircleOutlined />
                          {customerUserIdError}
                        </div>
                      )}
                    </Col>
                  </Row>
                )}

                <Row gutter={isMobile ? [8, 8] : [24, 24]}>
                      {/* Row 1 - Application Location */}
                      <Col xs={24} sm={12} md={8}>
                        <div style={{ marginBottom: isMobile ? '4px' : '8px' }}>
                          <Text style={{ 
                            fontSize: isMobile ? '10px' : '12px', 
                            color: '#666', 
                            fontWeight: 500 
                          }}>{translate('requestPanel.applicationLocation', 'From Where You Apply')}</Text>
                        </div>
                        <Select
                          placeholder={translate('requestPanel.applicationLocation', 'Select location')}
                          style={{ 
                            width: '100%',
                            height: isMobile ? '40px' : '48px',
                            borderRadius: isMobile ? '6px' : '12px',
                            border: '1px solid #e8e8e8',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                            fontSize: isMobile ? '12px' : '16px'
                          }}
                          value={searchFilters.applicationLocation}
                          onChange={(value) => setSearchFilters({ ...searchFilters, applicationLocation: value })}
                          suffixIcon={<GlobalOutlined style={{ color: '#dc2626' }} />}
                        >
                          <Option value="lives_in_japan">{translate('requestPanel.livesInJapan', 'Lives in Japan')}</Option>
                          <Option value="lives_in_foreign_country">{translate('requestPanel.livesInForeignCountry', 'Still Lives in Foreign Country')}</Option>
                        </Select>
                      </Col>
                      {/* Row 1 - Rent Budget */}
                      <Col xs={24} sm={12} md={8}>
                  <div style={{ marginBottom: isMobile ? '4px' : '8px' }}>
                          <Text style={{ 
                      fontSize: isMobile ? '10px' : '12px', 
                            color: '#666', 
                            fontWeight: 500 
                          }}>{translate('requestPanel.rentBudget', 'Rent Budget')}</Text>
                        </div>
                        <Select
                          placeholder={translate('requestPanel.rentBudget', 'Select rent budget')}
                          style={{ 
                            width: '100%',
                      height: isMobile ? '40px' : '48px',
                      borderRadius: isMobile ? '6px' : '12px',
                            border: '1px solid #e8e8e8',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                      fontSize: isMobile ? '12px' : '16px'
                          }}
                          value={searchFilters.rentBudget}
                          onChange={(value) => setSearchFilters({ ...searchFilters, rentBudget: value })}
                          suffixIcon={<DollarOutlined style={{ color: '#dc2626' }} />}
                        >
                          <Option value="0-30000">{translate('formOptions.rentBudget.below30000', 'Below ¥30,000')}</Option>
                          <Option value="30000-40000">{translate('formOptions.rentBudget.30000to40000', '¥30,000 - ¥40,000')}</Option>
                          <Option value="40000-50000">{translate('formOptions.rentBudget.40000to50000', '¥40,000 - ¥50,000')}</Option>
                          <Option value="50000-60000">{translate('formOptions.rentBudget.50000to60000', '¥50,000 - ¥60,000')}</Option>
                          <Option value="60000-70000">{translate('formOptions.rentBudget.60000to70000', '¥60,000 - ¥70,000')}</Option>
                          <Option value="70000-80000">{translate('formOptions.rentBudget.70000to80000', '¥70,000 - ¥80,000')}</Option>
                          <Option value="80000-100000">{translate('formOptions.rentBudget.80000to100000', '¥80,000 - ¥100,000')}</Option>
                          <Option value="100000-120000">{translate('formOptions.rentBudget.100000to120000', '¥100,000 - ¥120,000')}</Option>
                          <Option value="120000-150000">{translate('formOptions.rentBudget.120000to150000', '¥120,000 - ¥150,000')}</Option>
                          <Option value="150000+">{translate('formOptions.rentBudget.above150000', 'Above ¥150,000')}</Option>
                        </Select>
                      </Col>
                      <Col xs={24} sm={12} md={8}>
                  <div style={{ marginBottom: isMobile ? '4px' : '8px' }}>
                    <Text style={{ 
                      fontSize: isMobile ? '10px' : '12px', 
                      color: '#666', 
                      fontWeight: 500 
                    }}>{translate('requestPanel.initialCost', 'Initial Cost')}</Text>
                        </div>
                        <Select
                          placeholder={translate('requestPanel.initialCost', 'Select initial cost')}
                          style={{ 
                            width: '100%',
                      height: isMobile ? '40px' : '48px',
                      borderRadius: isMobile ? '6px' : '12px',
                            border: '1px solid #e8e8e8',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                      fontSize: isMobile ? '12px' : '16px'
                          }}
                          value={searchFilters.initialCost}
                          onChange={(value) => setSearchFilters({ ...searchFilters, initialCost: value })}
                          suffixIcon={<BankOutlined style={{ color: '#52c41a' }} />}
                        >
                          <Option value="0-100000">{translate('formOptions.initialCost.below100000', 'Below ¥100,000')}</Option>
                          <Option value="100000-150000">{translate('formOptions.initialCost.100000to150000', '¥100,000 - ¥150,000')}</Option>
                          <Option value="150000-200000">{translate('formOptions.initialCost.150000to200000', '¥150,000 - ¥200,000')}</Option>
                          <Option value="200000-250000">{translate('formOptions.initialCost.200000to250000', '¥200,000 - ¥250,000')}</Option>
                          <Option value="250000-300000">{translate('formOptions.initialCost.250000to300000', '¥250,000 - ¥300,000')}</Option>
                          <Option value="300000-350000">{translate('formOptions.initialCost.300000to400000', '¥300,000 - ¥400,000')}</Option>
                          <Option value="350000-400000">{translate('formOptions.initialCost.400000to500000', '¥400,000 - ¥500,000')}</Option>
                          <Option value="400000+">{translate('formOptions.initialCost.above500000', 'Above ¥500,000')}</Option>
                        </Select>
                      </Col>
                      <Col xs={24} sm={12} md={8}>
                  <div style={{ marginBottom: isMobile ? '4px' : '8px' }}>
                    <Text style={{ 
                      fontSize: isMobile ? '10px' : '12px', 
                      color: '#666', 
                      fontWeight: 500 
                    }}>{translate('requestPanel.residents', 'Residents')}</Text>
                        </div>
                        <Select
                          placeholder={translate('requestPanel.residents', 'Who will live here?')}
                          style={{ 
                            width: '100%',
                      height: isMobile ? '40px' : '48px',
                      borderRadius: isMobile ? '6px' : '12px',
                            border: '1px solid #e8e8e8',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                      fontSize: isMobile ? '12px' : '16px'
                          }}
                          value={searchFilters.residents}
                          onChange={(value) => {
                            // Clear conditional fields when residents selection changes
                            const newFilters = { ...searchFilters, residents: value };
                            if (value !== 'family' && value !== 'friends') {
                              delete newFilters.numberOfPersons;
                            }
                            if (value !== 'family') {
                              delete newFilters.hasChildrenUnder10;
                            }
                            setSearchFilters(newFilters);
                          }}
                          suffixIcon={<TeamOutlined style={{ color: '#722ed1' }} />}
                        >
                          <Option value="alone">{translate('requestPanel.residentsOptions.alone', 'Alone')}</Option>
                          <Option value="family">{translate('requestPanel.residentsOptions.family', 'Family')}</Option>
                          <Option value="friends">{translate('requestPanel.residentsOptions.friends', 'Friends')}</Option>
                          <Option value="couple">{translate('requestPanel.residentsOptions.couple', 'Couple')}</Option>
                        </Select>
                      </Col>
                      
                      {/* Conditional Questions for Family/Friends */}
                      {(searchFilters.residents === 'family' || searchFilters.residents === 'friends') && (
                        <Col xs={24} sm={12} md={8}>
                          <div style={{ marginBottom: isMobile ? '4px' : '8px' }}>
                            <Text style={{ 
                              fontSize: isMobile ? '10px' : '12px', 
                              color: '#666', 
                              fontWeight: 500 
                            }}>{translate('requestPanel.numberOfPersons', 'Number of Persons')}</Text>
                          </div>
                          <Select
                            placeholder={translate('placeholders.selectNumberOfPersons', 'Select number of persons')}
                            style={{ 
                              width: '100%',
                              height: isMobile ? '40px' : '48px',
                              borderRadius: isMobile ? '6px' : '12px',
                              border: '1px solid #e8e8e8',
                              boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                              fontSize: isMobile ? '12px' : '16px'
                            }}
                            value={searchFilters.numberOfPersons}
                            onChange={(value) => setSearchFilters({ ...searchFilters, numberOfPersons: value })}
                            suffixIcon={<TeamOutlined style={{ color: '#722ed1' }} />}
                          >
                            <Option value="2">2 {translate('requestPanel.numberOfPersons', 'persons')}</Option>
                            <Option value="3">3 {translate('requestPanel.numberOfPersons', 'persons')}</Option>
                            <Option value="4">4 {translate('requestPanel.numberOfPersons', 'persons')}</Option>
                            <Option value="5">5 {translate('requestPanel.numberOfPersons', 'persons')}</Option>
                            <Option value="6+">6+ {translate('requestPanel.numberOfPersons', 'persons')}</Option>
                          </Select>
                        </Col>
                      )}
                      
                      {/* Conditional Question for Family Only */}
                      {searchFilters.residents === 'family' && (
                        <Col xs={24} sm={12} md={8}>
                          <div style={{ marginBottom: isMobile ? '4px' : '8px' }}>
                            <Text style={{ 
                              fontSize: isMobile ? '10px' : '12px', 
                              color: '#666', 
                              fontWeight: 500 
                            }}>{translate('requestPanel.childrenUnder10', 'Children Under 10')}</Text>
                          </div>
                          <Select
                            placeholder={translate('placeholders.doYouHaveChildrenUnder10', 'Do you have children under 10?')}
                            style={{ 
                              width: '100%',
                              height: isMobile ? '40px' : '48px',
                              borderRadius: isMobile ? '6px' : '12px',
                              border: '1px solid #e8e8e8',
                              boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                              fontSize: isMobile ? '12px' : '16px'
                            }}
                            value={searchFilters.hasChildrenUnder10}
                            onChange={(value) => setSearchFilters({ ...searchFilters, hasChildrenUnder10: value })}
                            suffixIcon={<TeamOutlined style={{ color: '#722ed1' }} />}
                          >
                            <Option value="yes">{translate('requestPanel.childrenOptions.yes', 'Yes')}</Option>
                            <Option value="no">{translate('requestPanel.childrenOptions.no', 'No')}</Option>
                          </Select>
                        </Col>
                      )}
                      
                      {/* Row 2 */}
                      <Col xs={24} sm={12} md={8}>
                  <div style={{ marginBottom: isMobile ? '4px' : '8px' }}>
                    <Text style={{ 
                      fontSize: isMobile ? '10px' : '12px', 
                      color: '#666', 
                      fontWeight: 500 
                    }}>{translate('requestPanel.moveInDate', 'Move-in Date')}</Text>
                        </div>
                        <DatePicker
                          placeholder={translate('placeholders.selectMoveInDate', 'Select move-in date')}
                          style={{ 
                            width: '100%',
                      height: isMobile ? '40px' : '48px',
                      borderRadius: isMobile ? '6px' : '12px',
                            border: '1px solid #e8e8e8',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                      fontSize: isMobile ? '12px' : '16px'
                          }}
                          value={searchFilters.moveInDate ? dayjs(searchFilters.moveInDate) : undefined}
                          onChange={(date, dateString) => {
                            const moveInDate = typeof dateString === 'string' ? dateString : undefined;
                            setSearchFilters({ 
                              ...searchFilters, 
                              moveInDate 
                            });
                          }}
                          format="YYYY-MM-DD"
                          allowClear={true}
                        />
                      </Col>
                      <Col xs={24} sm={12} md={8}>
                  <div style={{ marginBottom: isMobile ? '4px' : '8px' }}>
                    <Text style={{ 
                      fontSize: isMobile ? '10px' : '12px', 
                      color: '#666', 
                      fontWeight: 500 
                    }}>{translate('requestPanel.layout', 'Layout')}</Text>
                        </div>
                        <Select
                          placeholder={translate('placeholders.selectLayout', 'Select layout')}
                          style={{ 
                            width: '100%',
                      height: isMobile ? '40px' : '48px',
                      borderRadius: isMobile ? '6px' : '12px',
                            border: '1px solid #e8e8e8',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                      fontSize: isMobile ? '12px' : '16px'
                          }}
                          value={searchFilters.layout}
                          onChange={(value) => setSearchFilters({ ...searchFilters, layout: value })}
                          suffixIcon={<HomeOutlined style={{ color: '#13c2c2' }} />}
                        >
                          <Option value="1R">{translate('formOptions.layouts.1R', '1R')}</Option>
                          <Option value="1K">{translate('formOptions.layouts.1K', '1K')}</Option>
                          <Option value="1DK">{translate('formOptions.layouts.1DK', '1DK')}</Option>
                          <Option value="1LDK">{translate('formOptions.layouts.1LDK', '1LDK')}</Option>
                          <Option value="2K">{translate('formOptions.layouts.2K', '2K')}</Option>
                          <Option value="2DK">{translate('formOptions.layouts.2DK', '2DK')}</Option>
                          <Option value="2LDK">{translate('formOptions.layouts.2LDK', '2LDK')}</Option>
                          <Option value="3K">{translate('formOptions.layouts.3K', '3K')}</Option>
                          <Option value="3LDK">{translate('formOptions.layouts.3LDK', '3LDK')}</Option>
                        </Select>
                      </Col>
                      <Col xs={24} sm={12} md={8}>
                  <div style={{ marginBottom: isMobile ? '4px' : '8px' }}>
                    <Text style={{ 
                      fontSize: isMobile ? '10px' : '12px', 
                      color: '#666', 
                      fontWeight: 500 
                    }}>{translate('requestPanel.japaneseLevel', 'Japanese Level')}</Text>
                        </div>
                        <Select
                          placeholder={translate('placeholders.selectJapaneseLevel', 'Select Japanese level')}
                          style={{ 
                            width: '100%',
                      height: isMobile ? '40px' : '48px',
                      borderRadius: isMobile ? '6px' : '12px',
                            border: '1px solid #e8e8e8',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                      fontSize: isMobile ? '12px' : '16px'
                          }}
                          value={searchFilters.japaneseLevel}
                          onChange={(value) => setSearchFilters({ ...searchFilters, japaneseLevel: value })}
                          suffixIcon={<GlobalOutlined style={{ color: '#eb2f96' }} />}
                        >
                          <Option value="none">{translate('requestPanel.japaneseLevelOptions.none', 'None')}</Option>
                          <Option value="basic">{translate('requestPanel.japaneseLevelOptions.basic', 'Basic')}</Option>
                          <Option value="conversational">{translate('requestPanel.japaneseLevelOptions.conversational', 'Conversational')}</Option>
                          <Option value="fluent">{translate('requestPanel.japaneseLevelOptions.fluent', 'Fluent')}</Option>
                          <Option value="native">{translate('requestPanel.japaneseLevelOptions.native', 'Native')}</Option>
                        </Select>
                      </Col>
                      
                      {/* Row 3 */}
                      <Col xs={24} sm={12} md={8}>
                  <div style={{ marginBottom: isMobile ? '4px' : '8px' }}>
                    <Text style={{ 
                      fontSize: isMobile ? '10px' : '12px', 
                      color: '#666', 
                      fontWeight: 500 
                    }}>{translate('requestPanel.visaType', 'Visa Type')}</Text>
                        </div>
                        <Select
                          placeholder={translate('placeholders.selectVisaType', 'Select visa type')}
                          style={{ 
                            width: '100%',
                      height: isMobile ? '40px' : '48px',
                      borderRadius: isMobile ? '6px' : '12px',
                            border: '1px solid #e8e8e8',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                      fontSize: isMobile ? '12px' : '16px'
                          }}
                          value={searchFilters.visaType}
                          onChange={(value) => setSearchFilters({ ...searchFilters, visaType: value })}
                          suffixIcon={<IdcardOutlined style={{ color: '#f5222d' }} />}
                        >
                          <Option value="student">{translate('formOptions.visaTypes.student', 'Student')}</Option>
                          <Option value="work">{translate('formOptions.visaTypes.work', 'Work')}</Option>
                          <Option value="tourist">{translate('formOptions.visaTypes.tourist', 'Tourist')}</Option>
                          <Option value="spouse">{translate('formOptions.visaTypes.spouse', 'Spouse')}</Option>
                          <Option value="permanent">{translate('formOptions.visaTypes.permanent', 'Permanent')}</Option>
                          <Option value="japanese">{translate('formOptions.visaTypes.japanese', 'Japanese')}</Option>
                        </Select>
                      </Col>
                      <Col xs={24} sm={12} md={8}>
                  <div style={{ marginBottom: isMobile ? '4px' : '8px' }}>
                    <Text style={{ 
                      fontSize: isMobile ? '10px' : '12px', 
                      color: '#666', 
                      fontWeight: 500 
                    }}>{translate('requestPanel.prefecture', 'Prefecture')}</Text>
                        </div>
                        <Select
                          placeholder={translate('placeholders.selectPrefecture', 'Select prefecture')}
                          style={{ 
                            width: '100%',
                            height: '48px',
                            borderRadius: '12px',
                            border: '1px solid #e8e8e8',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
                          }}
                          value={searchFilters.prefecture}
                          onChange={(value) => {
                            setSearchFilters({ ...searchFilters, prefecture: value, city: undefined });
                          }}
                          suffixIcon={<EnvironmentOutlined style={{ color: '#52c41a' }} />}
                        >
                          {prefecturesLoading ? (
                            <Option disabled>{translate('common.loadingPrefectures', 'Loading prefectures...')}</Option>
                          ) : prefectures.length === 0 ? (
                            <Option disabled>{translate('common.noPrefecturesAvailable', 'No prefectures available')}</Option>
                          ) : (
                            prefectures.map((pref) => {
                              const prefKey = normalizePrefectureKey(pref.prefecture_romaji);
                              const displayName = i18n.language === 'ja' ? pref.prefecture_kanji : pref.prefecture_romaji;
                              return (
                                <Option key={pref.iso} value={prefKey}>
                                  {displayName}
                                </Option>
                              );
                            })
                          )}
                        </Select>
                      </Col>

                      {/* City / Ward - depends on prefecture */}
                      {searchFilters.prefecture && (
                        <Col xs={24} sm={12} md={8}>
                          <div style={{ marginBottom: isMobile ? '4px' : '8px' }}>
                            <Text style={{ 
                              fontSize: isMobile ? '10px' : '12px', 
                              color: '#666', 
                              fontWeight: 500 
                            }}>{translate('placeholders.cityWard', 'City / Ward')}</Text>
                          </div>
                          <Select
                            placeholder={translate('placeholders.selectCityOrWard', 'Select city or ward')}
                            style={{ 
                              width: '100%',
                              height: '48px',
                              borderRadius: '12px',
                              border: '1px solid #e8e8e8',
                              boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
                            }}
                            value={searchFilters.city}
                            onChange={(value) => {
                              setSearchFilters({ 
                                ...searchFilters, 
                                city: value
                              });
                              // Load stations when city is selected
                              if (value) {
                                loadStationsForCity(value);
                              }
                            }}
                            suffixIcon={<EnvironmentOutlined style={{ color: '#13c2c2' }} />}
                          >
                            {(() => {
                              // Get cities from municipalities API - NO hardcoded fallback
                              if (municipalitiesLoading || !searchFilters.prefecture) {
                                return municipalitiesLoading ? (
                                  <Option disabled>{translate('common.loadingCities', 'Loading cities...')}</Option>
                                ) : null;
                              }

                              // Find the selected prefecture's romaji from prefectures API
                              const selectedPref = prefectures.find(pref => 
                                normalizePrefectureKey(pref.prefecture_romaji) === searchFilters.prefecture
                              );

                              if (!selectedPref) {
                                return <Option disabled>{translate('common.noCitiesAvailable', 'No cities available')}</Option>;
                              }

                              // Filter municipalities by matching prefecture_romaji
                              const prefectureMunicipalities = municipalities.filter(muni =>
                                normalizePrefectureKey(muni.prefecture_romaji) === normalizePrefectureKey(selectedPref.prefecture_romaji)
                              );

                              if (prefectureMunicipalities.length === 0) {
                                return <Option disabled>{translate('common.noCitiesFoundForPrefecture', 'No cities found for this prefecture')}</Option>;
                              }

                              // Display municipalities for the selected prefecture
                              return prefectureMunicipalities.map((muni) => {
                                const cityKey = normalizeMunicipalityKey(muni.name_romaji);
                                const displayName = i18n.language === 'ja' ? muni.name_kanji : muni.name_romaji;
                                return (
                                  <Option key={muni.code} value={cityKey}>
                                    {displayName}
                                  </Option>
                                );
                              });
                            })()}
                          </Select>
                        </Col>
                      )}

                      {/* Nearest Stations Display */}
                      {searchFilters.city && (
                        <Col xs={24}>
                          <div style={{ 
                            marginTop: '16px',
                            padding: '16px',
                            background: '#f8f9fa',
                            borderRadius: '12px',
                            border: '1px solid #e8e8e8'
                          }}>
                            <div style={{ 
                              display: 'flex', 
                              alignItems: 'center', 
                              marginBottom: '12px' 
                            }}>
                              <EnvironmentOutlined style={{ 
                                color: '#13c2c2', 
                                marginRight: '8px',
                                fontSize: '16px'
                              }} />
                              <Text style={{ 
                                fontSize: '14px', 
                                fontWeight: 600, 
                                color: '#333' 
                              }}>
                                {(() => {
                                  // Get city display name from municipalities data - use the city for which stations are currently loaded
                                  const cityKey = currentCityForStations || searchFilters.city;
                                  const municipality = municipalities.find(muni => {
                                    const romajiKey = normalizeMunicipalityKey(muni.name_romaji);
                                    const kanjiKey = normalizeMunicipalityKey(muni.name_kanji);
                                    return romajiKey === cityKey || kanjiKey === cityKey || 
                                           muni.name_romaji.toLowerCase().includes(cityKey.toLowerCase()) ||
                                           muni.name_kanji === cityKey;
                                  });
                                  
                                  // If not found, try searching without normalization
                                  const municipalityAlt = municipality || municipalities.find(muni => 
                                    muni.name_romaji.toLowerCase() === cityKey.toLowerCase() ||
                                    muni.name_romaji.toLowerCase().includes(cityKey.toLowerCase()) ||
                                    muni.name_kanji === cityKey ||
                                    normalizeMunicipalityKey(muni.name_romaji).toLowerCase() === cityKey.toLowerCase()
                                  );
                                  
                                  const cityDisplayName = municipalityAlt 
                                    ? (i18n.language === 'ja' ? municipalityAlt.name_kanji : municipalityAlt.name_romaji)
                                    : (currentCityForStations || searchFilters.city || '');
                                  const stationsText = translate('requestPanel.nearestStationsIn', 'Nearest stations in {{city}}');
                                  return stationsText.replace('{{city}}', cityDisplayName);
                                })()}
                              </Text>
                            </div>
                            {stationSearchLoading ? (
                              <div style={{ textAlign: 'center', padding: '20px' }}>
                                <Spin size="small" />
                                <div style={{ marginTop: '8px', color: '#666' }}>{translate('requestPanel.loadingStations', 'Loading stations...')}</div>
                              </div>
                            ) : stationOptions.length > 0 && currentCityForStations === searchFilters.city ? (
                              <>
                                {/* Station Search Input */}
                                <div style={{ marginBottom: '16px' }}>
                                  <Input.Search
                                    placeholder={translate('requestPanel.searchStations', 'Search stations...')}
                                    allowClear
                                    size="large"
                                    value={stationSearchQuery}
                                    onChange={(e) => setStationSearchQuery(e.target.value)}
                                    style={{
                                      borderRadius: '12px',
                                      boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
                                    }}
                                  />
                                </div>
                                
                                {/* Filter stations based on search query */}
                                {(() => {
                                  const filteredStations = stationOptions.filter(station => {
                                    if (!stationSearchQuery.trim()) return true;
                                    
                                    const query = stationSearchQuery.toLowerCase().trim();
                                    
                                    // Search in all name variants (English, Japanese, default)
                                    const nameMatch = station.name?.toLowerCase().includes(query);
                                    const nameEnMatch = station.name_en?.toLowerCase().includes(query);
                                    const nameJaMatch = station.name_ja?.toLowerCase().includes(query);
                                    const lineMatch = station.line?.toLowerCase().includes(query);
                                    
                                    return nameMatch || nameEnMatch || nameJaMatch || lineMatch;
                                  });
                                  
                                  if (filteredStations.length === 0) {
                                    return (
                                      <div style={{ 
                                        textAlign: 'center', 
                                        padding: '40px 20px',
                                        color: '#999',
                                        fontSize: '14px'
                                      }}>
                                        {translate('requestPanel.noStationsFoundForSearch', `No stations found matching "${stationSearchQuery}"`)}
                                      </div>
                                    );
                                  }
                                  
                                  return (
                                    <>
                                      <Row gutter={[8, 8]}>
                                        {filteredStations.map((station, index) => {
                                          const isSelected = selectedStations.includes(station.name);
                                          return (
                                            <Col xs={24} sm={12} md={8} lg={6} key={index}>
                                        <div 
                                          onClick={() => toggleStationSelection(station.name)}
                                          style={{
                                            padding: '8px 12px',
                                        background: isSelected ? '#fee2e2' : 'white',
                                        borderRadius: '8px',
                                        border: isSelected ? '2px solid #dc2626' : '1px solid #e8e8e8',
                                        fontSize: '12px',
                                        boxShadow: isSelected ? '0 2px 8px rgba(220, 38, 38, 0.2)' : '0 1px 3px rgba(0,0,0,0.1)',
                                        cursor: 'pointer',
                                        transition: 'all 0.2s ease',
                                        position: 'relative'
                                      }}
                                      onMouseEnter={(e) => {
                                        if (!isSelected) {
                                          e.currentTarget.style.background = '#f5f5f5';
                                          e.currentTarget.style.borderColor = '#d9d9d9';
                                        }
                                      }}
                                      onMouseLeave={(e) => {
                                        if (!isSelected) {
                                          e.currentTarget.style.background = 'white';
                                          e.currentTarget.style.borderColor = '#e8e8e8';
                                        }
                                      }}
                                    >
                                      <div style={{ 
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        marginBottom: '4px'
                                      }}>
                                        <div style={{ 
                                          fontWeight: 'bold', 
                                          color: isSelected ? '#dc2626' : '#333',
                                          flex: 1
                                        }}>
                                          {(() => {
                                            // Helper to check if string has Japanese characters
                                            const hasJapChars = (str: string) => /[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]/.test(str);
                                            
                                            if (i18n.language === 'ja') {
                                              // Japanese mode: prefer Japanese name
                                              return station.name_ja || station.name;
                                            } else {
                                              // English mode: prefer non-Japanese names
                                              if (station.name_en && !hasJapChars(station.name_en)) {
                                                return station.name_en;
                                              }
                                              // If name_en contains Japanese, try name itself if not Japanese
                                              if (station.name && !hasJapChars(station.name)) {
                                                return station.name;
                                              }
                                              // Last resort: use name_en even if Japanese (data limitation)
                                              return station.name_en || station.name;
                                            }
                                          })()}
                                        </div>
                                        {isSelected && (
                                          <div style={{
                                            color: '#dc2626',
                                            fontSize: '14px',
                                            fontWeight: 'bold'
                                          }}>
                                            ✓
                                          </div>
                                        )}
                                      </div>
                                      {station.line && (
                                        <div style={{ 
                                          color: isSelected ? '#dc2626' : '#666', 
                                          fontSize: '11px',
                                          marginBottom: '2px'
                                        }}>
                                          {station.line}
                                        </div>
                                      )}
                                      {station.distanceKm && (
                                        <div style={{ 
                                          color: isSelected ? '#dc2626' : '#dc2626', 
                                          fontSize: '10px',
                                          fontWeight: 500
                                        }}>
                                          {station.distanceKm}km
                                        </div>
                                      )}
                                    </div>
                                            </Col>
                                          );
                                        })}
                                      </Row>
                                      
                                      {/* Other station tile - always visible */}
                                      <div style={{ marginTop: '8px' }}>
                                        <Row gutter={[8, 8]}>
                                          <Col xs={24} sm={12} md={8} lg={6}>
                                            <div
                                              style={{
                                                padding: '8px 12px',
                                                background: 'white',
                                                borderRadius: '8px',
                                                border: '1px dashed #d9d9d9',
                                                fontSize: '12px',
                                                cursor: 'pointer'
                                              }}
                                            >
                                              {!otherStationInputVisible ? (
                                                <div
                                                  onClick={() => setOtherStationInputVisible(true)}
                                                  style={{ display: 'flex', alignItems: 'center', gap: 8 }}
                                                >
                                                  <PlusOutlined style={{ color: '#dc2626' }} />
                                                  <span style={{ color: '#dc2626', fontWeight: 600 }}>{translate('requestPanel.otherStation', 'Other Station')}</span>
                                                </div>
                                              ) : (
                                                <div style={{ display: 'flex', gap: 8 }}>
                                                  <Input
                                                    placeholder={translate('placeholders.typeStationName', 'Type station name')}
                                                    size="small"
                                                    value={otherStationName}
                                                    onChange={(e) => setOtherStationName(e.target.value)}
                                                    onPressEnter={handleAddOtherStation}
                                                  />
                                                  <Button 
                                                    type="default" 
                                                    size="small" 
                                                    onClick={handleAddOtherStation}
                                                    style={{
                                                      background: '#ffffff',
                                                      color: '#000000',
                                                      border: '1px solid #dc2626',
                                                      boxShadow: '0 0 10px rgba(220, 38, 38, 0.5), 0 0 20px rgba(220, 38, 38, 0.3)'
                                                    }}
                                                  >
                                                    {translate('requestPanel.add', 'Add')}
                                                  </Button>
                                                  <Button size="small" onClick={() => { setOtherStationInputVisible(false); setOtherStationName(''); }}>{translate('requestPanel.cancel', 'Cancel')}</Button>
                                                </div>
                                              )}
                                            </div>
                                          </Col>
                                        </Row>
                                      </div>
                                    </>
                                  );
                                })()}
                                
                                {/* Selected Stations Summary */}
                            {selectedStations.length > 0 && (
                              <div style={{
                                marginTop: '16px',
                                padding: '12px',
                                background: '#f0f9ff',
                                borderRadius: '8px',
                                border: '1px solid #bae7ff'
                              }}>
                                <div style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'space-between',
                                  marginBottom: '8px'
                                }}>
                                  <Text style={{
                                    fontSize: '13px',
                                    fontWeight: 600,
                                    color: '#dc2626'
                                  }}>
                                    {t('requestPanel.selectedStations', { count: selectedStations.length })}
                                  </Text>
                                  <Button
                                    size="small"
                                    type="link"
                                    onClick={() => setSelectedStations([])}
                                    style={{
                                      padding: '0',
                                      height: 'auto',
                                      fontSize: '11px',
                                      color: '#dc2626'
                                    }}
                                  >
                                    {t('common.clearAll')}
                                  </Button>
                                </div>
                                <div style={{
                                  display: 'flex',
                                  flexWrap: 'wrap',
                                  gap: '4px'
                                }}>
                                  {selectedStations.map((stationName, index) => {
                                    // Find the station object to get language-appropriate name
                                    const station = stationOptions.find(s => s.name === stationName);
                                    
                                    // Helper to check if string has Japanese characters
                                    const hasJapChars = (str: string) => /[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]/.test(str);
                                    
                                    let displayName: string;
                                    if (station) {
                                      if (i18n.language === 'ja') {
                                        // Japanese mode: prefer Japanese name
                                        displayName = station.name_ja || station.name;
                                      } else {
                                        // English mode: prefer non-Japanese names
                                        if (station.name_en && !hasJapChars(station.name_en)) {
                                          displayName = station.name_en;
                                        } else if (station.name && !hasJapChars(station.name)) {
                                          displayName = station.name;
                                        } else {
                                          // Last resort
                                          displayName = station.name_en || station.name;
                                        }
                                      }
                                    } else {
                                      displayName = stationName;
                                    }
                                    return (
                                    <div
                                      key={index}
                                      style={{
                                        padding: '2px 8px',
                                        background: '#dc2626',
                                        color: 'white',
                                        borderRadius: '12px',
                                        fontSize: '11px',
                                        fontWeight: 500
                                      }}
                                    >
                                        {displayName}
                                    </div>
                                    );
                                  })}
                                </div>
                              </div>
                                )}
                              </>
                            ) : (
                              <div style={{ textAlign: 'center', padding: '20px', color: '#666' }}>
                                <EnvironmentOutlined style={{ fontSize: '24px', marginBottom: '8px' }} />
                                <div>{t('requestPanel.noStationsFound')}</div>
                                <div style={{ fontSize: '12px', marginTop: '4px' }}>
                                  {t('requestPanel.tryDifferentCity')}
                                </div>
                              </div>
                            )}
                          </div>
                        </Col>
                      )}
                      
                      {/* User Information Fields for Anonymous Users */}
                      {!isAuthenticated && (
                        <>
                          <Col xs={24} sm={12} md={12}>
                            <div style={{ marginBottom: '8px' }}>
                              <Text style={{ fontSize: '12px', color: '#666', fontWeight: 500 }}>{translate('requestPanel.yourName', 'Your Name')}</Text>
                            </div>
                            <Input
                              placeholder={t('placeholders.enterYourName')}
                              style={{ 
                                width: '100%',
                                height: isMobile ? '40px' : '48px',
                                borderRadius: isMobile ? '6px' : '12px',
                                border: '1px solid #e8e8e8',
                                boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                                fontSize: isMobile ? '12px' : '16px'
                              }}
                              value={searchFilters.customerName}
                              onChange={(e) => setSearchFilters({ ...searchFilters, customerName: e.target.value })}
                              suffix={<UserOutlined style={{ color: '#dc2626' }} />}
                            />
                          </Col>
                          <Col xs={24} sm={12} md={12}>
                            <div style={{ marginBottom: '8px' }}>
                              <Text style={{ fontSize: '12px', color: '#666', fontWeight: 500 }}>{translate('requestPanel.yourEmail', 'Your Email')}</Text>
                            </div>
                            <Input
                              placeholder={t('placeholders.enterYourEmail')}
                              style={{ 
                                width: '100%',
                                height: isMobile ? '40px' : '48px',
                                borderRadius: isMobile ? '6px' : '12px',
                                border: '1px solid #e8e8e8',
                                boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                                fontSize: isMobile ? '12px' : '16px'
                              }}
                              value={searchFilters.customerEmail}
                              onChange={(e) => setSearchFilters({ ...searchFilters, customerEmail: e.target.value })}
                              suffix={<MailOutlined style={{ color: '#dc2626' }} />}
                            />
                          </Col>
                        </>
                      )}

                      {/* Additional Notes Field */}
                      <Col xs={24}>
                        <div style={{ marginBottom: '8px' }}>
                          <Text style={{ fontSize: '12px', color: '#666', fontWeight: 500 }}>{translate('requestPanel.additionalNotes', 'Additional Notes')}</Text>
                        </div>
                        <Input.TextArea
                          placeholder={translate('placeholders.additionalRequirements', 'Additional requirements or notes')}
                          style={{ 
                            width: '100%',
                            borderRadius: '12px',
                            border: '1px solid #e8e8e8',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                            resize: 'none'
                          }}
                          rows={3}
                          value={searchFilters.additionalNotes}
                          onChange={(e) => setSearchFilters({ ...searchFilters, additionalNotes: e.target.value })}
                        />
                      </Col>

                      {/* Country Code Field */}
                      <Col xs={24} sm={6} md={6}>
                        <div style={{ marginBottom: '8px' }}>
                          <Text style={{ fontSize: '12px', color: '#666', fontWeight: 500 }}>{translate('requestPanel.countryCode', 'Country Code')}</Text>
                        </div>
                        <Input
                          placeholder="+81"
                          style={{ 
                            width: '100%',
                            height: isMobile ? '40px' : '48px',
                            borderRadius: isMobile ? '6px' : '12px',
                            border: '1px solid #e8e8e8',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                            fontSize: isMobile ? '12px' : '16px'
                          }}
                          value={searchFilters.countryCode}
                          onChange={(e) => {
                            let value = e.target.value;
                            // Remove any non-numeric characters except +
                            value = value.replace(/[^0-9+]/g, '');
                            // Ensure it starts with + if it has any content
                            if (value && !value.startsWith('+')) {
                              value = '+' + value;
                            }
                            // Limit to reasonable length (max 4 digits after +)
                            if (value.length > 5) {
                              value = value.substring(0, 5);
                            }
                            setSearchFilters({ ...searchFilters, countryCode: value });
                          }}
                          onKeyPress={(e) => {
                            // Only allow numbers and + key
                            if (!/[0-9+]/.test(e.key) && e.key !== 'Backspace' && e.key !== 'Delete' && e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') {
                              e.preventDefault();
                            }
                          }}
                          prefix={<GlobalOutlined style={{ color: '#dc2626' }} />}
                        />
                      </Col>

                      {/* Phone Number Field */}
                      <Col xs={24} sm={18} md={18}>
                        <div style={{ marginBottom: '8px' }}>
                          <Text style={{ fontSize: '12px', color: '#666', fontWeight: 500 }}>{translate('requestPanel.phoneNumber', 'Phone Number')}</Text>
                        </div>
                        <Input
                          placeholder={translate('placeholders.enterYourPhoneNumber', 'Enter your phone number')}
                          style={{ 
                            width: '100%',
                            height: isMobile ? '40px' : '48px',
                            borderRadius: isMobile ? '6px' : '12px',
                            border: '1px solid #e8e8e8',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                            fontSize: isMobile ? '12px' : '16px'
                          }}
                          value={searchFilters.phoneNumber}
                          onChange={(e) => {
                            let value = e.target.value;
                            // Remove any non-numeric characters
                            value = value.replace(/[^0-9]/g, '');
                            // Limit to reasonable length (max 15 digits)
                            if (value.length > 15) {
                              value = value.substring(0, 15);
                            }
                            setSearchFilters({ ...searchFilters, phoneNumber: value });
                          }}
                          onKeyPress={(e) => {
                            // Only allow numbers
                            if (!/[0-9]/.test(e.key) && e.key !== 'Backspace' && e.key !== 'Delete' && e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') {
                              e.preventDefault();
                            }
                          }}
                          suffix={<PhoneOutlined style={{ color: '#1890ff' }} />}
                        />
                      </Col>

                      {/* WhatsApp Availability Field */}
                      <Col xs={24} sm={12} md={12}>
                        <div style={{ marginBottom: '8px' }}>
                          <Text style={{ fontSize: '12px', color: '#666', fontWeight: 500 }}>{translate('requestPanel.whatsAppAvailable', 'WhatsApp Available')}</Text>
                        </div>
                        <Select
                          placeholder={translate('placeholders.isWhatsAppAvailable', 'Is WhatsApp available?')}
                          style={{ 
                            width: '100%',
                            height: isMobile ? '40px' : '48px',
                            borderRadius: isMobile ? '6px' : '12px',
                            border: '1px solid #e8e8e8',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                            fontSize: isMobile ? '12px' : '16px'
                          }}
                          value={searchFilters.whatsappAvailable}
                          onChange={(value) => setSearchFilters({ ...searchFilters, whatsappAvailable: value })}
                          suffixIcon={<MessageOutlined style={{ color: '#25d366' }} />}
                        >
                          <Option value={true}>{translate('requestPanel.whatsAppOptions.yes', 'Yes')}</Option>
                          <Option value={false}>{translate('requestPanel.whatsAppOptions.no', 'No')}</Option>
                        </Select>
                      </Col>

                      
                      {/* Submit Request Button - Full Width */}
                      <Col xs={24}>
                        <div style={{ 
                    marginTop: isMobile ? '16px' : '24px',
                          display: 'flex',
                          justifyContent: 'center'
                        }}>
                          <Button 
                            type="default" 
                            onClick={handleSearch}
                            style={{ 
                              width: isMobile ? '100%' : (!isAuthenticated ? '280px' : '200px'),
                        height: isMobile ? '48px' : (!isAuthenticated ? '60px' : '52px'),
                              background: '#ffffff',
                              color: '#000000',
                              border: '1px solid #dc2626',
                        borderRadius: isMobile ? '8px' : '12px',
                        fontSize: isMobile ? '14px' : (!isAuthenticated ? '18px' : '16px'),
                              fontWeight: 600,
                              boxShadow: '0 0 10px rgba(220, 38, 38, 0.5), 0 0 20px rgba(220, 38, 38, 0.3)',
                              transition: 'all 0.3s ease',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                        padding: isMobile ? '0 16px' : (!isAuthenticated ? '0 32px' : '0 24px'),
                              lineHeight: '1.4',
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                        gap: isMobile ? '6px' : '8px'
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.transform = 'translateY(-2px)';
                              e.currentTarget.style.boxShadow = '0 0 15px rgba(220, 38, 38, 0.7), 0 0 30px rgba(220, 38, 38, 0.5)';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.transform = 'translateY(0)';
                              e.currentTarget.style.boxShadow = '0 0 10px rgba(220, 38, 38, 0.5), 0 0 20px rgba(220, 38, 38, 0.3)';
                            }}
                          >
                      <span style={{ display: 'flex', alignItems: 'center', gap: isMobile ? '6px' : '8px' }}>
                              {isAuthenticated ? (
                                <>
                            <SearchOutlined style={{ fontSize: isMobile ? '14px' : '16px' }} />
                                  <span>{translate('requestPanel.submitButton', 'Submit Request')}</span>
                                </>
                              ) : (
                                <>
                            <LockOutlined style={{ fontSize: isMobile ? '14px' : '16px' }} />
                                  <span>{translate('requestPanel.loginToRequest', 'Login to Submit Request')}</span>
                                </>
                              )}
                            </span>
                          </Button>
                        </div>
                        {!isAuthenticated && (
                          <div style={{ 
                      marginTop: '6px', 
                            textAlign: 'center',
                      fontSize: isMobile ? '11px' : '12px',
                            color: '#666'
                          }}>
                            <LockOutlined style={{ marginRight: '4px' }} />
                            {translate('requestPanel.loginRequired', 'Login required to submit request')}
                          </div>
                        )}
                      </Col>
                    </Row>
                    </div>
                </div>
                  </div>
                  


        {/* Featured Properties */}
        <div className="featured-properties-advanced" style={{ 
          padding: isMobile ? '40px 0' : '100px 0', 
          background: 'linear-gradient(135deg, #ffffff 0%, #fef2f2 50%, #ffffff 100%)',
          position: 'relative',
          overflow: 'hidden'
        }}>
          {/* Decorative Background Elements */}
          <div style={{
            position: 'absolute',
            top: '-100px',
            right: '-100px',
            width: '400px',
            height: '400px',
            background: 'radial-gradient(circle, rgba(220, 38, 38, 0.08) 0%, transparent 70%)',
            borderRadius: '50%',
            zIndex: 0
          }} />
          <div style={{
            position: 'absolute',
            bottom: '-150px',
            left: '-150px',
            width: '500px',
            height: '500px',
            background: 'radial-gradient(circle, rgba(220, 38, 38, 0.06) 0%, transparent 70%)',
            borderRadius: '50%',
            zIndex: 0
          }} />
          
          <div className="container" style={{ 
            maxWidth: '1200px', 
            margin: '0 auto', 
            padding: isMobile ? '0 16px' : '0 24px',
            position: 'relative',
            zIndex: 1
          }}>
            {/* Creative Header Section */}
            <div style={{
              textAlign: 'center', 
              marginBottom: isMobile ? 32 : 60,
              position: 'relative'
            }}>
              {/* Main Title with Gradient */}
              <Title level={isMobile ? 3 : 1} style={{ 
                marginBottom: isMobile ? 8 : 16,
                fontSize: isMobile ? '1.8rem' : '3rem',
                fontWeight: 800,
                background: 'linear-gradient(135deg, #dc2626 0%, #ef4444 50%, #dc2626 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                lineHeight: 1.2,
                letterSpacing: '-0.5px',
                position: 'relative',
                display: 'inline-block'
            }}>
              {translate('featuredProperties.title', 'Featured Properties')}
                {/* Decorative Underline */}
                <div style={{
                  position: 'absolute',
                  bottom: '-8px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  width: '80px',
                  height: '4px',
                  background: 'linear-gradient(90deg, transparent 0%, #dc2626 50%, transparent 100%)',
                  borderRadius: '2px'
                }} />
            </Title>
              
              {/* Subtitle with Icon */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '12px',
                marginTop: isMobile ? 16 : 24
              }}>
                <div style={{
                  width: '2px',
                  height: '40px',
                  background: 'linear-gradient(180deg, transparent 0%, #dc2626 50%, transparent 100%)'
                }} />
            <Paragraph style={{ 
                  margin: 0,
              color: '#666',
                  fontSize: isMobile ? '14px' : '18px',
                  fontWeight: 400,
                  maxWidth: '600px',
                  lineHeight: 1.6
            }}>
              {translate('featuredProperties.subtitle', 'Discover our handpicked selection of premium properties')}
            </Paragraph>
                <div style={{
                  width: '2px',
                  height: '40px',
                  background: 'linear-gradient(180deg, transparent 0%, #dc2626 50%, transparent 100%)'
                }} />
              </div>
            </div>

            {/* Advanced Apartment Filter - Creative Card Design */}
            <div style={{ 
              marginBottom: isMobile ? 32 : 48,
              background: 'rgba(255, 255, 255, 0.9)',
              borderRadius: isMobile ? '16px' : '24px',
              padding: isMobile ? '20px' : '32px',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.08), 0 2px 8px rgba(220, 38, 38, 0.1)',
              border: '1px solid rgba(220, 38, 38, 0.1)',
              backdropFilter: 'blur(10px)',
              position: 'relative',
              overflow: 'hidden'
            }}>
              {/* Filter Header */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: isMobile ? 16 : 24,
                paddingBottom: isMobile ? 12 : 16,
                borderBottom: '2px solid rgba(220, 38, 38, 0.1)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{
                    width: '4px',
                    height: '24px',
                    background: 'linear-gradient(180deg, #dc2626 0%, #ef4444 100%)',
                    borderRadius: '2px'
                  }} />
                  <Text style={{
                    fontSize: isMobile ? '16px' : '20px',
                    fontWeight: 700,
                    color: '#1f2937',
                    letterSpacing: '-0.3px'
                  }}>
                    {translate('featuredProperties.filterTitle', 'Refine Your Search')}
                  </Text>
                </div>
                <SearchOutlined style={{
                  fontSize: isMobile ? '18px' : '22px',
                  color: '#dc2626',
                  opacity: 0.7
                }} />
              </div>


              {/* First Row - Basic Filters */}
              <Row gutter={[12, 12]} style={{ marginBottom: '20px' }}>
                <Col xs={24} sm={12} md={6}>
                  <Input
                    placeholder={translate('placeholders.searchByKeyword', 'Search by keywords')}
                    prefix={<SearchOutlined style={{ color: '#999' }} />}
                    style={{ width: '100%' }}
                    value={featuredFilters.keyword}
                    onChange={(e) => setFeaturedFilters({ ...featuredFilters, keyword: e.target.value })}
                  />
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Select
                    placeholder={translate('placeholders.propertyType', 'Property Type')}
                    style={{ width: '100%' }}
                    allowClear
                    value={featuredFilters.propertyType}
                    onChange={(value) => setFeaturedFilters({ ...featuredFilters, propertyType: value || undefined })}
                  >
                    <Option value="apartment">{translate('formOptions.propertyTypes.apartment', 'Apartment')}</Option>
                    <Option value="house">{translate('formOptions.propertyTypes.house', 'House')}</Option>
                    <Option value="condo">{translate('formOptions.propertyTypes.condo', 'Condo')}</Option>
                    <Option value="villa">{translate('formOptions.propertyTypes.villa', 'Villa')}</Option>
                    <Option value="studio">{translate('formOptions.propertyTypes.studio', 'Studio')}</Option>
                    <Option value="penthouse">{translate('formOptions.propertyTypes.penthouse', 'Penthouse')}</Option>
                  </Select>
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Select
                    placeholder={translate('placeholders.prefecture', 'Prefecture')}
                    style={{ width: '100%' }}
                    allowClear
                    value={featuredFilters.prefecture || featuredPrefecture}
                    onChange={(value) => { 
                      setFeaturedFilters({ ...featuredFilters, prefecture: value || undefined, city: undefined });
                      setFeaturedPrefecture(value);
                      setFeaturedCity(undefined);
                    }}
                  >
                    {prefecturesLoading ? (
                      <Option disabled>{translate('common.loadingPrefectures', 'Loading prefectures...')}</Option>
                    ) : prefectures.length === 0 ? (
                      <Option disabled>{translate('common.noPrefecturesAvailable', 'No prefectures available')}</Option>
                    ) : (
                      prefectures.map((pref) => {
                        const prefKey = normalizePrefectureKey(pref.prefecture_romaji);
                        const displayName = i18n.language === 'ja' ? pref.prefecture_kanji : pref.prefecture_romaji;
                        return (
                          <Option key={pref.iso} value={prefKey}>
                            {displayName}
                          </Option>
                        );
                      })
                    )}
                  </Select>
                </Col>
                {(featuredPrefecture || featuredFilters.prefecture) && (
                <Col xs={24} sm={12} md={6}>
                  <Select
                      placeholder={translate('placeholders.cityWard', 'City / Ward')}
                    style={{ width: '100%' }}
                    allowClear
                      value={featuredFilters.city || featuredCity || undefined}
                      onChange={(value) => {
                        setFeaturedFilters({ ...featuredFilters, city: value || undefined });
                        setFeaturedCity(value || undefined);
                      }}
                    >
                      {(() => {
                        // Get cities from municipalities API - NO hardcoded fallback
                        if (municipalitiesLoading || !featuredPrefecture) {
                          return municipalitiesLoading ? (
                            <Option key="loading" value="loading" disabled>{translate('common.loadingCities', 'Loading cities...')}</Option>
                          ) : (
                            <Option key="empty" value="empty" disabled style={{ display: 'none' }}> </Option>
                          );
                        }

                        // Find the selected prefecture's romaji from prefectures API
                        const selectedPref = prefectures.find(pref => 
                          normalizePrefectureKey(pref.prefecture_romaji) === featuredPrefecture
                        );

                        if (!selectedPref) {
                          return <Option disabled>{translate('common.noCitiesAvailable', 'No cities available')}</Option>;
                        }

                        // Filter municipalities by matching prefecture_romaji
                        const prefectureMunicipalities = municipalities.filter(muni =>
                          normalizePrefectureKey(muni.prefecture_romaji) === normalizePrefectureKey(selectedPref.prefecture_romaji)
                        );

                        if (prefectureMunicipalities.length === 0) {
                          return <Option disabled>{translate('common.noCitiesFoundForPrefecture', 'No cities found for this prefecture')}</Option>;
                        }

                        // Display municipalities for the selected prefecture
                        return prefectureMunicipalities
                          .filter(muni => muni.name_romaji && muni.code) // Filter out any null/undefined values
                          .map((muni) => {
                            const cityKey = normalizeMunicipalityKey(muni.name_romaji);
                            const displayName = i18n.language === 'ja' ? muni.name_kanji : muni.name_romaji;
                            return (
                              <Option key={muni.code} value={cityKey || ''}>
                                {displayName || ''}
                              </Option>
                            );
                          });
                      })()}
                  </Select>
                </Col>
                )}
              </Row>

              {/* Second Row - Price & Area */}
              <Row gutter={[12, 12]} style={{ marginBottom: '20px' }}>
                <Col xs={24} sm={12} md={4}>
                  <Select
                    placeholder={translate('placeholders.minPrice', 'Min Price')}
                    style={{ width: '100%' }}
                    allowClear
                    value={featuredFilters.minPrice?.toString()}
                    onChange={(value) => setFeaturedFilters({ ...featuredFilters, minPrice: value ? Number(value) : undefined })}
                  >
                    <Option value="0">{translate('formOptions.priceRanges.0', 'Any')}</Option>
                    <Option value="50000">{translate('formOptions.priceRanges.50000', '¥50,000+')}</Option>
                    <Option value="100000">{translate('formOptions.priceRanges.100000', '¥100,000+')}</Option>
                    <Option value="150000">{translate('formOptions.priceRanges.150000', '¥150,000+')}</Option>
                    <Option value="200000">{translate('formOptions.priceRanges.200000', '¥200,000+')}</Option>
                    <Option value="300000">{translate('formOptions.priceRanges.300000', '¥300,000+')}</Option>
                  </Select>
                </Col>
                <Col xs={24} sm={12} md={4}>
                  <Select
                    placeholder={translate('placeholders.maxPrice', 'Max Price')}
                    style={{ width: '100%' }}
                    allowClear
                    value={featuredFilters.maxPrice?.toString()}
                    onChange={(value) => setFeaturedFilters({ ...featuredFilters, maxPrice: value ? Number(value) : undefined })}
                  >
                    <Option value="100000">{translate('formOptions.priceRanges.100000', 'Up to ¥100,000')}</Option>
                    <Option value="200000">{translate('formOptions.priceRanges.200000', 'Up to ¥200,000')}</Option>
                    <Option value="300000">{translate('formOptions.priceRanges.300000', 'Up to ¥300,000')}</Option>
                    <Option value="500000">{translate('formOptions.priceRanges.500000', 'Up to ¥500,000')}</Option>
                    <Option value="1000000">{translate('formOptions.priceRanges.1000000', 'Up to ¥1,000,000')}</Option>
                    <Option value="2000000">{translate('formOptions.priceRanges.2000000', 'Up to ¥2,000,000')}</Option>
                  </Select>
                </Col>
                <Col xs={24} sm={12} md={4}>
                  <InputNumber
                    placeholder={translate('placeholders.minArea', 'Min Area')}
                    addonAfter={translate('units.sqm', 'sqm')}
                    style={{ width: '100%' }}
                    min={0}
                    value={featuredFilters.minArea}
                    onChange={(value) => setFeaturedFilters({ ...featuredFilters, minArea: value || undefined })}
                  />
                </Col>
                <Col xs={24} sm={12} md={4}>
                  <InputNumber
                    placeholder={translate('placeholders.maxArea', 'Max Area')}
                    addonAfter={translate('units.sqm', 'sqm')}
                    style={{ width: '100%' }}
                    min={0}
                    value={featuredFilters.maxArea}
                    onChange={(value) => setFeaturedFilters({ ...featuredFilters, maxArea: value || undefined })}
                  />
                </Col>
                <Col xs={24} sm={12} md={4}>
                  <Select
                    placeholder={translate('placeholders.bedrooms', 'Bedrooms')}
                    style={{ width: '100%' }}
                    allowClear
                    value={featuredFilters.bedrooms}
                    onChange={(value) => setFeaturedFilters({ ...featuredFilters, bedrooms: value ? Number(value) : undefined })}
                  >
                    <Option value="1">{translate('formOptions.bedrooms.1', '1 Bedroom')}</Option>
                    <Option value="2">{translate('formOptions.bedrooms.2', '2 Bedrooms')}</Option>
                    <Option value="3">{translate('formOptions.bedrooms.3', '3 Bedrooms')}</Option>
                    <Option value="4">{translate('formOptions.bedrooms.4', '4 Bedrooms')}</Option>
                    <Option value="5">{translate('formOptions.bedrooms.5', '5+ Bedrooms')}</Option>
                  </Select>
                </Col>
              </Row>

              {/* Third Row - Advanced Features */}
              <Row gutter={[12, 12]} style={{ marginBottom: '24px' }}>
                <Col xs={24} sm={12} md={6}>
                  <Select
                    placeholder={translate('placeholders.floorLevel', 'Floor Level')}
                    style={{ width: '100%' }}
                    allowClear
                    value={featuredFilters.floorLevel}
                    onChange={(value) => setFeaturedFilters({ ...featuredFilters, floorLevel: value || undefined })}
                  >
                    <Option value="ground">{translate('formOptions.floorLevels.ground', 'Ground Floor')}</Option>
                    <Option value="low">{translate('formOptions.floorLevels.low', 'Low Floor')}</Option>
                    <Option value="mid">{translate('formOptions.floorLevels.mid', 'Mid Floor')}</Option>
                    <Option value="high">{translate('formOptions.floorLevels.high', 'High Floor')}</Option>
                    <Option value="penthouse">{translate('formOptions.floorLevels.penthouse', 'Penthouse')}</Option>
                  </Select>
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Select
                    placeholder={translate('placeholders.parking', 'Parking')}
                    style={{ width: '100%' }}
                    allowClear
                    value={featuredFilters.parking}
                    onChange={(value) => setFeaturedFilters({ ...featuredFilters, parking: value || undefined })}
                  >
                    <Option value="available">{translate('formOptions.parking.available', 'Available')}</Option>
                    <Option value="not-available">{translate('formOptions.parking.notAvailable', 'Not Available')}</Option>
                  </Select>
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Select
                    placeholder={translate('placeholders.furnishing', 'Furnishing')}
                    style={{ width: '100%' }}
                    allowClear
                    value={featuredFilters.furnishing}
                    onChange={(value) => setFeaturedFilters({ ...featuredFilters, furnishing: value || undefined })}
                  >
                    <Option value="furnished">{translate('formOptions.furnishing.furnished', 'Furnished')}</Option>
                    <Option value="semi-furnished">{translate('formOptions.furnishing.semiFurnished', 'Semi-Furnished')}</Option>
                    <Option value="unfurnished">{translate('formOptions.furnishing.unfurnished', 'Unfurnished')}</Option>
                    <Option value="partially">{translate('formOptions.furnishing.semiFurnished', 'Partially Furnished')}</Option>
                  </Select>
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Select
                    placeholder={translate('placeholders.petPolicy', 'Pet Policy')}
                    style={{ width: '100%' }}
                    allowClear
                    value={featuredFilters.petPolicy}
                    onChange={(value) => setFeaturedFilters({ ...featuredFilters, petPolicy: value || undefined })}
                  >
                    <Option value="allowed">{translate('formOptions.petPolicy.allowed', 'Allowed')}</Option>
                    <Option value="cats-only">{translate('formOptions.petPolicy.catsOnly', 'Cats Only')}</Option>
                    <Option value="dogs-only">{translate('formOptions.petPolicy.dogsOnly', 'Dogs Only')}</Option>
                    <Option value="not-allowed">{translate('formOptions.petPolicy.notAllowed', 'Not Allowed')}</Option>
                  </Select>
                </Col>
              </Row>

              {/* Fourth Row - Amenities */}
              <Row gutter={[12, 12]} style={{ marginBottom: '24px' }}>
                <Col xs={24} sm={12} md={8}>
                  <div style={{ marginBottom: '12px' }}>
                    <Text strong style={{ fontSize: '14px', color: '#333' }}>{translate('formOptions.amenities.essential', 'Essential')}</Text>
            </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    <Checkbox 
                      checked={featuredFilters.amenities.includes('airConditioning')}
                      onChange={(e) => {
                        const amenities = e.target.checked 
                          ? [...featuredFilters.amenities, 'airConditioning']
                          : featuredFilters.amenities.filter(a => a !== 'airConditioning');
                        setFeaturedFilters({ ...featuredFilters, amenities });
                      }}
                    >{translate('formOptions.amenities.airConditioning', 'Air Conditioning')}</Checkbox>
                    <Checkbox 
                      checked={featuredFilters.amenities.includes('heating')}
                      onChange={(e) => {
                        const amenities = e.target.checked 
                          ? [...featuredFilters.amenities, 'heating']
                          : featuredFilters.amenities.filter(a => a !== 'heating');
                        setFeaturedFilters({ ...featuredFilters, amenities });
                      }}
                    >{translate('formOptions.amenities.heating', 'Heating')}</Checkbox>
                    <Checkbox 
                      checked={featuredFilters.amenities.includes('wifi')}
                      onChange={(e) => {
                        const amenities = e.target.checked 
                          ? [...featuredFilters.amenities, 'wifi']
                          : featuredFilters.amenities.filter(a => a !== 'wifi');
                        setFeaturedFilters({ ...featuredFilters, amenities });
                      }}
                    >{translate('formOptions.amenities.wifi', 'WiFi')}</Checkbox>
                    <Checkbox 
                      checked={featuredFilters.amenities.includes('balcony')}
                      onChange={(e) => {
                        const amenities = e.target.checked 
                          ? [...featuredFilters.amenities, 'balcony']
                          : featuredFilters.amenities.filter(a => a !== 'balcony');
                        setFeaturedFilters({ ...featuredFilters, amenities });
                      }}
                    >{translate('formOptions.amenities.balcony', 'Balcony')}</Checkbox>
                    <Checkbox 
                      checked={featuredFilters.amenities.includes('elevator')}
                      onChange={(e) => {
                        const amenities = e.target.checked 
                          ? [...featuredFilters.amenities, 'elevator']
                          : featuredFilters.amenities.filter(a => a !== 'elevator');
                        setFeaturedFilters({ ...featuredFilters, amenities });
                      }}
                    >{translate('formOptions.amenities.elevator', 'Elevator')}</Checkbox>
                    <Checkbox 
                      checked={featuredFilters.amenities.includes('securitySystem')}
                      onChange={(e) => {
                        const amenities = e.target.checked 
                          ? [...featuredFilters.amenities, 'securitySystem']
                          : featuredFilters.amenities.filter(a => a !== 'securitySystem');
                        setFeaturedFilters({ ...featuredFilters, amenities });
                      }}
                    >{translate('formOptions.amenities.securitySystem', 'Security System')}</Checkbox>
                  </div>
                </Col>
                <Col xs={24} sm={12} md={8}>
                  <div style={{ marginBottom: '12px' }}>
                    <Text strong style={{ fontSize: '14px', color: '#333' }}>{translate('formOptions.amenities.kitchenAppliances', 'Kitchen Appliances')}</Text>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    <Checkbox 
                      checked={featuredFilters.amenities.includes('refrigerator')}
                      onChange={(e) => {
                        const amenities = e.target.checked 
                          ? [...featuredFilters.amenities, 'refrigerator']
                          : featuredFilters.amenities.filter(a => a !== 'refrigerator');
                        setFeaturedFilters({ ...featuredFilters, amenities });
                      }}
                    >{translate('formOptions.amenities.refrigerator', 'Refrigerator')}</Checkbox>
                    <Checkbox 
                      checked={featuredFilters.amenities.includes('microwave')}
                      onChange={(e) => {
                        const amenities = e.target.checked 
                          ? [...featuredFilters.amenities, 'microwave']
                          : featuredFilters.amenities.filter(a => a !== 'microwave');
                        setFeaturedFilters({ ...featuredFilters, amenities });
                      }}
                    >{translate('formOptions.amenities.microwave', 'Microwave')}</Checkbox>
                    <Checkbox 
                      checked={featuredFilters.amenities.includes('dishwasher')}
                      onChange={(e) => {
                        const amenities = e.target.checked 
                          ? [...featuredFilters.amenities, 'dishwasher']
                          : featuredFilters.amenities.filter(a => a !== 'dishwasher');
                        setFeaturedFilters({ ...featuredFilters, amenities });
                      }}
                    >{translate('formOptions.amenities.dishwasher', 'Dishwasher')}</Checkbox>
                    <Checkbox 
                      checked={featuredFilters.amenities.includes('oven')}
                      onChange={(e) => {
                        const amenities = e.target.checked 
                          ? [...featuredFilters.amenities, 'oven']
                          : featuredFilters.amenities.filter(a => a !== 'oven');
                        setFeaturedFilters({ ...featuredFilters, amenities });
                      }}
                    >{translate('formOptions.amenities.oven', 'Oven')}</Checkbox>
                    <Checkbox 
                      checked={featuredFilters.amenities.includes('washingMachine')}
                      onChange={(e) => {
                        const amenities = e.target.checked 
                          ? [...featuredFilters.amenities, 'washingMachine']
                          : featuredFilters.amenities.filter(a => a !== 'washingMachine');
                        setFeaturedFilters({ ...featuredFilters, amenities });
                      }}
                    >{translate('formOptions.amenities.washingMachine', 'Washing Machine')}</Checkbox>
                    <Checkbox 
                      checked={featuredFilters.amenities.includes('dryer')}
                      onChange={(e) => {
                        const amenities = e.target.checked 
                          ? [...featuredFilters.amenities, 'dryer']
                          : featuredFilters.amenities.filter(a => a !== 'dryer');
                        setFeaturedFilters({ ...featuredFilters, amenities });
                      }}
                    >{translate('formOptions.amenities.dryer', 'Dryer')}</Checkbox>
                  </div>
                </Col>
                <Col xs={24} sm={12} md={8}>
                  <div style={{ marginBottom: '12px' }}>
                    <Text strong style={{ fontSize: '14px', color: '#333' }}>{translate('formOptions.amenities.luxuryFeatures', 'Luxury Features')}</Text>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    <Checkbox 
                      checked={featuredFilters.amenities.includes('pool')}
                      onChange={(e) => {
                        const amenities = e.target.checked 
                          ? [...featuredFilters.amenities, 'pool']
                          : featuredFilters.amenities.filter(a => a !== 'pool');
                        setFeaturedFilters({ ...featuredFilters, amenities });
                      }}
                    >{translate('formOptions.amenities.pool', 'Pool')}</Checkbox>
                    <Checkbox 
                      checked={featuredFilters.amenities.includes('gym')}
                      onChange={(e) => {
                        const amenities = e.target.checked 
                          ? [...featuredFilters.amenities, 'gym']
                          : featuredFilters.amenities.filter(a => a !== 'gym');
                        setFeaturedFilters({ ...featuredFilters, amenities });
                      }}
                    >{translate('formOptions.amenities.gym', 'Gym')}</Checkbox>
                    <Checkbox 
                      checked={featuredFilters.amenities.includes('sauna')}
                      onChange={(e) => {
                        const amenities = e.target.checked 
                          ? [...featuredFilters.amenities, 'sauna']
                          : featuredFilters.amenities.filter(a => a !== 'sauna');
                        setFeaturedFilters({ ...featuredFilters, amenities });
                      }}
                    >{translate('formOptions.amenities.sauna', 'Sauna')}</Checkbox>
                    <Checkbox 
                      checked={featuredFilters.amenities.includes('garden')}
                      onChange={(e) => {
                        const amenities = e.target.checked 
                          ? [...featuredFilters.amenities, 'garden']
                          : featuredFilters.amenities.filter(a => a !== 'garden');
                        setFeaturedFilters({ ...featuredFilters, amenities });
                      }}
                    >{translate('formOptions.amenities.garden', 'Garden')}</Checkbox>
                    <Checkbox 
                      checked={featuredFilters.amenities.includes('concierge')}
                      onChange={(e) => {
                        const amenities = e.target.checked 
                          ? [...featuredFilters.amenities, 'concierge']
                          : featuredFilters.amenities.filter(a => a !== 'concierge');
                        setFeaturedFilters({ ...featuredFilters, amenities });
                      }}
                    >{translate('formOptions.amenities.concierge', 'Concierge')}</Checkbox>
                    <Checkbox 
                      checked={featuredFilters.amenities.includes('doorman')}
                      onChange={(e) => {
                        const amenities = e.target.checked 
                          ? [...featuredFilters.amenities, 'doorman']
                          : featuredFilters.amenities.filter(a => a !== 'doorman');
                        setFeaturedFilters({ ...featuredFilters, amenities });
                      }}
                    >{translate('formOptions.amenities.doorman', 'Doorman')}</Checkbox>
                  </div>
                </Col>
              </Row>

              {/* Fifth Row - Additional Filters */}
              <Row gutter={[12, 12]} style={{ marginBottom: '24px' }}>
                <Col xs={24} sm={12} md={6}>
                  <Select
                    placeholder={translate('placeholders.visaTypes', 'Visa Types')}
                    style={{ width: '100%' }}
                    allowClear
                    mode="multiple"
                    value={featuredFilters.visaTypes}
                    onChange={(value) => setFeaturedFilters({ ...featuredFilters, visaTypes: value || [] })}
                  >
                    <Option value="all">{translate('formOptions.visaTypes.all', 'All')}</Option>
                    <Option value="student">{translate('formOptions.visaTypes.student', 'Student')}</Option>
                    <Option value="work">{translate('formOptions.visaTypes.work', 'Work')}</Option>
                    <Option value="tourist">{translate('formOptions.visaTypes.tourist', 'Tourist')}</Option>
                    <Option value="permanent">{translate('formOptions.visaTypes.permanent', 'Permanent')}</Option>
                  </Select>
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Select
                    placeholder={translate('placeholders.distanceToStation', 'Distance to Station')}
                    style={{ width: '100%' }}
                    allowClear
                    value={featuredFilters.distanceToStation}
                    onChange={(value) => setFeaturedFilters({ ...featuredFilters, distanceToStation: value || undefined })}
                  >
                    <Option value="0-5">{translate('formOptions.distanceToStation.0to5', '0-5 minutes')}</Option>
                    <Option value="5-10">{translate('formOptions.distanceToStation.5to10', '5-10 minutes')}</Option>
                    <Option value="10-15">{translate('formOptions.distanceToStation.10to15', '10-15 minutes')}</Option>
                    <Option value="15-20">{translate('formOptions.distanceToStation.15to20', '15-20 minutes')}</Option>
                    <Option value="20+">{translate('formOptions.distanceToStation.20plus', '20+ minutes')}</Option>
                  </Select>
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Select
                    placeholder={translate('placeholders.buildingAge', 'Building Age')}
                    style={{ width: '100%' }}
                    allowClear
                    value={featuredFilters.buildingAge}
                    onChange={(value) => setFeaturedFilters({ ...featuredFilters, buildingAge: value || undefined })}
                  >
                    <Option value="0-5">{translate('formOptions.buildingAge.0to5', '0-5 years')}</Option>
                    <Option value="5-10">{translate('formOptions.buildingAge.5to10', '5-10 years')}</Option>
                    <Option value="10-20">{translate('formOptions.buildingAge.10to20', '10-20 years')}</Option>
                    <Option value="20-30">{translate('formOptions.buildingAge.20to30', '20-30 years')}</Option>
                    <Option value="30+">{translate('formOptions.buildingAge.30plus', '30+ years')}</Option>
                  </Select>
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Select
                    placeholder={translate('placeholders.viewType', 'View Type')}
                    style={{ width: '100%' }}
                    allowClear
                    value={featuredFilters.viewType}
                    onChange={(value) => setFeaturedFilters({ ...featuredFilters, viewType: value || undefined })}
                  >
                    <Option value="city">{translate('formOptions.viewType.city', 'City View')}</Option>
                    <Option value="ocean">{translate('formOptions.viewType.ocean', 'Ocean View')}</Option>
                    <Option value="mountain">{translate('formOptions.viewType.mountain', 'Mountain View')}</Option>
                    <Option value="garden">{translate('formOptions.viewType.garden', 'Garden View')}</Option>
                    <Option value="street">{translate('formOptions.viewType.park', 'Park View')}</Option>
                  </Select>
                </Col>
              </Row>

              {/* Search Button - Creative Design */}
              <div style={{ 
                textAlign: 'center',
                marginTop: isMobile ? 20 : 28,
                paddingTop: isMobile ? 20 : 28,
                borderTop: '2px solid rgba(220, 38, 38, 0.1)'
              }}>
                <Button
                  type="default"
                  icon={<SearchOutlined />}
                  size="large"
                  style={{ 
                    background: 'linear-gradient(135deg, #ffffff 0%, #fef2f2 100%)',
                    color: '#000000',
                    border: '2px solid #dc2626',
                    borderRadius: isMobile ? '12px' : '16px',
                    padding: isMobile ? '0 24px' : '0 40px',
                    height: isMobile ? '44px' : '52px',
                    fontSize: isMobile ? '15px' : '17px',
                    fontWeight: 700,
                    boxShadow: '0 4px 16px rgba(220, 38, 38, 0.3), 0 2px 8px rgba(220, 38, 38, 0.2)',
                    transition: 'all 0.3s ease',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 6px 20px rgba(220, 38, 38, 0.4), 0 4px 12px rgba(220, 38, 38, 0.3)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 4px 16px rgba(220, 38, 38, 0.3), 0 2px 8px rgba(220, 38, 38, 0.2)';
                  }}
                >
                  {translate('featuredProperties.searchButton', 'Search Properties')}
                </Button>
              </div>
            </div>

            
            {loading ? (
              <div style={{ textAlign: 'center', padding: isMobile ? '32px' : '60px' }}>
                <Spin size={isMobile ? 'default' : 'large'} />
                <div style={{ marginTop: isMobile ? 12 : 16 }}>
                  <Text type="secondary" style={{ fontSize: isMobile ? '14px' : '16px' }}>
                    {translate('featuredProperties.loading', 'Loading properties...')}
                  </Text>
                </div>
              </div>
            ) : featuredProperties.length > 0 ? (
              <Row gutter={isMobile ? [12, 12] : [16, 16]}>
                {featuredProperties.map(property => (
                  <Col xs={24} sm={12} md={6} lg={6} xl={6} key={property.id}>
                    <PropertyCard property={property} compact featured={true} />
                  </Col>
                ))}
              </Row>
            ) : (
              <div style={{ textAlign: 'center', padding: isMobile ? '20px' : '40px' }}>
                <Text type="secondary" style={{ fontSize: isMobile ? '14px' : '16px' }}>
                  {translate('featuredProperties.noProperties', 'No properties found')}
                </Text>
                <div style={{ marginTop: isMobile ? 12 : 16 }}>
                  <Button 
                    type="default" 
                    onClick={() => navigate('/properties')}
                    style={{
                      background: '#ffffff',
                      color: '#000000',
                      border: '1px solid #dc2626',
                      borderRadius: isMobile ? '6px' : '8px',
                      fontSize: isMobile ? '14px' : '16px',
                      height: isMobile ? '36px' : '40px',
                      boxShadow: '0 0 10px rgba(220, 38, 38, 0.5), 0 0 20px rgba(220, 38, 38, 0.3)'
                    }}
                  >
                    {translate('featuredProperties.browseAll', 'Browse All Properties')}
                  </Button>
                </div>
              </div>
            )}
            
            {featuredProperties.length > 0 && (
              <div style={{ textAlign: 'center', marginTop: isMobile ? 20 : 40 }}>
                <Button 
                  type="default" 
                  size={isMobile ? 'middle' : 'large'} 
                  onClick={() => navigate('/properties')}
                  style={{
                    background: '#ffffff',
                    color: '#000000',
                    border: '1px solid #dc2626',
                    borderRadius: isMobile ? '8px' : '8px',
                    padding: isMobile ? '8px 20px' : '12px 32px',
                    fontSize: isMobile ? '14px' : '16px',
                    height: isMobile ? '40px' : '48px',
                    boxShadow: '0 0 10px rgba(220, 38, 38, 0.5), 0 0 20px rgba(220, 38, 38, 0.3)'
                  }}
                >
                  {translate('featuredProperties.viewAll', 'View All Properties')}
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Featured Furniture Section */}
        {furniture.length > 0 && (
          <div className="featured-furniture-section" style={{ 
            padding: isMobile ? '60px 0' : '100px 0', 
            background: `linear-gradient(rgba(255, 255, 255, 0.85), rgba(255, 255, 255, 0.85)), url('/home-2486092_1280.jpg')`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            backgroundAttachment: 'fixed',
            position: 'relative',
            overflow: 'hidden'
          }}>
            {/* Decorative Background Elements */}
            <div style={{
              position: 'absolute',
              top: '-80px',
              left: '-80px',
              width: '300px',
              height: '300px',
              background: 'radial-gradient(circle, rgba(220, 38, 38, 0.08) 0%, transparent 70%)',
              borderRadius: '50%',
              zIndex: 0
            }} />
            <div style={{
              position: 'absolute',
              bottom: '-120px',
              right: '-120px',
              width: '400px',
              height: '400px',
              background: 'radial-gradient(circle, rgba(220, 38, 38, 0.06) 0%, transparent 70%)',
              borderRadius: '50%',
              zIndex: 0
            }} />

            <div className="container" style={{ 
              maxWidth: '1200px', 
              margin: '0 auto', 
              padding: isMobile ? '0 16px' : '0 24px',
              position: 'relative',
              zIndex: 1
            }}>
              {/* Creative Header Section */}
              <div style={{
                textAlign: 'center',
                marginBottom: isMobile ? 32 : 60,
                position: 'relative'
              }}>
                {/* Main Title with Gradient */}
                <Title level={isMobile ? 3 : 1} style={{ 
                  marginBottom: isMobile ? 8 : 16,
                  fontSize: isMobile ? '1.8rem' : '3rem',
                  fontWeight: 800,
                  background: 'linear-gradient(135deg, #dc2626 0%, #ef4444 50%, #dc2626 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                  lineHeight: 1.2,
                  letterSpacing: '-0.5px',
                  position: 'relative',
                  display: 'inline-block'
                }}>
                  {translate('furniture.title', 'Furniture')}
                  {/* Decorative Underline */}
                  <div style={{
                    position: 'absolute',
                    bottom: '-8px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    width: '80px',
                    height: '4px',
                    background: 'linear-gradient(90deg, transparent 0%, #dc2626 50%, transparent 100%)',
                    borderRadius: '2px'
                  }} />
                </Title>
                
                {/* Subtitle with Icon */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '12px',
                  marginTop: isMobile ? 16 : 24
                }}>
                  <div style={{
                    width: '2px',
                    height: '40px',
                    background: 'linear-gradient(180deg, transparent 0%, #dc2626 50%, transparent 100%)'
                  }} />
                  <Paragraph style={{ 
                    margin: 0,
                    color: '#666',
                    fontSize: isMobile ? '14px' : '18px',
                    fontWeight: 400,
                    maxWidth: '600px',
                    lineHeight: 1.6
                  }}>
                    {translate('furniture.subtitle', 'Discover premium furniture for your home')}
                  </Paragraph>
                  <div style={{
                    width: '2px',
                    height: '40px',
                    background: 'linear-gradient(180deg, transparent 0%, #dc2626 50%, transparent 100%)'
                  }} />
                </div>
              </div>

              {furnitureLoading ? (
                <div style={{ textAlign: 'center', padding: '60px 0' }}>
                  <Spin size="large" />
                  <div style={{ marginTop: '16px' }}>
                    <Text type="secondary">{translate('furniture.loading', 'Loading furniture...')}</Text>
                  </div>
                </div>
              ) : (
                <>
                  <div style={{
                    position: 'relative',
                    marginTop: isMobile ? 24 : 40
                  }}>
                    <Row gutter={isMobile ? [16, 20] : [20, 28]}>
                      {furniture.slice(0, 8).map((product, index) => (
                        <Col xs={24} sm={12} md={6} lg={6} xl={6} key={product._id}>
                          <div style={{
                            position: 'relative',
                            height: '100%',
                            transition: 'transform 0.3s ease',
                            transform: `translateY(${index % 2 === 0 ? '0' : '10px'})`
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.transform = 'translateY(-8px)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.transform = `translateY(${index % 2 === 0 ? '0' : '10px'})`;
                          }}
                          >
                          <Card
                          hoverable
                          style={{ 
                            borderRadius: '12px',
                            overflow: 'hidden',
                            height: '100%',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                            border: 'none'
                          }}
                          cover={
                            <div style={{ position: 'relative', height: '150px', overflow: 'hidden' }}>
                              <img
                                alt={product.name}
                                src={product.thumbnail}
                                style={{
                                  width: '100%',
                                  height: '100%',
                                  objectFit: 'cover'
                                }}
                              />
                              {/* Status badges */}
                              <div style={{ position: 'absolute', top: '6px', left: '6px' }}>
                                {product.isNewProduct && (
                                  <Tag color="green" style={{ margin: '0 0 3px 0', display: 'block', fontSize: '10px', padding: '2px 6px' }}>
                                    {translate('furniture.new', 'New')}
                                  </Tag>
                                )}
                                {product.isFeatured && (
                                  <Tag color="gold" style={{ margin: '0 0 3px 0', display: 'block', fontSize: '10px', padding: '2px 6px' }}>
                                    {translate('furniture.featured', 'Featured')}
                                  </Tag>
                                )}
                                {product.isBestSeller && (
                                  <Tag color="red" style={{ margin: 0, display: 'block', fontSize: '10px', padding: '2px 6px' }}>
                                    {translate('furniture.bestSeller', 'Best Seller')}
                                  </Tag>
                                )}
                              </div>
                            </div>
                          }
                          styles={{
                            body: {
                              padding: '12px'
                            }
                          }}
                        >
                          <div style={{ marginBottom: '6px' }}>
                            <Tag color="blue" style={{ fontSize: '9px', padding: '1px 6px' }}>
                              {translate(`furniture.categories.${product.category.toLowerCase()}`, product.category.toUpperCase())}
                            </Tag>
                          </div>
                          
                          <Title level={5} style={{ 
                            margin: '0 0 6px 0', 
                            fontSize: isMobile ? '13px' : '14px',
                            height: '36px',
                            overflow: 'hidden',
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            lineHeight: '1.3'
                          }}>
                            {product.name}
                          </Title>
                          
                          <div style={{ marginBottom: '8px' }}>
                            <Space align="center">
                              <Rate disabled value={product.rating} style={{ fontSize: isMobile ? '11px' : '12px' }} />
                              <Text type="secondary" style={{ fontSize: isMobile ? '10px' : '11px' }}>
                                ({product.reviewCount})
                              </Text>
                            </Space>
                          </div>
                          
                          <div style={{ marginBottom: '8px' }}>
                            <Text strong style={{ fontSize: isMobile ? '15px' : '16px', color: '#ff6b35' }}>
                                ¥{product.price.toLocaleString()}
                              </Text>
                          </div>

                          <div style={{ marginBottom: '10px' }}>
                            <Space>
                              <Avatar size="small" icon={<UserOutlined />} style={{ width: '20px', height: '20px', fontSize: '10px' }} />
                              <Text type="secondary" style={{ fontSize: isMobile ? '10px' : '11px' }}>
                                {product.vendor?.companyName}
                              </Text>
                            </Space>
                          </div>
                          
                          <div style={{ 
                            display: 'flex', 
                            gap: '8px',
                            marginTop: '8px'
                          }}>
                            <Button
                              type="default"
                              size="small"
                              onClick={() => navigate(`/furniture/${product._id}`)}
                              style={{ 
                                flex: 1,
                                borderRadius: '6px',
                                background: '#ffffff',
                                color: '#000000',
                                border: '1px solid #dc2626',
                                height: isMobile ? '32px' : '34px',
                                fontSize: isMobile ? '12px' : '13px',
                                boxShadow: '0 0 10px rgba(220, 38, 38, 0.5), 0 0 20px rgba(220, 38, 38, 0.3)'
                              }}
                            >
                              {translate('furniture.viewDetails', 'View Details')}
                            </Button>
                            <Button
                              type="default"
                              size="small"
                              onClick={() => navigate(`/furniture/${product._id}`)}
                              style={{ 
                                flex: 1,
                                borderRadius: '6px',
                                background: 'linear-gradient(135deg, #dc2626 0%, #ef4444 100%)',
                                color: '#ffffff',
                                border: 'none',
                                height: isMobile ? '32px' : '34px',
                                fontSize: isMobile ? '12px' : '13px',
                                fontWeight: 600
                              }}
                            >
                              {translate('furniture.button', 'Buy Now')}
                            </Button>
                          </div>
                        </Card>
                        </div>
                      </Col>
                    ))}
                  </Row>
                  </div>

                  <div style={{ 
                    textAlign: 'center', 
                    marginTop: isMobile ? 32 : 60,
                    position: 'relative'
                  }}>
                    {/* Decorative Line */}
                    <div style={{
                      position: 'absolute',
                      top: '50%',
                      left: 0,
                      right: 0,
                      height: '1px',
                      background: 'linear-gradient(90deg, transparent 0%, rgba(220, 38, 38, 0.2) 20%, rgba(220, 38, 38, 0.2) 80%, transparent 100%)',
                      zIndex: 0
                    }} />
                    <Button
                      type="default"
                      size={isMobile ? 'middle' : 'large'}
                      onClick={() => navigate('/furniture')}
                      style={{
                        background: '#ffffff',
                        color: '#000000',
                        border: '1px solid #dc2626',
                        borderRadius: '8px',
                        padding: '0 32px',
                        height: '48px',
                        fontSize: '16px',
                        fontWeight: 'bold',
                        boxShadow: '0 0 10px rgba(220, 38, 38, 0.5), 0 0 20px rgba(220, 38, 38, 0.3)'
                      }}
                    >
                      {translate('furniture.viewAll', 'View All Furniture')}
                    </Button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* Buy, Rent, Sell Section */}
        <div className="buy-rent-sell-section" style={{ 
          padding: isMobile ? '60px 0' : '100px 0', 
          background: '#f8f9fa' 
        }}>
          <div className="container" style={{ 
            maxWidth: '1200px', 
            margin: '0 auto', 
            padding: isMobile ? '0 12px' : '0 16px' 
          }}>
            <Title level={2} style={{ 
              textAlign: 'center', 
              marginBottom: '8px',
              fontSize: isMobile ? '1.8rem' : '2.5rem',
              fontWeight: 'bold',
              color: '#1f2937'
            }}>
              {translate('services.title', 'Our Services')}
            </Title>
            <Paragraph style={{ 
                  textAlign: 'center', 
              color: '#6b7280',
              fontSize: isMobile ? '16px' : '18px',
              maxWidth: '800px',
              margin: '0 auto 60px auto'
            }}>
              {translate('services.subtitle', 'Comprehensive real estate solutions for all your needs')}
            </Paragraph>

            <Row gutter={isMobile ? [16, 24] : [32, 32]}>
              {/* Buy a home */}
              <Col xs={24} md={8}>
                <Card 
                  hoverable
                  onClick={() => navigate('/buy-home')}
                  style={{ 
                  borderRadius: '16px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                    border: 'none',
                    height: '100%',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    cursor: 'pointer'
                  }}
                  cover={
                    <div style={{ 
                      height: 200, 
                      background: 'linear-gradient(rgba(0,0,0,0.3), rgba(0,0,0,0.3)), url("https://images.unsplash.com/photo-1560518883-ce09059eeffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80")',
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      position: 'relative'
                    }}>
                      <div style={{
                        position: 'absolute',
                        top: 16,
                        left: 16,
                        background: '#ef4444',
                        color: 'white',
                        padding: '8px 16px',
                        borderRadius: '8px',
                        fontSize: '14px',
                        fontWeight: 'bold'
                      }}>
                        {translate('services.buy.badge', 'Buy')}
                      </div>
                    </div>
                  }
                  styles={{
                    body: {
                      padding: '24px',
                      display: 'flex',
                      flexDirection: 'column',
                      flex: 1
                    }
                  }}
                >
                  <Title level={3} style={{ 
                    marginBottom: '12px',
                    fontSize: isMobile ? '1.2rem' : '1.5rem',
                    color: '#1f2937'
                  }}>
                    {translate('services.buy.title', 'Buy a Home')}
                  </Title>
                  <Paragraph style={{ 
                    color: '#6b7280',
                    marginBottom: '24px',
                    lineHeight: 1.6,
                    flex: 1
                  }}>
                    {translate('services.buy.description', 'Find your dream home with our expert guidance and extensive property listings.')}
                  </Paragraph>
                  <Button 
                    type="primary" 
                    size="large"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate('/buy-home');
                    }}
                    style={{
                      background: 'linear-gradient(135deg, #1890ff 0%, #0050b3 100%)',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '8px',
                      fontWeight: 600,
                      marginTop: 'auto',
                      boxShadow: '0 4px 12px rgba(24, 144, 255, 0.3)'
                    }}
                  >
                    {translate('services.buy.button', 'Buy Now')}
                  </Button>
                </Card>
              </Col>

              {/* Rent a home */}
              <Col xs={24} md={8}>
                <Card 
                  hoverable
                  style={{ 
                  borderRadius: '16px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                    border: 'none',
                    height: '100%',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column'
                  }}
                  cover={
                    <div style={{ 
                      height: 200, 
                      background: 'linear-gradient(rgba(0,0,0,0.3), rgba(0,0,0,0.3)), url("https://images.unsplash.com/photo-1502005229762-cf1b2da7c5d6?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80")',
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      position: 'relative'
                    }}>
                      <div style={{
                        position: 'absolute',
                        top: 16,
                        left: 16,
                        background: '#10b981',
                        color: 'white',
                        padding: '8px 16px',
                        borderRadius: '8px',
                        fontSize: '14px',
                        fontWeight: 'bold'
                      }}>
                        {translate('services.rent.badge', 'Rent')}
                      </div>
                    </div>
                  }
                  styles={{
                    body: {
                      padding: '24px',
                      display: 'flex',
                      flexDirection: 'column',
                      flex: 1
                    }
                  }}
                >
                  <Title level={3} style={{ 
                    marginBottom: '12px',
                    fontSize: isMobile ? '1.2rem' : '1.5rem',
                    color: '#1f2937'
                  }}>
                    {translate('services.rent.title', 'Rent a Home')}
                  </Title>
                  <Paragraph style={{ 
                    color: '#6b7280',
                    marginBottom: '24px',
                    lineHeight: 1.6,
                    flex: 1
                  }}>
                    {translate('services.rent.description', 'Discover rental properties that match your lifestyle and budget.')}
                  </Paragraph>
                  <Button 
                    type="primary" 
                    size="large"
                    onClick={() => navigate('/properties?type=rent')}
                    style={{
                      background: 'linear-gradient(135deg, #52c41a 0%, #389e0d 100%)',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '8px',
                      fontWeight: 600,
                      marginTop: 'auto',
                      boxShadow: '0 4px 12px rgba(82, 196, 26, 0.3)'
                    }}
                  >
                    {translate('services.rent.button', 'Rent Now')}
                  </Button>
                </Card>
              </Col>

              {/* Sell a home */}
              <Col xs={24} md={8}>
                <Card 
                  hoverable
                  style={{ 
                  borderRadius: '16px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                    border: 'none',
                    height: '100%',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column'
                  }}
                  cover={
                    <div style={{ 
                      height: 200, 
                      background: 'linear-gradient(rgba(0,0,0,0.3), rgba(0,0,0,0.3)), url("https://images.unsplash.com/photo-1582407947304-fd86f028f716?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80")',
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      position: 'relative'
                    }}>
                      <div style={{
                        position: 'absolute',
                        top: 16,
                        left: 16,
                        background: '#f59e0b',
                        color: 'white',
                        padding: '8px 16px',
                        borderRadius: '8px',
                        fontSize: '14px',
                        fontWeight: 'bold'
                      }}>
                        {translate('services.manage.badge', 'Manage')}
                      </div>
                    </div>
                  }
                  styles={{
                    body: {
                      padding: '24px',
                      display: 'flex',
                      flexDirection: 'column',
                      flex: 1
                    }
                  }}
                >
                  <Title level={3} style={{ 
                    marginBottom: '12px',
                    fontSize: isMobile ? '1.2rem' : '1.5rem',
                    color: '#1f2937'
                  }}>
                    {translate('services.manage.title', 'Manage Property')}
                  </Title>
                  <Paragraph style={{ 
                    color: '#6b7280',
                    marginBottom: '24px',
                    lineHeight: 1.6,
                    flex: 1
                  }}>
                    {translate('services.manage.description', 'Professional property management services to maximize your investment.')}
                  </Paragraph>
                  <Button 
                    type="primary" 
                    size="large"
                    onClick={() => navigate('/contact')}
                    style={{
                      background: 'linear-gradient(135deg, #faad14 0%, #d48806 100%)',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '8px',
                      fontWeight: 600,
                      marginTop: 'auto',
                      boxShadow: '0 4px 12px rgba(250, 173, 20, 0.3)'
                    }}
                  >
                    {translate('services.manage.button', 'Learn More')}
                  </Button>
                </Card>
              </Col>
            </Row>
          </div>
        </div>

        {/* Meet Our Real Estate Agents Section */}
        <div className="agents-section" style={{ 
          padding: isMobile ? '60px 0' : '100px 0', 
          background: 'linear-gradient(135deg, #1e3a8a 0%, #1e40af 100%)',
          color: 'white' 
        }}>
          <div className="container" style={{ 
            maxWidth: '1200px', 
            margin: '0 auto', 
            padding: isMobile ? '0 12px' : '0 16px' 
          }}>
            <Title level={2} style={{ 
              textAlign: 'center', 
              marginBottom: '8px',
              fontSize: isMobile ? '1.8rem' : '2.5rem',
              fontWeight: 'bold',
              color: 'white'
            }}>
              {translate('agents.title', 'Meet Our Real Estate Agents')}
            </Title>
            <Paragraph style={{ 
              textAlign: 'center', 
              marginBottom: isMobile ? 40 : 60,
              color: 'rgba(255,255,255,0.9)',
              fontSize: isMobile ? '16px' : '18px',
              maxWidth: '800px',
              margin: '0 auto 40px auto'
            }}>
              {translate('agents.subtitle', 'Our experienced agents are here to help you find your perfect property')}
            </Paragraph>

            {/* Agents Cards Container */}
            <Card style={{ 
              background: 'white',
              borderRadius: '16px',
              boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
              padding: isMobile ? '24px' : '40px'
            }}>
              <Row gutter={isMobile ? [16, 24] : [24, 24]}>
                {agentsData.map((agent) => (
                  <Col xs={24} sm={12} lg={6} key={agent.id} style={{ display: 'flex' }}>
                    <Card
                      hoverable
                      onClick={() => navigate(`/agent/${agent.profileId}`)}
                      style={{ 
                        textAlign: 'center',
                        borderRadius: '12px',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                        border: 'none',
                        transition: 'all 0.3s ease',
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        cursor: 'pointer'
                      }}
                      styles={{
                        body: {
                          padding: '20px',
                          display: 'flex',
                          flexDirection: 'column',
                          height: '100%'
                        }
                      }}
                    >
                      <Avatar 
                        size={isMobile ? 80 : 100}
                        src={agent.image}
                        style={{ margin: '0 auto 16px', display: 'block' }}
                      />
                      <Title level={4} style={{ 
                        color: '#1890ff', 
                        margin: '0 0 8px 0',
                        fontSize: isMobile ? '16px' : '18px',
                        fontWeight: 'bold'
                      }}>
                        {agent.name}
                  </Title>
                      <Text style={{ 
                        color: '#666', 
                        fontSize: isMobile ? '12px' : '14px',
                        display: 'block',
                        marginBottom: '12px'
                      }}>
                        {agent.title}, {agent.company}
                      </Text>
                  <Paragraph style={{ 
                        color: '#999', 
                        fontSize: isMobile ? '12px' : '14px',
                        textAlign: 'center',
                        margin: '0 0 16px 0',
                        lineHeight: 1.5,
                        flex: 1
                      }}>
                        {agent.description}
                  </Paragraph>
                      <Link to={`/agent/${agent.profileId}`} style={{ alignSelf: 'center' }}>
                        <Button 
                          type="link" 
                          style={{ 
                            color: '#dc2626', 
                            padding: 0,
                            fontSize: isMobile ? '12px' : '14px'
                          }}
                        >
                          {translate('agents.viewProfile', 'View Profile')}
                        </Button>
                      </Link>
                    </Card>
                  </Col>
                ))}
              </Row>
            </Card>
          </div>
        </div>

        {/* News From Our Blog Section */}
        <div className="blog-section" style={{ 
          padding: isMobile ? '60px 0' : '100px 0', 
          background: '#f8f9fa'
        }}>
          <div className="container" style={{ 
            maxWidth: '1200px', 
            margin: '0 auto', 
            padding: isMobile ? '0 12px' : '0 16px' 
          }}>
            <Title level={2} style={{ 
              textAlign: 'center', 
              marginBottom: '8px',
              fontSize: isMobile ? '1.8rem' : '2.5rem',
              fontWeight: 'bold',
              color: '#333'
            }}>
              {translate('blog.title', 'Latest News & Blog')}
            </Title>
            <Paragraph style={{ 
              textAlign: 'center', 
              marginBottom: isMobile ? 40 : 60,
              color: '#666',
              fontSize: isMobile ? '16px' : '18px',
              maxWidth: '600px',
              margin: '0 auto 40px auto'
            }}>
              {translate('blog.subtitle', 'Stay updated with the latest real estate news and insights')}
            </Paragraph>

            {blogLoading ? (
              <Row gutter={isMobile ? [16, 24] : [24, 24]} justify="center">
                <Col>
                  <Spin size="large" />
                </Col>
              </Row>
            ) : blogPosts.length > 0 ? (
              <Row gutter={isMobile ? [16, 24] : [24, 24]}>
                {blogPosts.map((post) => (
                  <Col xs={24} sm={12} lg={6} key={post._id}>
                    <Card 
                      style={{ 
                        height: '100%',
                        borderRadius: '12px',
                        boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                        overflow: 'hidden'
                      }}
                      cover={
                        <img 
                          alt={post.title}
                          src={post.image || 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=400'}
                          style={{ height: 200, objectFit: 'cover' }}
                        />
                      }
                    >
                      <div style={{ padding: '16px' }}>
                        <div style={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: '16px',
                          marginBottom: '12px',
                          fontSize: '12px',
                          color: '#999'
                        }}>
                          <Space>
                            <CalendarOutlined />
                            <span>{dayjs(post.publishDate).format('MMMM DD, YYYY')}</span>
                          </Space>
                          <Space>
                            <Tag color="blue">{post.category}</Tag>
                          </Space>
                        </div>
                        <Title level={4} style={{ 
                          margin: '0 0 12px 0',
                          fontSize: isMobile ? '14px' : '16px',
                          fontWeight: 'bold',
                          lineHeight: 1.4
                        }}>
                          {post.title}
                        </Title>
                        <Paragraph style={{ 
                          color: '#666',
                          fontSize: isMobile ? '12px' : '14px',
                          lineHeight: 1.5,
                          margin: '0 0 16px 0'
                        }}>
                          {post.excerpt}
                        </Paragraph>
                        <Button 
                          type="link" 
                          style={{ 
                            color: '#dc2626', 
                            padding: 0,
                            fontSize: isMobile ? '12px' : '14px',
                            marginBottom: '12px'
                          }}
                          onClick={() => navigate(`/blog/${post._id}`)}
                        >
                          {t('blog.readMore')}
                        </Button>
                        <div style={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: '6px',
                          fontSize: '12px',
                          color: '#999'
                        }}>
                          <UserOutlined />
                          <span>{t('blog.posts.by')} {post.author.name}</span>
                        </div>
                      </div>
                    </Card>
                  </Col>
                ))}
              </Row>
            ) : (
              <Row gutter={isMobile ? [16, 24] : [24, 24]} justify="center">
                <Col>
                  <Text type="secondary">{translate('blog.noPosts', 'No blog posts available')}</Text>
                </Col>
              </Row>
            )}
          </div>
        </div>





        {/* Testimonials Section */}
        <div className="testimonials-section" style={{ 
          padding: isMobile ? '40px 0' : '100px 0', 
          background: '#f8f9fa',
          position: 'relative'
        }}>
          <div className="container" style={{ 
            maxWidth: '1200px', 
            margin: '0 auto', 
            padding: isMobile ? '0 12px' : '0 24px' 
          }}>
            <div style={{ textAlign: 'center', marginBottom: isMobile ? 24 : 60 }}>
              <Title level={isMobile ? 3 : 2} style={{ 
                marginBottom: isMobile ? 8 : 16,
                fontSize: isMobile ? '1.5rem' : '2.5rem',
                fontWeight: 'bold',
                color: '#333'
              }}>
                {translate('testimonials.title', 'What Our Clients Say')}
              </Title>
              <Paragraph style={{ 
                fontSize: isMobile ? '13px' : '18px', 
                color: '#666',
                maxWidth: '600px',
                margin: '0 auto',
                lineHeight: 1.6
              }}>
                {translate('testimonials.subtitle', 'Read testimonials from our satisfied clients')}
              </Paragraph>
            </div>
            
            {testimonialsLoading ? (
              <Row gutter={isMobile ? [16, 16] : [32, 32]} justify="center">
                <Col>
                  <Spin size="large" />
                </Col>
              </Row>
            ) : testimonials.length > 0 ? (
              <Row gutter={isMobile ? [16, 16] : [32, 32]}>
                {testimonials.map((testimonial, index) => {
                  const colors = ['#dc2626', '#52c41a', '#ef4444'];
                  const color = colors[index % colors.length];
                  
                  return (
                    <Col xs={24} md={8} key={testimonial._id}>
                      <Card style={{ 
                        textAlign: 'left', 
                        borderRadius: isMobile ? '12px' : '16px', 
                        boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
                        border: 'none',
                        height: '100%',
                        background: 'white',
                        transition: 'all 0.3s ease',
                        cursor: 'pointer',
                        position: 'relative'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'translateY(-8px)';
                        e.currentTarget.style.boxShadow = '0 16px 48px rgba(0,0,0,0.12)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = '0 8px 32px rgba(0,0,0,0.08)';
                      }}>
                        <div style={{
                          position: 'absolute',
                          top: isMobile ? '12px' : '20px',
                          left: isMobile ? '12px' : '20px',
                          fontSize: isMobile ? '32px' : '48px',
                          color: color,
                          fontWeight: 'bold',
                          opacity: 0.3
                        }}>
                          "
                        </div>
                        <div style={{ padding: isMobile ? '40px 12px 12px 12px' : '60px 20px 20px 20px' }}>
                          <Paragraph style={{ 
                            fontSize: isMobile ? '13px' : '16px', 
                            lineHeight: 1.8, 
                            color: '#333',
                            marginBottom: isMobile ? 16 : 24,
                            textAlign: 'left'
                          }}>
                            {testimonial.text}
                          </Paragraph>
                          <div style={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            gap: isMobile ? '8px' : '12px'
                          }}>
                            <Avatar 
                              size={isMobile ? 36 : 48} 
                              src={testimonial.author.avatar || `https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&ix=${index}`}
                              style={{ border: `2px solid ${color}` }}
                            />
                            <div>
                              <Text strong style={{ fontSize: isMobile ? '13px' : '16px', color: '#333' }}>
                                {testimonial.author.name}
                              </Text>
                              <br />
                              <Text type="secondary" style={{ fontSize: isMobile ? '11px' : '14px' }}>
                                {testimonial.author.role}
                              </Text>
                            </div>
                          </div>
                        </div>
                      </Card>
                    </Col>
                  );
                })}
              </Row>
            ) : (
              <Row gutter={isMobile ? [16, 16] : [32, 32]} justify="center">
                <Col>
                  <Text type="secondary">{translate('testimonials.noTestimonials', 'No testimonials available')}</Text>
                </Col>
              </Row>
            )}
          </div>
        </div>


        {/* Apartment Layouts Section */}
        <div className="apartment-layouts-section" style={{ 
          padding: isMobile ? '60px 0' : '100px 0', 
          background: `linear-gradient(rgba(255, 255, 255, 0.92), rgba(255, 255, 255, 0.92)), url('/apartment-buildings-1029150_1280.jpg')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          backgroundAttachment: 'fixed',
          position: 'relative'
        }}>
          <div className="container" style={{ 
            maxWidth: '1200px', 
            margin: '0 auto', 
            padding: isMobile ? '0 12px' : '0 24px' 
          }}>
            <Title level={isMobile ? 3 : 2} style={{ 
              textAlign: 'center', 
              marginBottom: isMobile ? 8 : 16,
              fontSize: isMobile ? '1.6rem' : '2.4rem',
              fontWeight: 'bold',
              color: '#1f2937'
            }}>
              {translate('apartmentLayouts.title', 'Apartment Layouts')}
            </Title>
            <Paragraph style={{ 
              textAlign: 'center', 
              marginBottom: isMobile ? 48 : 64,
              color: '#6b7280',
              fontSize: isMobile ? '13px' : '16px',
              maxWidth: 800,
              margin: '0 auto',
              marginTop: isMobile ? '16px' : '24px'
            }}>
              {translate('apartmentLayouts.subtitle', 'Understanding Japanese apartment layouts')}
            </Paragraph>

            <Row gutter={isMobile ? [12, 12] : [16, 16]}>
              {[
                { code: '1R', labelKey: 'apartmentLayouts.layouts.1R.label', descKey: 'apartmentLayouts.layouts.1R.desc' },
                { code: '1K', labelKey: 'apartmentLayouts.layouts.1K.label', descKey: 'apartmentLayouts.layouts.1K.desc' },
                { code: '1DK', labelKey: 'apartmentLayouts.layouts.1DK.label', descKey: 'apartmentLayouts.layouts.1DK.desc' },
                { code: '1LDK', labelKey: 'apartmentLayouts.layouts.1LDK.label', descKey: 'apartmentLayouts.layouts.1LDK.desc' },
                { code: '2K', labelKey: 'apartmentLayouts.layouts.2K.label', descKey: 'apartmentLayouts.layouts.2K.desc' },
                { code: '2DK', labelKey: 'apartmentLayouts.layouts.2DK.label', descKey: 'apartmentLayouts.layouts.2DK.desc' },
                { code: '2LDK', labelKey: 'apartmentLayouts.layouts.2LDK.label', descKey: 'apartmentLayouts.layouts.2LDK.desc' },
                { code: '3K', labelKey: 'apartmentLayouts.layouts.3K.label', descKey: 'apartmentLayouts.layouts.3K.desc' },
                { code: '3DK', labelKey: 'apartmentLayouts.layouts.3DK.label', descKey: 'apartmentLayouts.layouts.3DK.desc' },
                { code: '3LDK', labelKey: 'apartmentLayouts.layouts.3LDK.label', descKey: 'apartmentLayouts.layouts.3LDK.desc' },
                { code: '4LDK', labelKey: 'apartmentLayouts.layouts.4LDK.label', descKey: 'apartmentLayouts.layouts.4LDK.desc' },
                { code: '5K+', labelKey: 'apartmentLayouts.layouts.5KPlus.label', descKey: 'apartmentLayouts.layouts.5KPlus.desc' },
              ].map((item) => (
                <Col xs={12} sm={8} lg={6} key={item.code}>
                  <Card 
                    hoverable
                    style={{ 
                      height: '100%', 
                      borderRadius: 12, 
                      border: 'none', 
                      boxShadow: '0 6px 20px rgba(0,0,0,0.08)'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                      <Tag color="#dc2626" style={{ fontSize: isMobile ? 12 : 14, padding: isMobile ? '2px 8px' : '4px 10px', borderRadius: 8 }}>{item.code}</Tag>
                      <Text type="secondary" style={{ fontSize: isMobile ? 10 : 12 }}>{translate('apartmentLayouts.japanStandard', 'Japan Standard')}</Text>
                    </div>
                    <Title level={4} style={{ fontSize: isMobile ? '14px' : '16px', margin: '0 0 6px 0', color: '#111827' }}>{translate(item.labelKey, item.code)}</Title>
                    <Paragraph style={{ fontSize: isMobile ? '12px' : '13px', color: '#4b5563', margin: 0 }}>{translate(item.descKey, `Description for ${item.code} layout`)}</Paragraph>
                  </Card>
                </Col>
              ))}
            </Row>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="faq-section" style={{ 
          padding: isMobile ? '60px 0' : '100px 0', 
          background: 'white'
        }}>
          <div className="container" style={{ 
            maxWidth: '1000px', 
            margin: '0 auto', 
            padding: isMobile ? '0 12px' : '0 16px' 
          }}>
            <Title level={2} style={{ 
              textAlign: 'center', 
              marginBottom: '8px',
              fontSize: isMobile ? '1.8rem' : '2.5rem',
              fontWeight: 'bold',
              color: '#1f2937'
            }}>
              {translate('faq.title', 'Frequently Asked Questions')}
            </Title>
            <Paragraph style={{ 
              textAlign: 'center', 
              color: '#6b7280',
              fontSize: isMobile ? '16px' : '18px',
              maxWidth: '800px',
              margin: '0 auto 60px auto'
            }}>
              {translate('faq.subtitle', 'Find answers to common questions about our services')}
                  </Paragraph>

                  <div style={{ 
              background: '#f8f9fa',
              borderRadius: '16px',
              padding: isMobile ? '24px' : '32px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
            }}>
              <Collapse
                ghost
                size="large"
                className="faq-collapse"
                style={{ 
                  background: 'transparent',
                  border: 'none'
                }}
                items={[
                  {
                    key: '1',
                    label: (
                      <span style={{ 
                        color: '#dc2626', 
                        fontSize: isMobile ? '16px' : '18px',
                        fontWeight: 'bold'
                      }}>
                        {translate('faq.questions.search.q', 'How do I search for properties?')}
                      </span>
                    ),
                    children: (
                      <Paragraph style={{ 
                        color: '#4b5563', 
                        margin: 0,
                        fontSize: isMobile ? '14px' : '16px',
                        lineHeight: 1.6
                      }}>
                        {translate('faq.questions.search.a', 'You can search for properties using our search bar at the top of the page. Filter by location, price, size, and other criteria to find your perfect home.')}
                  </Paragraph>
                    )
                  },
                  {
                    key: '2',
                    label: (
                      <span style={{ 
                        color: '#dc2626', 
                        fontSize: isMobile ? '16px' : '18px',
                        fontWeight: 'bold'
                      }}>
                        {translate('faq.questions.documents.q', 'What documents do I need to rent a property?')}
                      </span>
                    ),
                    children: (
                      <Paragraph style={{ 
                        color: '#4b5563', 
                        margin: 0,
                        fontSize: isMobile ? '14px' : '16px',
                        lineHeight: 1.6
                      }}>
                        {translate('faq.questions.documents.a', 'Typically, you will need identification documents, proof of income, employment certificate, and a guarantor. Our agents will guide you through the specific requirements.')}
                  </Paragraph>
                    )
                  },
                  {
                    key: '3',
                    label: (
                      <span style={{ 
                        color: '#dc2626', 
                        fontSize: isMobile ? '16px' : '18px',
                        fontWeight: 'bold'
                      }}>
                        {translate('faq.questions.fees.q', 'What fees are involved in renting a property?')}
                      </span>
                    ),
                    children: (
                      <Paragraph style={{ 
                        color: '#4b5563', 
                        margin: 0,
                        fontSize: isMobile ? '14px' : '16px',
                        lineHeight: 1.6
                      }}>
                        {translate('faq.questions.fees.a', 'Common fees include security deposit, key money, agent fee, and insurance. The exact amounts vary by property and landlord. Our agents will provide a detailed breakdown.')}
                      </Paragraph>
                    )
                  },
                  {
                    key: '4',
                    label: (
                      <span style={{ 
                        color: '#dc2626', 
                        fontSize: isMobile ? '16px' : '18px',
                        fontWeight: 'bold'
                      }}>
                        {translate('faq.questions.viewings.q', 'Can I arrange property viewings?')}
                      </span>
                    ),
                    children: (
                      <Paragraph style={{ 
                        color: '#4b5563', 
                        margin: 0,
                        fontSize: isMobile ? '14px' : '16px',
                        lineHeight: 1.6
                      }}>
                        {translate('faq.questions.viewings.a', 'Yes! Contact our agents to schedule property viewings. We can arrange viewings at your convenience, including weekends and evenings.')}
                      </Paragraph>
                    )
                  },
                  {
                    key: '5',
                    label: (
                      <span style={{ 
                        color: '#dc2626', 
                        fontSize: isMobile ? '16px' : '18px',
                        fontWeight: 'bold'
                      }}>
                        {translate('faq.questions.support.q', 'Do you provide support in multiple languages?')}
                      </span>
                    ),
                    children: (
                      <Paragraph style={{ 
                        color: '#4b5563', 
                        margin: 0,
                        fontSize: isMobile ? '14px' : '16px',
                        lineHeight: 1.6
                      }}>
                        {translate('faq.questions.support.a', 'Yes, we offer multilingual support including English and Japanese. Our international agents are fluent in multiple languages to assist you.')}
                      </Paragraph>
                    )
                  },
                ]}
                expandIconPosition="end"
              />
                  </div>

          </div>
        </div>

        {/* CTA Section */}
        <div className="cta-section" style={{
          background: `linear-gradient(rgba(102, 126, 234, 0.7), rgba(118, 75, 162, 0.7)), url('/maple-6656343_1280.jpg')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          backgroundAttachment: 'fixed',
          color: 'white',
          padding: isMobile ? '60px 0' : '80px 0',
          textAlign: 'center',
          position: 'relative'
        }}>
          <div className="container" style={{ 
            maxWidth: '1200px', 
            margin: '0 auto', 
            padding: isMobile ? '0 12px' : '0 24px' 
          }}>
            <Title level={2} style={{ 
              color: 'white', 
              marginBottom: '16px',
              fontSize: isMobile ? '1.8rem' : '2.5rem',
              fontWeight: 'bold'
            }}>
              {translate('cta.title', 'Ready to Find Your Dream Home?')}
            </Title>
            <Paragraph style={{ 
              color: 'rgba(255,255,255,0.9)', 
              fontSize: isMobile ? '16px' : '18px', 
              marginBottom: '32px',
              maxWidth: '600px',
              margin: '0 auto 32px auto',
              lineHeight: 1.6
            }}>
              {translate('cta.subtitle', 'Start your property search today or get in touch with our expert agents')}
            </Paragraph>
            <Space size="large" wrap>
              <Button 
                type="default" 
                size="large" 
                onClick={() => navigate('/properties')}
                style={{
                  background: '#ffffff',
                  color: '#000000',
                  border: '1px solid #dc2626',
                  borderRadius: '8px',
                  padding: isMobile ? '12px 24px' : '12px 32px',
                  fontWeight: '600',
                  fontSize: '16px',
                  height: '48px',
                  boxShadow: '0 0 10px rgba(220, 38, 38, 0.5), 0 0 20px rgba(220, 38, 38, 0.3)'
                }}
              >
                {translate('cta.browseButton', 'Browse Properties')}
              </Button>
              <Button 
                type="default"
                size="large" 
                style={{ 
                  background: '#ffffff',
                  color: '#000000',
                  border: '1px solid #dc2626',
                  borderRadius: '8px',
                  padding: isMobile ? '12px 24px' : '12px 32px',
                  fontWeight: '600',
                  fontSize: '16px',
                  height: '48px',
                  boxShadow: '0 0 10px rgba(220, 38, 38, 0.5), 0 0 20px rgba(220, 38, 38, 0.3)'
                }}
                onClick={() => setContactModalVisible(true)}
              >
                {translate('cta.contactButton', 'Contact Us')}
              </Button>
            </Space>
          </div>
        </div>
      </Content>

      <FooterComponent />

      {/* Contact Modal */}
      <Modal
        title={t('home.contactUs')}
        open={contactModalVisible}
        onCancel={() => setContactModalVisible(false)}
        footer={null}
        width={500}
      >
        <Form
          form={contactForm}
          layout="vertical"
          onFinish={handleContactSubmit}
        >
          <Form.Item
            name="name"
            label={t('requestPanel.yourName')}
            rules={[{ required: true, message: t('placeholders.enterYourName') }]}
          >
            <Input placeholder={t('placeholders.enterYourName')} />
          </Form.Item>
          
          <Form.Item
            name="email"
            label={t('requestPanel.email')}
            rules={[
              { required: true, message: t('placeholders.enterYourEmail') },
              { type: 'email', message: t('placeholders.enterYourEmail') }
            ]}
          >
            <Input placeholder={t('placeholders.enterYourEmail')} />
          </Form.Item>
          
          <Form.Item
            name="phone"
            label={t('requestPanel.phoneNumber')}
          >
            <Input placeholder={t('placeholders.enterYourPhoneNumber')} />
          </Form.Item>
          
          <Form.Item
            name="message"
            label={t('requestPanel.message')}
            rules={[{ required: true, message: translate('placeholders.additionalRequirements', 'Additional requirements or notes') }]}
          >
            <Input.TextArea 
              rows={4} 
              placeholder={translate('placeholders.additionalRequirements', 'Additional requirements or notes')}
            />
          </Form.Item>
          
          <Form.Item>
            <Space>
              <Button onClick={() => setContactModalVisible(false)}>
                {t('home.cancel')}
              </Button>
              <Button 
                type="default" 
                htmlType="submit"
                style={{
                  background: '#ffffff',
                  color: '#000000',
                  border: '1px solid #dc2626',
                  boxShadow: '0 0 10px rgba(220, 38, 38, 0.5), 0 0 20px rgba(220, 38, 38, 0.3)'
                }}
              >
                {t('home.sendMessage')}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>


      {/* Floating Action Button */}
      <div style={{
        position: 'fixed',
        bottom: window.innerWidth <= 768 ? '20px' : '30px',
        right: window.innerWidth <= 768 ? '20px' : '30px',
        zIndex: 1000
      }}>
        <Dropdown
          menu={{
            items: [
              { key: 'chat', label: 'Live Chat', icon: <MessageOutlined /> },
              { key: 'call', label: 'Call Us', icon: <PhoneOutlined /> },
              { key: 'whatsapp', label: 'WhatsApp', icon: <MessageOutlined /> },
              { key: 'email', label: 'Email Support', icon: <MailOutlined /> }
            ]
          }}
          trigger={['click']}
          placement="topRight"
        >
          <Button
            type="primary"
            shape="circle"
            size="large"
            style={{
              width: window.innerWidth <= 768 ? '50px' : '60px',
              height: window.innerWidth <= 768 ? '50px' : '60px',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              border: 'none',
              boxShadow: '0 4px 20px rgba(102, 126, 234, 0.4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <PlusOutlined style={{ fontSize: window.innerWidth <= 768 ? '20px' : '24px', color: 'white' }} />
          </Button>
        </Dropdown>
      </div>


    </Layout>
  );
};

export default HomePage; 