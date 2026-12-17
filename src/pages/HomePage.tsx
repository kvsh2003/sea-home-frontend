import { motion, AnimatePresence } from 'framer-motion';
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
  CustomerServiceOutlined,
  BarChartOutlined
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
import { normalizeImageUrl } from '../utils/imageUrl';
// Removed nearbyStationsService - now using Overpass API for dynamic station data
import { getUserId, getUserDashboardUrl } from '../utils/userUtils';
import dayjs from 'dayjs';
import { API_BASE_URL } from '../config/api';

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

const HERO_SLIDER_IMAGES = [
  '/sea-home/hero/pexels-artbovich-5998063.jpg',
  '/sea-home/hero/pexels-artbovich-6523298.jpg',
  '/sea-home/hero/pexels-artbovich-7060826.jpg',
  '/sea-home/hero/pexels-domsson-31359829.jpg',
  '/sea-home/hero/pexels-gatranro-9877337.jpg',
  '/sea-home/hero/pexels-hhaa-16345410.jpg',
  '/sea-home/hero/pexels-ryan-cairns-2150331076-31393692.jpg',
  '/sea-home/hero/pexels-zion-9494898.jpg',
];

const LANDING_SLIDER_IMAGES = [
  '/sea-home/landing/allphoto-bangkok-nI4aC1kaTRc-unsplash.jpg',
  '/sea-home/landing/clay-banks-p_9w69xML7o-unsplash.jpg',
  '/sea-home/landing/deborah-cortelazzi-gREquCUXQLI-unsplash.jpg',
  '/sea-home/landing/luke-van-zyl-koH7IVuwRLw-unsplash.jpg',
  '/sea-home/landing/malcolm-shadrach-_r80LCluvVM-unsplash.jpg',
  '/sea-home/landing/manbob86-bedroom-1872196_1920.jpg',
  '/sea-home/landing/pexels-alikiso-26383181.jpg',
  '/sea-home/landing/pexels-apartment-2179337_1920.jpg',
  '/sea-home/landing/pexels-artbovich-5998063.jpg',
  '/sea-home/landing/pexels-artbovich-6523298.jpg',
  '/sea-home/landing/pexels-artbovich-7060826.jpg',
  '/sea-home/landing/pexels-dawid-kochman-129685123-24709792.jpg',
  '/sea-home/landing/pexels-domsson-31359829.jpg',
  '/sea-home/landing/pexels-gatranro-9877337.jpg',
  '/sea-home/landing/pexels-hhaa-16345410.jpg',
  '/sea-home/landing/pexels-hson-19828893.jpg',
  '/sea-home/landing/pexels-lwhphoto-18153132.jpg',
  '/sea-home/landing/pexels-osman-karagoz-314140183-18431931.jpg',
  '/sea-home/landing/pexels-ryan-cairns-2150331076-31393692.jpg',
  '/sea-home/landing/pexels-shox-31656143.jpg',
  '/sea-home/landing/pexels-zion-9494898.jpg',
  '/sea-home/landing/wal_172619-house-7124141_1920.jpg',
];

const SmoothSlideImage: React.FC<{
  src: string;
  alt: string;
  style?: React.CSSProperties;
}> = ({ src, alt, style }) => (
  <div
    style={{
      position: 'relative',
      overflow: 'hidden',
      backgroundColor: '#111827',
      ...style,
    }}
  >
    <AnimatePresence initial={false} mode="sync">
      <motion.img
        key={src}
        src={src}
        alt={alt}
        draggable={false}
        initial={{ opacity: 0, scale: 1 }}
        animate={{ opacity: 1, scale: 1.07 }}
        exit={{ opacity: 0 }}
        transition={{
          opacity: { duration: 1.4, ease: 'easeInOut' },
          scale: { duration: 6, ease: 'easeOut' },
        }}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          display: 'block',
          pointerEvents: 'none',
          userSelect: 'none',
        }}
      />
    </AnimatePresence>
  </div>
);

