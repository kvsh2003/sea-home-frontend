import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  Typography, 
  Row, 
  Col, 
  Card, 
  Select, 
  InputNumber, 
  Checkbox, 
  Button,
  Space,
  Divider,
  Empty,
  message,
  Spin,
  Input,
  Modal,
  Pagination
} from 'antd';
import { FilterOutlined, ReloadOutlined, SearchOutlined, AppstoreOutlined, UnorderedListOutlined, EnvironmentOutlined, HomeOutlined } from '@ant-design/icons';
import PropertyCard from '../components/PropertyCard';
import Footer from '../components/Footer';
import { SearchFilters, ApartmentType, Property, PropertyType, VisaType } from '../types/Property';
import { INTERNATIONAL_COUNTRIES, PROPERTY_TYPES } from '../config/countries';
import apartmentService, { Apartment } from '../services/apartmentService';
import { apartmentApplicationService } from '../services/apartmentApplicationService';
import { useAuth } from '../contexts/AuthContext';

const { Title, Text } = Typography;
const { Option } = Select;

export type ListingCategory = 'rent' | 'sale' | 'share' | 'commercial';

export interface PropertyListPageProps {
  defaultCategory?: ListingCategory;
  eyebrowText?: string;
  titleText?: string;
  subtitleText?: string;
}

const parseStringList = (raw: unknown): string[] => {
  if (!raw) return [];
  const items: string[] = [];
  const pushClean = (val: unknown) => {
    if (typeof val !== 'string') return;
    const trimmed = val.trim();
    if (!trimmed) return;
    if ((trimmed.startsWith('[') && trimmed.endsWith(']')) || (trimmed.startsWith('"') && trimmed.endsWith('"'))) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          parsed.forEach(pushClean);
          return;
        }
        if (typeof parsed === 'string') {
          pushClean(parsed);
          return;
        }
      } catch {
        // fall through to strip quotes
      }
    }
    const stripped = trimmed.replace(/^["'\\]+|["'\\]+$/g, '').trim();
    if (stripped) items.push(stripped);
  };

  if (Array.isArray(raw)) {
    raw.forEach((entry) => {
      if (typeof entry === 'string' && entry.includes(',') && !entry.trim().startsWith('[')) {
        entry.split(',').forEach(pushClean);
      } else {
        pushClean(entry);
      }
    });
  } else if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (trimmed.startsWith('[')) {
      pushClean(trimmed);
    } else {
      trimmed.split(',').forEach(pushClean);
    }
  }
  return Array.from(new Set(items));
};

const normalizePropertyType = (rawType?: string): PropertyType => {
  const t = String(rawType || '').toLowerCase().trim();
  if (!t) return 'apartment';
  if (t.includes('share') || t.includes('co-living') || t.includes('coliving')) return 'shared' as PropertyType;
  if (t.includes('condo')) return 'condo' as PropertyType;
  if (t.includes('villa')) return 'villa' as PropertyType;
  if (t.includes('house') || t.includes('home') || t.includes('townhouse')) return 'house';
  if (t.includes('studio')) return 'studio';
  if (t.includes('office')) return 'office' as PropertyType;
  if (t.includes('shop') || t.includes('retail') || t.includes('store') || t.includes('restaurant')) return 'shop' as PropertyType;
  if (t.includes('warehouse') || t.includes('factory')) return 'warehouse' as PropertyType;
  if (t.includes('building')) return 'building' as PropertyType;
  if (t.includes('hotel') || t.includes('ryokan') || t.includes('resort')) return 'hotel' as PropertyType;
  if (t.includes('commercial') || t.includes('business')) return 'commercial' as PropertyType;
  if (t.includes('land') || t.includes('plot')) return 'land' as PropertyType;
  if (t.includes('room') || t.includes('dorm')) return 'room' as PropertyType;
  if (t.includes('apartment') || t.includes('mansion') || t.includes('flat')) return 'apartment';
  return (PROPERTY_TYPES.some((pt) => pt.value === t) ? t : 'other') as PropertyType;
};

const resolveListingCategory = (listingPurpose?: string, rawType?: string): ListingCategory => {
  const purpose = String(listingPurpose || '').toLowerCase().trim();
  if (purpose === 'sale' || purpose === 'buy') return 'sale';
  if (purpose === 'share' || purpose === 'shared') return 'share';
  if (purpose === 'commercial') return 'commercial';
  if (purpose === 'rent' || purpose === 'lending') {
    const typeStr = String(rawType || '').toLowerCase();
    if (typeStr.includes('share')) return 'share';
    if (
      typeStr.includes('commercial') ||
      typeStr.includes('office') ||
      typeStr.includes('shop') ||
      typeStr.includes('retail') ||
      typeStr.includes('warehouse')
    ) {
      return 'commercial';
    }
    return 'rent';
  }
  const typeStr = String(rawType || '').toLowerCase();
  if (typeStr.includes('share')) return 'share';
  if (
    typeStr.includes('commercial') ||
    typeStr.includes('office') ||
    typeStr.includes('shop') ||
    typeStr.includes('retail') ||
    typeStr.includes('warehouse')
  ) {
    return 'commercial';
  }
  return 'rent';
};

