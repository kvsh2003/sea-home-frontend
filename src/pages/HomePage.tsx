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
import frontendMailService from '../services/frontendMailService';
import { INTERNATIONAL_COUNTRIES } from '../config/countries';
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
  const [registeredPartners, setRegisteredPartners] = useState<any[]>([]);
  const [sendToAllInCountry, setSendToAllInCountry] = useState<boolean>(true);
  const [selectedTargetCompanyIds, setSelectedTargetCompanyIds] = useState<string[]>([]);
  const [rawPublicApartments, setRawPublicApartments] = useState<any[]>([]);
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [homeFilter, setHomeFilter] = useState<{
    keyword: string;
    country?: string;
    purpose?: string;
    type?: string;
    layout?: string;
    currency?: string;
    minPrice?: number;
    maxPrice?: number;
    bedrooms?: number;
    furnished: boolean;
    petFriendly: boolean;
    visaFriendly: boolean;
    noGuarantor: boolean;
  }>({
    keyword: '',
    furnished: false,
    petFriendly: false,
    visaFriendly: false,
    noGuarantor: false,
  });

  const liveFilteredProperties = React.useMemo(() => {
    const kw = homeFilter.keyword.trim().toLowerCase();
    return rawPublicApartments.filter((apt: any) => {
      if (apt.status && apt.status !== 'active') return false;
      if (kw) {
        const hay = [
          apt.title,
          apt.location,
          apt.propertyAddress,
          apt.region,
          apt.city,
          apt.type,
          apt.layout,
          apt.nearestStation,
          ...(Array.isArray(apt.nearbyStations) ? apt.nearbyStations.map((s: any) => s?.name || '') : []),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!hay.includes(kw)) return false;
      }
      if (homeFilter.country) {
        const code = String(apt.countryCode || '').toUpperCase();
        if (code !== homeFilter.country.toUpperCase()) return false;
      }
      if (homeFilter.purpose) {
        const purpose = String(apt.listingPurpose || 'rent').toLowerCase();
        if (purpose !== homeFilter.purpose.toLowerCase()) return false;
      }
      if (homeFilter.type) {
        const tStr = String(apt.type || apt.propertyType || '').toLowerCase();
        if (!tStr.includes(homeFilter.type.toLowerCase())) return false;
      }
      if (homeFilter.layout) {
        if (String(apt.layout || '').toUpperCase() !== homeFilter.layout.toUpperCase()) return false;
      }
      if (homeFilter.currency) {
        if (String(apt.currency || 'JPY').toUpperCase() !== homeFilter.currency.toUpperCase()) return false;
      }
      const price = Number(apt.rent || 0);
      if (homeFilter.minPrice !== undefined && price < homeFilter.minPrice) return false;
      if (homeFilter.maxPrice !== undefined && price > homeFilter.maxPrice) return false;
      if (homeFilter.bedrooms !== undefined) {
        const b = typeof apt.bedrooms === 'number' ? apt.bedrooms : parseInt(String(apt.layout || '').match(/\d+/)?.[0] || '0', 10);
        if (b < homeFilter.bedrooms) return false;
      }
      if (homeFilter.furnished && !apt.furnished) return false;
      if (homeFilter.petFriendly && !apt.petFriendly) return false;
      if (homeFilter.visaFriendly && !apt.visaFriendly) return false;
      if (homeFilter.noGuarantor && !apt.noGuarantor) return false;
      return true;
    });
  }, [rawPublicApartments, homeFilter]);

  const handleApplyHomeFilter = () => {
    const params = new URLSearchParams();
    if (homeFilter.keyword.trim()) params.set('keyword', homeFilter.keyword.trim());
    if (homeFilter.country) params.set('country', homeFilter.country);
    if (homeFilter.purpose) params.set('purpose', homeFilter.purpose);
    if (homeFilter.type) params.set('type', homeFilter.type);
    if (homeFilter.layout) params.set('layout', homeFilter.layout);
    if (homeFilter.currency) params.set('currency', homeFilter.currency);
    if (homeFilter.minPrice !== undefined && homeFilter.minPrice > 0) params.set('minPrice', String(homeFilter.minPrice));
    if (homeFilter.maxPrice !== undefined && homeFilter.maxPrice > 0) params.set('maxPrice', String(homeFilter.maxPrice));
    if (homeFilter.bedrooms !== undefined && homeFilter.bedrooms > 0) params.set('bedrooms', String(homeFilter.bedrooms));
    if (homeFilter.furnished) params.set('furnished', 'true');
    if (homeFilter.petFriendly) params.set('petFriendly', 'true');
    if (homeFilter.visaFriendly) params.set('visaFriendly', 'true');
    if (homeFilter.noGuarantor) params.set('noGuarantor', 'true');
    setFilterModalVisible(false);
    const qs = params.toString();
    navigate(qs ? `/properties?${qs}` : '/properties');
  };

  useEffect(() => {
    fetch(`${API_BASE_URL}/users/agents`)
      .then((r) => r.json())
      .then((res) => {
        const list = res?.data || res || [];
        if (Array.isArray(list)) setRegisteredPartners(list);
      })
      .catch(() => {});
  }, []);

  const effectiveRequestCountry =
    searchFilters.country === 'Other'
      ? String((searchFilters as any).customCountry || '').trim()
      : String(searchFilters.country || '').trim();

  const matchingCountryPartners = React.useMemo(() => {
    if (!effectiveRequestCountry) return [];
    const target = effectiveRequestCountry.toLowerCase();
    return registeredPartners.filter((p: any) => {
      const compMatch = String(p.country || '').trim().toLowerCase() === target;
      const subMatch = Array.isArray(p.subAgents)
        && p.subAgents.some((sa: any) => String(sa?.country || '').trim().toLowerCase() === target);
      return compMatch || subMatch;
    });
  }, [registeredPartners, effectiveRequestCountry]);

  const isNonUserLoggedIn = isAuthenticated && user?.role !== 'user';
  const [activeShowcaseIdx, setActiveShowcaseIdx] = useState(0);
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [contactForm] = Form.useForm();

  useEffect(() => {
    const handleOpenContact = () => setContactModalVisible(true);
    window.addEventListener('open-contact-modal', handleOpenContact);
    return () => window.removeEventListener('open-contact-modal', handleOpenContact);
  }, []);

  const openAuthModal = (tab: 'login' | 'signup', role?: 'user' | 'company') => {
    window.dispatchEvent(new CustomEvent('open-auth-modal', { detail: { tab, role } }));
  };

  const handleBuyPropertyCta = () => {
    if (isAuthenticated) {
      navigate('/properties');
    } else {
      openAuthModal('signup', 'user');
    }
  };

  const handleSellPropertyCta = async () => {
    if (!isAuthenticated) {
      openAuthModal('signup', 'company');
      return;
    }

    const roleStr = String(user?.role || '');
    if (roleStr === 'admin' || roleStr === 'company_agent') {
      navigate('/list-property');
      return;
    }

    if (roleStr !== 'company') {
      message.info('Please create or sign in with a Company account to list & sell properties.');
      openAuthModal('signup', 'company');
      return;
    }

    // For company accounts, verify all mandatory Company Settings are filled before opening Add Property
    try {
      const token = localStorage.getItem('seahome_token');
      const res = await fetch(`${API_BASE_URL}/companies/my-company`, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      const data = res.ok ? await res.json().catch(() => null) : null;
      const info = data?.data || {};
      const pf = info.portfolio || {};
      const missing: string[] = [];
      if (!info.name || !String(info.name).trim()) missing.push('Company Name');
      if (!info.phone || !String(info.phone).trim()) missing.push('Phone Number');
      if (!info.country || !String(info.country).trim()) missing.push('Country');
      if (!info.address || !String(info.address).trim()) missing.push('Address');
      if (!(info.logo || user?.avatar)) missing.push('Company Logo');
      if (!Array.isArray(info.supportedLanguages) || info.supportedLanguages.length === 0) missing.push('Supported Languages');
      if (!pf.headline || !String(pf.headline).trim()) missing.push('Portfolio Headline');
      if (!pf.bio || !String(pf.bio).trim()) missing.push('About Your Company');
      if ((!pf.location || !String(pf.location).trim()) && (!info.address || !String(info.address).trim())) missing.push('Portfolio Location');
      if (!Array.isArray(pf.specializations) || pf.specializations.length === 0) missing.push('Specializations');

      if (missing.length > 0) {
        message.warning(`Please complete your Company Settings first (${missing.slice(0, 3).join(', ')}${missing.length > 3 ? '...' : ''}) before adding a property.`);
        const { getCompanyDashboardUrl } = await import('../utils/companyUtils');
        const uid = String((user as any)?.id || (user as any)?._id || '');
        const settingsUrl = getCompanyDashboardUrl(info.name || user?.name || 'company', uid, 'settings');
        navigate(`${settingsUrl}?next=/list-property`);
        return;
      }
    } catch {
      // fallback to list-property if check fails
    }

    navigate('/list-property');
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
      desc: 'We analyze your relocation goals, budget, visa requirements, and preferred neighborhoods worldwide to define the most efficient path forward.',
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
          setRawPublicApartments(response.data);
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
      // Full field validation for Property Request
      const todayStr = new Date().toISOString().split('T')[0];
      const validationErrors: string[] = [];

      const nameVal = String(searchFilters.customerName || '').trim();
      if (!nameVal || nameVal.length < 2) {
        validationErrors.push('Name must be at least 2 characters');
      } else if (/^\d+$/.test(nameVal)) {
        validationErrors.push('Name cannot contain only numbers');
      }

      const resolvedReqCountry =
        searchFilters.country === 'Other'
          ? String((searchFilters as any).customCountry || '').trim()
          : String(searchFilters.country || '').trim();
      if (!resolvedReqCountry || resolvedReqCountry.length < 2) {
        validationErrors.push('Please select or enter a valid Country');
      }

      const prefVal = String(searchFilters.prefecture || '').trim();
      if (!prefVal || prefVal.length < 2) {
        validationErrors.push('Prefecture must be at least 2 characters');
      }

      const cityVal = String(searchFilters.city || '').trim();
      if (!cityVal || cityVal.length < 2) {
        validationErrors.push('City must be at least 2 characters');
      }

      if (!searchFilters.visaType || !String(searchFilters.visaType).trim()) {
        validationErrors.push('Please select a Visa Type');
      }

      const moveDateVal = String(searchFilters.moveInDate || '').trim();
      if (!moveDateVal) {
        validationErrors.push('Please select a Moving Date');
      } else if (moveDateVal < todayStr) {
        validationErrors.push('Moving Date cannot be in the past');
      }

      const parsePositiveNum = (v?: string) => {
        const cleaned = String(v || '').replace(/[^0-9.]/g, '');
        const num = Number(cleaned);
        return cleaned.length > 0 && !Number.isNaN(num) && num > 0;
      };
      if (!parsePositiveNum(searchFilters.rentBudget)) {
        validationErrors.push('Average Rent must be a valid positive amount');
      }
      if (!parsePositiveNum(searchFilters.initialCost)) {
        validationErrors.push('Max Initial Cost must be a valid positive amount');
      }

      const personsRaw = String(searchFilters.numberOfPersons || '').trim();
      const personsNum = Number(personsRaw);
      if (!personsRaw || !Number.isInteger(personsNum) || personsNum < 1 || personsNum > 20) {
        validationErrors.push('How Many Persons must be a whole number between 1 and 20');
      }

      const relationVal = String(searchFilters.relation || '').trim();
      if (relationVal && /^\d+$/.test(relationVal)) {
        validationErrors.push('Relation must be text (e.g., Friends, Family, Spouse), not a number');
      }

      if (!searchFilters.hasJapaneseEmergencyContact) {
        validationErrors.push('Please select Yes or No for Local Emergency Contact');
      }

      const isValidPhoneOrUrl = (v?: string) => {
        const s = String(v || '').trim();
        if (!s) return false;
        const digitsOnly = s.replace(/[\s\-()]/g, '');
        if (/^\+?\d{7,15}$/.test(digitsOnly)) return true;
        if (/^(https?:\/\/)?([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(\/\S*)?$/.test(s)) return true;
        return false;
      };
      if (!isValidPhoneOrUrl(searchFilters.customerSnsLink)) {
        validationErrors.push('Customer SNS must be a valid phone number (7–15 digits) or link (e.g., https://...)');
      }

      if (user?.role === 'agent') {
        if (!searchFilters.customerUserId || !String(searchFilters.customerUserId).trim()) {
          validationErrors.push('Customer User ID is required');
        }
        if (customerUserIdError) {
          validationErrors.push(customerUserIdError);
        }
      }

      if (validationErrors.length > 0) {
        message.error(validationErrors[0]);
        return;
      }

      // Show loading state
      message.loading('Sending your request to our team...', 0);

      // Prepare request data for company dashboard
      const requestData: any = {
        customerId: getUserId(user) || 'anonymous',
        customerName: searchFilters.customerName || user?.name || 'Anonymous User',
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
        country: resolvedReqCountry,
        prefecture: searchFilters.prefecture || '',
        city: searchFilters.city || '',
        stationName: searchFilters.stationName || '',
        schoolLocation: searchFilters.schoolLocation || '',
        schoolName: searchFilters.schoolName || '',
        workplaceLocation: searchFilters.workplaceLocation || '',
        workplaceName: searchFilters.workplaceName || '',
        numberOfPersons: searchFilters.numberOfPersons || '',
        relation: searchFilters.relation || '',
        hasJapaneseEmergencyContact: searchFilters.hasJapaneseEmergencyContact || '',
        customerSnsLink: searchFilters.customerSnsLink || '',
        customerSnsGroupLink: searchFilters.customerSnsGroupLink || '',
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
      
      if (isAuthenticated && user?.role !== 'user') {
        message.warning('Property requests on the landing page are available for User accounts only.');
        return;
      }

      const resolvedTargetCompanyIds =
        !sendToAllInCountry && selectedTargetCompanyIds.length > 0
          ? selectedTargetCompanyIds
          : matchingCountryPartners.map((p: any) => String(p._id || p.id)).filter(Boolean);

      // Make API request to send housing request
      const response = await housingRequestService.submitHousingRequest({
        ...requestData,
        targetCompanyIds: resolvedTargetCompanyIds,
      } as any);
      
      // Hide loading message
      message.destroy();
      
      if (response.success) {
        // Broadcast email notification to all registered companies in the background
        if (Array.isArray(response.companyEmails) && response.companyEmails.length > 0) {
          frontendMailService
            .sendPropertyRequestBroadcastEmail(response.companyEmails, requestData)
            .catch(() => {});
        }
        // Send confirmation email to the user who submitted the request
        const userNotifyEmail = user?.email || requestData.customerEmail;
        if (userNotifyEmail && userNotifyEmail !== 'anonymous@seahome.net') {
          frontendMailService
            .sendPropertyRequestSubmittedUserEmail(userNotifyEmail, requestData)
            .catch(() => {});
        }

        message.success(
          response.notifiedCompaniesCount
            ? `Property request submitted and sent to ${response.notifiedCompaniesCount} companies!`
            : t('home.requestSent')
        );

        // Reset form
        setSearchFilters({});
        setSelectedTargetCompanyIds([]);
        setSendToAllInCountry(true);
        setRequestModalVisible(false);

        // Redirect user to their dashboard to view / manage their request
        if (user?.name) {
          const dashboardUrl = getUserDashboardUrl(user.name);
          navigate(`${dashboardUrl}?tab=property-requests`);
        } else {
          navigate('/user-dashboard?tab=property-requests');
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
                  : 'Modern living is more than a location. It simplifies relocation and gives you verified homes worldwide today.'}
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

              {/* Buy / Sell Property + Filter CTA Buttons */}
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                <button
                  type="button"
                  className="sol-pill-btn"
                  onClick={handleBuyPropertyCta}
                >
                  <span>{i18n.language?.startsWith('ja') ? '物件を購入・探す' : 'Buy Property'}</span>
                  <span className="sol-arrow-circle">→</span>
                </button>
                <button
                  type="button"
                  className="sol-pill-btn-light"
                  onClick={handleSellPropertyCta}
                >
                  <span>{i18n.language?.startsWith('ja') ? '物件を売却・掲載' : 'Sell Property'}</span>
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
                    : 'Years of expertise in global residential living.'}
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
                Explore Verified Listings Worldwide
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
                <h2 className="sol-heading" style={{ fontSize: isMobile ? 22 : 28 }}>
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
                  </div>
                </Col>
              </Row>
            </div>


        {/* Default-Visible Inline Property Request Form (User Role Only) — SOLTERA Monochrome Theme */}
        <div id="property-request-form-section" style={{ marginTop: 24 }}>
          <div
            style={{
              background: "#ffffff",
              border: "1px solid #e5e7eb",
              borderRadius: 28,
              padding: isMobile ? "24px 18px" : "34px 36px",
              boxShadow: "0 12px 36px rgba(0,0,0,0.04)",
            }}
          >
            <div style={{ marginBottom: 20 }}>
              <div className="sol-eyebrow" style={{ marginBottom: 6 }}>
                <span className="sol-eyebrow-dot" />
                <span>HOUSING REQUEST FORM</span>
              </div>
              <div style={{ fontSize: 24, fontWeight: 600, color: "#0b0b0b", letterSpacing: "-0.02em" }}>
                {translate("requestPanel.title", "Submit Your Property Request")}
              </div>
              <div style={{ fontSize: 13.5, fontWeight: 400, color: "#6b7280", marginTop: 2 }}>
                {translate("requestPanel.subtitle", "Tell us what you are looking for and choose registered companies in your selected country")}
              </div>
              {isNonUserLoggedIn && (
                <div
                  style={{
                    marginTop: 12,
                    padding: "10px 14px",
                    borderRadius: 12,
                    background: "#fef3c7",
                    border: "1px solid #fde68a",
                    color: "#92400e",
                    fontSize: 13,
                    fontWeight: 600,
                  }}
                >
                  Landing page property requests are available for User accounts only. Please use your dashboard to manage requests.
                </div>
              )}
            </div>
            <div style={{ paddingTop: 4 }}>
            {isAuthenticated && user?.role === "agent" && (
              <div style={{ marginBottom: 16, padding: 14, borderRadius: 14, background: "#f7f7f7", border: "1px solid #e5e5e5" }}>
                <Text strong style={{ fontSize: 12, color: "#0b0b0b", display: "block", marginBottom: 6 }}>
                  {translate("requestPanel.customerUserId", "Customer User ID")} *
                </Text>
                <Input
                  placeholder={translate("placeholders.customerUserId", "Enter customer user ID")}
                  size="large"
                  style={{ borderRadius: 12 }}
                  value={searchFilters.customerUserId || ""}
                  onChange={(e) => {
                    setSearchFilters({ ...searchFilters, customerUserId: e.target.value });
                    if (customerUserIdError) setCustomerUserIdError("");
                  }}
                  onBlur={async (e) => {
                    const userId = e.target.value.trim();
                    if (!userId) {
                      setCustomerUserIdError("");
                      return;
                    }
                    setValidatingUserId(true);
                    setCustomerUserIdError("");
                    try {
                      const result = await userService.checkUserExists(userId);
                      if (result.exists === false) {
                        setCustomerUserIdError("User ID not found");
                      } else if (result.exists === true && result.user?.name && !searchFilters.customerName) {
                        setSearchFilters({ ...searchFilters, customerUserId: userId, customerName: result.user.name });
                      }
                    } catch {
                      // ignore
                    } finally {
                      setValidatingUserId(false);
                    }
                  }}
                />
                {customerUserIdError && (
                  <Text type="danger" style={{ fontSize: 12, marginTop: 4, display: "block" }}>{customerUserIdError}</Text>
                )}
              </div>
            )}

            <Row gutter={[14, 14]}>
              <Col xs={24} sm={12} md={6}>
                <Text strong style={{ fontSize: 12.5, color: "#0b0b0b", display: "block", marginBottom: 6 }}>
                  Name *
                </Text>
                <Input
                  size="large"
                  placeholder="Enter your full name"
                  style={{ borderRadius: 12 }}
                  value={searchFilters.customerName || ""}
                  onChange={(e) => setSearchFilters({ ...searchFilters, customerName: e.target.value })}
                />
              </Col>

              <Col xs={24} sm={12} md={6}>
                <Text strong style={{ fontSize: 12.5, color: "#0b0b0b", display: "block", marginBottom: 6 }}>
                  Country *
                </Text>
                <Select
                  size="large"
                  showSearch
                  placeholder="Select country"
                  style={{ width: "100%" }}
                  value={searchFilters.country || undefined}
                  onChange={(val) => {
                    setSearchFilters({ ...searchFilters, country: val });
                    setSelectedTargetCompanyIds([]);
                    setSendToAllInCountry(true);
                  }}
                >
                  {INTERNATIONAL_COUNTRIES.map((c) => (
                    <Option key={c.code} value={c.name}>
                      {c.flag} {c.name}
                    </Option>
                  ))}
                  <Option value="Other">Other (Type country)</Option>
                </Select>
                {searchFilters.country === "Other" && (
                  <Input
                    size="large"
                    placeholder="Type your country name"
                    style={{ borderRadius: 12, marginTop: 8 }}
                    value={(searchFilters as any).customCountry || ""}
                    onChange={(e) => setSearchFilters({ ...searchFilters, customCountry: e.target.value } as any)}
                  />
                )}
              </Col>

              <Col xs={24} sm={12} md={6}>
                <Text strong style={{ fontSize: 12.5, color: "#0b0b0b", display: "block", marginBottom: 6 }}>
                  Prefecture / State *
                </Text>
                <Input
                  size="large"
                  placeholder="e.g., State / Province / Region"
                  style={{ borderRadius: 12 }}
                  value={searchFilters.prefecture || ""}
                  onChange={(e) => setSearchFilters({ ...searchFilters, prefecture: e.target.value })}
                />
              </Col>

              <Col xs={24} sm={12} md={6}>
                <Text strong style={{ fontSize: 12.5, color: "#0b0b0b", display: "block", marginBottom: 6 }}>
                  City *
                </Text>
                <Input
                  size="large"
                  placeholder="e.g., City / Ward"
                  style={{ borderRadius: 12 }}
                  value={searchFilters.city || ""}
                  onChange={(e) => setSearchFilters({ ...searchFilters, city: e.target.value })}
                />
              </Col>

              <Col xs={24} sm={12} md={8}>
                <Text strong style={{ fontSize: 12.5, color: "#0b0b0b", display: "block", marginBottom: 6 }}>
                  Near Stations <Text type="secondary" style={{ fontWeight: 400, fontSize: 11.5 }}>(Optional)</Text>
                </Text>
                <Input
                  size="large"
                  placeholder="e.g., Downtown, Midtown"
                  style={{ borderRadius: 12 }}
                  value={searchFilters.stationName || ""}
                  onChange={(e) => setSearchFilters({ ...searchFilters, stationName: e.target.value })}
                />
              </Col>

              <Col xs={24} sm={12} md={8}>
                <Text strong style={{ fontSize: 12.5, color: "#0b0b0b", display: "block", marginBottom: 6 }}>
                  Visa Type *
                </Text>
                <Select
                  size="large"
                  placeholder="Select visa type"
                  style={{ width: "100%" }}
                  value={searchFilters.visaType || undefined}
                  onChange={(val) => setSearchFilters({ ...searchFilters, visaType: val })}
                >
                  <Option value="Student Visa">Student Visa</Option>
                  <Option value="Working Visa">Working Visa</Option>
                  <Option value="Spouse Visa">Spouse Visa</Option>
                  <Option value="Permanent Resident">Permanent Resident</Option>
                  <Option value="Refugee Visa">Refugee Visa</Option>
                  <Option value="Other">Other (Type country)</Option>
                </Select>
                {searchFilters.country === "Other" && (
                  <Input
                    size="large"
                    placeholder="Type your country name"
                    style={{ borderRadius: 12, marginTop: 8 }}
                    value={(searchFilters as any).customCountry || ""}
                    onChange={(e) => setSearchFilters({ ...searchFilters, customCountry: e.target.value } as any)}
                  />
                )}
              </Col>

              <Col xs={24} sm={12} md={8}>
                <Text strong style={{ fontSize: 12.5, color: "#0b0b0b", display: "block", marginBottom: 6 }}>
                  Moving Date *
                </Text>
                <Input
                  type="date"
                  size="large"
                  min={new Date().toISOString().split("T")[0]}
                  style={{ borderRadius: 12 }}
                  value={searchFilters.moveInDate || ""}
                  onChange={(e) => setSearchFilters({ ...searchFilters, moveInDate: e.target.value })}
                />
              </Col>

              <Col xs={24} sm={12} md={6}>
                <Text strong style={{ fontSize: 12.5, color: "#0b0b0b", display: "block", marginBottom: 6 }}>
                  School Location <Text type="secondary" style={{ fontWeight: 400, fontSize: 11.5 }}>(Optional)</Text>
                </Text>
                <Input
                  size="large"
                  placeholder="School city / area"
                  style={{ borderRadius: 12 }}
                  value={searchFilters.schoolLocation || ""}
                  onChange={(e) => setSearchFilters({ ...searchFilters, schoolLocation: e.target.value })}
                />
              </Col>

              <Col xs={24} sm={12} md={6}>
                <Text strong style={{ fontSize: 12.5, color: "#0b0b0b", display: "block", marginBottom: 6 }}>
                  School Name <Text type="secondary" style={{ fontWeight: 400, fontSize: 11.5 }}>(Optional)</Text>
                </Text>
                <Input
                  size="large"
                  placeholder="Enter school name"
                  style={{ borderRadius: 12 }}
                  value={searchFilters.schoolName || ""}
                  onChange={(e) => setSearchFilters({ ...searchFilters, schoolName: e.target.value })}
                />
              </Col>

              <Col xs={24} sm={12} md={6}>
                <Text strong style={{ fontSize: 12.5, color: "#0b0b0b", display: "block", marginBottom: 6 }}>
                  Work Place Location <Text type="secondary" style={{ fontWeight: 400, fontSize: 11.5 }}>(Optional)</Text>
                </Text>
                <Input
                  size="large"
                  placeholder="Workplace city / area"
                  style={{ borderRadius: 12 }}
                  value={searchFilters.workplaceLocation || ""}
                  onChange={(e) => setSearchFilters({ ...searchFilters, workplaceLocation: e.target.value })}
                />
              </Col>

              <Col xs={24} sm={12} md={6}>
                <Text strong style={{ fontSize: 12.5, color: "#0b0b0b", display: "block", marginBottom: 6 }}>
                  Work Place Name <Text type="secondary" style={{ fontWeight: 400, fontSize: 11.5 }}>(Optional)</Text>
                </Text>
                <Input
                  size="large"
                  placeholder="Enter company name"
                  style={{ borderRadius: 12 }}
                  value={searchFilters.workplaceName || ""}
                  onChange={(e) => setSearchFilters({ ...searchFilters, workplaceName: e.target.value })}
                />
              </Col>

              <Col xs={24} sm={12} md={6}>
                <Text strong style={{ fontSize: 12.5, color: "#0b0b0b", display: "block", marginBottom: 6 }}>
                  Average Rent *
                </Text>
                <Input
                  size="large"
                  placeholder="e.g., ¥65,000 / month"
                  style={{ borderRadius: 12 }}
                  value={searchFilters.rentBudget || ""}
                  onChange={(e) => setSearchFilters({ ...searchFilters, rentBudget: e.target.value })}
                />
              </Col>

              <Col xs={24} sm={12} md={6}>
                <Text strong style={{ fontSize: 12.5, color: "#0b0b0b", display: "block", marginBottom: 6 }}>
                  Max Initial Cost *
                </Text>
                <Input
                  size="large"
                  placeholder="e.g., ¥150,000"
                  style={{ borderRadius: 12 }}
                  value={searchFilters.initialCost || ""}
                  onChange={(e) => setSearchFilters({ ...searchFilters, initialCost: e.target.value })}
                />
              </Col>

              <Col xs={24} sm={12} md={6}>
                <Text strong style={{ fontSize: 12.5, color: "#0b0b0b", display: "block", marginBottom: 6 }}>
                  How Many Persons *
                </Text>
                <Input
                  size="large"
                  placeholder="e.g., 1, 2, 3..."
                  style={{ borderRadius: 12 }}
                  value={searchFilters.numberOfPersons || ""}
                  onChange={(e) => setSearchFilters({ ...searchFilters, numberOfPersons: e.target.value })}
                />
              </Col>

              <Col xs={24} sm={12} md={6}>
                <Text strong style={{ fontSize: 12.5, color: "#0b0b0b", display: "block", marginBottom: 6 }}>
                  Relation <Text type="secondary" style={{ fontWeight: 400, fontSize: 11.5 }}>(Optional)</Text>
                </Text>
                <Input
                  size="large"
                  placeholder="e.g., Friends, Family, Spouse"
                  style={{ borderRadius: 12 }}
                  value={searchFilters.relation || ""}
                  onChange={(e) => setSearchFilters({ ...searchFilters, relation: e.target.value })}
                />
              </Col>

              <Col xs={24} sm={12} md={8}>
                <Text strong style={{ fontSize: 12.5, color: "#0b0b0b", display: "block", marginBottom: 6 }}>
                  Do you have a local emergency contact? *
                </Text>
                <Select
                  size="large"
                  placeholder="Select Yes or No"
                  style={{ width: "100%" }}
                  value={searchFilters.hasJapaneseEmergencyContact || undefined}
                  onChange={(val) => setSearchFilters({ ...searchFilters, hasJapaneseEmergencyContact: val })}
                >
                  <Option value="yes">Yes</Option>
                  <Option value="no">No</Option>
                </Select>
              </Col>

              <Col xs={24} sm={12} md={12}>
                <Text strong style={{ fontSize: 12.5, color: "#0b0b0b", display: "block", marginBottom: 6 }}>
                  Customer SNS Number / Link (WhatsApp / Facebook / Any) *
                </Text>
                <Input
                  size="large"
                  placeholder="Enter WhatsApp number or Facebook / SNS link"
                  style={{ borderRadius: 12 }}
                  value={searchFilters.customerSnsLink || ""}
                  onChange={(e) => setSearchFilters({ ...searchFilters, customerSnsLink: e.target.value })}
                />
              </Col>
            </Row>

            {/* Country-Filtered Registered Companies / Agents Selector (Non-intrusive) */}
            {effectiveRequestCountry && (
              <div
                style={{
                  marginTop: 16,
                  padding: "14px 16px",
                  borderRadius: 16,
                  background: "#f8f9fa",
                  border: "1px solid #e5e7eb",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, marginBottom: matchingCountryPartners.length > 0 ? 12 : 0 }}>
                  <div>
                    <div style={{ fontSize: 12.5, fontWeight: 700, color: "#0b0b0b" }}>
                      Registered Companies &amp; Agents in {effectiveRequestCountry} ({matchingCountryPartners.length})
                    </div>
                    <div style={{ fontSize: 11.5, color: "#6b7280" }}>
                      Send your request to all companies in {effectiveRequestCountry}, or select specific company(ies) you prefer.
                    </div>
                  </div>
                  {matchingCountryPartners.length > 0 && (
                    <div style={{ display: "inline-flex", background: "#ffffff", border: "1px solid #e5e7eb", borderRadius: 999, padding: 3 }}>
                      <button
                        type="button"
                        onClick={() => {
                          setSendToAllInCountry(true);
                          setSelectedTargetCompanyIds([]);
                        }}
                        style={{
                          height: 28,
                          padding: "0 12px",
                          borderRadius: 999,
                          border: "none",
                          background: sendToAllInCountry ? "#0b0b0b" : "transparent",
                          color: sendToAllInCountry ? "#ffffff" : "#52525b",
                          fontSize: 11.5,
                          fontWeight: 600,
                          cursor: "pointer",
                        }}
                      >
                        All ({matchingCountryPartners.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setSendToAllInCountry(false)}
                        style={{
                          height: 28,
                          padding: "0 12px",
                          borderRadius: 999,
                          border: "none",
                          background: !sendToAllInCountry ? "#0b0b0b" : "transparent",
                          color: !sendToAllInCountry ? "#ffffff" : "#52525b",
                          fontSize: 11.5,
                          fontWeight: 600,
                          cursor: "pointer",
                        }}
                      >
                        Choose Specific
                      </button>
                    </div>
                  )}
                </div>

                {matchingCountryPartners.length === 0 ? (
                  <div style={{ fontSize: 12.5, color: "#6b7280", padding: "12px 14px", borderRadius: 12, background: "#ffffff", border: "1px dashed #d4d4d8" }}>
                    No registered companies found specifically for {effectiveRequestCountry} yet — your request will be shared with our partner network.
                  </div>
                ) : (
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 260px), 1fr))", gap: 10 }}>
                    {matchingCountryPartners.map((partner: any) => {
                      const pid = String(partner._id || partner.id);
                      const isSelected = sendToAllInCountry || selectedTargetCompanyIds.includes(pid);
                      const subCount = Array.isArray(partner.subAgents) ? partner.subAgents.length : 0;
                      const displayName = partner.companyName || partner.name || "Company";
                      const logoSrc = partner.avatar || partner.logo || partner.profileImage || "";
                      const subLabel = [partner.country, partner.location || partner.address].filter(Boolean)[0] || effectiveRequestCountry;
                      return (
                        <div
                          key={pid}
                          role="button"
                          tabIndex={0}
                          onClick={() => {
                            if (sendToAllInCountry) {
                              setSendToAllInCountry(false);
                              setSelectedTargetCompanyIds([pid]);
                            } else {
                              setSelectedTargetCompanyIds((prev) =>
                                prev.includes(pid) ? prev.filter((x) => x !== pid) : [...prev, pid]
                              );
                            }
                          }}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: 12,
                            padding: "12px 14px",
                            borderRadius: 16,
                            border: isSelected ? "1.5px solid #0b0b0b" : "1px solid #e5e7eb",
                            background: isSelected ? "#ffffff" : "#fcfcfc",
                            boxShadow: isSelected ? "0 6px 18px rgba(11,11,11,0.08)" : "none",
                            cursor: "pointer",
                            transition: "all 0.16s ease",
                          }}
                        >
                          <div style={{ display: "flex", alignItems: "center", gap: 11, minWidth: 0 }}>
                            <div
                              style={{
                                width: 42,
                                height: 42,
                                borderRadius: 12,
                                background: "#0b0b0b",
                                color: "#ffffff",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontWeight: 700,
                                fontSize: 15,
                                overflow: "hidden",
                                flexShrink: 0,
                              }}
                            >
                              {logoSrc ? (
                                <img
                                  src={logoSrc}
                                  alt={displayName}
                                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                                  onError={(e) => {
                                    (e.currentTarget as HTMLImageElement).style.display = "none";
                                  }}
                                />
                              ) : (
                                displayName.charAt(0).toUpperCase()
                              )}
                            </div>
                            <div style={{ minWidth: 0 }}>
                              <div style={{ fontSize: 13.5, fontWeight: 700, color: "#0b0b0b", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                {displayName}
                              </div>
                              <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap", marginTop: 3 }}>
                                <span style={{ fontSize: 11, color: "#6b7280", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: 130 }}>
                                  {subLabel}
                                </span>
                                {subCount > 0 && (
                                  <span style={{ fontSize: 10.5, fontWeight: 600, padding: "1px 7px", borderRadius: 999, background: "#f4f4f5", color: "#27272a", border: "1px solid #e4e4e7" }}>
                                    {subCount} {subCount === 1 ? "agent" : "agents"}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                          <div
                            style={{
                              width: 24,
                              height: 24,
                              borderRadius: "50%",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              flexShrink: 0,
                              background: isSelected ? "#0b0b0b" : "#f4f4f5",
                              color: isSelected ? "#ffffff" : "#a1a1aa",
                              fontSize: 12,
                              fontWeight: 700,
                              border: isSelected ? "none" : "1px solid #d4d4d8",
                            }}
                          >
                            {isSelected ? "✓" : ""}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {(() => {
              const isNoCompanySelected = Boolean(
                effectiveRequestCountry &&
                  matchingCountryPartners.length > 0 &&
                  !sendToAllInCountry &&
                  selectedTargetCompanyIds.length === 0
              );
              const isSubmitDisabled = isNonUserLoggedIn || isNoCompanySelected;
              return (
                <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 12, marginTop: 22, paddingTop: 16, borderTop: "1px solid #ececec", flexWrap: "wrap" }}>
                  {isNoCompanySelected && (
                    <span style={{ fontSize: 12.5, color: "#dc2626", fontWeight: 500 }}>
                      Please select at least one company (or switch to &ldquo;All&rdquo;) to submit.
                    </span>
                  )}
                  <button
                    type="button"
                    className="sol-pill-btn"
                    disabled={isSubmitDisabled}
                    onClick={handleSearch}
                    style={{
                      height: 42,
                      padding: "4px 6px 4px 20px",
                      fontSize: 14,
                      opacity: isSubmitDisabled ? 0.45 : 1,
                      cursor: isSubmitDisabled ? "not-allowed" : "pointer",
                    }}
                  >
                    <span>
                      {isNonUserLoggedIn
                        ? "User Accounts Only"
                        : isAuthenticated
                        ? translate("requestPanel.submitButton", "Submit Request")
                        : translate("requestPanel.loginToRequest", "Login to Submit Request")}
                    </span>
                    <span className="sol-arrow-circle" style={{ width: 32, height: 32, fontSize: 13 }}>
                      →
                    </span>
                  </button>
                </div>
              );
            })()}
            </div>
          </div>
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
                      Every residence is inspected for quality, transparent pricing, and legal clarity worldwide.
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

        {/* SOLTERA Monochrome Property Filter Modal */}
        <Modal
          wrapClassName="sol-modal"
          open={filterModalVisible}
          onCancel={() => setFilterModalVisible(false)}
          footer={null}
          width={isMobile ? "96%" : 1240}
          style={{ maxWidth: "94vw" }}
          centered
          title={
            <div>
              <div className="sol-eyebrow" style={{ marginBottom: 6 }}>
                <span className="sol-eyebrow-dot" />
                <span>GLOBAL PROPERTY SEARCH</span>
              </div>
              <div style={{ fontSize: 22, fontWeight: 700, color: "#0b0b0b", letterSpacing: "-0.02em" }}>
                Filter Properties
              </div>
              <div style={{ fontSize: 13, fontWeight: 400, color: "#6b7280", marginTop: 2 }}>
                Narrow down verified homes worldwide by country, budget, layout, and lifestyle features.
              </div>
            </div>
          }
        >
          <div style={{ paddingTop: 10 }}>
            <div style={{ background: "#f8f9fa", border: "1px solid #ececec", borderRadius: 20, padding: isMobile ? 16 : 22 }}>
              <Row gutter={[14, 14]}>
                <Col xs={24} md={12}>
                  <Text strong style={{ fontSize: 12, color: "#374151", display: "block", marginBottom: 6 }}>
                    Search Keyword
                  </Text>
                  <Input
                    size="large"
                    allowClear
                    prefix={<SearchOutlined style={{ color: "#737373" }} />}
                    placeholder="Property title, city, address, or station..."
                    value={homeFilter.keyword}
                    onChange={(e) => setHomeFilter((p) => ({ ...p, keyword: e.target.value }))}
                    style={{ borderRadius: 12 }}
                  />
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Text strong style={{ fontSize: 12, color: "#374151", display: "block", marginBottom: 6 }}>
                    Country
                  </Text>
                  <Select
                    size="large"
                    allowClear
                    showSearch
                    placeholder="Any Country"
                    style={{ width: "100%" }}
                    value={homeFilter.country}
                    onChange={(v) => setHomeFilter((p) => ({ ...p, country: v }))}
                  >
                    {INTERNATIONAL_COUNTRIES.map((c) => (
                      <Option key={c.code} value={c.code}>
                        {c.flag} {c.name}
                      </Option>
                    ))}
                  </Select>
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Text strong style={{ fontSize: 12, color: "#374151", display: "block", marginBottom: 6 }}>
                    Listing Purpose
                  </Text>
                  <Select
                    size="large"
                    allowClear
                    placeholder="Rent or Sale"
                    style={{ width: "100%" }}
                    value={homeFilter.purpose}
                    onChange={(v) => setHomeFilter((p) => ({ ...p, purpose: v }))}
                    options={[
                      { value: "rent", label: "For Rent" },
                      { value: "sale", label: "For Sale" },
                    ]}
                  />
                </Col>

                <Col xs={24} sm={12} md={6}>
                  <Text strong style={{ fontSize: 12, color: "#374151", display: "block", marginBottom: 6 }}>
                    Property Type
                  </Text>
                  <Select
                    size="large"
                    allowClear
                    placeholder="Any Type"
                    style={{ width: "100%" }}
                    value={homeFilter.type}
                    onChange={(v) => setHomeFilter((p) => ({ ...p, type: v }))}
                    options={[
                      { value: "apartment", label: "Apartment" },
                      { value: "house", label: "House" },
                      { value: "condo", label: "Condo" },
                      { value: "villa", label: "Villa" },
                      { value: "studio", label: "Studio" },
                      { value: "room", label: "Room" },
                      { value: "shared", label: "Shared" },
                      { value: "commercial", label: "Commercial" },
                    ]}
                  />
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Text strong style={{ fontSize: 12, color: "#374151", display: "block", marginBottom: 6 }}>
                    Layout
                  </Text>
                  <Select
                    size="large"
                    allowClear
                    placeholder="Any Layout"
                    style={{ width: "100%" }}
                    value={homeFilter.layout}
                    onChange={(v) => setHomeFilter((p) => ({ ...p, layout: v }))}
                    options={["1R", "1K", "1DK", "1LDK", "2K", "2DK", "2LDK", "3LDK", "4LDK"].map((l) => ({ value: l, label: l }))}
                  />
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Text strong style={{ fontSize: 12, color: "#374151", display: "block", marginBottom: 6 }}>
                    Currency
                  </Text>
                  <Select
                    size="large"
                    allowClear
                    placeholder="Any Currency"
                    style={{ width: "100%" }}
                    value={homeFilter.currency}
                    onChange={(v) => setHomeFilter((p) => ({ ...p, currency: v }))}
                    options={["USD", "LKR", "JPY", "EUR", "GBP", "AUD", "SGD", "AED", "INR"].map((c) => ({ value: c, label: c }))}
                  />
                </Col>
                <Col xs={24} sm={12} md={6}>
                  <Text strong style={{ fontSize: 12, color: "#374151", display: "block", marginBottom: 6 }}>
                    Min Bedrooms
                  </Text>
                  <Select
                    size="large"
                    allowClear
                    placeholder="Any"
                    style={{ width: "100%" }}
                    value={homeFilter.bedrooms}
                    onChange={(v) => setHomeFilter((p) => ({ ...p, bedrooms: v }))}
                    options={[1, 2, 3, 4, 5].map((n) => ({ value: n, label: `${n}+ Bedrooms` }))}
                  />
                </Col>

                <Col xs={24} sm={12}>
                  <Text strong style={{ fontSize: 12, color: "#374151", display: "block", marginBottom: 6 }}>
                    Min Price
                  </Text>
                  <InputNumber
                    size="large"
                    min={0}
                    placeholder="e.g., 500"
                    style={{ width: "100%", borderRadius: 12 }}
                    value={homeFilter.minPrice}
                    onChange={(v) => setHomeFilter((p) => ({ ...p, minPrice: typeof v === "number" ? v : undefined }))}
                  />
                </Col>
                <Col xs={24} sm={12}>
                  <Text strong style={{ fontSize: 12, color: "#374151", display: "block", marginBottom: 6 }}>
                    Max Price
                  </Text>
                  <InputNumber
                    size="large"
                    min={0}
                    placeholder="e.g., 5000"
                    style={{ width: "100%", borderRadius: 12 }}
                    value={homeFilter.maxPrice}
                    onChange={(v) => setHomeFilter((p) => ({ ...p, maxPrice: typeof v === "number" ? v : undefined }))}
                  />
                </Col>
              </Row>

              {/* Feature Toggle Pills */}
              <div style={{ marginTop: 16, paddingTop: 14, borderTop: "1px solid #e5e7eb" }}>
                <Text strong style={{ fontSize: 12, color: "#374151", display: "block", marginBottom: 8 }}>
                  Features &amp; Requirements
                </Text>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {[
                    { key: "furnished", label: "Furnished" },
                    { key: "petFriendly", label: "Pet Friendly" },
                    { key: "visaFriendly", label: "Visa Friendly" },
                    { key: "noGuarantor", label: "No Guarantor" },
                  ].map((feat) => {
                    const active = Boolean((homeFilter as any)[feat.key]);
                    return (
                      <button
                        key={feat.key}
                        type="button"
                        onClick={() => setHomeFilter((p) => ({ ...p, [feat.key]: !active }))}
                        style={{
                          height: 36,
                          padding: "0 16px",
                          borderRadius: 999,
                          border: active ? "1.5px solid #0b0b0b" : "1px solid #d4d4d8",
                          background: active ? "#0b0b0b" : "#ffffff",
                          color: active ? "#ffffff" : "#18181b",
                          fontSize: 12.5,
                          fontWeight: 600,
                          cursor: "pointer",
                          transition: "all 0.15s ease",
                        }}
                      >
                        {active ? "✓ " : ""}{feat.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Live Matching Properties Preview (Auto-updates as you type/select) */}
            <div style={{ marginTop: 18 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <div style={{ fontSize: 12.5, fontWeight: 700, color: "#0b0b0b" }}>
                  Matching Properties ({liveFilteredProperties.length})
                </div>
                {liveFilteredProperties.length > 6 && (
                  <span style={{ fontSize: 11.5, color: "#6b7280" }}>
                    Showing top 6 — click &ldquo;Show Matching Properties&rdquo; to view all
                  </span>
                )}
              </div>

              {liveFilteredProperties.length === 0 ? (
                <div style={{ padding: "24px 16px", textAlign: "center", background: "#fafafa", borderRadius: 16, border: "1px dashed #e5e7eb", color: "#6b7280", fontSize: 13 }}>
                  No matching properties found for your current filters. Try adjusting or resetting filters.
                </div>
              ) : (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 240px), 1fr))", gap: 12, maxHeight: 280, overflowY: "auto", paddingRight: 4 }}>
                  {liveFilteredProperties.slice(0, 6).map((apt: any) => {
                    const cur = apt.currency || "JPY";
                    const prefix = cur === "JPY" ? "¥" : `${cur} `;
                    const img = Array.isArray(apt.images) && apt.images[0] ? apt.images[0] : "";
                    return (
                      <div
                        key={apt._id}
                        onClick={() => {
                          setFilterModalVisible(false);
                          navigate(`/property/${apt._id}`);
                        }}
                        style={{
                          display: "flex",
                          gap: 10,
                          padding: 10,
                          borderRadius: 14,
                          background: "#ffffff",
                          border: "1px solid #e5e7eb",
                          cursor: "pointer",
                          alignItems: "center",
                          transition: "all 0.15s ease",
                        }}
                      >
                        <div style={{ width: 64, height: 64, borderRadius: 10, overflow: "hidden", background: "#f4f4f5", flexShrink: 0 }}>
                          {img ? (
                            <img src={img} alt={apt.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                          ) : (
                            <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: "#a1a1aa" }}>
                              <HomeOutlined />
                            </div>
                          )}
                        </div>
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div style={{ fontSize: 13, fontWeight: 700, color: "#0b0b0b", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                            {apt.title || "Property"}
                          </div>
                          <div style={{ fontSize: 11, color: "#6b7280", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", marginTop: 2 }}>
                            {[apt.location || apt.propertyAddress, apt.countryCode].filter(Boolean).join(" · ")}
                          </div>
                          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 5 }}>
                            <span style={{ fontSize: 12.5, fontWeight: 700, color: "#0b0b0b" }}>
                              {prefix}{Number(apt.rent || 0).toLocaleString()}
                            </span>
                            {apt.layout && (
                              <span style={{ fontSize: 10, fontWeight: 600, padding: "1px 7px", borderRadius: 999, background: "#f4f4f5", color: "#374151" }}>
                                {apt.layout}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginTop: 20, flexWrap: "wrap" }}>
              <button
                type="button"
                onClick={() =>
                  setHomeFilter({
                    keyword: "",
                    furnished: false,
                    petFriendly: false,
                    visaFriendly: false,
                    noGuarantor: false,
                  })
                }
                style={{
                  height: 42,
                  padding: "0 20px",
                  borderRadius: 999,
                  border: "1px solid #d4d4d8",
                  background: "#ffffff",
                  color: "#0b0b0b",
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Reset Filters
              </button>
              <button
                type="button"
                className="sol-pill-btn"
                onClick={handleApplyHomeFilter}
                style={{ height: 42, padding: "4px 6px 4px 20px", fontSize: 13.5 }}
              >
                <span>Show Matching Properties ({liveFilteredProperties.length})</span>
                <span className="sol-arrow-circle" style={{ width: 32, height: 32, fontSize: 13 }}>
                  →
                </span>
              </button>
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
                  Partner with SeaHome and expand your reach to thousands of international tenants looking for verified residences worldwide.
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
                  Trust a partner that delivers reliable, transparent living worldwide.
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
                tag: "COMING SOON",
                title: "Commercial Properties",
                desc: "Prime offices, retail shops, and commercial spaces positioned to grow your business and long-term yield.",
                img: LANDING_SLIDER_IMAGES[(landingSlideIdx + 16) % LANDING_SLIDER_IMAGES.length],
                cta: "Coming Soon",
                to: "",
                disabled: true,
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
                            <button
                              type="button"
                              className="sol-pill-btn"
                              disabled={Boolean((svc as any).disabled)}
                              onClick={() => {
                                if (!(svc as any).disabled && svc.to) navigate(svc.to);
                              }}
                              style={{
                                alignSelf: "flex-start",
                                opacity: (svc as any).disabled ? 0.5 : 1,
                                cursor: (svc as any).disabled ? "not-allowed" : "pointer",
                              }}
                            >
                              <span>{svc.cta}</span>
                              {!(svc as any).disabled && <span className="sol-arrow-circle">→</span>}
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
                <h2 className="sol-heading" style={{ fontSize: isMobile ? 22 : 28 }}>
                  Meet Our Real Estate Agents.{" "}
                  <span className="sol-heading-muted">Dedicated specialists worldwide.</span>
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
                {agentsData.slice(0, 4).map((agent: any, idx: number) => (
                  <Col xs={24} sm={12} lg={6} key={agent._id || agent.id || idx}>
                    <div
                      onClick={() => {
                        const agentId = agent._id || (agent as any).id || (agent as any).userId;
                        navigate(agentId ? `/agent/${agentId}` : '/agents');
                      }}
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
            <span className="sol-heading-muted">Understanding global residential standards.</span>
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
                    <span style={{ fontSize: 11, color: "#8f8f8f", fontWeight: 500 }}>Global Standard</span>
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
                children: <p style={{ color: "#6e6e6e", margin: 0, lineHeight: 1.65 }}>Yes—both in-person and live video viewings are available for properties worldwide.</p>,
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