const HomePage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const [heroSlideIdx, setHeroSlideIdx] = useState(0);
  const [serviceSlideIdx, setServiceSlideIdx] = useState(0);
  const [serviceSliderPaused, setServiceSliderPaused] = useState(false);
  const landingSlideIdx = 0;

  useEffect(() => {
    const timer = setInterval(() => {
      setHeroSlideIdx((prev) => (prev + 1) % HERO_SLIDER_IMAGES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);
  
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
      
      let encodedQuery = encodeURIComponent(boundaryQuery);
      let overpassUrl = `https://overpass-api.de/api/interpreter?data=${encodedQuery}`;
      
      let response = await fetch(overpassUrl);
      if (!response.ok) {
        throw new Error(`Overpass API error (boundary): ${response.statusText}`);
      }

      let data = await response.json();
      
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
        } else {
        }
      } else {
      }
      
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
      
      response = await fetch(overpassUrl);
      if (!response.ok) {
        throw new Error(`Overpass API error (stations): ${response.statusText}`);
      }

      data = await response.json();
      
      if (!data.elements || data.elements.length === 0) {
        return [];
      }

      // Process Overpass API response
      const stations: Array<{name: string, name_ja?: string, name_en?: string, line?: string, distanceKm?: number, walkingMinutes?: number}> = [];
      
      // Helper function to detect if a string contains Japanese characters
      const hasJapaneseChars = (str: string): boolean => {
        // Check for Hiragana, Katakana, and Kanji unicode ranges
        return /[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]/.test(str);
      };
      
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
      
      // Check specifically for Yokohama Station if searching Yokohama
      if (cityNameRomaji && cityNameRomaji.toLowerCase().includes('yokohama')) {
        const yokohamaStation = stations.find(s => 
          s.name.toLowerCase().includes('yokohama') ||
          s.name_en?.toLowerCase().includes('yokohama') ||
          s.name_ja?.includes('横浜')
        );
        if (yokohamaStation) {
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
        setCurrentCityForStations(city);
        setStationOptions(stations);
      } else {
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
  const [requestModalVisible, setRequestModalVisible] = useState(false);
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [activeShowcaseIdx, setActiveShowcaseIdx] = useState(0);
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [contactForm] = Form.useForm();

  useEffect(() => {
    const handleOpenContact = () => setContactModalVisible(true);
    window.addEventListener('open-contact-modal', handleOpenContact);
    return () => window.removeEventListener('open-contact-modal', handleOpenContact);
  }, []);

  const openAuthModal = (tab: 'login' | 'signup') => {
    window.dispatchEvent(new CustomEvent('open-auth-modal', { detail: { tab } }));
  };

  const solteraGallery = [
    {
      src: LANDING_SLIDER_IMAGES[(landingSlideIdx + 0) % LANDING_SLIDER_IMAGES.length],
      country: 'Japan',
      title: 'Japanese Garden Apartments',
      caption: 'Serene architectural living surrounded by curated greenery in Tokyo & Kyoto.',
    },
    {
      src: LANDING_SLIDER_IMAGES[(landingSlideIdx + 3) % LANDING_SLIDER_IMAGES.length],
      country: 'Japan',
      title: 'Modern Residential Apartments',
      caption: 'Minimalist urban residences engineered for comfort, light, and daily efficiency.',
    },
    {
      src: LANDING_SLIDER_IMAGES[(landingSlideIdx + 6) % LANDING_SLIDER_IMAGES.length],
      country: 'Japan',
      title: 'Tokyo Luxury Apartments',
      caption: 'Elevated skyline suites with bilingual concierge and turnkey relocation support.',
    },
    {
      src: LANDING_SLIDER_IMAGES[(landingSlideIdx + 9) % LANDING_SLIDER_IMAGES.length],
      country: 'Sri Lanka',
      title: 'Colombo Luxury Apartments',
      caption: 'Contemporary metropolitan residences in the heart of Colombo.',
    },
    {
      src: LANDING_SLIDER_IMAGES[(landingSlideIdx + 12) % LANDING_SLIDER_IMAGES.length],
      country: 'Sri Lanka',
      title: 'Tropical Modern Apartments',
      caption: 'Open-air tropical minimalism blending warm timber, glass, and coastal breeze.',
    },
    {
      src: LANDING_SLIDER_IMAGES[(landingSlideIdx + 15) % LANDING_SLIDER_IMAGES.length],
      country: 'Sri Lanka',
      title: 'Tropical Garden Apartments',
      caption: 'Lush private sanctuaries designed for effortless island living.',
    },
  ];

  const solteraSteps = [
    {
      num: '01',
      title: 'INITIAL CONSULTATION',
      image: '/sea-home/step/Friendly Real Estate Bird Agent-1.png',
      desc: 'We analyze your relocation goals, budget, visa requirements, and preferred neighborhoods across Japan or Sri Lanka to define the most efficient path forward.',
    },
    {
      num: '02',
      title: 'CURATED PROPERTY MATCHING',
      image: '/sea-home/step/Blue Mascot Real Estate Consultation-3.png',
      desc: 'Our bilingual specialists shortlist verified apartments and villas matching your layout, commute, and lifestyle—complete with transparent upfront cost breakdowns.',
    },
    {
      num: '03',
      title: 'SEAMLESS MOVE-IN & SUPPORT',
      image: '/sea-home/step/Blue Bird Real Estate Consultant-2.png',
      desc: 'From contract signing and guarantor coordination to furniture setup and utility activation, we handle every detail so you can move in stress-free.',
    },
  ];
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    if (serviceSliderPaused) return;
    const maxIdx = isMobile ? 3 : 2;
    const timer = setInterval(() => {
      setServiceSlideIdx((prev) => (prev >= maxIdx ? 0 : prev + 1));
    }, 4000);
    return () => clearInterval(timer);
  }, [serviceSliderPaused, isMobile]);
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

  // (Removed) Home search bar state

  // Agent data
  const [agentsData, setAgentsData] = useState<any[]>([]);
  const [agentsLoading, setAgentsLoading] = useState(false);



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
        const response = await apartmentService.getPublicApartments(); // Debug log
        
        if (response.success && response.data) {
          // Map backend apartment data to frontend Property format
          const mappedProperties: Property[] = response.data.map((apartment: any) => { // Debug log
            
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
              propertyType: (apartment.type || 'apartment') as any,
              apartmentType: apartment.layout as any,
              bedrooms: bedrooms,
              bathrooms: (apartment as any).bathrooms ?? 1,
              size: apartment.area || 0,
              sizeUnit: (apartment as any).areaUnit || 'sqm',
              images: apartment.images || [],
              amenities: apartment.amenities || [],
              availableFrom: apartment.availableFrom || apartment.createdAt || new Date().toISOString(),
              isAvailable: apartment.status === 'active',
              isFurnished: apartment.furnished || false,
              hasParking: false,
              hasGarden: false,
              hasBalcony: false,
              isPetFriendly: apartment.petFriendly || false,
              isStudentFriendly: apartment.visaFriendly || false,
              distanceToStation: undefined,
              visaTypes: apartment.visaFriendly ? ['student', 'work'] : [],
              contactInfo: {
                name: apartment.agentName || apartment.company?.name || 'SeaHome Net',
                email: apartment.contactEmail || apartment.company?.email || 'info@seahome.com',
                phone: apartment.contactPhone || '+81 46 876 6363'
              },
              ...({
                status: apartment.status,
                furnished: Boolean(apartment.furnished),
                visaFriendly: Boolean(apartment.visaFriendly),
                petFriendly: Boolean(apartment.petFriendly),
                noGuarantor: Boolean(apartment.noGuarantor),
                listingPurpose: (apartment as any).listingPurpose || 'rent',
                units: Array.isArray((apartment as any).units) ? (apartment as any).units : [],
                countryCode: (apartment as any).countryCode || 'JP',
                currency: (apartment as any).currency || 'JPY',
                billingPeriod: (apartment as any).billingPeriod || 'monthly',
                areaUnit: (apartment as any).areaUnit || 'sqm',
                region: (apartment as any).region,
                postalCode: (apartment as any).postalCode,
                agentName: apartment.agentName || apartment.company?.name,
                company: apartment.company,
                companyLogo: apartment.company?.logo || apartment.company?.companyLogo || apartment.company?.avatar || '',
                additionalDetails: apartment.additionalDetails,
              } as any),
              createdAt: apartment.createdAt || new Date().toISOString(),
              updatedAt: apartment.updatedAt || new Date().toISOString()
            };
          }); // Debug log
          setProperties(mappedProperties);
        } else { // Debug log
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
        const response = await furnitureService.getAllFurniture({
          limit: 6,
          sort: 'createdAt',
          order: 'desc'
        });
        const furnitureData = response?.furniture || response?.data || (Array.isArray(response) ? response : []);
        setFurniture(Array.isArray(furnitureData) ? furnitureData : []);
      } catch (error: any) {
        // Handle 503 Service Unavailable gracefully
        if (error?.response?.status === 503) {
          console.warn('⚠️ Database connection unavailable, furniture not loaded');
        } else {
          console.error('Error loading furniture:', error);
        }
        // Don't show error message for furniture as it's optional
        setFurniture([]);
      } finally {
        setFurnitureLoading(false);
      }
    };

    loadFurniture();
  }, []);

  // Fetch blog posts for homepage - ONLY from API, no mock data
  useEffect(() => {
    const loadBlogPosts = async () => {
      setBlogLoading(true);
      try {
        const currentLanguage = localStorage.getItem('i18nextLng') || 'en';
        
        // Only fetch from API - no localStorage, no mock data
        const apiPosts = await blogService.getAllBlogPosts(currentLanguage, 4);
        
        // Filter only published posts and sort by publishDate (newest first)
        const publishedPosts = (apiPosts || [])
          .filter((post: any) => post.status === 'published')
          .sort((a: any, b: any) => {
            const dateA = new Date(a.publishDate || a.createdAt || 0).getTime();
            const dateB = new Date(b.publishDate || b.createdAt || 0).getTime();
            return dateB - dateA;
          })
          .slice(0, 4);
        setBlogPosts(publishedPosts);
      } catch (error: any) {
        // Silently handle 404 or other API errors - blog posts are optional
        if (error?.response?.status !== 404) {
          console.error('Error loading blog posts:', error);
        }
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
        const currentLanguage = i18n.language || localStorage.getItem('i18nextLng') || 'en';
        
        // Get testimonials from API
        let apiTestimonials: any[] = [];
        try {
          apiTestimonials = await testimonialsService.getAllTestimonials(currentLanguage, 3);
        } catch (apiError: any) {
        // Silently handle 404 or other API errors - testimonials are optional
          if (apiError?.response?.status !== 404) {
            console.error('Error loading testimonials from API:', apiError);
          }
        }
        
        // Get testimonials from localStorage (user feedback with ratings >= 4)
        let localTestimonials: any[] = [];
        try {
          const storedTestimonials = localStorage.getItem('seahome_testimonials');
          if (storedTestimonials) {
            localTestimonials = JSON.parse(storedTestimonials)
              .filter((t: any) => t.rating >= 4 && (!t.language || t.language === currentLanguage || currentLanguage === 'en'))
              .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
              .slice(0, 3);
          }
        } catch (localError) {
          console.warn('Error loading local testimonials:', localError);
        }
        
        // Combine API and local testimonials, prioritizing API ones
        const combinedTestimonials = [...apiTestimonials, ...localTestimonials].slice(0, 6);
        setTestimonials(combinedTestimonials);
      } catch (error: any) {
          console.error('Error loading testimonials:', error);
        // Try to load from localStorage as fallback
        try {
          const storedTestimonials = localStorage.getItem('seahome_testimonials');
          if (storedTestimonials) {
            const localTestimonials = JSON.parse(storedTestimonials)
              .filter((t: any) => t.rating >= 4)
              .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
              .slice(0, 3);
            setTestimonials(localTestimonials);
          } else {
            setTestimonials([]);
          }
        } catch (localError) {
        setTestimonials([]);
        }
      } finally {
        setTestimonialsLoading(false);
      }
    };

    loadTestimonials();
  }, [i18n.language]);

  // Fetch agents for homepage
  useEffect(() => {
    const transformAndSetAgents = (agentsData: any[]) => {
      // Transform API data to match homepage agent format
      const transformedAgents = agentsData.map((agent: any, index: number) => ({
        id: agent._id || agent.id || index + 1,
        profileId: agent._id || agent.id || index + 1,
        name: agent.name || 'Unknown Agent',
        title: agent.position || (agent.role === 'agent' ? 'Real Estate Agent' : 'Company Representative'),
        company: agent.company || 'SeaHome Realty',
        image: agent.avatar || agent.image || `/agent-${index + 1}.jpg`,
        description: agent.description || agent.bio || 'Experienced real estate professional dedicated to helping you find your perfect property.',
        fullBio: agent.fullBio || agent.bio || agent.description || `${agent.name} is an experienced real estate professional.`,
        email: agent.email || '',
        phone: agent.phone || 'N/A',
        experience: agent.experience || `${Math.floor(Math.random() * 10) + 3}+ Years`,
        properties: agent.properties || `${Math.floor(Math.random() * 200) + 100}+ Properties Sold`,
        rating: agent.rating || 4.5 + Math.random() * 0.4, // Default rating between 4.5-4.9
        specialties: agent.specializations || agent.specialties || ['Luxury Apartments', 'International Relocation'],
        languages: agent.languages || ['English', 'Japanese']
      }));

      // Limit to 4 agents for homepage display
      setAgentsData(transformedAgents.slice(0, 4));
    };

    const loadAgents = async () => {
      setAgentsLoading(true);
      try {
        // Try to get token, but don't require it for public access
        const token = localStorage.getItem('seahome_token') || localStorage.getItem('seahome_agent_token');
        
        const headers: HeadersInit = {
          'Content-Type': 'application/json',
        };
        
        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }

        const response = await fetch(`${API_BASE_URL}/users/agents`, {
          headers,
        });

        if (!response.ok) {
          // If 401, try without auth token (public access)
          if (response.status === 401 && token) {
            const publicResponse = await fetch(`${API_BASE_URL}/users/agents`, {
              headers: {
                'Content-Type': 'application/json',
              },
            });
            
            if (publicResponse.ok) {
              const publicData = await publicResponse.json();
              if (publicData.success && publicData.data) {
                transformAndSetAgents(publicData.data);
                return;
              }
            }
          }
          throw new Error(`Failed to fetch agents: ${response.status}`);
        }

        const data = await response.json();
        if (data.success && data.data) {
          transformAndSetAgents(data.data);
        } else {
          setAgentsData([]);
        }
      } catch (error) {
        console.error('Error loading agents:', error);
        // Don't show error message - agents are optional
        setAgentsData([]);
      } finally {
        setAgentsLoading(false);
      }
    };

    loadAgents();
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
        stationName: searchFilters.stationName || '',
        numberOfPersons: searchFilters.numberOfPersons || '',
        hasChildrenUnder10: searchFilters.hasChildrenUnder10 || '',
        additionalNotes: searchFilters.additionalNotes || '',
        countryCode: searchFilters.countryCode || '',
        phoneNumber: searchFilters.phoneNumber || '',
        whatsappAvailable: searchFilters.whatsappAvailable || false,
        availableSocialMedia: searchFilters.availableSocialMedia || []
      };

      // If user is an agent, ALWAYS include customerUserId to mark as agent-submitted request
      if (user?.role === 'agent') {
        if (searchFilters.customerUserId && searchFilters.customerUserId.trim() !== '') {
          requestData.customerUserId = searchFilters.customerUserId.trim();
          requestData.customerName = searchFilters.customerName || requestData.customerName;
          requestData.customerEmail = searchFilters.customerEmail || requestData.customerEmail;
        } else {
          // Even if customerUserId is not provided, mark it as agent-submitted by using agent's ID
          // This ensures it shows in Agent Property Requests section
          requestData.customerUserId = user._id || getUserId(user) || 'agent-submitted';
        }
      }
      
      // Make API request to send housing request
      const response = await housingRequestService.submitHousingRequest(requestData);
      
      // Hide loading message
      message.destroy();
      
      if (response.success) {
        message.success(t('home.requestSent'));
        
        // Reset form
        setSearchFilters({});
        
        // Optionally redirect to user dashboard to see their requests
        if (user?.name) {
          const dashboardUrl = getUserDashboardUrl(user.name);
          navigate(dashboardUrl);
        } else {
          // Fallback: let RoleBasedRedirect handle it
          navigate('/user-dashboard');
        }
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

  const featuredSliderRef = React.useRef<HTMLDivElement | null>(null);
  const scrollFeaturedSlider = (direction: "left" | "right") => {
    const el = featuredSliderRef.current;
    if (!el) return;
    const distance = isMobile ? 310 : 420;
    el.scrollBy({
      left: direction === "left" ? -distance : distance,
      behavior: "smooth",
    });
  };

  // Filter featured properties based on all filters and randomize up to 6 per load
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
    <Layout className="home-page soltera-page" style={{ position: "relative", overflow: "hidden", background: "#ffffff" }}>
      <Content style={{ padding: 0, margin: 0, background: "#ffffff" }}>
        {/* ================================================================
            HERO SECTION — 100% SOLTERA 1st-Image Layout + 2nd-Image Hero Pods
            ================================================================ */}
        <section
          style={{
            position: "relative",
            width: "100%",
            minHeight: isMobile ? "640px" : "760px",
            borderRadius: isMobile ? "0 0 24px 24px" : "0 0 40px 40px",
            overflow: "hidden",
            backgroundColor: "#0f1723",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: isMobile ? "92px 18px 28px" : "104px 48px 44px",
          }}
        >
          {/* Automatic Background Hero Image Slider (No User Controls) */}
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              zIndex: 0,
              pointerEvents: "none",
              userSelect: "none",
              overflow: "hidden",
            }}
          >
            {HERO_SLIDER_IMAGES.map((src, idx) => (
              <img
                key={src}
                src={src}
                alt=""
                draggable={false}
                style={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  opacity: idx === heroSlideIdx ? 1 : 0,
                  transform: idx === heroSlideIdx ? "scale(1.04)" : "scale(1)",
                  transition: "opacity 1.2s ease-in-out, transform 5s ease-out",
                  pointerEvents: "none",
                  userSelect: "none",
                }}
              />
            ))}
          </div>

          {/* Subtle top & bottom gradient scrim for crisp legibility */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              zIndex: 1,
              background:
                "linear-gradient(180deg, rgba(15, 23, 35, 0.34) 0%, rgba(15, 23, 35, 0.08) 42%, rgba(10, 14, 10, 0.62) 100%)",
              pointerEvents: "none",
            }}
          />

          {/* Giant Display Wordmark across the Sky (SOLTERA Style) */}
          <div
            style={{
              position: "relative",
              zIndex: 2,
              textAlign: "center",
              margin: isMobile ? "24px 0" : "12px 0 0",
              pointerEvents: "none",
            }}
          >
            <div
              style={{
                fontSize: "clamp(42px, 11vw, 148px)",
                fontWeight: 700,
                letterSpacing: "-0.04em",
                lineHeight: 0.9,
                color: "rgba(255, 255, 255, 0.94)",
                textShadow: "0 12px 48px rgba(0, 0, 0, 0.14)",
                userSelect: "none",
              }}
            >
              SEAHOMENET
            </div>
          </div>

          {/* Hero Bottom Row: Left Headline + Action Triggers | Right Floating Stat Badges */}
          <div
            style={{
              position: "relative",
              zIndex: 3,
              maxWidth: 1320,
              width: "100%",
              margin: "0 auto",
              display: "flex",
              flexWrap: "wrap",
              alignItems: "flex-end",
              justifyContent: "space-between",
              gap: 28,
            }}
          >
            {/* Bottom-Left Headline & Form Trigger Buttons */}
            <div style={{ maxWidth: 580 }}>
              <p
                style={{
                  color: "rgba(255, 255, 255, 0.9)",
                  fontSize: isMobile ? 13 : 15,
                  lineHeight: 1.5,
                  margin: "0 0 12px 0",
                  maxWidth: 420,
                }}
              >
                {i18n.language?.startsWith('ja')
                  ? '理想の暮らしは場所だけではありません。日本やスリランカをはじめ世界各地の厳選された住まい探しをスマートにサポートします。'
                  : 'Modern living is more than a location. It simplifies relocation and gives you verified homes across Japan & Sri Lanka today.'}
              </p>
              <h1
                style={{
                  color: "#ffffff",
                  fontSize: "clamp(32px, 4.6vw, 58px)",
                  fontWeight: 600,
                  lineHeight: 1.02,
                  letterSpacing: "-0.03em",
                  margin: "0 0 22px 0",
                  textTransform: "uppercase",
                }}
              >
                {i18n.language?.startsWith('ja') ? (
                  <>理想の住まいを<br />スマートに見つける</>
                ) : (
                  <>FIND YOUR HOME<br />SMARTLY</>
                )}
              </h1>

              {/* Button Triggers for All Landing Page Forms */}
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                <button
                  type="button"
                  className="sol-pill-btn"
                  onClick={() => setRequestModalVisible(true)}
                >
                  <span>{i18n.language?.startsWith('ja') ? '物件リクエストを送信' : 'Submit Property Request'}</span>
                  <span className="sol-arrow-circle">→</span>
                </button>
                <button
                  type="button"
                  className="sol-pill-btn-light"
                  onClick={() => setFilterModalVisible(true)}
                >
                  <span>{i18n.language?.startsWith('ja') ? '物件を絞り込む' : 'Filter Properties'}</span>
                  <span className="sol-arrow-circle">→</span>
                </button>
              </div>
            </div>

            {/* Bottom-Right Floating White Stat Badges with Winking Detective Mascot */}
            <div style={{ position: "relative", display: "flex", flexWrap: "wrap", gap: 14, alignItems: "flex-end", paddingTop: isMobile ? 108 : 115 }}>
              <img
                src="/sea-home/Winking Blue Bird Detective Mascot.png"
                alt="SeaHome Detective Mascot"
                draggable={false}
                style={{
                  position: "absolute",
                  bottom: isMobile ? 126 : 108,
                  left: isMobile ? "24%" : "50%",
                  transform: "translateX(-50%)",
                  width: isMobile ? 156 : 215,
                  height: "auto",
                  objectFit: "contain",
                  zIndex: 1,
                  pointerEvents: "none",
                  userSelect: "none",
                  filter: "drop-shadow(0 14px 28px rgba(0, 0, 0, 0.28))",
                }}
              />
              <div
                style={{
                  position: "relative",
                  zIndex: 2,
                  background: "rgba(255, 255, 255, 0.96)",
                  backdropFilter: "blur(12px)",
                  borderRadius: 22,
                  padding: "20px 22px",
                  width: isMobile ? "calc(50% - 7px)" : 190,
                  boxShadow: "0 16px 40px rgba(0,0,0,0.16)",
                }}
              >
                <div style={{ fontSize: 22, fontWeight: 700, color: "#0b0b0b", letterSpacing: "-0.02em" }}>
                  {i18n.language?.startsWith('ja') ? '6年以上の実績' : '6+ YEARS'}
                </div>
                <div style={{ fontSize: 12, color: "#6e6e6e", marginTop: 6, lineHeight: 1.4 }}>
                  {i18n.language?.startsWith('ja')
                    ? '日本・スリランカでの豊富な住まいサポート経験。'
                    : 'A decade of expertise in Japan & Sri Lanka residential living.'}
                </div>
              </div>

              <div
                style={{
                  position: "relative",
                  zIndex: 2,
                  background: "rgba(255, 255, 255, 0.96)",
                  backdropFilter: "blur(12px)",
                  borderRadius: 22,
                  padding: 12,
                  width: isMobile ? "calc(50% - 7px)" : 210,
                  boxShadow: "0 16px 40px rgba(0,0,0,0.16)",
                }}
              >
                <SmoothSlideImage
                  src={LANDING_SLIDER_IMAGES[landingSlideIdx % LANDING_SLIDER_IMAGES.length]}
                  alt="Japan Residences"
                  style={{
                    width: "100%",
                    height: 82,
                    borderRadius: 14,
                    marginBottom: 10,
                  }}
                />
                <div style={{ padding: "0 6px 4px" }}>
                  <div style={{ fontSize: 17, fontWeight: 700, color: "#0b0b0b", letterSpacing: "-0.02em" }}>
                    1,000+ SOLD
                  </div>
                  <div style={{ fontSize: 12, color: "#6e6e6e", marginTop: 4, lineHeight: 1.35 }}>
                    Verified apartments &amp; villas ready for move-in.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================
            FEATURED PROPERTIES — SOLTERA Clean Editorial Section
            ================================================================ */}
        <motion.section
          initial={{ opacity: 0, y: 36 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          style={{ maxWidth: 1320, margin: "0 auto", padding: isMobile ? "32px 18px 56px" : "40px 48px 88px" }}
        >
          <Row gutter={[24, 24]} align="bottom" style={{ marginBottom: 36 }}>
            <Col xs={24} md={14}>
              <div className="sol-eyebrow">
                <span className="sol-eyebrow-dot" />
                <span>CURATED PORTFOLIO</span>
              </div>
              <h2 className="sol-heading">
                Featured Properties.{" "}
                <span className="sol-heading-muted">Handpicked residences ready for move-in.</span>
              </h2>
            </Col>
            <Col xs={24} md={10} style={{ display: "flex", justifyContent: isMobile ? "flex-start" : "flex-end", gap: 10, flexWrap: "wrap" }}>
              <button type="button" className="sol-pill-btn" onClick={() => setFilterModalVisible(true)}>
                <span>Open Property Filter</span>
                <span className="sol-arrow-circle">→</span>
              </button>
              <button type="button" className="sol-pill-btn-outline" onClick={() => navigate("/properties")}>
                Browse All
              </button>
            </Col>
          </Row>

          {loading ? (
            <div style={{ textAlign: "center", padding: "64px 0" }}>
              <Spin size="large" />
            </div>
          ) : featuredProperties.length > 0 ? (
            <div style={{ position: "relative" }}>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginBottom: 14 }}>
                <button
                  type="button"
                  aria-label="Scroll properties left"
                  onClick={() => scrollFeaturedSlider("left")}
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: "50%",
                    border: "1px solid #d4d4d4",
                    background: "#ffffff",
                    color: "#0b0b0b",
                    fontSize: 16,
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  ←
                </button>
                <button
                  type="button"
                  aria-label="Scroll properties right"
                  onClick={() => scrollFeaturedSlider("right")}
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: "50%",
                    border: "1px solid #0b0b0b",
                    background: "#0b0b0b",
                    color: "#ffffff",
                    fontSize: 16,
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  →
                </button>
              </div>
              <div
                ref={featuredSliderRef}
                style={{
                  display: "flex",
                  gap: isMobile ? 12 : 20,
                  overflowX: "auto",
                  scrollBehavior: "smooth",
                  scrollSnapType: "x mandatory",
                  padding: isMobile ? "10px 0 18px" : "10px 6px 18px",
                  scrollbarWidth: "none",
                }}
              >
                {featuredProperties
                  .slice(0, 6)
                  .map((property) => (
                    <div
                      key={property.id}
                      style={{
                        flex: isMobile ? "0 0 100%" : "0 0 calc(33.333% - 14px)",
                        minWidth: isMobile ? "100%" : 340,
                        scrollSnapAlign: "start",
                      }}
                    >
                      <PropertyCard property={property} />
                    </div>
                  ))}
              </div>
            </div>
          ) : (
            <div
              style={{
                background: "#f5f5f5",
                borderRadius: 24,
                padding: "48px 24px",
                textAlign: "center",
              }}
            >
              <div style={{ fontSize: 16, fontWeight: 600, color: "#0b0b0b", marginBottom: 8 }}>
                Explore Verified Listings Across Japan &amp; Sri Lanka
              </div>
              <p style={{ color: "#6e6e6e", fontSize: 14, marginBottom: 20 }}>
                Use our advanced filter or submit a custom request to receive tailored matches.
              </p>
              <div style={{ display: "flex", justifyContent: "center", gap: 12, flexWrap: "wrap" }}>
                <button type="button" className="sol-pill-btn" onClick={() => navigate("/properties")}>
                  <span>Browse All Properties</span>
                  <span className="sol-arrow-circle">→</span>
                </button>
                <button type="button" className="sol-pill-btn-outline" onClick={() => setRequestModalVisible(true)}>
                  Submit Custom Request
                </button>
              </div>
            </div>
          )}
        </motion.section>

        {/* ================================================================
            SECTION 4 — HOW IT WORKS (STEP BY STEP — Reference Image 1 Bottom)
            ================================================================ */}
        <motion.section
          initial={{ opacity: 0, y: 36 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          style={{
            background: "#f5f5f5",
            borderRadius: isMobile ? 24 : 40,
            margin: isMobile ? "0 12px 48px" : "0 24px 72px",
            padding: isMobile ? "44px 18px" : "76px 48px",
          }}
        >
          <div style={{ maxWidth: 1280, margin: "0 auto" }}>
            <Row gutter={[32, 24]} align="top" style={{ marginBottom: 40 }}>
              <Col xs={24} md={8}>
                <div className="sol-eyebrow">
                  <span className="sol-eyebrow-dot" />
                  <span>HOW IT WORKS (STEP BY STEP)</span>
                </div>
              </Col>
              <Col xs={24} md={16}>
                <h2 className="sol-heading">
                  We deliver a complete process from planning to move-in with consistent results.{" "}
                  <span className="sol-heading-muted">
                    Each step is designed for clarity and long-term peace of mind.
                  </span>
                </h2>
              </Col>
            </Row>

            {/* Step Card */}
            <div
              style={{
                background: "#ffffff",
                borderRadius: 28,
                padding: isMobile ? 16 : 24,
                boxShadow: "0 12px 36px rgba(0,0,0,0.04)",
              }}
            >
              <Row gutter={[28, 24]} align="middle">
                <Col xs={24} md={11}>
                  <SmoothSlideImage
                    src={solteraSteps[activeStepIdx].image}
                    alt={solteraSteps[activeStepIdx].title}
                    style={{
                      width: "100%",
                      height: isMobile ? 220 : 320,
                      borderRadius: 20,
                    }}
                  />
                </Col>
                <Col xs={24} md={13} style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", minHeight: isMobile ? "auto" : 300 }}>
                  <div>
                    <div style={{ fontSize: 36, fontWeight: 600, color: "#0b0b0b", letterSpacing: "-0.03em", lineHeight: 1 }}>
                      {solteraSteps[activeStepIdx].num}
                    </div>
                    <div style={{ fontSize: 15, fontWeight: 700, letterSpacing: "0.04em", color: "#0b0b0b", marginTop: 10 }}>
                      {solteraSteps[activeStepIdx].title}
                    </div>
                  </div>

                  <p style={{ fontSize: 14.5, color: "#6e6e6e", lineHeight: 1.7, margin: "24px 0" }}>
                    {solteraSteps[activeStepIdx].desc}
                  </p>

                  <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                    <div style={{ display: "flex", gap: 8 }}>
                      {solteraSteps.map((s, idx) => (
                        <button
                          key={s.num}
                          type="button"
                          onClick={() => setActiveStepIdx(idx)}
                          style={{
                            padding: "8px 16px",
                            borderRadius: 9999,
                            border: "1px solid",
                            borderColor: idx === activeStepIdx ? "#0b0b0b" : "#e0e0e0",
                            background: idx === activeStepIdx ? "#0b0b0b" : "#ffffff",
                            color: idx === activeStepIdx ? "#ffffff" : "#5c5c5c",
                            fontSize: 12,
                            fontWeight: 600,
                            cursor: "pointer",
                          }}
                        >
                          Step {s.num}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      className="sol-pill-btn"
                      onClick={() => setRequestModalVisible(true)}
                    >
                      <span>Start Your Request</span>
                      <span className="sol-arrow-circle">→</span>
                    </button>
                  </div>
                </Col>
              </Row>
            </div>
          </div>
        </motion.section>

        {/* ================================================================
            SECTION 3 — ENGINEERED FOR MODERN LIVING (All 6 Japan & Sri Lanka Photos)
            ================================================================ */}
        <motion.section initial={{ opacity: 0, y: 36 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }} style={{ maxWidth: 1320, margin: "0 auto", padding: isMobile ? "40px 18px 56px" : "48px 48px 96px" }}>
          <div className="sol-eyebrow">
            <span className="sol-eyebrow-dot" />
            <span>ENGINEERED FOR MODERN LIVING</span>
          </div>
          <h2 className="sol-heading" style={{ maxWidth: 960, marginBottom: 40 }}>
            Reduce relocation friction and secure your ideal home. Our curated residences deliver architectural comfort, prime access, and long-term value.
          </h2>

          <Row gutter={[24, 24]} align="stretch">
            {/* Left Side: Two Clean Feature Cards + Thumbnail Switcher */}
            <Col xs={24} lg={10} style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 20 }}>
              <Row gutter={[16, 16]}>
                <Col xs={24} sm={12}>
                  <div className="sol-card" style={{ height: "100%", padding: 22 }}>
                    <div
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: "50%",
                        background: "#ffffff",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        marginBottom: 24,
                        fontSize: 16,
                        color: "#0b0b0b",
                      }}
                    >
                      <HomeOutlined />
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: "0.04em", color: "#0b0b0b", marginBottom: 8 }}>
                      VERIFIED HOMES
                    </div>
                    <p style={{ fontSize: 12.5, color: "#6e6e6e", lineHeight: 1.55, margin: 0 }}>
                      Every residence in Japan and Sri Lanka is inspected for quality, transparent pricing, and legal clarity.
                    </p>
                  </div>
                </Col>
                <Col xs={24} sm={12}>
                  <div className="sol-card" style={{ height: "100%", padding: 22 }}>
                    <div
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: "50%",
                        background: "#ffffff",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        marginBottom: 24,
                        fontSize: 16,
                        color: "#0b0b0b",
                      }}
                    >
                      <GlobalOutlined />
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: "0.04em", color: "#0b0b0b", marginBottom: 8 }}>
                      BILINGUAL TECH
                    </div>
                    <p style={{ fontSize: 12.5, color: "#6e6e6e", lineHeight: 1.55, margin: 0 }}>
                      Smart search, instant housing requests, and dedicated multilingual advisors from inquiry to key handover.
                    </p>
                  </div>
                </Col>
              </Row>

              {/* Interactive 6-Image Selector (Japan + Sri Lanka Folders) */}
              <div className="sol-card" style={{ padding: 16 }}>
                <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.08em", color: "#8f8f8f", marginBottom: 12 }}>
                  CURATED GALLERY — JAPAN &amp; SRI LANKA
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
                  {solteraGallery.map((item, idx) => (
                    <button
                      key={item.src}
                      type="button"
                      onClick={() => setActiveShowcaseIdx(idx)}
                      style={{
                        padding: 0,
                        border: idx === activeShowcaseIdx ? "2px solid #0b0b0b" : "2px solid transparent",
                        borderRadius: 12,
                        overflow: "hidden",
                        cursor: "pointer",
                        background: "none",
                        opacity: idx === activeShowcaseIdx ? 1 : 0.72,
                        transition: "all 0.2s ease",
                      }}
                    >
                      <img
                        src={item.src}
                        alt={item.title}
                        style={{ width: "100%", height: 64, objectFit: "cover", display: "block" }}
                      />
                    </button>
                  ))}
                </div>
              </div>
            </Col>

            {/* Right Side: Large Rounded Showcase Photo with Caption Bar */}
            <Col xs={24} lg={14}>
              <div
                style={{
                  position: "relative",
                  borderRadius: 28,
                  overflow: "hidden",
                  height: isMobile ? 340 : 450,
                  background: "#0b0b0b",
                }}
              >
                <SmoothSlideImage
                  src={solteraGallery[activeShowcaseIdx].src}
                  alt={solteraGallery[activeShowcaseIdx].title}
                  style={{ width: "100%", height: "100%" }}
                />
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    background: "linear-gradient(180deg, rgba(0,0,0,0.05) 45%, rgba(0,0,0,0.72) 100%)",
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    top: 20,
                    left: 20,
                    background: "rgba(255,255,255,0.92)",
                    color: "#0b0b0b",
                    borderRadius: 9999,
                    padding: "6px 14px",
                    fontSize: 12,
                    fontWeight: 600,
                  }}
                >
                  {solteraGallery[activeShowcaseIdx].country} — {solteraGallery[activeShowcaseIdx].title}
                </div>
                <div
                  style={{
                    position: "absolute",
                    bottom: 24,
                    left: 24,
                    right: 24,
                    color: "#ffffff",
                  }}
                >
                  <p style={{ fontSize: 14, color: "rgba(255,255,255,0.9)", maxWidth: 420, margin: "0 0 14px" }}>
                    &ldquo;{solteraGallery[activeShowcaseIdx].caption}&rdquo;
                  </p>
                  <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 12, color: "rgba(255,255,255,0.8)" }}>
                    <span>0{activeShowcaseIdx + 1}</span>
                    <div style={{ flex: 1, height: 2, background: "rgba(255,255,255,0.25)", borderRadius: 2, overflow: "hidden" }}>
                      <div
                        style={{
                          width: `${((activeShowcaseIdx + 1) / solteraGallery.length) * 100}%`,
                          height: "100%",
                          background: "#ffffff",
                          transition: "width 0.3s ease",
                        }}
                      />
                    </div>
                    <span>0{solteraGallery.length}</span>
                  </div>
                </div>
              </div>
            </Col>
          </Row>
        </motion.section>

        {/* Button-Triggered Submit Property Request Modal */}
        <Modal
          wrapClassName="sol-modal"
          open={requestModalVisible}
          onCancel={() => setRequestModalVisible(false)}
          footer={null}
          width={isMobile ? "96%" : 980}
          centered
          title={
            <div>
              <div className="sol-eyebrow" style={{ marginBottom: 6 }}>
                <span className="sol-eyebrow-dot" />
                <span>HOUSING REQUEST FORM</span>
              </div>
              <div style={{ fontSize: 22, fontWeight: 600, color: "#0b0b0b" }}>
                Submit Your Property Request
              </div>
            </div>
          }
        >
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
                            
                            // If result.exists is null, it means we couldn't verify (permission issue)
                            // Don't show error in this case - let the user proceed
                            if (result.exists === null || result.exists === undefined) {
                              setCustomerUserIdError('');
                            } else if (result.exists === true) {
                              setCustomerUserIdError('');
                              // Optionally auto-fill customer name if user data is available
                              if (result.user && result.user.name && !searchFilters.customerName) {
                                setSearchFilters({ 
                                  ...searchFilters, 
                                  customerUserId: userId,
                                  customerName: result.user.name 
                                });
                              }
                            } else if (result.exists === false) {
                              setCustomerUserIdError(translate('requestPanel.userIdNotMatched', 'User ID is not matched with users'));
                            } else {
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
                        <Input
                          placeholder={translate('placeholders.enterPrefecture', 'Enter prefecture')}
                          style={{ 
                            width: '100%',
                            height: '48px',
                            borderRadius: '12px',
                            border: '1px solid #e8e8e8',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
                          }}
                          value={searchFilters.prefecture || ''}
                          onChange={(e) => {
                            setSearchFilters({ ...searchFilters, prefecture: e.target.value, city: undefined });
                          }}
                          suffix={<EnvironmentOutlined style={{ color: '#52c41a' }} />}
                        />
                      </Col>

                      {/* City / Ward */}
                      <Col xs={24} sm={12} md={8}>
                        <div style={{ marginBottom: isMobile ? '4px' : '8px' }}>
                          <Text style={{ 
                            fontSize: isMobile ? '10px' : '12px', 
                            color: '#666', 
                            fontWeight: 500 
                          }}>{translate('placeholders.cityWard', 'City / Ward')}</Text>
                        </div>
                        <Input
                          placeholder={translate('placeholders.enterCityOrWard', 'Enter city or ward')}
                          style={{ 
                            width: '100%',
                            height: '48px',
                            borderRadius: '12px',
                            border: '1px solid #e8e8e8',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
                          }}
                          value={searchFilters.city || ''}
                          onChange={(e) => {
                            setSearchFilters({ 
                              ...searchFilters, 
                              city: e.target.value
                            });
                          }}
                          suffix={<EnvironmentOutlined style={{ color: '#13c2c2' }} />}
                        />
                      </Col>

                      {/* Nearest Stations */}
                      <Col xs={24} sm={12} md={8}>
                        <div style={{ marginBottom: isMobile ? '4px' : '8px' }}>
                          <Text style={{ 
                            fontSize: isMobile ? '10px' : '12px', 
                            color: '#666', 
                            fontWeight: 500 
                          }}>{translate('requestPanel.nearestStations', 'Nearest Stations')}</Text>
                        </div>
                        <Input.TextArea
                          placeholder={translate('placeholders.enterNearestStations', 'Enter nearest stations (comma or line separated, max 10)')}
                          style={{ 
                            width: '100%',
                            minHeight: '80px',
                            borderRadius: '12px',
                            border: '1px solid #e8e8e8',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                            resize: 'vertical'
                          }}
                          value={searchFilters.stationName || ''}
                          onChange={(e) => {
                            const value = e.target.value;
                            // Count stations (separated by commas or newlines)
                            const stations = value.split(/[,\n]/).filter(s => s.trim().length > 0);
                            
                            // Only allow if 10 or fewer stations
                            if (stations.length <= 10) {
                              setSearchFilters({ 
                                ...searchFilters, 
                                stationName: value
                              });
                            }
                          }}
                          rows={3}
                          maxLength={500}
                        />
                        <div style={{ 
                          marginTop: '4px', 
                          fontSize: '11px', 
                          color: '#999',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center'
                        }}>
                          <span>
                            {(() => {
                              const stations = (searchFilters.stationName || '').split(/[,\n]/).filter(s => s.trim().length > 0);
                              return t('requestPanel.stationsCount', { count: stations.length }) || `${stations.length}/10 stations`;
                            })()}
                          </span>
                          <EnvironmentOutlined style={{ color: '#13c2c2', fontSize: '14px' }} />
                        </div>
                      </Col>
                      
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

                      {/* Available Social Media Field */}
                      <Col xs={24} sm={12} md={12}>
                        <div style={{ marginBottom: '8px' }}>
                          <Text style={{ fontSize: '12px', color: '#666', fontWeight: 500 }}>
                            {translate('requestPanel.availableSocialMedia', 'Available social media in this Contact Number')}
                          </Text>
                        </div>
                        <Select
                          mode="multiple"
                          placeholder={translate('placeholders.selectSocialMedia', 'Select social media')}
                          style={{ 
                            width: '100%',
                            minHeight: isMobile ? '40px' : '48px',
                            borderRadius: isMobile ? '6px' : '12px',
                            border: '1px solid #e8e8e8',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                            fontSize: isMobile ? '12px' : '16px'
                          }}
                          value={searchFilters.availableSocialMedia || []}
                          onChange={(value) => setSearchFilters({ ...searchFilters, availableSocialMedia: value })}
                          suffixIcon={<MessageOutlined style={{ color: '#25d366' }} />}
                        >
                          <Option value="whatsapp">WhatsApp</Option>
                          <Option value="facebook">Facebook</Option>
                          <Option value="line">Line</Option>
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
                  

        </Modal>

        {/* Preserved Advanced Apartment Filter Modal */}
        <Modal
              wrapClassName="sol-modal"
              open={filterModalVisible}
              onCancel={() => setFilterModalVisible(false)}
              footer={null}
              width={isMobile ? "96%" : 980}
              centered
              title={
                <div>
                  <div className="sol-eyebrow" style={{ marginBottom: 6 }}>
                    <span className="sol-eyebrow-dot" />
                    <span>PROPERTY SEARCH</span>
                  </div>
                  <div style={{ fontSize: 22, fontWeight: 600, color: "#0b0b0b" }}>
                    Advanced Apartment Filter
                  </div>
                </div>
              }
            >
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

            

            </Modal>

        {/* ================================================================
            PARTNER COMPANY SECTION — SOLTERA Dark Architectural Card
            ================================================================ */}
        <motion.section
          initial={{ opacity: 0, y: 36 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          style={{ maxWidth: 1320, margin: "0 auto", padding: isMobile ? "24px 18px 56px" : "24px 48px 88px" }}
        >
          <div
            style={{
              background: "#0b0b0b",
              color: "#ffffff",
              borderRadius: isMobile ? 24 : 36,
              padding: isMobile ? "36px 20px" : "56px 52px",
              overflow: "hidden",
            }}
          >
            <Row gutter={[40, 32]} align="middle">
              <Col xs={24} lg={13}>
                <div style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 11, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: "#a3a3a3", marginBottom: 16 }}>
                  <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#ffffff", display: "inline-block" }} />
                  <span>PARTNERSHIP OPPORTUNITY</span>
                </div>
                <h2 style={{ fontSize: "clamp(28px, 3.6vw, 44px)", fontWeight: 500, lineHeight: 1.12, letterSpacing: "-0.03em", color: "#ffffff", margin: "0 0 18px" }}>
                  Join With Us as Our Partner Company
                </h2>
                <p style={{ fontSize: 15, color: "#a3a3a3", lineHeight: 1.65, marginBottom: 28, maxWidth: 540 }}>
                  Partner with SeaHome and expand your reach to thousands of international tenants looking for verified residences in Japan &amp; Sri Lanka.
                </p>
                <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: 12, marginBottom: 32 }}>
                  {[
                    "Reach International Tenants",
                    "Advanced Analytics Dashboard",
                    "Dedicated Support Team",
                    "Competitive Commission Rates",
                  ].map((item) => (
                    <div key={item} style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 13.5, color: "#e5e5e5" }}>
                      <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#ffffff", flexShrink: 0 }} />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  className="sol-pill-btn-light"
                  onClick={() => navigate("/company-signup")}
                >
                  <span>Apply Now</span>
                  <span className="sol-arrow-circle">→</span>
                </button>
              </Col>
              <Col xs={24} lg={11}>
                <SmoothSlideImage
                  src={LANDING_SLIDER_IMAGES[(landingSlideIdx + 4) % LANDING_SLIDER_IMAGES.length]}
                  alt="Partner with SeaHome"
                  style={{ width: "100%", height: isMobile ? 240 : 340, borderRadius: 22 }}
                />
              </Col>
            </Row>
          </div>
        </motion.section>

        {/* ================================================================
            SECTION 2 — THE BENEFITS OF SEAHOME (Japan & Sri Lanka Cards)
            ================================================================ */}
        <motion.section initial={{ opacity: 0, y: 36 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }} style={{ maxWidth: 1320, margin: "0 auto", padding: isMobile ? "56px 18px" : "88px 48px" }}>
          <Row gutter={[32, 32]} align="top">
            <Col xs={24} md={8}>
              <div className="sol-eyebrow">
                <span className="sol-eyebrow-dot" />
                <span>THE BENEFITS OF SEAHOME</span>
              </div>
              <div style={{ marginTop: 20, display: "flex", justifyContent: isMobile ? "center" : "flex-start" }}>
                <img
                  src="/sea-home/Blue Mascot Waving Animation Grid.gif"
                  alt="SeaHome Mascot"
                  style={{
                    width: isMobile ? 200 : 250,
                    height: "auto",
                    objectFit: "contain",
                    display: "block",
                    filter: "drop-shadow(0 16px 28px rgba(0, 0, 0, 0.12))",
                  }}
                />
              </div>
            </Col>
            <Col xs={24} md={16}>
              <h2 className="sol-heading" style={{ marginBottom: 18 }}>
                Choose us to simplify relocation and secure verified residences.{" "}
                <span className="sol-heading-muted">
                  Trust a partner that delivers reliable, transparent living across Japan &amp; Sri Lanka.
                </span>
              </h2>
              <p style={{ color: "#6e6e6e", fontSize: 15, lineHeight: 1.65, maxWidth: 620, marginBottom: 24 }}>
                Finding a home abroad shouldn&apos;t feel complex. With SeaHome, you get curated apartments, bilingual contract guidance, and end-to-end move-in support tailored to your timeline.
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                <button
                  type="button"
                  className="sol-pill-btn"
                  onClick={() => setRequestModalVisible(true)}
                >
                  <span>Submit Request</span>
                  <span className="sol-arrow-circle">→</span>
                </button>
                <button
                  type="button"
                  className="sol-pill-btn-outline"
                  onClick={() => setContactModalVisible(true)}
                >
                  Get in touch
                </button>
              </div>
            </Col>
          </Row>

          {/* Two Asymmetric Destination Stat Cards (Japan & Sri Lanka) */}
          <Row gutter={[20, 20]} style={{ marginTop: 44 }}>
            <Col xs={24} lg={10}>
              <div
                className="sol-card"
                style={{
                  display: "flex",
                  flexDirection: isMobile ? "column" : "row",
                  gap: 20,
                  height: "100%",
                  alignItems: "stretch",
                }}
              >
                <SmoothSlideImage
                  src={LANDING_SLIDER_IMAGES[landingSlideIdx % LANDING_SLIDER_IMAGES.length]}
                  alt="Japan Residences"
                  style={{
                    width: isMobile ? "100%" : "46%",
                    height: isMobile ? 200 : 220,
                    borderRadius: 18,
                  }}
                />
                <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1 }}>
                  <div>
                    <div style={{ fontSize: 32, fontWeight: 600, letterSpacing: "-0.03em", color: "#0b0b0b" }}>
                      JAPAN
                    </div>
                    <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: "0.06em", color: "#5c5c5c", marginTop: 4 }}>
                      TOKYO • OSAKA • KYOTO
                    </div>
                  </div>
                  <p style={{ fontSize: 13, color: "#6e6e6e", lineHeight: 1.55, margin: "16px 0 0" }}>
                    Foreigner-friendly apartments, share houses, and luxury garden residences with zero-stress visa &amp; guarantor assistance.
                  </p>
                </div>
              </div>
            </Col>

            <Col xs={24} lg={14}>
              <div
                className="sol-card"
                style={{
                  display: "flex",
                  flexDirection: isMobile ? "column" : "row",
                  gap: 24,
                  height: "100%",
                  alignItems: "stretch",
                }}
              >
                <SmoothSlideImage
                  src={LANDING_SLIDER_IMAGES[(landingSlideIdx + 1) % LANDING_SLIDER_IMAGES.length]}
                  alt="Sri Lanka Residences"
                  style={{
                    width: isMobile ? "100%" : "54%",
                    height: isMobile ? 200 : 220,
                    borderRadius: 18,
                  }}
                />
                <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1 }}>
                  <div>
                    <div style={{ fontSize: 32, fontWeight: 600, letterSpacing: "-0.03em", color: "#0b0b0b" }}>
                      SRI LANKA
                    </div>
                    <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: "0.06em", color: "#5c5c5c", marginTop: 4 }}>
                      COLOMBO • TROPICAL MODERN
                    </div>
                  </div>
                  <p style={{ fontSize: 13, color: "#6e6e6e", lineHeight: 1.55, margin: "16px 0 0" }}>
                    Architectural apartments and lush tropical garden sanctuaries crafted for contemporary island living and investment.
                  </p>
                </div>
              </div>
            </Col>
          </Row>
        </motion.section>

        {/* ================================================================
            OUR SERVICES (Buy, Rent, Manage) — SOLTERA Monochrome Cards
            ================================================================ */}
        <motion.section
          initial={{ opacity: 0, y: 36 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          style={{ maxWidth: 1320, margin: "0 auto", padding: isMobile ? "32px 18px 56px" : "40px 48px 88px" }}
        >
          <div className="sol-eyebrow">
            <span className="sol-eyebrow-dot" />
            <span>OUR SERVICES</span>
          </div>
          <h2 className="sol-heading" style={{ marginBottom: 36, maxWidth: 780 }}>
            Comprehensive real estate solutions{" "}
            <span className="sol-heading-muted">for every stage of your journey.</span>
          </h2>
          {(() => {
            const serviceCards = [
              {
                tag: "RENT",
                title: "Apartment Lending",
                desc: "Discover foreigner-friendly apartments and modern homes for rent tailored to your commute, layout, and budget.",
                img: LANDING_SLIDER_IMAGES[(landingSlideIdx + 13) % LANDING_SLIDER_IMAGES.length],
                cta: "Rent Now",
                to: "/properties",
              },
              {
                tag: "BUY",
                title: "Apartments & Houses Buying",
                desc: "Find your dream residence or investment property for sale with expert bilingual guidance and legal support.",
                img: LANDING_SLIDER_IMAGES[(landingSlideIdx + 8) % LANDING_SLIDER_IMAGES.length],
                cta: "Buy Now",
                to: "/buy-properties",
              },
              {
                tag: "SHARE",
                title: "Share Apartments",
                desc: "Move-in ready furnished share houses and co-living spaces with flexible terms and community amenities.",
                img: LANDING_SLIDER_IMAGES[(landingSlideIdx + 5) % LANDING_SLIDER_IMAGES.length],
                cta: "Explore Shares",
                to: "/share-apartments",
              },
              {
                tag: "COMMERCIAL",
                title: "Commercial Properties",
                desc: "Prime offices, retail shops, and commercial spaces positioned to grow your business and long-term yield.",
                img: LANDING_SLIDER_IMAGES[(landingSlideIdx + 16) % LANDING_SLIDER_IMAGES.length],
                cta: "View Commercial",
                to: "/commercial-properties",
              },
            ];
            const visibleCount = isMobile ? 1 : 2;
            const maxSlideIdx = serviceCards.length - visibleCount;
            const currentIdx = Math.min(serviceSlideIdx, maxSlideIdx);
            const handlePrevService = () =>
              setServiceSlideIdx((prev) => (prev <= 0 ? maxSlideIdx : prev - 1));
            const handleNextService = () =>
              setServiceSlideIdx((prev) => (prev >= maxSlideIdx ? 0 : prev + 1));

            return (
              <div
                style={{ position: "relative" }}
                onMouseEnter={() => setServiceSliderPaused(true)}
                onMouseLeave={() => setServiceSliderPaused(false)}
              >
                {/* Left Side Arrow */}
                <button
                  type="button"
                  aria-label="Previous service"
                  onClick={handlePrevService}
                  style={{
                    position: "absolute",
                    left: isMobile ? 6 : -22,
                    top: "44%",
                    transform: "translateY(-50%)",
                    zIndex: 10,
                    width: 44,
                    height: 44,
                    borderRadius: "50%",
                    border: "1px solid #e5e5e5",
                    background: "#ffffff",
                    color: "#0b0b0b",
                    boxShadow: "0 8px 24px rgba(0, 0, 0, 0.12)",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    fontSize: 18,
                    fontWeight: 600,
                    transition: "all 0.2s ease",
                  }}
                >
                  ←
                </button>

                {/* Right Side Arrow */}
                <button
                  type="button"
                  aria-label="Next service"
                  onClick={handleNextService}
                  style={{
                    position: "absolute",
                    right: isMobile ? 6 : -22,
                    top: "44%",
                    transform: "translateY(-50%)",
                    zIndex: 10,
                    width: 44,
                    height: 44,
                    borderRadius: "50%",
                    border: "1px solid #e5e5e5",
                    background: "#ffffff",
                    color: "#0b0b0b",
                    boxShadow: "0 8px 24px rgba(0, 0, 0, 0.12)",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    fontSize: 18,
                    fontWeight: 600,
                    transition: "all 0.2s ease",
                  }}
                >
                  →
                </button>

                {/* Sliding Viewport (2 cards on desktop, 1 on mobile) */}
                <div style={{ overflow: "hidden", padding: "4px 2px" }}>
                  <div
                    style={{
                      display: "flex",
                      transform: `translateX(-${currentIdx * (100 / visibleCount)}%)`,
                      transition: "transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)",
                    }}
                  >
                    {serviceCards.map((svc) => (
                      <div
                        key={svc.tag}
                        style={{
                          flex: `0 0 ${100 / visibleCount}%`,
                          padding: isMobile ? "0 4px" : "0 12px",
                          boxSizing: "border-box",
                        }}
                      >
                        <div className="sol-card" style={{ height: "100%", display: "flex", flexDirection: "column", padding: 18 }}>
                          <div style={{ position: "relative", borderRadius: 18, overflow: "hidden", marginBottom: 18 }}>
                            <SmoothSlideImage src={svc.img} alt={svc.title} style={{ width: "100%", height: isMobile ? 220 : 280 }} />
                            <span style={{ position: "absolute", top: 14, left: 14, background: "#0b0b0b", color: "#ffffff", fontSize: 11, fontWeight: 600, letterSpacing: "0.06em", padding: "5px 12px", borderRadius: 9999 }}>
                              {svc.tag}
                            </span>
                          </div>
                          <div style={{ padding: "0 6px 6px", display: "flex", flexDirection: "column", flex: 1, justifyContent: "space-between" }}>
                            <div>
                              <h3 style={{ fontSize: 22, fontWeight: 600, color: "#0b0b0b", margin: "0 0 8px", letterSpacing: "-0.02em" }}>{svc.title}</h3>
                              <p style={{ fontSize: 14, color: "#6e6e6e", lineHeight: 1.6, margin: "0 0 20px" }}>{svc.desc}</p>
                            </div>
                            <button type="button" className="sol-pill-btn" onClick={() => navigate(svc.to)} style={{ alignSelf: "flex-start" }}>
                              <span>{svc.cta}</span>
                              <span className="sol-arrow-circle">→</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Pagination Dots */}
                <div style={{ display: "flex", justifyContent: "center", gap: 8, marginTop: 22 }}>
                  {Array.from({ length: maxSlideIdx + 1 }).map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      aria-label={`Go to slide ${idx + 1}`}
                      onClick={() => setServiceSlideIdx(idx)}
                      style={{
                        width: currentIdx === idx ? 26 : 8,
                        height: 8,
                        borderRadius: 9999,
                        border: "none",
                        padding: 0,
                        cursor: "pointer",
                        background: currentIdx === idx ? "#0b0b0b" : "#d4d4d4",
                        transition: "all 0.25s ease",
                      }}
                    />
                  ))}
                </div>
              </div>
            );
          })()}
        </motion.section>

        {/* ================================================================
            MEET OUR REAL ESTATE AGENTS & BLOG — SOLTERA Clean Split
            ================================================================ */}
        <motion.section
          initial={{ opacity: 0, y: 36 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          style={{
            background: "#f5f5f5",
            borderRadius: isMobile ? 24 : 40,
            margin: isMobile ? "0 12px 48px" : "0 24px 72px",
            padding: isMobile ? "44px 18px" : "72px 48px",
          }}
        >
          <div style={{ maxWidth: 1280, margin: "0 auto" }}>
            <Row gutter={[24, 24]} align="bottom" style={{ marginBottom: 32 }}>
              <Col xs={24} md={16}>
                <div className="sol-eyebrow">
                  <span className="sol-eyebrow-dot" />
                  <span>EXPERT ADVISORS</span>
                </div>
                <h2 className="sol-heading">
                  Meet Our Real Estate Agents.{" "}
                  <span className="sol-heading-muted">Dedicated specialists across Japan &amp; Sri Lanka.</span>
                </h2>
              </Col>
              <Col xs={24} md={8} style={{ display: "flex", justifyContent: isMobile ? "flex-start" : "flex-end" }}>
                <button type="button" className="sol-pill-btn" onClick={() => navigate("/find-agent")}>
                  <span>Find an Agent</span>
                  <span className="sol-arrow-circle">→</span>
                </button>
              </Col>
            </Row>

            {agentsData && agentsData.length > 0 ? (
              <Row gutter={[16, 16]}>
                {agentsData.slice(0, 4).map((agent: any) => (
                  <Col xs={24} sm={12} lg={6} key={agent._id}>
                    <div
                      onClick={() => navigate(`/agent/${agent._id}`)}
                      style={{ background: "#ffffff", borderRadius: 22, padding: 18, cursor: "pointer", height: "100%" }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
                        <Avatar size={48} src={agent.profileImage} style={{ background: "#0b0b0b", color: "#fff" }}>
                          {agent.name?.charAt(0) || "A"}
                        </Avatar>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: 15, color: "#0b0b0b" }}>{agent.name}</div>
                          <div style={{ fontSize: 12, color: "#6e6e6e" }}>{agent.companyName || "SeaHome Specialist"}</div>
                        </div>
                      </div>
                      <div style={{ fontSize: 12.5, color: "#6e6e6e" }}>
                        {agent.languages?.join(" • ") || "English • Japanese"}
                      </div>
                    </div>
                  </Col>
                ))}
              </Row>
            ) : (
              <div style={{ background: "#ffffff", borderRadius: 22, padding: "28px 24px", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 600, color: "#0b0b0b" }}>Connect with a Bilingual Specialist</div>
                  <div style={{ fontSize: 13.5, color: "#6e6e6e", marginTop: 4 }}>Our team is ready to assist with viewings, contracts, and relocation.</div>
                </div>
                <button type="button" className="sol-pill-btn-outline" onClick={() => setContactModalVisible(true)}>
                  Schedule Consultation
                </button>
              </div>
            )}
          </div>
        </motion.section>

        {/* ================================================================
            APARTMENT LAYOUTS — SOLTERA Monochrome Grid (No Red Badges)
            ================================================================ */}
        <motion.section
          initial={{ opacity: 0, y: 36 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          style={{ maxWidth: 1320, margin: "0 auto", padding: isMobile ? "32px 18px 56px" : "40px 48px 88px" }}
        >
          <div className="sol-eyebrow">
            <span className="sol-eyebrow-dot" />
            <span>FLOOR PLAN GUIDE</span>
          </div>
          <h2 className="sol-heading" style={{ marginBottom: 36 }}>
            Apartment Layouts.{" "}
            <span className="sol-heading-muted">Understanding Japanese residential standards.</span>
          </h2>
          <Row gutter={[16, 16]}>
            {[
              { code: "1R", desc: "A single room with combined living and sleeping space, typically with a compact kitchen area." },
              { code: "1K", desc: "One main room plus a separate kitchen, partitioned from the living and sleeping area." },
              { code: "1DK", desc: "One room plus a dining kitchen with dedicated space for a dining table." },
              { code: "1LDK", desc: "One bedroom plus living, dining, and kitchen. Ideal for singles or couples." },
              { code: "2K", desc: "Two rooms plus a separate kitchen. Suitable for roommates or home office setups." },
              { code: "2DK", desc: "Two rooms plus a dining kitchen offering extra flexibility for living and dining." },
              { code: "2LDK", desc: "Two bedrooms plus spacious living, dining, and kitchen. Comfortable for small families." },
              { code: "3LDK+", desc: "Three or more bedrooms plus full living, dining, and kitchen for larger households." },
            ].map((layout) => (
              <Col xs={24} sm={12} lg={6} key={layout.code}>
                <div className="sol-card" style={{ height: "100%", padding: 22 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                    <span style={{ background: "#0b0b0b", color: "#ffffff", fontSize: 12, fontWeight: 700, padding: "4px 12px", borderRadius: 9999 }}>
                      {layout.code}
                    </span>
                    <span style={{ fontSize: 11, color: "#8f8f8f", fontWeight: 500 }}>Japan Standard</span>
                  </div>
                  <div style={{ fontSize: 17, fontWeight: 600, color: "#0b0b0b", marginBottom: 6 }}>{layout.code}</div>
                  <p style={{ fontSize: 13, color: "#6e6e6e", lineHeight: 1.55, margin: 0 }}>{layout.desc}</p>
                </div>
              </Col>
            ))}
          </Row>
        </motion.section>

        {/* ================================================================
            FAQ SECTION — SOLTERA Clean Accordion (No Red Text)
            ================================================================ */}
        <motion.section
          initial={{ opacity: 0, y: 36 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          style={{ maxWidth: 1080, margin: "0 auto", padding: isMobile ? "24px 18px 64px" : "32px 48px 96px" }}
        >
          <div className="sol-eyebrow">
            <span className="sol-eyebrow-dot" />
            <span>FREQUENTLY ASKED QUESTIONS</span>
          </div>
          <h2 className="sol-heading" style={{ marginBottom: 32 }}>
            Clear answers{" "}
            <span className="sol-heading-muted">before you move.</span>
          </h2>
          <Collapse
            bordered={false}
            expandIconPosition="end"
            style={{ background: "transparent" }}
            items={[
              {
                key: "1",
                label: <span style={{ fontWeight: 600, fontSize: 15, color: "#0b0b0b" }}>What documents do I need to rent a property?</span>,
                children: <p style={{ color: "#6e6e6e", margin: 0, lineHeight: 1.65 }}>Typically your passport, residence card (or COE/visa), proof of income or student enrollment, and emergency contact details. Our advisors guide you through every document.</p>,
                style: { background: "#f5f5f5", borderRadius: 18, marginBottom: 12, padding: "6px 12px" },
              },
              {
                key: "2",
                label: <span style={{ fontWeight: 600, fontSize: 15, color: "#0b0b0b" }}>What fees are involved in renting a property?</span>,
                children: <p style={{ color: "#6e6e6e", margin: 0, lineHeight: 1.65 }}>Upfront costs vary by property and may include security deposit, guarantor fee, fire insurance, and key money. We provide a transparent itemized breakdown before you apply.</p>,
                style: { background: "#f5f5f5", borderRadius: 18, marginBottom: 12, padding: "6px 12px" },
              },
              {
                key: "3",
                label: <span style={{ fontWeight: 600, fontSize: 15, color: "#0b0b0b" }}>Can I arrange property viewings?</span>,
                children: <p style={{ color: "#6e6e6e", margin: 0, lineHeight: 1.65 }}>Yes—both in-person and live video viewings are available for properties across Japan and Sri Lanka.</p>,
                style: { background: "#f5f5f5", borderRadius: 18, marginBottom: 12, padding: "6px 12px" },
              },
              {
                key: "4",
                label: <span style={{ fontWeight: 600, fontSize: 15, color: "#0b0b0b" }}>Do you provide support in multiple languages?</span>,
                children: <p style={{ color: "#6e6e6e", margin: 0, lineHeight: 1.65 }}>Yes, our team supports English, Japanese, and Sinhala so every step from search to contract signing is effortless.</p>,
                style: { background: "#f5f5f5", borderRadius: 18, marginBottom: 12, padding: "6px 12px" },
              },
            ]}
          />
        </motion.section>

        {/* ================================================================
            READY TO FIND YOUR DREAM HOME CTA — SOLTERA Dark Editorial Banner
            ================================================================ */}
        <motion.section
          initial={{ opacity: 0, y: 36 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          style={{ maxWidth: 1320, margin: "0 auto", padding: isMobile ? "0 18px 64px" : "0 48px 96px" }}
        >
          <div
            style={{
              position: "relative",
              borderRadius: isMobile ? 24 : 36,
              overflow: "hidden",
              padding: isMobile ? "56px 24px" : "88px 48px",
              textAlign: "center",
              background: "#0b0b0b",
            }}
          >
            <SmoothSlideImage
              src={LANDING_SLIDER_IMAGES[(landingSlideIdx + 18) % LANDING_SLIDER_IMAGES.length]}
              alt="Dream Home"
              style={{ position: "absolute", inset: 0, width: "100%", height: "100%", zIndex: 0 }}
            />
            <div style={{ position: "absolute", inset: 0, zIndex: 1, background: "rgba(11, 11, 11, 0.62)" }} />
            <div style={{ position: "relative", zIndex: 2, maxWidth: 680, margin: "0 auto" }}>
              <h2 style={{ fontSize: "clamp(28px, 4vw, 48px)", fontWeight: 600, color: "#ffffff", letterSpacing: "-0.03em", margin: "0 0 14px" }}>
                Ready to Find Your Dream Home?
              </h2>
              <p style={{ fontSize: 15, color: "rgba(255,255,255,0.85)", marginBottom: 28 }}>
                Start your property search today or submit a custom request to our expert advisors.
              </p>
              <div style={{ display: "flex", justifyContent: "center", gap: 12, flexWrap: "wrap" }}>
                <button type="button" className="sol-pill-btn-light" onClick={() => navigate("/properties")}>
                  <span>Browse Properties</span>
                  <span className="sol-arrow-circle">→</span>
                </button>
                <button type="button" className="sol-pill-btn" onClick={() => setContactModalVisible(true)}>
                  <span>Contact Us</span>
                  <span className="sol-arrow-circle">→</span>
                </button>
              </div>
            </div>
          </div>
        </motion.section>

      </Content>

      <FooterComponent />

      {/* Contact Modal */}
      <Modal
        wrapClassName="sol-modal"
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

    </Layout>
  );
};

export default HomePage; 