const PropertyListPage: React.FC<PropertyListPageProps> = ({
  defaultCategory,
  eyebrowText,
  titleText,
  subtitleText,
}) => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const PAGE_SIZE = 15;
  const [filters, setFilters] = useState<SearchFilters>({});
  const [allProperties, setAllProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [sortOrder, setSortOrder] = useState<string>('newest');
  const [searchKeyword, setSearchKeyword] = useState<string>('');
  const [appliedApartmentIds, setAppliedApartmentIds] = useState<Set<string>>(new Set());
  const [filterModalOpen, setFilterModalOpen] = useState<boolean>(false);
  const [purposeFilter, setPurposeFilter] = useState<string | undefined>(undefined);
  const [countryFilter, setCountryFilter] = useState<string | undefined>(undefined);
  const [minBathrooms, setMinBathrooms] = useState<number | undefined>(undefined);
  const [minArea, setMinArea] = useState<number | undefined>(undefined);
  const [maxArea, setMaxArea] = useState<number | undefined>(undefined);
  const [visaFriendlyOnly, setVisaFriendlyOnly] = useState<boolean>(false);
  const [noGuarantorOnly, setNoGuarantorOnly] = useState<boolean>(false);
  const [titleFilter, setTitleFilter] = useState<string>('');
  const [currencyFilter, setCurrencyFilter] = useState<string | undefined>(undefined);
  const [visaTypeFilter, setVisaTypeFilter] = useState<string[]>([]);
  const [amenitiesFilter, setAmenitiesFilter] = useState<string[]>([]);
  const [companyFilter, setCompanyFilter] = useState<string | undefined>(undefined);
  const [statusFilter, setStatusFilter] = useState<string | undefined>(undefined);

  // Hydrate filters from URL query parameters (e.g., from HomePage Filter Properties modal)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const kw = params.get('keyword') || params.get('q') || '';
    const country = params.get('country') || undefined;
    const purpose = params.get('purpose') || undefined;
    const propType = params.get('type') || undefined;
    const layout = params.get('layout') || undefined;
    const currency = params.get('currency') || undefined;
    const minPrice = params.get('minPrice');
    const maxPrice = params.get('maxPrice');
    const bedrooms = params.get('bedrooms');
    const furnished = params.get('furnished') === 'true';
    const petFriendly = params.get('petFriendly') === 'true';
    const visaFriendly = params.get('visaFriendly') === 'true';
    const noGuarantor = params.get('noGuarantor') === 'true';

    if (kw) setSearchKeyword(kw);
    if (country) setCountryFilter(country);
    if (purpose) setPurposeFilter(purpose);
    if (currency) setCurrencyFilter(currency);
    if (visaFriendly) setVisaFriendlyOnly(true);
    if (noGuarantor) setNoGuarantorOnly(true);

    const nextFilters: SearchFilters = {};
    if (propType) nextFilters.propertyType = [propType as PropertyType];
    if (layout) nextFilters.apartmentType = [layout as ApartmentType];
    if (minPrice && !isNaN(Number(minPrice))) nextFilters.minPrice = Number(minPrice);
    if (maxPrice && !isNaN(Number(maxPrice))) nextFilters.maxPrice = Number(maxPrice);
    if (bedrooms && !isNaN(Number(bedrooms))) nextFilters.bedrooms = Number(bedrooms);
    if (furnished) nextFilters.isFurnished = true;
    if (petFriendly) nextFilters.isPetFriendly = true;
    if (Object.keys(nextFilters).length > 0) {
      setFilters((prev) => ({ ...prev, ...nextFilters }));
    }
  }, []);

  // Helper function to handle missing translations
  // This function is recreated when 't' changes (when language changes)
  const translate = useCallback((key: string, fallback: string): string => {
    const result = t(key);
    // If result is null, undefined, empty, or equals the key itself, use fallback
    if (!result || result === key) return fallback;
    return result;
  }, [t]);

  // Function to convert API apartment to Property format
  // This function uses translate, so it will use the current language
  const convertApiApartmentToProperty = useCallback((apiApartment: Apartment): Property => {
    const apiAny = apiApartment as any;
    // Clean location data to prevent undefined values
    const locationParts = apiApartment.location ? apiApartment.location.split(',').map(part => part.trim()).filter(part => part && part !== 'undefined') : [];
    const cleanLocation = locationParts[0] || translate('propertyList.locationTBD', 'Location TBD');
    const cleanCity = apiAny.city || locationParts[1] || apiApartment.region || '';
    
    // Extract station information from nearbyStations or nearestStation
    let stationName: string | undefined = apiAny.nearestStation || undefined;
    let distanceToStation: number | undefined = undefined;
    
    if (apiApartment.nearbyStations && apiApartment.nearbyStations.length > 0) {
      // Get the nearest station (lowest walking minutes)
      const nearestStation = apiApartment.nearbyStations.reduce((prev, current) => 
        (prev.walkingMinutes < current.walkingMinutes) ? prev : current
      );
      stationName = nearestStation.name;
      distanceToStation = nearestStation.walkingMinutes;
    }

    const parsedAmenities = parseStringList(apiAny.amenities);
    if (apiApartment.furnished && !parsedAmenities.some((a) => a.toLowerCase() === 'furnished')) {
      parsedAmenities.push(translate('propertyList.furnished', 'Furnished'));
    }
    const parsedVisaTypes = parseStringList(apiAny.visaType);
    const hasParking = parsedAmenities.some((a) => a.toLowerCase().includes('parking'));
    const normalizedType = normalizePropertyType(apiApartment.type || apiAny.propertyType);
    const layoutStr = String(apiApartment.layout || '');
    const parsedBedrooms =
      typeof apiApartment.bedrooms === 'number' && !Number.isNaN(apiApartment.bedrooms)
        ? apiApartment.bedrooms
        : parseInt(layoutStr.match(/\d+/)?.[0] || '0', 10);
    
    const convertedProperty = {
      id: apiApartment._id,
      title: apiApartment.title,
      description: apiApartment.description,
      price: Number(apiApartment.rent || 0),
      currency: apiApartment.currency || 'JPY',
      location: cleanLocation,
      city: cleanCity,
      propertyType: normalizedType,
      apartmentType: layoutStr as ApartmentType,
      distanceToStation: distanceToStation,
      stationName: stationName,
      visaTypes: apiApartment.visaFriendly ? ['work', 'student'] as VisaType[] : ['work'] as VisaType[],
      bedrooms: parsedBedrooms,
      bathrooms: apiApartment.bathrooms ?? 1,
      size: Number(apiApartment.area || 0),
      sizeUnit: 'sqm',
      images: apiApartment.images,
      amenities: parsedAmenities,
      availableFrom: new Date().toISOString().split('T')[0],
      isAvailable: apiApartment.status === 'active',
      isFurnished: Boolean(apiApartment.furnished),
      hasParking,
      hasGarden: parsedAmenities.some((a) => a.toLowerCase().includes('garden')),
      hasBalcony: parsedAmenities.some((a) => a.toLowerCase().includes('balcony')),
      isPetFriendly: Boolean(apiApartment.petFriendly),
      isStudentFriendly: Boolean(apiApartment.visaFriendly) || parsedVisaTypes.some((v) => v.toLowerCase().includes('student')),
      contactInfo: {
        name: apiApartment.agentName || translate('propertyList.propertyAgent', 'Property Agent'),
        email: apiApartment.contactEmail || 'agent@seahome.net',
        phone: apiApartment.contactPhone || '+1 (555) 123-4567'
      },
      createdAt: apiApartment.createdAt,
      updatedAt: apiApartment.updatedAt,
      status: apiApartment.status as 'active' | 'applied' | 'sold' | 'rejected',
      // Preserve global & amenity fields for accurate filtering and SOLTERA card display
      ...({
        type: apiApartment.type || apiAny.propertyType || '',
        layout: layoutStr,
        visaType: parsedVisaTypes,
        prefecture: apiAny.prefecture || '',
        propertyAddress: apiAny.propertyAddress || '',
        additionalDetails: apiAny.additionalDetails || '',
        propertyOwnerCompany: apiAny.propertyOwnerCompany || '',
        roomNumbers: Array.isArray(apiAny.roomNumbers) ? apiAny.roomNumbers : [],
        furnished: Boolean(apiApartment.furnished),
        visaFriendly: Boolean(apiApartment.visaFriendly),
        petFriendly: Boolean(apiApartment.petFriendly),
        noGuarantor: Boolean(apiApartment.noGuarantor),
        listingPurpose: apiApartment.listingPurpose || 'rent',
        units: Array.isArray(apiAny.units) ? apiAny.units : [],
        countryCode: apiApartment.countryCode || 'JP',
        currency: apiApartment.currency || 'JPY',
        billingPeriod: apiApartment.billingPeriod || 'monthly',
        areaUnit: apiApartment.areaUnit || 'sqm',
        region: apiApartment.region,
        postalCode: apiApartment.postalCode,
        bathrooms: apiApartment.bathrooms ?? 1,
        agentName: apiApartment.agentName,
        company: apiAny.company,
        companyLogo: apiAny.company?.logo || apiAny.company?.companyLogo || apiAny.company?.avatar || '',
      } as any),
    };
    return convertedProperty;
  }, [translate]);

  // Store raw apartment data to re-convert when language changes
  const [rawApartments, setRawApartments] = useState<Apartment[]>([]);

  // Function to convert apartments to properties
  // This needs to be recreated when language changes
  const convertApartmentsToProperties = useCallback((apartments: Apartment[]): Property[] => {
    return apartments.map(convertApiApartmentToProperty);
  }, [convertApiApartmentToProperty]);

  // Function to fetch apartments from API
  const fetchApartments = useCallback(async () => {
    try {
      setLoading(true);
      const response = await apartmentService.getPublicApartments();
      
      if (response.success && response.data) {
        setRawApartments(response.data);
        const properties = response.data.map(convertApiApartmentToProperty);
        setAllProperties(properties);
      } else {
        setRawApartments([]);
        setAllProperties([]);
      }
    } catch (error) {
      console.error('Error fetching apartments:', error);
      message.error(translate('propertyList.fetchError', 'Failed to fetch properties. Please try again.'));
      setRawApartments([]);
      setAllProperties([]);
    } finally {
      setLoading(false);
    }
  }, [translate, convertApiApartmentToProperty]);

  // Re-convert properties when language changes
  useEffect(() => {
    if (rawApartments.length > 0) {
      // Re-convert all properties with the current language
      const properties = rawApartments.map(convertApiApartmentToProperty);
      setAllProperties(properties);
    }
  }, [i18n.language, rawApartments, convertApiApartmentToProperty]);

  // Listen to language changes to force re-render
  useEffect(() => {
    const handleLanguageChange = () => {
      // Force component to re-render by updating a state
      // This ensures all translate() calls use the new language
      if (rawApartments.length > 0) {
        const properties = rawApartments.map(convertApiApartmentToProperty);
        setAllProperties(properties);
      }
    };

    i18n.on('languageChanged', handleLanguageChange);
    
    return () => {
      i18n.off('languageChanged', handleLanguageChange);
    };
  }, [rawApartments, convertApiApartmentToProperty, i18n]);

  // Function to refresh apartments
  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchApartments();
    setRefreshing(false);
  }, [fetchApartments]);

  // Load user applications to check which apartments are applied
  useEffect(() => {
    const loadUserApplications = async () => {
      if (!isAuthenticated || !user) {
        setAppliedApartmentIds(new Set());
        return;
      }

      try {
        const response = await apartmentApplicationService.getMyApplications();
        if (response.success && response.data) {
          const applications = Array.isArray(response.data) ? response.data : [response.data];
          // Extract apartment IDs from applications
          // Applications have 'apartment' field (ObjectId reference) which might be populated or just an ID
          const appliedIds = new Set<string>();
          applications.forEach((app: any) => {
            // Check for apartment field (could be ObjectId or populated object)
            if (app.apartment) {
              const apartmentId = typeof app.apartment === 'object' && app.apartment._id 
                ? app.apartment._id.toString() 
                : app.apartment.toString();
              appliedIds.add(apartmentId);
            }
            // Also check for apartmentId (in case it's stored differently)
            if (app.apartmentId) {
              appliedIds.add(app.apartmentId.toString());
            }
            // Check for propertyId (alternative field name)
            if (app.propertyId) {
              appliedIds.add(app.propertyId.toString());
            }
          });
          setAppliedApartmentIds(appliedIds);
        }
      } catch (error) {
        console.error('Error loading user applications:', error);
        // Don't show error to user - just silently fail
        setAppliedApartmentIds(new Set());
      }
    };

    loadUserApplications();
  }, [isAuthenticated, user]);

  // Initial load
  useEffect(() => {
    fetchApartments();
  }, [fetchApartments]);

  // Listen for new apartment notifications from PropertyListingPage
  useEffect(() => {
    const handleNewApartment = (event: MessageEvent) => {
      if (event.data.type === 'NEW_APARTMENT_ADDED') {
        // Refresh the properties list to show the new apartment
        fetchApartments();
        message.success(translate('propertyList.newPropertyAdded', 'New property added successfully!'));
      }
    };

    // Add event listener for postMessage
    window.addEventListener('message', handleNewApartment);

    // Cleanup
    return () => {
      window.removeEventListener('message', handleNewApartment);
    };
  }, []); // Remove fetchApartments from dependencies to prevent infinite loops

  // Check for newly added properties from localStorage (for backward compatibility)
  useEffect(() => {
    const checkForNewProperties = () => {
      try {
        const pendingNewApartment = localStorage.getItem('pendingNewApartment');
        
        if (pendingNewApartment) {
          const newApartmentData = JSON.parse(pendingNewApartment);
          
          // Convert the apartment data to Property format
          const newProperty: Property = {
            id: Date.now().toString(),
            title: newApartmentData.propertyName || translate('propertyList.newProperty', 'New Property'),
            description: newApartmentData.description || translate('propertyList.newlyAddedProperty', 'Newly added property'),
            price: newApartmentData.initialCost || newApartmentData.rent || 0,
            currency: 'JPY',
            location: newApartmentData.location?.split(',')[0] || translate('propertyList.locationTBD', 'Location TBD'),
            city: newApartmentData.location?.split(',')[1]?.trim() || translate('propertyList.tokyo', 'Tokyo'),
            propertyType: (newApartmentData.propertyType as PropertyType) || 'apartment',
            apartmentType: (newApartmentData.layout as ApartmentType) || '1R',
            distanceToStation: 10,
            stationName: newApartmentData.stations?.[0]?.name || translate('propertyList.nearestStation', 'Nearest Station'),
            visaTypes: ['work', 'student'],
            bedrooms: newApartmentData.bedrooms || 1,
            bathrooms: 0,
            size: newApartmentData.area || 30,
            sizeUnit: 'sqm',
            // No mock images: only show real images if they exist in the payload
            images: Array.isArray(newApartmentData.images)
              ? newApartmentData.images
              : (newApartmentData.image ? [newApartmentData.image] : []),
            amenities: newApartmentData.amenities || [translate('propertyList.airConditioning', 'Air Conditioning'), translate('propertyList.kitchen', 'Kitchen')],
            availableFrom: new Date().toISOString().split('T')[0],
            isAvailable: true,
            isFurnished: true,
            hasParking: false,
            hasGarden: false,
            hasBalcony: false,
            isPetFriendly: false,
            isStudentFriendly: true,
            contactInfo: {
              name: newApartmentData.agentName || translate('propertyList.propertyAgent', 'Property Agent'),
              email: newApartmentData.contactEmail || 'agent@seahome.net',
              phone: '+1 (555) 123-4567'
            },
            createdAt: new Date().toISOString().split('T')[0],
            updatedAt: new Date().toISOString().split('T')[0]
          };

          // Add the new property to the list (convert using current language)
          const convertedNewProperty = convertApiApartmentToProperty({
            _id: newProperty.id,
            title: newProperty.title,
            description: newProperty.description,
            rent: newProperty.price,
            location: `${newProperty.location}, ${newProperty.city}`,
            layout: newProperty.apartmentType,
            area: newProperty.size,
            furnished: newProperty.isFurnished,
            petFriendly: newProperty.isPetFriendly,
            visaFriendly: newProperty.isStudentFriendly,
            status: newProperty.isAvailable ? 'active' : 'inactive',
            images: newProperty.images,
            agentName: newProperty.contactInfo.name,
            contactEmail: newProperty.contactInfo.email,
            contactPhone: newProperty.contactInfo.phone,
            createdAt: newProperty.createdAt,
            updatedAt: newProperty.updatedAt
          } as Apartment);
          
          setAllProperties(prev => {
            // Check if property already exists to avoid duplicates
            const exists = prev.some(p => p.id === convertedNewProperty.id);
            if (!exists) {
              return [...prev, convertedNewProperty];
            }
            return prev;
          });

          // Clear the localStorage after processing
          localStorage.removeItem('pendingNewApartment');
        }
      } catch (error) {
        console.error('Error processing new property:', error);
      }
    };

    // Check immediately
    checkForNewProperties();

    // Handle storage events (when localStorage changes in other tabs)
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === 'pendingNewApartment') {
        checkForNewProperties();
      }
    };

    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []); // Remove fetchApartments from dependencies to prevent infinite loops

  // Strictly partition listings by category so each of the 4 pages shows only its own ads
  const categoryProperties = useMemo(() => {
    if (!defaultCategory) return allProperties;
    return allProperties.filter((property) => {
      const pAny = property as any;
      return resolveListingCategory(pAny.listingPurpose, pAny.type || property.propertyType) === defaultCategory;
    });
  }, [allProperties, defaultCategory]);

  const filteredProperties = useMemo(() => {
    const filtered = categoryProperties.filter(property => {
      const pAny = property as any;
      const units: any[] = Array.isArray(pAny.units) ? pAny.units : [];
      // Search keyword filter - search across multiple fields with word matching
      if (searchKeyword && searchKeyword.trim()) {
        const keyword = searchKeyword.toLowerCase().trim();
        const searchableText = [
          property.title,
          property.description,
          pAny.additionalDetails,
          pAny.propertyAddress,
          property.location,
          property.city,
          pAny.prefecture,
          property.stationName,
          property.propertyType,
          pAny.type,
          property.apartmentType,
          pAny.countryCode,
          pAny.currency,
          pAny.company?.name,
          pAny.propertyOwnerCompany,
          property.contactInfo?.name,
          property.contactInfo?.email,
          ...units.map((u) => `${u.unitNumber || ''} ${u.layout || ''}`),
        ].filter(Boolean).join(' ').toLowerCase();
        
        // Split keyword into words for better matching (all words must match)
        const keywordWords = keyword.split(/\s+/).filter(word => word.length > 0);
        const matchesAllWords = keywordWords.length === 0 || keywordWords.every(word => searchableText.includes(word));
        
        if (!matchesAllWords) {
          return false;
        }
      }

      // Property type filter (case-insensitive against normalized & raw type)
      if (filters.propertyType && filters.propertyType.length > 0) {
        const selectedLower = filters.propertyType.map((t) => String(t).toLowerCase());
        const propNorm = String(property.propertyType || '').toLowerCase();
        const propRaw = String(pAny.type || '').toLowerCase();
        const matchesType = selectedLower.some(
          (sel) => sel === propNorm || sel === propRaw || propRaw.includes(sel)
        );
        if (!matchesType) {
          return false;
        }
      }

      // Apartment type / layout filter (supports multi-unit buildings)
      if (filters.apartmentType && filters.apartmentType.length > 0) {
        const baseMatch = Boolean(property.apartmentType && filters.apartmentType.includes(property.apartmentType));
        const unitMatch = units.some((u) => u.layout && filters.apartmentType!.includes(u.layout));
        if (!baseMatch && !unitMatch) {
          return false;
        }
      }

      // Price range filter - supports multi-unit buildings
      const unitPrices = units
        .map((u) => Number(u.rent))
        .filter((n) => !Number.isNaN(n) && n > 0);
      const minPropPrice = unitPrices.length > 0 ? Math.min(...unitPrices) : property.price;
      const maxPropPrice = unitPrices.length > 0 ? Math.max(...unitPrices) : property.price;

      if (filters.minPrice !== undefined && filters.minPrice !== null) {
        if (maxPropPrice < filters.minPrice) {
          return false;
        }
      }
      if (filters.maxPrice !== undefined && filters.maxPrice !== null) {
        if (minPropPrice > filters.maxPrice) {
          return false;
        }
      }

      // Bedrooms filter - minimum bedrooms (supports multi-unit buildings)
      if (filters.bedrooms !== undefined && filters.bedrooms !== null) {
        const maxBedrooms =
          units.length > 0
            ? Math.max(property.bedrooms || 0, ...units.map((u) => Number(u.bedrooms || 0)))
            : property.bedrooms || 0;
        if (maxBedrooms < filters.bedrooms) {
          return false;
        }
      }

      // Bathrooms filter removed - no bathroom data available

      // City filter - check both city and location fields
      if (filters.city) {
        const filterCity = filters.city.toLowerCase().trim();
        const propertyCity = (property.city || '').toLowerCase().trim();
        const propertyLocation = (property.location || '').toLowerCase().trim();
        if (!propertyCity.includes(filterCity) && !propertyLocation.includes(filterCity)) {
          return false;
        }
      }

      // Distance to station filter - handle undefined values properly
      if (filters.distanceToStation !== undefined) {
        if (property.distanceToStation === undefined || property.distanceToStation > filters.distanceToStation) {
          return false;
        }
      }

      // Station name filter - case-insensitive partial match
      if (filters.stationName) {
        const filterStation = filters.stationName.toLowerCase().trim();
        const propertyStation = (property.stationName || '').toLowerCase().trim();
        if (!propertyStation.includes(filterStation)) {
          return false;
        }
      }

      // Visa type filter - handle "all" option correctly
      if (filters.visaTypes && filters.visaTypes.length > 0) {
        // If 'all' is selected, show all properties (don't filter)
        if (filters.visaTypes.includes('all')) {
          // Allow all properties
        } else if (!property.visaTypes || !filters.visaTypes.some(visaType => 
          property.visaTypes!.includes(visaType)
        )) {
          return false;
        }
      }

      // Boolean filters
      if (filters.isFurnished !== undefined && property.isFurnished !== filters.isFurnished) {
        return false;
      }
      if (filters.hasParking !== undefined && property.hasParking !== filters.hasParking) {
        return false;
      }
      if (filters.isPetFriendly !== undefined && property.isPetFriendly !== filters.isPetFriendly) {
        return false;
      }
      if (filters.isStudentFriendly !== undefined && property.isStudentFriendly !== filters.isStudentFriendly) {
        return false;
      }

      return true;
    });

    // Sort based on selected sort order
    return filtered.sort((a, b) => {
      switch (sortOrder) {
        case 'newest':
          // Sort by createdAt date: newest first (descending order)
          const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          return dateB - dateA; // Descending order (newest first)
        
        case 'oldest':
          // Sort by createdAt date: oldest first (ascending order)
          const dateAOld = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const dateBOld = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          return dateAOld - dateBOld; // Ascending order (oldest first)
        
        case 'price-low':
          // Sort by price: low to high (ascending order)
          return a.price - b.price;
        
        case 'price-high':
          // Sort by price: high to low (descending order)
          return b.price - a.price;
        
        default:
          // Default to newest first
          const dateADef = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const dateBDef = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          return dateBDef - dateADef;
      }
    });
  }, [filters, categoryProperties, sortOrder, searchKeyword]);

  const handleFilterChange = (key: keyof SearchFilters, value: any) => {
    setFilters(prev => {
      const newFilters = { ...prev };
      // Remove the key if value is undefined, null, or empty array
      if (value === undefined || value === null || (Array.isArray(value) && value.length === 0)) {
        delete newFilters[key];
      } else {
        newFilters[key] = value;
      }
      return newFilters;
    });
  };

  const clearFilters = useCallback(() => {
    setFilters({});
    setSearchKeyword('');
    setPurposeFilter(undefined);
    setCountryFilter(undefined);
    setMinBathrooms(undefined);
    setMinArea(undefined);
    setMaxArea(undefined);
    setVisaFriendlyOnly(false);
    setNoGuarantorOnly(false);
    setTitleFilter('');
    setCurrencyFilter(undefined);
    setVisaTypeFilter([]);
    setAmenitiesFilter([]);
    setCompanyFilter(undefined);
    setStatusFilter(undefined);
  }, []);

  // Reset filters cleanly when switching between the 4 category pages
  useEffect(() => {
    clearFilters();
  }, [defaultCategory, clearFilters]);

  const availableCurrencies = useMemo(() => {
    const set = new Set<string>(['JPY', 'LKR', 'USD', 'GBP', 'EUR', 'AUD', 'AED']);
    categoryProperties.forEach((p: any) => {
      if (p.currency) set.add(String(p.currency).toUpperCase());
    });
    return Array.from(set).sort();
  }, [categoryProperties]);

  const availableAmenities = useMemo(() => {
    const set = new Set<string>([
      'WiFi', 'Air Conditioning', 'Heating', 'Kitchen', 'Washing Machine',
      'Dryer', 'Parking', 'Balcony', 'Garden', 'Pool', 'Gym', 'Elevator',
      'Security System', 'Pet Friendly', 'Furnished', 'Unfurnished',
    ]);
    categoryProperties.forEach((p: any) => {
      if (Array.isArray(p.amenities)) {
        p.amenities.forEach((a: string) => a && set.add(a));
      }
    });
    return Array.from(set).sort();
  }, [categoryProperties]);

  const availableVisaTypes = useMemo(() => {
    const set = new Set<string>(['Working Visa', 'Student Visa', 'Spouse Visa', 'Permanent Resident', 'Refugee Visa', 'Tourist Visa']);
    categoryProperties.forEach((p: any) => {
      if (Array.isArray(p.visaType)) {
        p.visaType.forEach((v: string) => v && set.add(v));
      }
    });
    return Array.from(set);
  }, [categoryProperties]);

  const availableCompanies = useMemo(() => {
    const set = new Set<string>();
    categoryProperties.forEach((p: any) => {
      const name = p.company?.name || p.propertyOwnerCompany || p.agentName;
      if (name) set.add(String(name));
    });
    return Array.from(set).sort();
  }, [categoryProperties]);

  const categoryPropertyTypes = useMemo(() => {
    const present = new Set(
      categoryProperties.map((p: any) => String(p.propertyType || '').toLowerCase()).filter(Boolean)
    );
    if (defaultCategory === 'commercial') {
      return PROPERTY_TYPES.filter(
        (pt) => ['commercial', 'warehouse', 'land'].includes(pt.category) || pt.value === 'other' || present.has(pt.value)
      );
    }
    if (defaultCategory === 'share') {
      return PROPERTY_TYPES.filter(
        (pt) => ['shared', 'room', 'apartment', 'house', 'other'].includes(pt.value) || present.has(pt.value)
      );
    }
    return PROPERTY_TYPES;
  }, [categoryProperties, defaultCategory]);

  const enhancedFilteredProperties = useMemo(() => {
    const q = titleFilter.trim().toLowerCase();
    return filteredProperties.filter((p) => {
      const pAny = p as any;
      if (q) {
        const searchable = [
          p.title,
          p.description,
          pAny.additionalDetails,
          p.location,
          p.city,
          pAny.prefecture,
          pAny.propertyAddress,
          pAny.layout,
          p.apartmentType,
          p.propertyType,
          pAny.countryCode,
          pAny.currency,
          pAny.company?.name,
          pAny.propertyOwnerCompany,
          pAny.agentName,
          p.stationName,
          ...(Array.isArray(pAny.amenities) ? pAny.amenities : []),
          ...(Array.isArray(pAny.visaType) ? pAny.visaType : []),
          ...(Array.isArray(pAny.roomNumbers) ? pAny.roomNumbers : []),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!searchable.includes(q)) return false;
      }
      if (!defaultCategory && purposeFilter) {
        const resolved = resolveListingCategory(pAny.listingPurpose, pAny.type || p.propertyType);
        if (resolved !== purposeFilter) return false;
      }
      if (countryFilter && String(pAny.countryCode || 'JP').toUpperCase() !== String(countryFilter).toUpperCase()) return false;
      if (currencyFilter && String(pAny.currency || 'JPY').toUpperCase() !== currencyFilter) return false;
      if (companyFilter) {
        const compName = pAny.company?.name || pAny.propertyOwnerCompany || pAny.agentName || '';
        if (compName !== companyFilter) return false;
      }
      if (statusFilter && (pAny.status || 'active') !== statusFilter) return false;
      if (visaTypeFilter.length > 0) {
        const propVisas: string[] = (Array.isArray(pAny.visaType) ? pAny.visaType : []).map((v: string) =>
          String(v).toLowerCase()
        );
        if (!visaTypeFilter.some((v) => propVisas.includes(v.toLowerCase()))) return false;
      }
      if (amenitiesFilter.length > 0) {
        const propAmenities: string[] = (Array.isArray(pAny.amenities) ? pAny.amenities : []).map((a: string) =>
          String(a).toLowerCase()
        );
        if (!amenitiesFilter.every((a) => propAmenities.includes(a.toLowerCase()))) return false;
      }
      const units: any[] = Array.isArray(pAny.units) ? pAny.units : [];
      if (minBathrooms) {
        const maxBaths =
          units.length > 0
            ? Math.max(p.bathrooms || 0, ...units.map((u) => Number(u.bathrooms || 0)))
            : p.bathrooms || 0;
        if (maxBaths < minBathrooms) return false;
      }
      const unitAreas = units.map((u) => Number(u.area)).filter((n) => !Number.isNaN(n) && n > 0);
      const minPropArea = unitAreas.length > 0 ? Math.min(...unitAreas) : p.size || 0;
      const maxPropArea = unitAreas.length > 0 ? Math.max(...unitAreas) : p.size || 0;
      if (minArea && maxPropArea < minArea) return false;
      if (maxArea && minPropArea > maxArea) return false;
      if (visaFriendlyOnly && !pAny.visaFriendly) return false;
      if (noGuarantorOnly && !pAny.noGuarantor) return false;
      return true;
    });
  }, [
    filteredProperties,
    defaultCategory,
    titleFilter,
    purposeFilter,
    countryFilter,
    currencyFilter,
    companyFilter,
    statusFilter,
    visaTypeFilter,
    amenitiesFilter,
    minBathrooms,
    minArea,
    maxArea,
    visaFriendlyOnly,
    noGuarantorOnly,
  ]);

  const activeFilterCount =
    Object.keys(filters).length +
    (titleFilter.trim() ? 1 : 0) +
    (purposeFilter ? 1 : 0) +
    (countryFilter ? 1 : 0) +
    (currencyFilter ? 1 : 0) +
    (companyFilter ? 1 : 0) +
    (statusFilter ? 1 : 0) +
    (visaTypeFilter.length > 0 ? 1 : 0) +
    (amenitiesFilter.length > 0 ? 1 : 0) +
    (minBathrooms ? 1 : 0) +
    (minArea ? 1 : 0) +
    (maxArea ? 1 : 0) +
    (visaFriendlyOnly ? 1 : 0) +
    (noGuarantorOnly ? 1 : 0);

  const cities = Array.from(new Set(categoryProperties.map(p => p.city).filter(Boolean))).sort();
  
  // Get unique station names from category properties
  const stationNames = useMemo(() => {
    const stations = categoryProperties
      .map(p => p.stationName)
      .filter((name): name is string => Boolean(name));
    return Array.from(new Set(stations)).sort();
  }, [categoryProperties]);

  return (
    <div className="properties-page" style={{ padding: '88px 0 0 0', background: '#ffffff', minHeight: '100vh' }}>
      <div style={{ maxWidth: 1320, margin: '0 auto', padding: '0 24px' }}>
        {/* SOLTERA Monochrome Header */}
        <Row justify="space-between" align="bottom" gutter={[16, 16]} style={{ marginBottom: 28 }}>
          <Col xs={24} md={12}>
            <div className="sol-eyebrow" style={{ marginBottom: 8 }}>
              <span className="sol-eyebrow-dot" />
              <span>{eyebrowText || 'CURATED PORTFOLIO'}</span>
            </div>
            <h1 className="sol-heading" style={{ margin: 0 }}>
              {titleText || translate('propertyList.title', 'Properties.')}{' '}
              <span className="sol-heading-muted">
                {subtitleText || translate('propertyList.subtitle', 'Find your perfect home worldwide.')}
              </span>
            </h1>
          </Col>
          <Col xs={24} md={12} style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <Input
              placeholder={translate('propertyList.searchPlaceholder', 'Search properties...')}
              prefix={<SearchOutlined style={{ color: '#737373' }} />}
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              allowClear
              style={{
                borderRadius: 999,
                height: 40,
                width: 240,
                background: '#f7f7f7',
                border: '1px solid #e5e5e5',
              }}
            />
            <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
              <select
                aria-label={translate('propertyList.sortBy', 'Sort by')}
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                style={{
                  height: 40,
                  padding: '0 38px 0 18px',
                  borderRadius: 999,
                  background: '#f7f7f7',
                  border: '1px solid #e5e5e5',
                  color: '#0b0b0b',
                  fontSize: 13.5,
                  fontWeight: 500,
                  outline: 'none',
                  cursor: 'pointer',
                  appearance: 'none',
                  WebkitAppearance: 'none',
                }}
              >
                <option value="newest">{translate('propertyList.sort.newestFirst', 'Newest First')}</option>
                <option value="oldest">{translate('propertyList.sort.oldestFirst', 'Oldest First')}</option>
                <option value="price-low">{translate('propertyList.sort.priceLowToHigh', 'Price: Low to High')}</option>
                <option value="price-high">{translate('propertyList.sort.priceHighToLow', 'Price: High to Low')}</option>
              </select>
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#0b0b0b"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ position: 'absolute', right: 14, pointerEvents: 'none' }}
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </div>
            <div style={{ display: 'inline-flex', background: '#f4f4f5', border: '1px solid #e5e7eb', borderRadius: 999, padding: 3 }}>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  height: 32,
                  padding: '0 12px',
                  borderRadius: 999,
                  border: 'none',
                  background: viewMode === 'grid' ? '#0b0b0b' : 'transparent',
                  color: viewMode === 'grid' ? '#ffffff' : '#52525b',
                  fontSize: 12.5,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <AppstoreOutlined /> Grid
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  height: 32,
                  padding: '0 12px',
                  borderRadius: 999,
                  border: 'none',
                  background: viewMode === 'list' ? '#0b0b0b' : 'transparent',
                  color: viewMode === 'list' ? '#ffffff' : '#52525b',
                  fontSize: 12.5,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <UnorderedListOutlined /> List
              </button>
            </div>
            <button
              type="button"
              className="sol-pill-btn"
              onClick={() => setFilterModalOpen(true)}
              style={{ height: 40, padding: '4px 6px 4px 18px', fontSize: 13.5 }}
            >
              <span>
                <FilterOutlined style={{ marginRight: 6 }} />
                Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
              </span>
              <span className="sol-arrow-circle" style={{ width: 30, height: 30, fontSize: 13 }}>→</span>
            </button>
            <Button
              shape="circle"
              icon={<ReloadOutlined />}
              onClick={handleRefresh}
              loading={refreshing}
              aria-label="Refresh properties"
              style={{ width: 40, height: 40, borderColor: '#d4d4d4', color: '#0b0b0b' }}
            />
          </Col>
        </Row>

        {/* Results Count & Quick Clear */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 10 }}>
          <Text style={{ color: '#6b7280', fontSize: 13.5 }}>
            {categoryProperties.length === 0
              ? translate('propertyList.noPropertiesAvailable', 'No properties available in this category yet')
              : `Showing ${enhancedFilteredProperties.length} of ${categoryProperties.length} properties`}
          </Text>
          {(activeFilterCount > 0 || searchKeyword) && (
            <Button size="small" onClick={clearFilters} style={{ borderRadius: 999 }}>
              Clear All Filters ({activeFilterCount + (searchKeyword ? 1 : 0)})
            </Button>
          )}
        </div>

        {/* Full-Width SOLTERA Properties Grid */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '72px 0' }}>
            <Spin size="large" />
            <div style={{ marginTop: 16 }}>
              <Text style={{ color: '#6b7280' }}>{translate('propertyList.loadingProperties', 'Loading properties...')}</Text>
            </div>
          </div>
        ) : enhancedFilteredProperties.length > 0 ? (() => {
          const safePage = Math.min(currentPage, Math.max(1, Math.ceil(enhancedFilteredProperties.length / PAGE_SIZE)));
          const paginatedProperties = enhancedFilteredProperties.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
          return (
            <div style={{ paddingBottom: 88 }}>
              {viewMode === 'grid' ? (
                <Row gutter={[20, 20]}>
                  {paginatedProperties.map((property) => (
                    <Col xs={24} sm={12} lg={8} key={`${property.id}-${i18n.language}`}>
                      <PropertyCard
                        property={property}
                        isApplied={appliedApartmentIds.has(property.id)}
                      />
                    </Col>
                  ))}
                </Row>
              ) : (
                /* ikman.lk-style Horizontal List / Table View */
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {paginatedProperties.map((property) => {
                    const pAny = property as any;
                    const cur = property.currency || 'JPY';
                    const prefix = cur === 'JPY' ? '¥' : `${cur} `;
                    const purpose = String(pAny.listingPurpose || 'rent').toLowerCase();
                    const img = Array.isArray(property.images) && property.images[0] ? property.images[0] : '';
                    const isApplied = appliedApartmentIds.has(property.id);
                    const companyName = pAny.company?.name || pAny.agentName || pAny.propertyOwnerCompany || '';
                    return (
                      <div
                        key={`${property.id}-${i18n.language}`}
                        onClick={() => navigate(`/property/${property.id}`)}
                        style={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          gap: 16,
                          padding: 14,
                          borderRadius: 18,
                          background: '#ffffff',
                          border: '1px solid #e5e7eb',
                          boxShadow: '0 2px 10px rgba(0,0,0,0.03)',
                          cursor: 'pointer',
                          alignItems: 'center',
                          transition: 'all 0.15s ease',
                        }}
                      >
                        {/* Thumbnail */}
                        <div style={{ width: 170, height: 122, borderRadius: 12, overflow: 'hidden', background: '#f4f4f5', flexShrink: 0, position: 'relative' }}>
                          {img ? (
                            <img src={img} alt={property.title} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                          ) : (
                            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#a1a1aa', fontSize: 24 }}>
                              <HomeOutlined />
                            </div>
                          )}
                          <span style={{ position: 'absolute', top: 8, left: 8, fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 999, background: '#0b0b0b', color: '#ffffff', textTransform: 'uppercase' }}>
                            {purpose === 'sale' ? 'For Sale' : 'For Rent'}
                          </span>
                        </div>

                        {/* Middle Details */}
                        <div style={{ flex: '1 1 240px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                            <span style={{ fontSize: 16.5, fontWeight: 700, color: '#0b0b0b' }}>{property.title}</span>
                            {pAny.type && (
                              <span style={{ fontSize: 10.5, fontWeight: 600, padding: '2px 8px', borderRadius: 999, background: '#f4f4f5', color: '#374151', textTransform: 'uppercase' }}>
                                {pAny.type}
                              </span>
                            )}
                            {isApplied && (
                              <span style={{ fontSize: 10.5, fontWeight: 700, padding: '2px 8px', borderRadius: 999, background: '#dcfce7', color: '#166534' }}>
                                Applied
                              </span>
                            )}
                          </div>
                          <div style={{ fontSize: 12.5, color: '#6b7280', display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
                            <EnvironmentOutlined style={{ color: '#0b0b0b' }} />
                            <span>{[property.location, property.city, pAny.countryCode].filter(Boolean).join(' · ')}</span>
                          </div>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 2 }}>
                            <span style={{ fontSize: 11.5, padding: '2px 9px', borderRadius: 999, background: '#f8f9fa', border: '1px solid #ececec', color: '#18181b' }}>
                              Bedrooms: <strong>{property.bedrooms ?? 0}</strong>
                            </span>
                            <span style={{ fontSize: 11.5, padding: '2px 9px', borderRadius: 999, background: '#f8f9fa', border: '1px solid #ececec', color: '#18181b' }}>
                              Bathrooms: <strong>{property.bathrooms ?? 1}</strong>
                            </span>
                            <span style={{ fontSize: 11.5, padding: '2px 9px', borderRadius: 999, background: '#f8f9fa', border: '1px solid #ececec', color: '#18181b' }}>
                              Area: <strong>{property.size ?? 0} {pAny.areaUnit || 'sqm'}</strong>
                            </span>
                            {pAny.layout && (
                              <span style={{ fontSize: 11.5, padding: '2px 9px', borderRadius: 999, background: '#f8f9fa', border: '1px solid #ececec', color: '#18181b' }}>
                                Layout: <strong>{pAny.layout}</strong>
                              </span>
                            )}
                          </div>
                          {companyName && (
                            <div style={{ fontSize: 11.5, color: '#6b7280', marginTop: 2 }}>
                              Listed by <strong style={{ color: '#18181b' }}>{companyName}</strong>
                            </div>
                          )}
                        </div>

                        {/* Right Price + Actions */}
                        <div
                          onClick={(e) => e.stopPropagation()}
                          style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', justifyContent: 'space-between', gap: 10, minWidth: 165 }}
                        >
                          <div style={{ textAlign: 'right' }}>
                            <div style={{ fontSize: 19, fontWeight: 800, color: '#0b0b0b', lineHeight: 1.2 }}>
                              {prefix}{Number(property.price || 0).toLocaleString()}
                            </div>
                            {purpose !== 'sale' && (
                              <div style={{ fontSize: 11.5, color: '#6b7280' }}>/ {pAny.billingPeriod || 'monthly'}</div>
                            )}
                          </div>
                          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                            <button
                              type="button"
                              onClick={() => navigate(`/property/${property.id}`)}
                              style={{
                                height: 34,
                                padding: '0 14px',
                                borderRadius: 999,
                                border: 'none',
                                background: '#0b0b0b',
                                color: '#ffffff',
                                fontSize: 12,
                                fontWeight: 600,
                                cursor: 'pointer',
                              }}
                            >
                              View Details →
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Pagination (Max 15 per page) */}
              {enhancedFilteredProperties.length > PAGE_SIZE && (
                <div style={{ display: 'flex', justifyContent: 'center', marginTop: 32 }}>
                  <Pagination
                    current={safePage}
                    pageSize={PAGE_SIZE}
                    total={enhancedFilteredProperties.length}
                    showSizeChanger={false}
                    showTotal={(total, range) => `Showing ${range[0]}–${range[1]} of ${total} properties`}
                    onChange={(page) => {
                      setCurrentPage(page);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  />
                </div>
              )}
            </div>
          );
        })() : (
          <Empty
            description={
              categoryProperties.length === 0
                ? translate('propertyList.noPropertiesAvailable', 'No properties available in this category yet')
                : translate('propertyList.noProperties', 'No properties match your filters')
            }
            style={{ padding: '72px 0' }}
          >
            {categoryProperties.length > 0 && (
              <Button type="primary" onClick={clearFilters} style={{ borderRadius: 999, background: '#0b0b0b', borderColor: '#0b0b0b' }}>
                {translate('propertyList.tryAdjusting', 'Clear All Filters')}
              </Button>
            )}
          </Empty>
        )}
      </div>

      {/* Full-Featured SOLTERA Filter Modal */}
      <Modal
        wrapClassName="sol-modal"
        open={filterModalOpen}
        onCancel={() => setFilterModalOpen(false)}
        centered
        width={1080}
        title="Filter Properties"
        footer={
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Button onClick={clearFilters} style={{ borderRadius: 999 }}>
              Clear All
            </Button>
            <Button
              type="primary"
              onClick={() => setFilterModalOpen(false)}
              style={{ borderRadius: 999, background: '#0b0b0b', borderColor: '#0b0b0b', padding: '0 24px' }}
            >
              Show {enhancedFilteredProperties.length} Properties
            </Button>
          </div>
        }
      >
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 210px), 1fr))', gap: '10px 12px' }}>
          <div style={{ gridColumn: '1 / -1' }}>
            <Text strong style={{ fontSize: 12 }}>Title, Description, Address, Room, or Any Keyword</Text>
            <Input
              placeholder="Search by property title, location, station, company, or any detail..."
              style={{ width: '100%', marginTop: 4 }}
              value={titleFilter}
              onChange={(e) => setTitleFilter(e.target.value)}
              allowClear
            />
          </div>

          {!defaultCategory && (
            <div>
              <Text strong style={{ fontSize: 12.5 }}>Listing Category</Text>
              <Select
                placeholder="Any category"
                style={{ width: '100%', marginTop: 6 }}
                value={purposeFilter}
                onChange={(val) => setPurposeFilter(val || undefined)}
                allowClear
              >
                <Option value="rent">Apartment Lending (For Rent)</Option>
                <Option value="sale">Apartments &amp; Houses Buying (For Sale)</Option>
                <Option value="share">Share Apartments</Option>
                <Option value="commercial">Commercial Properties</Option>
              </Select>
            </div>
          )}

          <div>
            <Text strong style={{ fontSize: 12.5 }}>Country</Text>
            <Select
              placeholder="Any country"
              style={{ width: '100%', marginTop: 6 }}
              value={countryFilter}
              onChange={(val) => setCountryFilter(val || undefined)}
              allowClear
              showSearch
            >
              {INTERNATIONAL_COUNTRIES.map((c) => (
                <Option key={c.code} value={c.code}>
                  {c.flag} {c.name}
                </Option>
              ))}
            </Select>
          </div>

          <div>
            <Text strong style={{ fontSize: 12.5 }}>Currency</Text>
            <Select
              placeholder="Any currency"
              style={{ width: '100%', marginTop: 6 }}
              value={currencyFilter}
              onChange={(val) => setCurrencyFilter(val || undefined)}
              allowClear
              showSearch
            >
              {availableCurrencies.map((cur) => (
                <Option key={cur} value={cur}>{cur}</Option>
              ))}
            </Select>
          </div>

          <div>
            <Text strong style={{ fontSize: 12.5 }}>Company / Owner</Text>
            <Select
              placeholder="Any company"
              style={{ width: '100%', marginTop: 6 }}
              value={companyFilter}
              onChange={(val) => setCompanyFilter(val || undefined)}
              allowClear
              showSearch
            >
              {availableCompanies.map((comp) => (
                <Option key={comp} value={comp}>{comp}</Option>
              ))}
            </Select>
          </div>

          <div>
            <Text strong style={{ fontSize: 12.5 }}>Listing Status</Text>
            <Select
              placeholder="Any status"
              style={{ width: '100%', marginTop: 6 }}
              value={statusFilter}
              onChange={(val) => setStatusFilter(val || undefined)}
              allowClear
            >
              <Option value="active">Active (Available)</Option>
              <Option value="booking">Booking (Reserved)</Option>
              <Option value="sold">Sold</Option>
            </Select>
          </div>

          <div>
            <Text strong style={{ fontSize: 12.5 }}>Visa Types Accepted</Text>
            <Select
              mode="multiple"
              placeholder="Any visa type"
              style={{ width: '100%', marginTop: 6 }}
              value={visaTypeFilter}
              onChange={(val) => setVisaTypeFilter(val || [])}
              allowClear
            >
              {availableVisaTypes.map((v) => (
                <Option key={v} value={v}>{v}</Option>
              ))}
            </Select>
          </div>

          <div style={{ gridColumn: '1 / -1' }}>
            <Text strong style={{ fontSize: 12.5 }}>Amenities &amp; Features</Text>
            <Select
              mode="multiple"
              placeholder="Filter by amenities (WiFi, Parking, Balcony, Furnished, custom amenities...)"
              style={{ width: '100%', marginTop: 6 }}
              value={amenitiesFilter}
              onChange={(val) => setAmenitiesFilter(val || [])}
              allowClear
              showSearch
            >
              {availableAmenities.map((a) => (
                <Option key={a} value={a}>{a}</Option>
              ))}
            </Select>
          </div>

          <div>
            <Text strong style={{ fontSize: 12.5 }}>Property Type</Text>
            <Select
              mode="multiple"
              placeholder="Any property type"
              style={{ width: '100%', marginTop: 6 }}
              value={filters.propertyType || []}
              onChange={(value) => handleFilterChange('propertyType', value.length > 0 ? value : undefined)}
              allowClear
            >
              {categoryPropertyTypes.map((pt) => (
                <Option key={pt.value} value={pt.value}>{pt.label}</Option>
              ))}
            </Select>
          </div>

          <div>
            <Text strong style={{ fontSize: 12.5 }}>Layout / Apartment Type</Text>
            <Select
              mode="multiple"
              placeholder="Any layout"
              style={{ width: '100%', marginTop: 6 }}
              value={filters.apartmentType || []}
              onChange={(value) => handleFilterChange('apartmentType', value.length > 0 ? value : undefined)}
              allowClear
            >
              {['1R', '1K', '1DK', '1LDK', '2K', '2DK', '2LDK', '3K', '3DK', '3LDK', '4LDK'].map((l) => (
                <Option key={l} value={l}>{l}</Option>
              ))}
            </Select>
          </div>

          <div>
            <Text strong style={{ fontSize: 12.5 }}>City</Text>
            <Select
              placeholder="Any city"
              style={{ width: '100%', marginTop: 6 }}
              value={filters.city}
              onChange={(value) => handleFilterChange('city', value || undefined)}
              allowClear
              showSearch
            >
              {cities.map((city) => (
                <Option key={city} value={city}>{city}</Option>
              ))}
            </Select>
          </div>

          <div>
            <Text strong style={{ fontSize: 12.5 }}>Nearest Station</Text>
            <Select
              placeholder="Any station"
              style={{ width: '100%', marginTop: 6 }}
              value={filters.stationName}
              onChange={(value) => handleFilterChange('stationName', value || undefined)}
              allowClear
              showSearch
            >
              {stationNames.map((station) => (
                <Option key={station} value={station}>{station}</Option>
              ))}
            </Select>
          </div>

          <div>
            <Text strong style={{ fontSize: 12.5 }}>Min Price</Text>
            <InputNumber
              placeholder="Min price"
              style={{ width: '100%', marginTop: 6 }}
              value={filters.minPrice}
              onChange={(value) => handleFilterChange('minPrice', value || undefined)}
              min={0}
            />
          </div>

          <div>
            <Text strong style={{ fontSize: 12.5 }}>Max Price</Text>
            <InputNumber
              placeholder="Max price"
              style={{ width: '100%', marginTop: 6 }}
              value={filters.maxPrice}
              onChange={(value) => handleFilterChange('maxPrice', value || undefined)}
              min={0}
            />
          </div>

          <div>
            <Text strong style={{ fontSize: 12.5 }}>Min Bedrooms</Text>
            <Select
              placeholder="Any"
              style={{ width: '100%', marginTop: 6 }}
              value={filters.bedrooms}
              onChange={(value) => handleFilterChange('bedrooms', value || undefined)}
              allowClear
            >
              <Option value={1}>1+ Bedroom</Option>
              <Option value={2}>2+ Bedrooms</Option>
              <Option value={3}>3+ Bedrooms</Option>
              <Option value={4}>4+ Bedrooms</Option>
            </Select>
          </div>

          <div>
            <Text strong style={{ fontSize: 12.5 }}>Min Bathrooms</Text>
            <Select
              placeholder="Any"
              style={{ width: '100%', marginTop: 6 }}
              value={minBathrooms}
              onChange={(value) => setMinBathrooms(value || undefined)}
              allowClear
            >
              <Option value={1}>1+ Bathroom</Option>
              <Option value={2}>2+ Bathrooms</Option>
              <Option value={3}>3+ Bathrooms</Option>
            </Select>
          </div>

          <div>
            <Text strong style={{ fontSize: 12.5 }}>Min Area</Text>
            <InputNumber
              placeholder="Min area"
              style={{ width: '100%', marginTop: 6 }}
              value={minArea}
              onChange={(value) => setMinArea(value || undefined)}
              min={0}
            />
          </div>

          <div>
            <Text strong style={{ fontSize: 12.5 }}>Max Area</Text>
            <InputNumber
              placeholder="Max area"
              style={{ width: '100%', marginTop: 6 }}
              value={maxArea}
              onChange={(value) => setMaxArea(value || undefined)}
              min={0}
            />
          </div>
        </div>

        <Divider style={{ margin: '16px 0 12px' }} />
        <Text strong style={{ fontSize: 12.5, display: 'block', marginBottom: 10 }}>Amenities &amp; Features</Text>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10 }}>
          <Checkbox
            checked={filters.isFurnished === true}
            onChange={(e) => handleFilterChange('isFurnished', e.target.checked ? true : undefined)}
          >
            Furnished
          </Checkbox>
          <Checkbox
            checked={visaFriendlyOnly}
            onChange={(e) => setVisaFriendlyOnly(e.target.checked)}
          >
            Visa Friendly
          </Checkbox>
          <Checkbox
            checked={filters.isPetFriendly === true}
            onChange={(e) => handleFilterChange('isPetFriendly', e.target.checked ? true : undefined)}
          >
            Pet Friendly
          </Checkbox>
          <Checkbox
            checked={noGuarantorOnly}
            onChange={(e) => setNoGuarantorOnly(e.target.checked)}
          >
            No Guarantor
          </Checkbox>
          <Checkbox
            checked={filters.hasParking === true}
            onChange={(e) => handleFilterChange('hasParking', e.target.checked ? true : undefined)}
          >
            Parking Available
          </Checkbox>
          <Checkbox
            checked={filters.isStudentFriendly === true}
            onChange={(e) => handleFilterChange('isStudentFriendly', e.target.checked ? true : undefined)}
          >
            Student Friendly
          </Checkbox>
        </div>
      </Modal>

      <div style={{ marginTop: 64 }}>
        <Footer />
      </div>
    </div>
  );
};

export default PropertyListPage;