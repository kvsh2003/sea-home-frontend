import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams, useNavigate } from 'react-router-dom';
import { normalizeImageUrl } from '../utils/imageUrl';
import '../styles/property-detail-soltera.css';
import type { CarouselRef } from 'antd/es/carousel';
import { 
  Typography, 
  Row, 
  Col, 
  Card, 
  Button, 
  Space, 
  Tag, 
  Divider, 
  List, 
  Avatar, 
  Rate, 
  Statistic,
  Carousel,
  Modal,
  Form,
  Input,
  Select,
  InputNumber,
  Popover,
  DatePicker,
  Upload,
  message,
  Descriptions,
  Progress,
  Spin,
  Alert,
  Badge,
  Tooltip,
  Collapse,
  TimePicker
} from 'antd';
import { 
  HeartOutlined, 
  HeartFilled,
  ShareAltOutlined, 
  PhoneOutlined,
  CopyOutlined, 
  MailOutlined, 
  EnvironmentOutlined,
  GlobalOutlined,
  HomeOutlined,
  UserOutlined,
  CalendarOutlined,
  StarOutlined,
  EyeOutlined,
  MessageOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  BankOutlined,
  CarOutlined,
  WifiOutlined,
  FireOutlined,
  SafetyOutlined,
  ShopOutlined,
  MedicineBoxOutlined,
  BookOutlined,
  CoffeeOutlined,
  FormOutlined,
  DollarOutlined,
  BuildOutlined,
  LinkOutlined,
  EditOutlined,
  ArrowLeftOutlined,
  ArrowRightOutlined,
  FileTextOutlined,
  PlusOutlined,
  MinusCircleOutlined,
  UploadOutlined,
  DeleteOutlined,
  PictureOutlined
} from '@ant-design/icons';
// Using OpenStreetMap embed via iframe instead of react-leaflet to avoid compatibility issues
import { useAuth } from '../contexts/AuthContext';
import { INTERNATIONAL_COUNTRIES } from '../config/countries';
import Footer from '../components/Footer';
import PropertyCard from '../components/PropertyCard';
import { Property, PropertyType, ApartmentType } from '../types/Property';
import apartmentService, { Apartment, Company, NearbyStation } from '../services/apartmentService';
import visitRequestService from '../services/visitRequestService';
import { apartmentApplicationService } from '../services/apartmentApplicationService';
import frontendMailService from '../services/frontendMailService';
import favoritesService from '../services/favoritesService';
import {
  updateSEO,
  addStructuredData,
  generatePropertyStructuredData,
  generateBreadcrumbStructuredData,
  DEFAULT_OG_IMAGE,
} from '../utils/seo';
import dayjs, { Dayjs } from 'dayjs';

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;
const { Option } = Select;

const PropertyDetailPage: React.FC = () => {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [apartment, setApartment] = useState<Apartment | null>(null);
  const [selectedUnitIndex, setSelectedUnitIndex] = useState<number>(0);

  // Automatically default to the first available (non-sold/non-rented) unit
  useEffect(() => {
    const unitsArr: any[] = Array.isArray((apartment as any)?.units) ? (apartment as any).units : [];
    if (unitsArr.length === 0) return;
    const firstAvailableIdx = unitsArr.findIndex(
      (u) => !u.status || (u.status !== 'sold' && u.status !== 'rented')
    );
    if (firstAvailableIdx >= 0) {
      setSelectedUnitIndex(firstAvailableIdx);
    } else {
      setSelectedUnitIndex(0);
    }
  }, [apartment]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [contactModalVisible, setContactModalVisible] = useState(false);
  const [contactForm] = Form.useForm();
  const [visitRequestModalVisible, setVisitRequestModalVisible] = useState(false);
  const [myActiveVisitRequests, setMyActiveVisitRequests] = useState<any[]>([]);
  const hasActiveVisitRequest = React.useMemo(() => {
    if (!apartment?._id || myActiveVisitRequests.length === 0) return false;
    const unitsArr: any[] = Array.isArray((apartment as any).units) ? (apartment as any).units : [];
    if (unitsArr.length > 0) {
      const chosen = unitsArr[selectedUnitIndex] || unitsArr[0];
      const targetUnit = String(chosen?.unitNumber || '').trim();
      if (targetUnit) {
        return myActiveVisitRequests.some(
          (v: any) => !v.unitNumber || String(v.unitNumber).trim() === targetUnit
        );
      }
    }
    return myActiveVisitRequests.length > 0;
  }, [apartment, myActiveVisitRequests, selectedUnitIndex]);
  const [myActiveApplications, setMyActiveApplications] = useState<any[]>([]);
  const [visitRequestForm] = Form.useForm();
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editForm] = Form.useForm();
  const [editLoading, setEditLoading] = useState(false);
  const [editableAmenities, setEditableAmenities] = useState<string[]>([]);
  const [newAmenity, setNewAmenity] = useState<string>('');
  const [manualCoordinates, setManualCoordinates] = useState<{ latitude: number; longitude: number } | null>(null);
  const [showManualInput, setShowManualInput] = useState(false);
  const [isFavorited, setIsFavorited] = useState<boolean>(false);
  const [imageModalVisible, setImageModalVisible] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const carouselRef = useRef<CarouselRef>(null);
  const [isMobile, setIsMobile] = useState(false);

  // Mobile detection
  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    
    checkIsMobile();
    window.addEventListener('resize', checkIsMobile);
    return () => window.removeEventListener('resize', checkIsMobile);
  }, []);
  const [editableRentItems, setEditableRentItems] = useState<Array<{ information: string; price: number }>>([]);
  const [editableInitialCostItems, setEditableInitialCostItems] = useState<Array<{ information: string; price: number }>>([]);
  const [editableNearbyStations, setEditableNearbyStations] = useState<Array<{ name: string; line?: string; distance?: number; walkingTime?: number }>>([]);
  const [editableImages, setEditableImages] = useState<string[]>([]);
  const [pendingNewImageFiles, setPendingNewImageFiles] = useState<any[]>([]);
  const [uploadingNewImages, setUploadingNewImages] = useState(false);
  const [roomNumbersString, setRoomNumbersString] = useState<string>('');

  // Helper function to clean address by removing undefined values
  const cleanAddress = useCallback((address: string): string => {
    if (!address) return t('propertyDetail.locationTbd', 'Location TBD');
    
    // Split by comma and filter out undefined, null, or empty values
    const parts = address.split(',').map(part => part.trim()).filter(part => 
      part && part !== 'undefined' && part !== 'null' && part.length > 0
    );
    
    return parts.join(', ') || t('propertyDetail.locationTbd', 'Location TBD');
  }, [t]);

  // Helper function to extract coordinates from Google Maps URL
  const extractCoordinatesFromUrl = useCallback((url: string): { lat: number | null; lng: number | null } => {
    try {
      // Check for @lat,lng format (most common)
      const atMatch = url.match(/@(-?\d+\.?\d*),(-?\d+\.?\d*)/);
      if (atMatch) {
        const lat = parseFloat(atMatch[1]);
        const lng = parseFloat(atMatch[2]);
        if (!isNaN(lat) && !isNaN(lng)) {
          return { lat, lng };
        }
      }
      
      // Check for ?q=lat,lng format
      const qMatch = url.match(/[?&]q=(-?\d+\.?\d*),(-?\d+\.?\d*)/);
      if (qMatch) {
        const lat = parseFloat(qMatch[1]);
        const lng = parseFloat(qMatch[2]);
        if (!isNaN(lat) && !isNaN(lng)) {
          return { lat, lng };
        }
      }
      
      // Check for place ID - we can't extract coordinates from place ID without API call
      // But we can try to use the Google Maps embed API if available
      
      return { lat: null, lng: null };
    } catch (error) {
      console.error('❌ Error extracting coordinates from URL:', error);
      return { lat: null, lng: null };
    }
  }, []);


  // Helper function to get amenity configuration (icon, colors, etc.)
  const getAmenityConfig = useCallback((amenity: string) => {
    const amenityLower = amenity.toLowerCase();
    
    // Define different amenity categories with their styling
    if (amenityLower.includes('wifi') || amenityLower.includes('internet') || amenityLower.includes('wi-fi')) {
      return {
        icon: '📶',
        background: 'linear-gradient(135deg, #dc2626 0%, #ef4444 100%)',
        borderColor: '#dc2626',
        textColor: 'white'
      };
    } else if (amenityLower.includes('air') || amenityLower.includes('ac') || amenityLower.includes('conditioning')) {
      return {
        icon: '❄️',
        background: 'linear-gradient(135deg, #74b9ff 0%, #0984e3 100%)',
        borderColor: '#74b9ff',
        textColor: 'white'
      };
    } else if (amenityLower.includes('parking') || amenityLower.includes('garage')) {
      return {
        icon: '🚗',
        background: 'linear-gradient(135deg, #00b894 0%, #00a085 100%)',
        borderColor: '#00b894',
        textColor: 'white'
      };
    } else if (amenityLower.includes('gym') || amenityLower.includes('fitness') || amenityLower.includes('exercise')) {
      return {
        icon: '💪',
        background: 'linear-gradient(135deg, #fd79a8 0%, #e84393 100%)',
        borderColor: '#fd79a8',
        textColor: 'white'
      };
    } else if (amenityLower.includes('pool') || amenityLower.includes('swimming')) {
      return {
        icon: '🏊',
        background: 'linear-gradient(135deg, #00cec9 0%, #00b894 100%)',
        borderColor: '#00cec9',
        textColor: 'white'
      };
    } else if (amenityLower.includes('balcony') || amenityLower.includes('terrace') || amenityLower.includes('patio')) {
      return {
        icon: '🌿',
        background: 'linear-gradient(135deg, #55a3ff 0%, #003d82 100%)',
        borderColor: '#55a3ff',
        textColor: 'white'
      };
    } else if (amenityLower.includes('elevator') || amenityLower.includes('lift')) {
      return {
        icon: '🛗',
        background: 'linear-gradient(135deg, #a29bfe 0%, #6c5ce7 100%)',
        borderColor: '#a29bfe',
        textColor: 'white'
      };
    } else if (amenityLower.includes('security') || amenityLower.includes('cctv') || amenityLower.includes('camera')) {
      return {
        icon: '🔒',
        background: 'linear-gradient(135deg, #fd79a8 0%, #e84393 100%)',
        borderColor: '#fd79a8',
        textColor: 'white'
      };
    } else if (amenityLower.includes('laundry') || amenityLower.includes('washing') || amenityLower.includes('dryer')) {
      return {
        icon: '🧺',
        background: 'linear-gradient(135deg, #fdcb6e 0%, #e17055 100%)',
        borderColor: '#fdcb6e',
        textColor: 'white'
      };
    } else if (amenityLower.includes('kitchen') || amenityLower.includes('cooking')) {
      return {
        icon: '🍳',
        background: 'linear-gradient(135deg, #fd79a8 0%, #e84393 100%)',
        borderColor: '#fd79a8',
        textColor: 'white'
      };
    } else if (amenityLower.includes('furnished') || amenityLower.includes('furniture')) {
      return {
        icon: '🪑',
        background: 'linear-gradient(135deg, #6c5ce7 0%, #a29bfe 100%)',
        borderColor: '#6c5ce7',
        textColor: 'white'
      };
    } else if (amenityLower.includes('pet') || amenityLower.includes('animal')) {
      return {
        icon: '🐕',
        background: 'linear-gradient(135deg, #00b894 0%, #00a085 100%)',
        borderColor: '#00b894',
        textColor: 'white'
      };
    } else if (amenityLower.includes('smoking') || amenityLower.includes('non-smoking')) {
      return {
        icon: '🚭',
        background: 'linear-gradient(135deg, #636e72 0%, #2d3436 100%)',
        borderColor: '#636e72',
        textColor: 'white'
      };
    } else {
      // Default styling for other amenities
      return {
        icon: '✨',
        background: 'linear-gradient(135deg, #ddd6fe 0%, #c4b5fd 100%)',
        borderColor: '#c4b5fd',
        textColor: '#5b21b6'
      };
    }
  }, []);



  useEffect(() => {
    const loadProperty = async () => {
      if (!id) return;
      
      try {
        setLoading(true);
        setError(null);
        
        const response = await apartmentService.getApartmentById(id);
        
        if (response.success && response.data) {
          const apartmentData = response.data as Apartment;
          
          // Normalize nearbyStations data to ensure consistent format
          if (apartmentData.nearbyStations) {
            if (Array.isArray(apartmentData.nearbyStations) && apartmentData.nearbyStations.length > 0) {
              const normalizedStations: NearbyStation[] = apartmentData.nearbyStations
                .map((station: any) => {
                  // Handle both object format and string format
                  let stationData = station;
                  if (typeof station === 'string') {
                    try {
                      stationData = JSON.parse(station);
                    } catch (e) {
                      console.warn('Failed to parse station string:', station);
                      return null;
                    }
                  }
                  
                  const name = stationData?.name || stationData?.stationName || stationData?.station || '';
                  // Only return valid station object if name exists
                  if (!name || name.trim() === '') {
                    console.warn('⚠️ Filtering out station without name:', stationData);
                    return null;
                  }
                  
                  return {
                    name: name,
                    line: stationData?.line || stationData?.stationLine || '',
                    distanceKm: typeof stationData?.distanceKm === 'number' ? stationData.distanceKm : 
                               (typeof stationData?.distance === 'number' ? stationData.distance : 0),
                    walkingMinutes: typeof stationData?.walkingMinutes === 'number' ? stationData.walkingMinutes :
                                    (typeof stationData?.walkingTime === 'number' ? stationData.walkingTime : 0)
                  };
                })
                .filter((station): station is NearbyStation => station !== null && station.name.trim() !== '');
              
              // Only update if we have valid stations
              if (normalizedStations.length > 0) {
                apartmentData.nearbyStations = normalizedStations;
              } else {
                console.warn('⚠️ All nearbyStations were filtered out after normalization');
              }
            } else if (!Array.isArray(apartmentData.nearbyStations)) {
              // If it's not an array, try to parse it
              try {
                const parsed = typeof apartmentData.nearbyStations === 'string' 
                  ? JSON.parse(apartmentData.nearbyStations) 
                  : apartmentData.nearbyStations;
                if (Array.isArray(parsed) && parsed.length > 0) {
                  apartmentData.nearbyStations = parsed;
                }
              } catch (e) {
                console.error('❌ Failed to parse nearbyStations:', e);
                apartmentData.nearbyStations = [];
              }
            }
          }
          
          // Debug: Log if section won't render
          if (!apartmentData.nearbyStations || apartmentData.nearbyStations.length === 0) {
            console.warn('⚠️ nearbyStations section will NOT render because:', {
              hasNearbyStations: !!apartmentData.nearbyStations,
              length: apartmentData.nearbyStations?.length || 0,
              apartmentId: apartmentData._id,
              apartmentKeys: Object.keys(apartmentData).filter(k => k.toLowerCase().includes('station'))
            });
          }
          
          // Validate that we have the required data
          if (!apartmentData.title || !apartmentData.description) {
            console.error('❌ Invalid apartment data - missing title or description');
            setError(t('propertyDetail.invalidData', 'Invalid property data'));
            return;
          }
          
          setApartment(apartmentData);
          
          // Check if property is already favorited
          const userFavorites = favoritesService.getFavorites();
          const isAlreadyFavorited = userFavorites.some(fav => fav.property.id === apartmentData._id);
          setIsFavorited(isAlreadyFavorited);
          
        } else {
          console.error('❌ Property not found or API error:', response);
          setError(response.message || t('propertyDetail.notFound', 'Property not found'));
        }
      } catch (error: any) {
        console.error('Error loading property:', error);
        setError(error.response?.data?.message || t('propertyDetail.notFound', 'Property not found'));
      } finally {
        setLoading(false);
      }
    };

    loadProperty();
  }, [id]);

  // Update SEO metadata and RealEstateListing JSON-LD when property loads
  useEffect(() => {
    if (!apartment) return;
    const locationText = cleanAddress(apartment.location || '');
    const priceValue =
      typeof apartment.rent === 'number' && apartment.rent > 0
        ? apartment.rent
        : 0;
    const priceLabel =
      priceValue > 0 ? `¥${priceValue.toLocaleString()}` : '';
    const images = (apartment.images || [])
      .map((img: any) => normalizeImageUrl(img))
      .filter(Boolean);
    const primaryImage = images[0] || DEFAULT_OG_IMAGE;
    const rawDesc =
      apartment.description ||
      `${apartment.title} in ${locationText}. Browse photos, nearby stations, and details on SeaHome Net.`;
    const description =
      rawDesc.length > 155 ? `${rawDesc.slice(0, 152).trim()}...` : rawDesc;
    const canonicalPath = `/property/${apartment._id || id}`;

    updateSEO({
      title: `${apartment.title}${priceLabel ? ` (${priceLabel})` : ''} | ${locationText} | SeaHome Net`,
      description,
      image: primaryImage,
      canonicalPath,
      keywords: [
        apartment.title,
        locationText,
        apartment.type,
        apartment.layout,
        'Japan apartment',
        'SeaHome Net',
      ]
        .filter(Boolean)
        .join(', '),
    });

    addStructuredData(
      generatePropertyStructuredData({
        title: apartment.title,
        description,
        price: priceValue,
        currency: 'JPY',
        location: locationText,
        images: images.length > 0 ? images : [DEFAULT_OG_IMAGE],
        url: canonicalPath,
        availability:
          apartment.status === 'active'
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock',
        propertyType: apartment.type,
        area: apartment.area,
        rooms: apartment.bedrooms,
      }),
      'detail'
    );

    addStructuredData(
      generateBreadcrumbStructuredData([
        { name: 'Home', path: '/' },
        { name: 'Properties', path: '/properties' },
        { name: apartment.title, path: canonicalPath },
      ]),
      'breadcrumbs'
    );
  }, [apartment, id, cleanAddress]);

  // Listen for favorites changes to update button state
  useEffect(() => {
    const handleFavoritesChange = () => {
      if (apartment) {
        const userFavorites = favoritesService.getFavorites();
        const isAlreadyFavorited = userFavorites.some(fav => fav.property.id === apartment._id);
        setIsFavorited(isAlreadyFavorited);
      }
    };

    // Listen for storage changes (when favorites are updated in other tabs)
    window.addEventListener('storage', handleFavoritesChange);
    
    // Listen for custom events (when favorites are updated in same tab)
    window.addEventListener('favoritesChanged', handleFavoritesChange);

    return () => {
      window.removeEventListener('storage', handleFavoritesChange);
      window.removeEventListener('favoritesChanged', handleFavoritesChange);
    };
  }, [apartment]);

  const handleContactSubmit = (values: any) => {
    message.success(t('propertyDetail.contactModal.successMessage'));
    setContactModalVisible(false);
    contactForm.resetFields();
  };

  const handleOpenVisitRequest = () => {
    if (!user) {
      message.info('Please log in to request a visit');
      window.dispatchEvent(new CustomEvent('open-auth-modal', { detail: { mode: 'login' } }));
      return;
    }

    visitRequestForm.setFieldsValue({
      name: user.name || '',
      phone: user.phone || '',
      email: user.email || ''
    });

    setVisitRequestModalVisible(true);
  };

  useEffect(() => {
    let active = true;
    if (!user || user.role !== 'user' || !apartment?._id) {
      setMyActiveVisitRequests([]);
      return;
    }
    visitRequestService
      .getMyVisitRequests()
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res?.data) ? res.data : [];
        const matchingVisits = list.filter(
          (v: any) =>
            String(v.apartmentId) === String(apartment._id) &&
            String(v.status || 'pending').toLowerCase() !== 'cancelled'
        );
        setMyActiveVisitRequests(matchingVisits);
      })
      .catch(() => {
        if (active) setMyActiveVisitRequests([]);
      });

    apartmentApplicationService
      .getMyApplications()
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res?.data) ? res.data : [];
        const matching = list.filter((a: any) => {
          const aptId = String(a.apartment?._id || a.apartment || '');
          const st = String(a.status || 'pending').toLowerCase();
          return aptId === String(apartment._id) && st !== 'withdrawn' && st !== 'rejected';
        });
        setMyActiveApplications(matching);
      })
      .catch(() => {
        if (active) setMyActiveApplications([]);
      });
    return () => {
      active = false;
    };
  }, [user, apartment?._id]);

  const handleVisitRequestSubmit = async (values: any) => {
    if (!apartment || !user) {
      message.error(t('propertyDetail.visitRequestModal.loginRequired'));
      return;
    }
    try {

      const preferredTimeStr = typeof values.preferredTime === 'string' 
        ? values.preferredTime 
        : (values.preferredTime && values.preferredTime.format ? values.preferredTime.format('HH:mm') : '');

      // Validate required apartment data
      if (!apartment.title) {
        message.error('Property title is missing. Please refresh the page and try again.');
        return;
      }

      const apartmentLocation = apartment.location || apartment.propertyAddress || t('propertyDetail.addressNotAvailable', 'Location: Not specified');
      
      const unitsArr: any[] = Array.isArray((apartment as any).units) ? (apartment as any).units : [];
      const chosenUnit = unitsArr.length > 0 ? (unitsArr[selectedUnitIndex] || unitsArr[0]) : null;
      const resolvedVisitUnit = chosenUnit?.unitNumber ? String(chosenUnit.unitNumber).trim() : '';

      const visitRequestData = {
        apartmentId: apartment._id,
        apartmentTitle: apartment.title,
        apartmentLocation: apartmentLocation,
        ...(resolvedVisitUnit ? { unitNumber: resolvedVisitUnit } : {}),
        country:
          values.country === 'Other' && values.customCountry
            ? String(values.customCountry).trim()
            : (values.country || ''),
        preferredDate: values.preferredDate,
        preferredTime: preferredTimeStr,
        additionalNotes: values.additionalNotes || ''
      };

      // Check authentication token
      const token = localStorage.getItem('seahome_token');
      if (!token) {
        message.error('Authentication required. Please log in again.');
        return;
      }

      const response = await visitRequestService.createVisitRequest(visitRequestData);
      const createdVisit = response?.data || {};
      const visitId = createdVisit?._id ? `VST-${String(createdVisit._id).slice(-8).toUpperCase()}` : '';
      frontendMailService
        .sendVisitRequestLifecycleEmails({
          event: 'created',
          visitId,
          propertyTitle: apartment?.title || visitRequestData.apartmentTitle || 'Property',
          propertyLocation: apartment?.location || visitRequestData.apartmentLocation || '',
          preferredDate: visitRequestData.preferredDate,
          preferredTime: visitRequestData.preferredTime,
          additionalNotes: visitRequestData.additionalNotes,
          country: (visitRequestData as any).country || '',
          userName: values.name || user?.name || 'Visitor',
          userEmail: values.email || user?.email || '',
          userPhone: values.phone || user?.phone || '',
          companyName: (apartment as any)?.company?.name || (apartment as any)?.agentName || 'Property Company',
          companyEmail: (apartment as any)?.contactEmail || (apartment as any)?.company?.email || '',
          subAgentEmail:
            (apartment as any)?.submittedBy?.role === 'company_agent'
              ? (apartment as any)?.submittedBy?.email || ''
              : '',
          actedBy: 'user',
        })
        .catch(() => {});

      message.success(t('propertyDetail.visitRequestModal.successMessage'));
      setMyActiveVisitRequests((prev) => [
        ...prev,
        {
          apartmentId: apartment._id,
          unitNumber: resolvedVisitUnit,
          status: 'pending',
        },
      ]);
      setVisitRequestModalVisible(false);
      visitRequestForm.resetFields();
    } catch (error: any) {
      console.error('❌ Error submitting visit request:', error);
      
      // Provide more specific error messages
      if (error.response) {
        const errorData = error.response.data;
        console.error('❌ API Error Response:', errorData);
        
        if (error.response.status === 401) {
          message.error('Authentication required. Please log in again.');
        } else if (error.response.status === 400) {
          message.error(errorData.message || 'Invalid request data. Please check your information.');
        } else if (error.response.status === 404) {
          message.error(t('propertyDetail.notFound', 'Property not found'));
        } else {
          message.error(errorData.message || 'Failed to submit visit request. Please try again.');
        }
      } else if (error.request) {
        console.error('❌ Network Error:', error.request);
        message.error('Network error. Please check your connection and try again.');
      } else {
        console.error('❌ Unknown Error:', error.message);
        message.error('An unexpected error occurred. Please try again.');
      }
    }
  };

  const handleFavorite = () => {
    if (!user) {
      message.info('Please log in to save favorites');
      window.dispatchEvent(new CustomEvent('open-auth-modal', { detail: { mode: 'login' } }));
      return;
    }
    if (!apartment) {
      message.error('Property not loaded');
      return;
    }

    try {
      if (isFavorited) {
        // Remove from favorites
        favoritesService.removeFromFavorites(apartment._id);
        setIsFavorited(false);
        message.success(t('propertyDetail.editModal.favoriteRemoved'));
      } else {
        // Add to favorites - create proper Property object
        const propertyData: Property = {
          id: apartment._id,
          title: apartment.title,
          description: apartment.description,
          price: apartment.rent,
          currency: 'JPY',
          location: apartment.location,
          city: apartment.location.split(',')[0] || 'Tokyo', // Extract city from location
          propertyType: apartment.type.toLowerCase() as PropertyType,
          apartmentType: apartment.layout as ApartmentType,
          bedrooms: apartment.bedrooms,
          bathrooms: 1, // Default value since it's not in the Apartment interface
          size: apartment.area,
          sizeUnit: 'm²',
          images: apartment.images,
          amenities: apartment.amenities,
          availableFrom: apartment.availableFrom,
          isAvailable: apartment.status === 'active',
          isFurnished: apartment.furnished,
          hasParking: apartment.amenities.includes('Parking'),
          hasGarden: apartment.amenities.includes('Garden'),
          hasBalcony: apartment.amenities.includes('Balcony'),
          isPetFriendly: apartment.petFriendly,
          isStudentFriendly: apartment.visaFriendly,
          contactInfo: {
            name: apartment.agentName || 'Agent',
            email: apartment.contactEmail || '',
            phone: apartment.contactPhone || ''
          },
          createdAt: apartment.createdAt,
          updatedAt: apartment.updatedAt
        };
        
        favoritesService.addToFavorites(propertyData);
        setIsFavorited(true);
        message.success(t('propertyDetail.editModal.favoriteAdded'));
      }
    } catch (error) {
      console.error('Error managing favorite:', error);
      message.error('Failed to update favorites');
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: apartment?.title || 'Property',
        url: window.location.href
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      message.success(t('propertyDetail.editModal.linkCopied'));
    }
  };

  const handleApplyNow = () => {
    if (!user) {
      message.info('Please log in to apply for this property');
      window.dispatchEvent(new CustomEvent('open-auth-modal', { detail: { mode: 'login' } }));
      return;
    }
    const unitsArr: any[] = Array.isArray((apartment as any)?.units) ? (apartment as any).units : [];
    const chosenUnit = unitsArr.length > 0 ? (unitsArr[selectedUnitIndex] || unitsArr[0]) : null;
    if (chosenUnit && chosenUnit.status && chosenUnit.status !== 'active') {
      message.warning(`Room ${chosenUnit.unitNumber} is currently ${chosenUnit.status}. Please select an available unit.`);
      return;
    }
    const unitQuery = chosenUnit?.unitNumber ? `&unit=${encodeURIComponent(chosenUnit.unitNumber)}` : '';
    navigate(`/application-form?apartmentId=${apartment?._id}${unitQuery}`);
  };

  // Role-based access control
  const canEditProperty = () => {
    if (!user || !apartment) return false;
    
    // Only admin can edit properties
    return user.role === 'admin';
  };

  const handleEditProperty = () => {
    if (!apartment) return;
    
    // Parse visaType if it's a string (could be JSON string or comma-separated)
    let visaTypeValue: string = '';
    const rawVisaType = apartment.visaType;
    
    if (!rawVisaType) {
      visaTypeValue = '';
    } else if (typeof rawVisaType === 'string') {
      try {
        // Try parsing as JSON array first
        const parsed = JSON.parse(rawVisaType);
        if (Array.isArray(parsed)) {
          visaTypeValue = parsed.join(', ');
        } else {
          visaTypeValue = rawVisaType.replace(/[\[\]"]/g, ''); // Remove brackets and quotes
        }
      } catch {
        // If not JSON, use as is (might be comma-separated string)
        visaTypeValue = rawVisaType.replace(/[\[\]"]/g, ''); // Remove brackets and quotes
      }
    } else if (Array.isArray(rawVisaType)) {
      // Type assertion needed because TypeScript doesn't know it could be an array
      const visaTypeArray = rawVisaType as string[];
      visaTypeValue = visaTypeArray.join(', ');
    } else {
      visaTypeValue = String(rawVisaType);
    }
    
    // Pre-fill the form with current values
    editForm.setFieldsValue({
      title: apartment.title,
      type: apartment.type,
      rent: apartment.rent,
      deposit: apartment.deposit || 0,
      keyMoney: apartment.keyMoney || 0,
      maintenanceFee: apartment.maintenanceFee || 0,
      area: apartment.area,
      layout: apartment.layout,
      bedrooms: apartment.bedrooms,
      propertyAddress: apartment.propertyAddress,
      furnished: apartment.furnished ? 'Yes' : 'No',
      visaFriendly: apartment.visaFriendly ? 'Yes' : 'No',
      petFriendly: apartment.petFriendly ? 'Yes' : 'No',
      noGuarantor: apartment.noGuarantor ? 'Yes' : 'No',
      isFeatured: apartment.isFeatured ? 'Yes' : 'No',
      visaType: visaTypeValue || '',
      contactEmail: apartment.contactEmail || '',
      agentName: apartment.agentName || '',
      googleMapsUrl: apartment.googleMapsUrl || '',
      additionalDetails: apartment.additionalDetails || '',
      latitude: apartment.latitude || null,
      longitude: apartment.longitude || null,
      availableFrom: apartment.availableFrom ? dayjs(apartment.availableFrom) : null,
      availableTo: apartment.availableTo ? dayjs(apartment.availableTo) : null
    });
    
    // Set current amenities for editing
    setEditableAmenities([...(apartment.amenities || [])]);
    
    // Set current rent items, initial cost items, nearby stations, images, and room numbers
    setEditableRentItems([...(apartment.rentItems || [])]);
    setEditableInitialCostItems([...(apartment.initialCostItems || [])]);
    
    // Map nearby stations from backend format (distanceKm, walkingMinutes) to frontend format (distance, walkingTime)
    const mappedStations = (apartment.nearbyStations || []).map((station: any) => ({
      name: station.name || '',
      line: station.line || '',
      distance: station.distanceKm ?? station.distance ?? 0,
      walkingTime: station.walkingMinutes ?? station.walkingTime ?? 0
    }));
    setEditableNearbyStations(mappedStations);
    setEditableImages([...(apartment.images || [])]);
    setPendingNewImageFiles([]);
    setRoomNumbersString(apartment.roomNumbers && apartment.roomNumbers.length > 0 ? apartment.roomNumbers.join(', ') : '');
    
    setEditModalVisible(true);
  };

  const handleEditSubmit = async (values: any) => {
    if (!apartment || !id) return;
    
    try {
      setEditLoading(true);
      
      // Convert boolean string values from Select to actual booleans
      // Ensure location is always present - use existing apartment location or propertyAddress as fallback
      // Location is required by backend schema, so we must ensure it's always present
      let locationToUse = '';
      if (apartment.location && apartment.location.trim()) {
        locationToUse = apartment.location.trim();
      } else if (apartment.propertyAddress && apartment.propertyAddress.trim()) {
        locationToUse = apartment.propertyAddress.trim();
      } else if (values.propertyAddress && values.propertyAddress.trim()) {
        locationToUse = values.propertyAddress.trim();
      } else {
        locationToUse = t('propertyDetail.addressNotAvailable', 'Location: Not specified');
      }
      
      // Ensure description is always present (required by backend schema)
      let descriptionToUse = '';
      if (apartment.description && apartment.description.trim()) {
        descriptionToUse = apartment.description.trim();
      } else if (values.title && values.title.trim()) {
        descriptionToUse = values.title.trim();
      } else if (apartment.title && apartment.title.trim()) {
        descriptionToUse = apartment.title.trim();
      } else {
        descriptionToUse = t('propertyDetail.noAdditionalDetails', 'No additional details provided for this property.');
      }
      
      // Convert nearby stations from frontend format (distance, walkingTime) to backend format (distanceKm, walkingMinutes)
      // Filter out incomplete stations (missing required fields)
      const formattedNearbyStations = editableNearbyStations
        .filter((station: any) => 
          station.name && 
          station.name.trim() !== '' && 
          (typeof station.distance === 'number' || typeof station.distanceKm === 'number') &&
          (typeof station.walkingTime === 'number' || typeof station.walkingMinutes === 'number')
        )
        .map((station: any) => ({
          name: station.name.trim(),
          line: station.line || '',
          distanceKm: typeof station.distanceKm === 'number' ? station.distanceKm : (station.distance ?? 0),
          walkingMinutes: typeof station.walkingMinutes === 'number' ? station.walkingMinutes : (station.walkingTime ?? 0)
        }));

      const updatedData: any = {
        ...values,
        // Preserve location from existing apartment (required field but removed from form)
        // Ensure location is always a non-empty string
        location: locationToUse,
        // Also preserve description if not provided
        description: descriptionToUse,
        furnished: values.furnished === 'Yes' || values.furnished === true,
        visaFriendly: values.visaFriendly === 'Yes' || values.visaFriendly === true,
        petFriendly: values.petFriendly === 'Yes' || values.petFriendly === true,
        noGuarantor: values.noGuarantor === 'Yes' || values.noGuarantor === true,
        isFeatured: values.isFeatured === 'Yes' || values.isFeatured === true,
        amenities: editableAmenities,
        rentItems: editableRentItems.filter((item: any) => item.information && typeof item.price === 'number'),
        initialCostItems: editableInitialCostItems.filter((item: any) => item.information && typeof item.price === 'number'),
        nearbyStations: formattedNearbyStations,
        images: editableImages,
        additionalDetails: values.additionalDetails || '',
        googleMapsUrl: values.googleMapsUrl || '',
        latitude: values.latitude || null,
        longitude: values.longitude || null,
        availableFrom: values.availableFrom ? values.availableFrom.toISOString() : null,
        availableTo: values.availableTo ? values.availableTo.toISOString() : null,
        roomNumbers: roomNumbersString ? roomNumbersString.split(',').map(r => r.trim()).filter(Boolean) : []
      };
      
      // Handle visaType - if it's a string, convert to array format expected by backend
      if (updatedData.visaType && typeof updatedData.visaType === 'string') {
        // Split by comma and clean up
        updatedData.visaType = updatedData.visaType.split(',').map((v: string) => v.trim()).filter(Boolean);
      }
      
      const response = await apartmentService.updateApartment(apartment._id, updatedData);
      
      if (response.success) {
        message.success('Property updated successfully!');
        
        // Reload the property data to get fresh data from backend
        const reloadResponse = await apartmentService.getApartmentById(id);
        if (reloadResponse.success && reloadResponse.data) {
          setApartment(reloadResponse.data as Apartment);
        } else {
          // Fallback to response data if reload fails
          setApartment(response.data);
        }
        
        setEditModalVisible(false);
        editForm.resetFields();
        setEditableAmenities([]);
        setEditableRentItems([]);
        setEditableInitialCostItems([]);
        setEditableNearbyStations([]);
        setEditableImages([]);
        setPendingNewImageFiles([]);
        setRoomNumbersString('');
      } else {
        console.error('❌ Update response error:', response);
        message.error(response.message || 'Failed to update property');
      }
    } catch (error: any) {
      console.error('❌ Error updating property:', error);
      console.error('❌ Error details:', {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        message: error.message,
        code: error.code
      });
      
      if (error.response?.data) {
        console.error('❌ Full error response:', JSON.stringify(error.response.data, null, 2));
      }
      
      // Handle 401 Unauthorized (token expired or invalid)
      if (error.response?.status === 401 || error.response?.data?.message?.toLowerCase().includes('token')) {
        console.error('❌ 401 Unauthorized - Token is invalid or expired');
        message.error('Your session has expired. Please log in again to continue.');
        logout(); // Clear auth data
        setTimeout(() => {
          navigate('/login');
        }, 2000);
      } else if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
        // Handle network errors
        message.error('Cannot connect to the server. Please make sure the backend server is running on port 5001.');
        console.error('❌ Network Error: Backend server may not be running or not accessible');
      } else if (error.response?.status === 400 && error.response?.data?.errors) {
        // Handle validation errors with specific field messages
        const validationErrors = error.response.data.errors;
        const errorMessage = validationErrors.length > 0 
          ? `Validation failed: ${validationErrors.join(', ')}`
          : error.response?.data?.message || 'Validation failed';
        message.error(errorMessage);
        console.error('❌ Validation errors:', validationErrors);
      } else {
        const errorMessage = error.response?.data?.message || error.response?.data?.error || error.message || 'Failed to update property';
        message.error(`Update failed: ${errorMessage}`);
      }
    } finally {
      setEditLoading(false);
    }
  };

  const handleUploadNewImages = async () => {
    if (!apartment?._id) return;

    const files: File[] = (pendingNewImageFiles || [])
      .map((f: any) => f?.originFileObj || f)
      .filter(Boolean);

    if (files.length === 0) {
      message.info('Please select images to upload');
      return;
    }

    try {
      setUploadingNewImages(true);
      const resp = await apartmentService.uploadApartmentImages(apartment._id, files);
      const urls: string[] = Array.isArray(resp?.data)
        ? resp.data
        : Array.isArray(resp?.urls)
          ? resp.urls
          : [];

      if (!urls.length) {
        message.error(resp?.message || 'Upload failed');
        return;
      }

      setEditableImages((prev) => [...prev, ...urls]);
      setPendingNewImageFiles([]);
      message.success(`Uploaded ${urls.length} image(s). Click Save to apply.`);
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Upload failed';
      message.error(msg);
    } finally {
      setUploadingNewImages(false);
    }
  };



  // Handle adding a new amenity
  const handleAddAmenity = () => {
    if (newAmenity.trim()) {
      setEditableAmenities([...editableAmenities, newAmenity.trim()]);
      setNewAmenity('');
    }
  };

  // Handle removing an amenity
  const handleRemoveAmenity = (index: number) => {
    const updatedAmenities = editableAmenities.filter((_, i) => i !== index);
    setEditableAmenities(updatedAmenities);
  };

  // Handle updating an amenity
  const handleUpdateAmenity = (index: number, value: string) => {
    const updatedAmenities = [...editableAmenities];
    updatedAmenities[index] = value;
    setEditableAmenities(updatedAmenities);
  };

  // Handle pressing Enter to add amenity
  const handleAmenityKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddAmenity();
    }
  };

  // Handle image modal / carousel navigation
  const handleImageClick = (index: number) => {
    setCurrentImageIndex(index);
    carouselRef.current?.goTo(index, false);
    setImageModalVisible(true);
  };

  const goToImage = (index: number) => {
    setCurrentImageIndex(index);
    carouselRef.current?.goTo(index, false);
  };

  const handlePreviousImage = () => {
    if (apartment?.images && apartment.images.length > 0) {
      setCurrentImageIndex((prev) => {
        const next = prev === 0 ? apartment.images.length - 1 : prev - 1;
        carouselRef.current?.goTo(next, false);
        return next;
      });
    }
  };

  const handleNextImage = () => {
    if (apartment?.images && apartment.images.length > 0) {
      setCurrentImageIndex((prev) => {
        const next = prev === apartment.images.length - 1 ? 0 : prev + 1;
        carouselRef.current?.goTo(next, false);
        return next;
      });
    }
  };

  const handleContactAgent = () => {
    if (!user) {
      message.info('Please log in to contact the agent');
      window.dispatchEvent(new CustomEvent('open-auth-modal', { detail: { mode: 'login' } }));
      return;
    }
    if (!apartment) return;
    const agentEmail = apartment.contactEmail || '';
    const agentName = apartment.agentName || t('propertyDetail.agentName', 'Agent Name');
    if (agentEmail) {
      window.location.href = `mailto:${agentEmail}?subject=${encodeURIComponent('Inquiry about ' + (apartment.title || 'property'))}`;
      return;
    }
    message.info(t('propertyDetail.contactModal.noChat', { agentName }) || `Please contact ${agentName} via the inquiry form or listed contact details.`);
  };

  if (loading) {
    return (
      <div style={{ minHeight: '75vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#ffffff', padding: '96px 20px 64px' }}>
        <Spin size="large" />
        <div style={{ marginTop: 16, fontSize: 14, color: '#6b7280', fontWeight: 500 }}>
          {t('propertyDetail.loading')}
        </div>
      </div>
    );
  }

  if (error || !apartment || typeof apartment !== 'object') {
    const errorMessage = error || (!apartment ? t('propertyDetail.notFound') : t('propertyDetail.invalidData'));
    return (
      <div
        style={{
          minHeight: '80vh',
          background: '#ffffff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '104px 20px 72px',
          fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
        }}
      >
        <div
          style={{
            maxWidth: 520,
            width: '100%',
            background: '#f7f7f7',
            border: '1px solid #ececec',
            borderRadius: 28,
            padding: '40px 32px',
            textAlign: 'center',
            boxShadow: '0 12px 36px rgba(11, 11, 11, 0.04)',
          }}
        >
          <img
            src="/sea-home/Winking Blue Bird Detective Mascot.png"
            alt="SeaHomeNet"
            style={{
              width: 96,
              height: 'auto',
              margin: '0 auto 18px',
              display: 'block',
              filter: 'drop-shadow(0 8px 18px rgba(0,0,0,0.12))',
            }}
          />
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#6b7280', marginBottom: 8 }}>
            • CONNECTION NOTICE
          </div>
          <h2 style={{ fontSize: 24, fontWeight: 700, color: '#0b0b0b', letterSpacing: '-0.025em', margin: '0 0 10px 0' }}>
            Unable to Load Property
          </h2>
          <p style={{ fontSize: 14, color: '#6b7280', lineHeight: 1.6, margin: '0 0 26px 0' }}>
            {errorMessage}
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 10 }}>
            <button
              type="button"
              onClick={() => navigate('/properties')}
              style={{
                height: 44,
                padding: '0 8px 0 22px',
                borderRadius: 999,
                border: 'none',
                background: '#0b0b0b',
                color: '#ffffff',
                fontSize: 13.5,
                fontWeight: 600,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <span>{t('propertyDetail.backToProperties')}</span>
              <span
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  background: '#ffffff',
                  color: '#0b0b0b',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 13,
                  fontWeight: 700,
                }}
              >
                →
              </span>
            </button>
            <button
              type="button"
              onClick={() => window.location.reload()}
              style={{
                height: 44,
                padding: '0 22px',
                borderRadius: 999,
                border: '1px solid #d4d4d4',
                background: '#ffffff',
                color: '#0b0b0b',
                fontSize: 13.5,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {t('propertyDetail.retry')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const apartmentUnitsList: any[] = Array.isArray((apartment as any).units) ? (apartment as any).units : [];
  const allUnitsSoldOut =
    apartmentUnitsList.length > 0 &&
    apartmentUnitsList.every((u: any) => u.status === 'sold' || u.status === 'rented');

  if (apartment.status === 'sold' || allUnitsSoldOut) {
    return (
      <div
        style={{
          minHeight: '80vh',
          background: '#ffffff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '104px 20px 72px',
          fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
        }}
      >
        <div
          style={{
            maxWidth: 520,
            width: '100%',
            background: '#f7f7f7',
            border: '1px solid #ececec',
            borderRadius: 28,
            padding: '40px 32px',
            textAlign: 'center',
            boxShadow: '0 12px 36px rgba(11, 11, 11, 0.04)',
          }}
        >
          <img
            src="/sea-home/Winking Blue Bird Detective Mascot.png"
            alt="SeaHomeNet"
            style={{
              width: 96,
              height: 'auto',
              margin: '0 auto 18px',
              display: 'block',
              filter: 'drop-shadow(0 8px 18px rgba(0,0,0,0.12))',
            }}
          />
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#6b7280', marginBottom: 8 }}>
            • PROPERTY SOLD
          </div>
          <h2 style={{ fontSize: 24, fontWeight: 700, color: '#0b0b0b', letterSpacing: '-0.025em', margin: '0 0 10px 0' }}>
            This Property Is No Longer Available
          </h2>
          <p style={{ fontSize: 14, color: '#6b7280', lineHeight: 1.6, margin: '0 0 26px 0' }}>
            &ldquo;{apartment.title}&rdquo; has already been sold. Explore other verified apartments and homes available right now.
          </p>
          <button
            type="button"
            onClick={() => navigate('/properties')}
            style={{
              height: 44,
              padding: '0 8px 0 22px',
              borderRadius: 999,
              border: 'none',
              background: '#0b0b0b',
              color: '#ffffff',
              fontSize: 13.5,
              fontWeight: 600,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <span>Browse Available Properties</span>
            <span
              style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                background: '#ffffff',
                color: '#0b0b0b',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 13,
                fontWeight: 700,
              }}
            >
              →
            </span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <React.Fragment>
      <div className="property-detail-page" style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{ marginBottom: 14 }}>
          <Button
            onClick={() => navigate('/properties')}
            style={{
              borderRadius: 999,
              height: 36,
              padding: '0 16px',
              borderColor: '#e5e7eb',
              color: '#111827',
              fontWeight: 600,
              background: '#ffffff',
            }}
          >
            ← Back to Properties
          </Button>
        </div>
      {/* Header Section */}
      <div
        style={{
          marginBottom: 18,
          padding: '16px 20px',
          background: '#f7f7f7',
          border: '1px solid #ececec',
          borderRadius: 20,
        }}
      >
        <Row justify="space-between" align="middle" gutter={[16, 12]}>
          <Col xs={24} md={16}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
              <Title level={1} style={{ margin: 0, fontSize: '28px', lineHeight: 1.15 }}>
                {apartment?.title || t('propertyDetail.propertyTitle')}
              </Title>
              <span style={{ fontSize: 20, fontWeight: 700, color: '#0b0b0b' }}>
                {(apartment as any).currency && (apartment as any).currency !== 'JPY'
                  ? `${(apartment as any).currency} `
                  : '¥'}
                {Number(apartment?.rent || 0).toLocaleString()}
                {(apartment as any).listingPurpose !== 'sale' && (
                  <span style={{ fontSize: 12.5, fontWeight: 500, color: '#737373' }}>
                    /{(apartment as any).billingPeriod || 'month'}
                  </span>
                )}
              </span>
            </div>
            <Space wrap size={6} style={{ marginTop: 10 }}>
              <Tag icon={<EnvironmentOutlined />}>{cleanAddress(apartment?.location || '')}</Tag>
              <Tag color={apartment?.status === 'active' ? 'green' : 'red'}>
                {apartment?.status === 'active' ? t('propertyDetail.statusActive') : apartment?.status === 'rejected' ? t('propertyDetail.statusRejected') : t('propertyDetail.statusUnknown')}
              </Tag>
              {apartment?.isFeatured && <Tag color="gold">{t('propertyDetail.featured')}</Tag>}
            </Space>
          </Col>
          <Col>
            <Space>
              {canEditProperty() && (
                <Button 
                  type="primary" 
                  icon={<EditOutlined />} 
                  onClick={handleEditProperty}
                >
                  {t('propertyDetail.editProperty')}
                </Button>
              )}
              <Button icon={<HeartOutlined />} onClick={handleFavorite}>
                {t('propertyDetail.favorite')}
              </Button>
              <Button icon={<ShareAltOutlined />} onClick={handleShare}>
                {t('propertyDetail.share')}
              </Button>
            </Space>
          </Col>
        </Row>

        <div
          style={{
            marginTop: 12,
            paddingTop: 10,
            borderTop: '1px solid #e8e8e8',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '8px 20px',
            fontSize: 12,
            color: '#6b7280',
          }}
        >
          <span>
            <strong style={{ color: '#111111' }}>{t('propertyDetail.propertyId') || 'Property ID'}:</strong> {apartment._id}
          </span>
          <span>
            <strong style={{ color: '#111111' }}>{t('propertyDetail.listedDate') || 'Listed'}:</strong>{' '}
            {new Date(apartment.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
          </span>
          <span>
            <strong style={{ color: '#111111' }}>{t('propertyDetail.lastUpdated') || 'Updated'}:</strong>{' '}
            {new Date(apartment.updatedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
          </span>
          <span>
            <strong style={{ color: '#111111' }}>{t('propertyDetail.company') || 'Listed By'}:</strong>{' '}
            {typeof apartment.company === 'object' && apartment.company !== null
              ? apartment.company.name
              : typeof apartment.company === 'string'
              ? apartment.company
              : 'SeaHome Net'}
          </span>
        </div>
      </div>

      <Row gutter={[24, 24]}>
        {/* Main Content */}
        <Col xs={24} lg={16}>
          {/* Image Carousel + thumbnails */}
          <Card style={{ marginBottom: 24 }}>
            {apartment?.images && apartment.images.length > 0 ? (
              <>
                <Carousel
                  ref={carouselRef}
                  autoplay
                  autoplaySpeed={3500}
                  dots
                  afterChange={(current) => setCurrentImageIndex(current)}
                >
                  {apartment.images.map((image, index) => (
                    <div key={index}>
                      <img 
                        src={normalizeImageUrl(image)} 
                        alt={`${apartment?.title || 'Property'} - Image ${index + 1}`}
                        style={{ 
                          width: '100%', 
                          height: isMobile ? '260px' : '400px', 
                          objectFit: 'cover',
                          cursor: 'pointer',
                          transition: 'transform 0.2s ease'
                        }}
                        onClick={() => handleImageClick(index)}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = 'scale(1.02)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = 'scale(1)';
                        }}
                        onError={(e) => {
                          e.currentTarget.src = '/no-image.svg';
                        }}
                      />
                    </div>
                  ))}
                </Carousel>

                {apartment.images.length > 1 && (
                  <div
                    style={{
                      display: 'flex',
                      gap: isMobile ? 6 : 8,
                      marginTop: 12,
                      overflowX: 'auto',
                      paddingBottom: 4,
                      WebkitOverflowScrolling: 'touch',
                    }}
                  >
                    {apartment.images.map((image, index) => (
                      <button
                        key={`thumb-${index}`}
                        type="button"
                        onClick={() => goToImage(index)}
                        aria-label={`Show image ${index + 1}`}
                        style={{
                          padding: 0,
                          border: index === currentImageIndex ? '2px solid #1890ff' : '2px solid transparent',
                          borderRadius: 8,
                          overflow: 'hidden',
                          cursor: 'pointer',
                          background: 'transparent',
                          flexShrink: 0,
                          opacity: index === currentImageIndex ? 1 : 0.72,
                          transition: 'opacity 0.2s ease, border-color 0.2s ease',
                          lineHeight: 0,
                        }}
                      >
                        <img
                          src={normalizeImageUrl(image)}
                          alt={`Thumbnail ${index + 1}`}
                          style={{
                            width: isMobile ? 64 : 84,
                            height: isMobile ? 48 : 64,
                            objectFit: 'cover',
                            display: 'block',
                          }}
                          onError={(e) => {
                            e.currentTarget.src = '/no-image.svg';
                          }}
                        />
                      </button>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div style={{ 
                width: '100%', 
                height: '400px', 
                background: '#f0f0f0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#999'
              }}>
                <div style={{ textAlign: 'center' }}>
                  <HomeOutlined style={{ fontSize: '48px', marginBottom: 16 }} />
                  <div>{t('propertyDetail.noImagesAvailable')}</div>
                </div>
              </div>
            )}
          </Card>

          {/* Interactive Units / Rooms Selector (when multiple units exist in this building) */}
          {(() => {
            const unitsArr: any[] = Array.isArray((apartment as any).units) ? (apartment as any).units : [];
            if (unitsArr.length === 0) return null;
            const currCode = (apartment as any).currency || 'JPY';
            const currSymbol = currCode === 'JPY' ? '¥' : `${currCode} `;
            const activeCount = unitsArr.filter((u) => !u.status || u.status === 'active').length;
            const firstAvailableIdx = unitsArr.findIndex((u) => !u.status || u.status === 'active');
            const effectiveUnitIdx =
              unitsArr[selectedUnitIndex] &&
              unitsArr[selectedUnitIndex].status !== 'sold' &&
              unitsArr[selectedUnitIndex].status !== 'rented'
                ? selectedUnitIndex
                : firstAvailableIdx >= 0
                ? firstAvailableIdx
                : 0;
            const selectedUnit = unitsArr[effectiveUnitIdx] || unitsArr[0];
            return (
              <Card
                title={
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                    <span>
                      <HomeOutlined /> Available Units / Rooms ({unitsArr.length})
                    </span>
                    <Tag style={{ borderRadius: 999, background: '#0b0b0b', color: '#ffffff', border: 'none', fontWeight: 600 }}>
                      {activeCount} Available
                    </Tag>
                  </div>
                }
                style={{ marginBottom: 24, borderRadius: 20, border: '1px solid #ececec' }}
              >
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 195px), 1fr))', gap: 10 }}>
                  {unitsArr.map((unit: any, idx: number) => {
                    const isSoldOut = unit.status === 'sold' || unit.status === 'rented';
                    const isSelected = !isSoldOut && idx === effectiveUnitIdx;
                    const isAvailable = !unit.status || unit.status === 'active';
                    const statusLabel = isSoldOut
                      ? 'SOLD OUT'
                      : isAvailable
                      ? 'Available'
                      : String(unit.status).charAt(0).toUpperCase() + String(unit.status).slice(1);
                    return (
                      <button
                        key={`${unit.unitNumber}-${idx}`}
                        type="button"
                        disabled={isSoldOut}
                        onClick={() => {
                          if (!isSoldOut) setSelectedUnitIndex(idx);
                        }}
                        style={{
                          textAlign: 'left',
                          padding: '12px 14px',
                          borderRadius: 14,
                          border: isSelected ? '2px solid #0b0b0b' : '1px solid #e5e7eb',
                          background: isSoldOut ? '#f3f4f6' : isSelected ? '#0b0b0b' : '#ffffff',
                          color: isSoldOut ? '#9ca3af' : isSelected ? '#ffffff' : '#0b0b0b',
                          cursor: isSoldOut ? 'not-allowed' : 'pointer',
                          opacity: isSoldOut ? 0.65 : isAvailable ? 1 : 0.78,
                          transition: 'all 0.2s ease',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                          <span style={{ fontSize: 14.5, fontWeight: 700, textDecoration: isSoldOut ? 'line-through' : 'none' }}>
                            Room {unit.unitNumber}
                          </span>
                          <span
                            style={{
                              fontSize: 10,
                              fontWeight: 700,
                              textTransform: 'uppercase',
                              padding: '2px 7px',
                              borderRadius: 999,
                              background: isSoldOut
                                ? '#0b0b0b'
                                : isSelected
                                ? 'rgba(255,255,255,0.2)'
                                : isAvailable
                                ? '#dcfce7'
                                : '#f3f4f6',
                              color: isSoldOut ? '#ffffff' : isSelected ? '#ffffff' : isAvailable ? '#166534' : '#6b7280',
                            }}
                          >
                            {statusLabel}
                          </span>
                        </div>
                        <div style={{ fontSize: 15, fontWeight: 800, marginBottom: 2, textDecoration: isSoldOut ? 'line-through' : 'none' }}>
                          {currSymbol}{Number(unit.rent || apartment.rent || 0).toLocaleString()}
                          {(apartment as any).listingPurpose !== 'sale' && (
                            <span style={{ fontSize: 11, fontWeight: 500, opacity: 0.75 }}> /mo</span>
                          )}
                        </div>
                        <div style={{ fontSize: 12, opacity: isSelected ? 0.85 : 0.68 }}>
                          {[
                            unit.layout || apartment.layout,
                            unit.area ? `${unit.area} sqm` : null,
                            unit.floor ? unit.floor : null,
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                        </div>
                      </button>
                    );
                  })}
                </div>
                {selectedUnit && (
                  <div
                    style={{
                      marginTop: 14,
                      padding: '10px 14px',
                      borderRadius: 12,
                      background: '#f7f7f7',
                      fontSize: 12.5,
                      color: '#3f3f46',
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: 14,
                    }}
                  >
                    <span><strong>Selected:</strong> Room {selectedUnit.unitNumber}</span>
                    <span><strong>Beds:</strong> {selectedUnit.bedrooms ?? apartment.bedrooms ?? 1}</span>
                    <span><strong>Baths:</strong> {selectedUnit.bathrooms ?? apartment.bathrooms ?? 1}</span>
                    <span><strong>Area:</strong> {selectedUnit.area ?? apartment.area ?? 0} sqm</span>
                  </div>
                )}
              </Card>
            );
          })()}

                     {/* Pricing Information */}
           <Card title={<><DollarOutlined /> {t('propertyDetail.pricingDetailsTitle')}</>} style={{ marginBottom: 24 }}>
             <Row gutter={[16, 16]}>
               <Col xs={24} sm={12}>
                 <div style={{ marginBottom: 16 }}>
                   <Text strong>{t('propertyDetail.propertyTitle')}:</Text>
                   <div style={{ marginTop: 4 }}>
                     <Text>{apartment.title}</Text>
                   </div>
                 </div>
               </Col>
               <Col xs={24} sm={12}>
                 <div style={{ marginBottom: 16 }}>
                   <Text strong>{t('propertyDetail.propertyType')}:</Text>
                   <div style={{ marginTop: 4 }}>
                     <Text>
                       {(() => {
                         const unitsArr: any[] = Array.isArray((apartment as any).units) ? (apartment as any).units : [];
                         const chosen = unitsArr.length > 0 ? (unitsArr[selectedUnitIndex] || unitsArr[0]) : null;
                         return chosen?.layout || apartment.layout || t('propertyDetail.notSpecified');
                       })()}
                     </Text>
                   </div>
                 </div>
               </Col>
               <Col xs={24} sm={12}>
                 <div style={{ marginBottom: 16 }}>
                   <Text strong>{t('propertyDetail.initialCost')}:</Text>
                   <div style={{ marginTop: 4 }}>
                     <Text>{((apartment as any)?.currency && (apartment as any).currency !== "JPY" ? `${(apartment as any).currency} ` : "¥")}{apartment.deposit ? apartment.deposit.toLocaleString() : '0'}</Text>
                   </div>
                 </div>
               </Col>
               <Col xs={24} sm={12}>
                 <div style={{ marginBottom: 16 }}>
                   <Text strong>{t('propertyDetail.rent')}:</Text>
                   <div style={{ marginTop: 4 }}>
                     <Text>
                       {(() => {
                         const unitsArr: any[] = Array.isArray((apartment as any).units) ? (apartment as any).units : [];
                         const chosen = unitsArr.length > 0 ? (unitsArr[selectedUnitIndex] || unitsArr[0]) : null;
                         const currCode = (apartment as any).currency || 'JPY';
                         const currSymbol = currCode === 'JPY' ? '¥' : `${currCode} `;
                         const val = chosen?.rent ?? apartment.rent ?? 0;
                         return `${currSymbol}${Number(val).toLocaleString()}`;
                       })()}
                     </Text>
                   </div>
                 </div>
               </Col>
               <Col xs={24} sm={12}>
                 <div style={{ marginBottom: 16 }}>
                   <Text strong>{t('propertyDetail.maintenanceFee')}:</Text>
                   <div style={{ marginTop: 4 }}>
                     <Text>{((apartment as any)?.currency && (apartment as any).currency !== "JPY" ? `${(apartment as any).currency} ` : "¥")}{apartment.maintenanceFee ? apartment.maintenanceFee.toLocaleString() : '0'}</Text>
                   </div>
                 </div>
               </Col>
               <Col xs={24} sm={12}>
                 <div style={{ marginBottom: 16 }}>
                   <Text strong>{t('propertyDetail.keyMoney')}:</Text>
                   <div style={{ marginTop: 4 }}>
                     <Text>{((apartment as any)?.currency && (apartment as any).currency !== "JPY" ? `${(apartment as any).currency} ` : "¥")}{apartment.keyMoney ? apartment.keyMoney.toLocaleString() : '0'}</Text>
                   </div>
                 </div>
               </Col>
               <Col xs={24}>
                 <div style={{ marginBottom: 16 }}>
                   <Text strong>{t('propertyDetail.rentDescription')}:</Text>
                   <div style={{ marginTop: 4 }}>
                     <Text>
                                               {apartment.rentItems && apartment.rentItems.length > 0 
                          ? apartment.rentItems.map((item: any, index: number) => (
                              <div key={index}>
                                {item.information}: {((apartment as any)?.currency && (apartment as any).currency !== "JPY" ? `${(apartment as any).currency} ` : "¥")}{item.price.toLocaleString()}
                              </div>
                            ))
                          : t('propertyDetail.noAdditionalRentItems')
                        }
                     </Text>
                   </div>
                 </div>
               </Col>
               <Col xs={24}>
                 <div style={{ marginBottom: 16 }}>
                   <Text strong>{t('propertyDetail.initialCostDescription')}:</Text>
                   <div style={{ marginTop: 4 }}>
                     <Text>
                                               {apartment.initialCostItems && apartment.initialCostItems.length > 0 
                          ? apartment.initialCostItems.map((item: any, index: number) => (
                              <div key={index}>
                                {item.information}: {((apartment as any)?.currency && (apartment as any).currency !== "JPY" ? `${(apartment as any).currency} ` : "¥")}{item.price.toLocaleString()}
                              </div>
                            ))
                          : t('propertyDetail.noAdditionalInitialCostItems')
                        }
                     </Text>
                   </div>
                 </div>
               </Col>
             </Row>
           </Card>

                     {/* Property Information */}
           <Card title={<><HomeOutlined /> {t('propertyDetail.propertyDetails')}</>} style={{ marginBottom: 24 }}>
             <Row gutter={[16, 16]}>
               <Col xs={24} sm={12}>
                 <div style={{ marginBottom: 16 }}>
                   <Text strong>{t('propertyDetail.propertyType')}:</Text>
                   <div style={{ marginTop: 4 }}>
                     <Text>{apartment.type || t('propertyDetail.notSpecified')}</Text>
                   </div>
                 </div>
               </Col>
               <Col xs={24} sm={12}>
                 <div style={{ marginBottom: 16 }}>
                   <Text strong>{t('propertyDetail.layoutLabel')}:</Text>
                   <div style={{ marginTop: 4 }}>
                     <Text>{apartment.layout}</Text>
                   </div>
                 </div>
               </Col>
               <Col xs={24} sm={12}>
                 <div style={{ marginBottom: 16 }}>
                   <Text strong>{t('propertyDetail.bedrooms')}:</Text>
                   <div style={{ marginTop: 4 }}>
                     <Text>{apartment.bedrooms || t('propertyDetail.notSpecified')}</Text>
                   </div>
                 </div>
               </Col>
               <Col xs={24} sm={12}>
                 <div style={{ marginBottom: 16 }}>
                   <Text strong>{t('propertyDetail.areaSqm')}:</Text>
                   <div style={{ marginTop: 4 }}>
                     <Text>{apartment.area} sqm</Text>
                   </div>
                 </div>
               </Col>
               <Col xs={24} sm={12}>
                 <div style={{ marginBottom: 16 }}>
                   <Text strong>{t('propertyDetail.availableFrom')}:</Text>
                   <div style={{ marginTop: 4 }}>
                     <Text>
                       {apartment.availableFrom 
                         ? new Date(apartment.availableFrom).toLocaleDateString('en-US', { 
                             year: 'numeric', 
                             month: 'long', 
                             day: 'numeric' 
                           })
                         : t('propertyDetail.notSpecified')
                       }
                     </Text>
                   </div>
                 </div>
               </Col>
               <Col xs={24} sm={12}>
                 <div style={{ marginBottom: 16 }}>
                   <Text strong>{t('propertyDetail.availableTo')}:</Text>
                   <div style={{ marginTop: 4 }}>
                     <Text>
                       {apartment.availableTo 
                         ? new Date(apartment.availableTo).toLocaleDateString('en-US', { 
                             year: 'numeric', 
                             month: 'long', 
                             day: 'numeric' 
                           })
                         : t('propertyDetail.openEnded')
                       }
                     </Text>
                   </div>
                 </div>
               </Col>
               <Col xs={24}>
                 <div style={{ marginBottom: 16 }}>
                   <Text strong>{t('propertyDetail.propertyAddressLabel')}:</Text>
                   <div style={{ marginTop: 4 }}>
                     <Text>
                       {apartment.propertyAddress || apartment.location ? cleanAddress(apartment.propertyAddress || apartment.location) : t('propertyDetail.addressNotAvailable')}
                     </Text>
                   </div>
                 </div>
               </Col>
               {apartment.visaType && (
                 <Col xs={24}>
                   <div style={{ marginBottom: 16 }}>
                     <Text strong>{t('propertyDetail.visaType')}:</Text>
                     <div style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                       {(() => {
                         let raw: any = apartment.visaType;
                         for (let i = 0; i < 2; i++) {
                           if (typeof raw === 'string') {
                             const trimmed = raw.trim();
                             if (trimmed.startsWith('[') || trimmed.startsWith('"')) {
                               try {
                                 raw = JSON.parse(trimmed);
                               } catch {
                                 break;
                               }
                             }
                           }
                         }
                         const items: string[] = Array.isArray(raw)
                           ? raw.map((v: any) => String(v).trim()).filter(Boolean)
                           : String(raw || '')
                               .replace(/[\[\]"]/g, '')
                               .split(',')
                               .map((v: string) => v.trim())
                               .filter(Boolean);

                         if (items.length === 0) return <Text>{t('propertyDetail.notSpecified')}</Text>;

                         return items.map((visa, idx) => (
                           <Tag
                             key={`${visa}-${idx}`}
                             style={{
                               borderRadius: 999,
                               padding: '4px 12px',
                               background: '#f4f4f5',
                               border: '1px solid #e4e4e7',
                               color: '#18181b',
                               fontWeight: 600,
                               fontSize: 12.5,
                               margin: 0,
                             }}
                           >
                             {visa}
                           </Tag>
                         ));
                       })()}
                     </div>
                   </div>
                 </Col>
               )}
               {apartment.roomNumbers && apartment.roomNumbers.length > 0 && (
                 <Col xs={24}>
                   <div style={{ marginBottom: 16 }}>
                     <Text strong>{t('propertyDetail.roomNumbers')}:</Text>
                     <div style={{ marginTop: 4 }}>
                       <Text>{apartment.roomNumbers.join(', ')}</Text>
                     </div>
                   </div>
                 </Col>
               )}
               {apartment.propertyOwnerCompany && (
                 <Col xs={24} sm={12}>
                   <div style={{ marginBottom: 16 }}>
                     <Text strong>{t('propertyDetail.propertyOwnerCompany', 'Property Owner Company')}:</Text>
                     <div style={{ marginTop: 4 }}>
                       <Text>{apartment.propertyOwnerCompany}</Text>
                     </div>
                   </div>
                 </Col>
               )}
             </Row>
           </Card>

                                {/* Property Agent Details */}
            <Card title={<><CheckCircleOutlined /> {t('propertyDetail.propertyAgentDetails')}</>} style={{ marginBottom: 24 }}>
              <Row gutter={[16, 16]}>
                <Col xs={24} sm={12}>
                  <div style={{ marginBottom: 16 }}>
                    <Text strong>{t('propertyDetail.agentName')}:</Text>
                    <div style={{ marginTop: 4 }}>
                      <Text>{apartment.agentName || t('propertyDetail.notSpecified')}</Text>
                    </div>
                  </div>
                </Col>
                <Col xs={24} sm={12}>
                  <div style={{ marginBottom: 16 }}>
                    <Text strong>{t('propertyDetail.contactEmail')}:</Text>
                    <div style={{ marginTop: 4 }}>
                      <Text>{apartment.contactEmail || t('propertyDetail.notSpecified')}</Text>
                    </div>
                  </div>
                </Col>
                <Col xs={24} sm={12}>
                  <div style={{ marginBottom: 16 }}>
                    <Text strong>Contact Phone:</Text>
                    <div style={{ marginTop: 4 }}>
                      <Text>
                        {(apartment as any).contactPhone || (apartment as any).company?.phone || (apartment as any).phone || t('propertyDetail.notSpecified')}
                      </Text>
                    </div>
                  </div>
                </Col>
                <Col xs={24} sm={12}>
                  <div style={{ marginBottom: 16 }}>
                    <Text strong>{t('propertyDetail.googleMapsUrl')}:</Text>
                    <div style={{ marginTop: 4 }}>
                      <Text>
                        {apartment.googleMapsUrl ? (
                          <a href={apartment.googleMapsUrl} target="_blank" rel="noopener noreferrer" style={{ color: '#dc2626' }}>
                            {t('propertyDetail.viewOnGoogleMaps')}
                          </a>
                        ) : (
                          t('propertyDetail.notProvided')
                        )}
                      </Text>
                    </div>
                  </div>
                </Col>
              </Row>
            </Card>

            {/* Additional Details Section */}
            <Card 
              title={
                <>
                  <FileTextOutlined /> {t('propertyDetail.additionalDetails')}
                </>
              } 
              style={{ marginBottom: 24 }}
            >
              {(() => {
                const hasDetails = apartment?.additionalDetails && apartment.additionalDetails.trim();
                
                return hasDetails ? (
                  <Paragraph style={{ 
                    whiteSpace: 'pre-wrap', 
                    wordBreak: 'break-word',
                    fontSize: '15px',
                    lineHeight: '1.8',
                    color: '#333',
                    marginBottom: 0
                  }}>
                    {apartment.additionalDetails}
                  </Paragraph>
                ) : (
                  <Text type="secondary" style={{ fontSize: '14px', fontStyle: 'italic' }}>
                    {t('propertyDetail.noAdditionalDetails')}
                  </Text>
                );
              })()}
            </Card>

            {/* Nearby Stations Section */}
            {(() => {
              const stations = apartment?.nearbyStations;
              const hasNearbyStations = stations && Array.isArray(stations) && stations.length > 0;
              
              if (!hasNearbyStations || !stations || stations.length === 0) {
                return null;
              }
              
              return (
                <Card 
                  title={
                    <>
                      <EnvironmentOutlined /> {t('propertyDetail.nearbyStations')}
                    </>
                  } 
                  style={{ marginBottom: 24 }}
                >
                <Row gutter={[16, 16]} style={{ paddingBottom: 6 }}>
                  {stations.map((station, index) => (
                    <Col xs={24} sm={12} md={8} key={index}>
                      <div
                        style={{
                          padding: '16px 18px',
                          background: '#ffffff',
                          border: '1px solid #e5e7eb',
                          borderRadius: 16,
                          boxShadow: '0 2px 10px rgba(0, 0, 0, 0.03)',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          gap: 14,
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                          <div
                            style={{
                              width: 38,
                              height: 38,
                              borderRadius: 12,
                              background: '#18181b',
                              color: '#ffffff',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: 16,
                              flexShrink: 0,
                            }}
                          >
                            <EnvironmentOutlined />
                          </div>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: 15.5, fontWeight: 700, color: '#111827', lineHeight: 1.3 }}>
                              {station.name}
                            </div>
                            {station.line && (
                              <div style={{ fontSize: 12.5, color: '#6b7280', marginTop: 2 }}>
                                {station.line}
                              </div>
                            )}
                          </div>
                        </div>

                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 8,
                            paddingTop: 12,
                            borderTop: '1px solid #f3f4f6',
                          }}
                        >
                          {station.distanceKm !== undefined && (
                            <Tooltip title={t('propertyDetail.distance')}>
                              <span
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 5,
                                  padding: '5px 11px',
                                  borderRadius: 999,
                                  background: '#f4f5f7',
                                  color: '#111827',
                                  fontSize: 12,
                                  fontWeight: 600,
                                  whiteSpace: 'nowrap',
                                }}
                              >
                                <EnvironmentOutlined style={{ fontSize: 11, color: '#4b5563' }} />
                                {station.distanceKm.toFixed(1)} km
                              </span>
                            </Tooltip>
                          )}
                          {station.walkingMinutes !== undefined && (
                            <Tooltip title={t('propertyDetail.walkingTime')}>
                              <span
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 5,
                                  padding: '5px 11px',
                                  borderRadius: 999,
                                  background: '#18181b',
                                  color: '#ffffff',
                                  fontSize: 12,
                                  fontWeight: 600,
                                  whiteSpace: 'nowrap',
                                }}
                              >
                                <ClockCircleOutlined style={{ fontSize: 11 }} />
                                {station.walkingMinutes} min walk
                              </span>
                            </Tooltip>
                          )}
                        </div>
                      </div>
                    </Col>
                  ))}
                </Row>
              </Card>
              );
            })()}

            {/* Property Location Map */}
            {apartment && ((apartment.latitude && apartment.longitude) || apartment.location || apartment.googleMapsUrl) ? (
              <Card 
                title={
                  <>
                    <EnvironmentOutlined /> {t('propertyDetail.locationMap')}
                  </>
                } 
                style={{ marginBottom: 24 }}
              >
                {(() => {
                  // Try to get coordinates from apartment data first
                  let lat: number | null = null;
                  let lon: number | null = null;
                  
                  // Check if we have direct coordinates
                  if (apartment.latitude && apartment.longitude) {
                    lat = typeof apartment.latitude === 'number' ? apartment.latitude : parseFloat(apartment.latitude as any);
                    lon = typeof apartment.longitude === 'number' ? apartment.longitude : parseFloat(apartment.longitude as any);
                  }
                  
                  // If no direct coordinates but we have Google Maps URL, try to extract coordinates
                  if ((!lat || !lon || isNaN(lat) || isNaN(lon)) && apartment.googleMapsUrl) {
                    const coords = extractCoordinatesFromUrl(apartment.googleMapsUrl);
                    if (coords.lat && coords.lng) {
                      lat = coords.lat;
                      lon = coords.lng;
                    }
                  }
                  
                  // Validate coordinates - ensure they are valid numbers and within valid ranges
                  const isValidLat = lat !== null && !isNaN(lat) && lat >= -90 && lat <= 90;
                  const isValidLon = lon !== null && !isNaN(lon) && lon >= -180 && lon <= 180;
                  
                  // TypeScript type narrowing: ensure lat and lon are numbers before using them
                  if (isValidLat && isValidLon && lat !== null && lon !== null) {
                    const validLat = lat as number;
                    const validLon = lon as number;
                    
                    return (
                      <div>
                        {/* Display property address/location text */}
                        <div style={{ 
                          marginBottom: '12px', 
                          padding: '12px',
                          background: '#f5f5f5',
                          borderRadius: '6px'
                        }}>
                          <Text strong style={{ display: 'block', marginBottom: '4px' }}>
                            {t('propertyDetail.propertyAddress')}:
                          </Text>
                          <Text>
                            {cleanAddress(apartment.propertyAddress || apartment.location || '')}
                          </Text>
                        </div>
                        
                        {/* OpenStreetMap iframe embed */}
                        <div style={{ height: '400px', width: '100%', borderRadius: '8px', overflow: 'hidden', border: '1px solid #d9d9d9' }}>
                          <iframe
                            width="100%"
                            height="100%"
                            frameBorder="0"
                            scrolling="no"
                            marginHeight={0}
                            marginWidth={0}
                            src={`https://www.openstreetmap.org/export/embed.html?bbox=${validLon - 0.01},${validLat - 0.01},${validLon + 0.01},${validLat + 0.01}&layer=mapnik&marker=${validLat},${validLon}`}
                            style={{ border: 'none', height: 'calc(100% + 26px)' }}
                            title={t('propertyDetail.locationMap') || 'Property Location Map'}
                            allowFullScreen
                            loading="lazy"
                          />
                        </div>
                        
                        {/* Link to view larger map */}
                        <div style={{ 
                          marginTop: '8px', 
                          fontSize: '12px', 
                          textAlign: 'center',
                          color: '#666'
                        }}>
                          <a 
                            href={`https://www.openstreetmap.org/?mlat=${validLat}&mlon=${validLon}#map=15/${validLat}/${validLon}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ color: '#dc2626' }}
                          >
                            {t('propertyDetail.viewLargerMap') || 'View larger map on OpenStreetMap'}
                          </a>
                        </div>
                      </div>
                    );
                  }
                  
                  // Fallback when coordinates are not available
                  return (
                    <div style={{ 
                    padding: '40px', 
                    textAlign: 'center', 
                    color: '#999',
                    background: '#f5f5f5',
                    borderRadius: '8px'
                  }}>
                    <EnvironmentOutlined style={{ fontSize: '48px', marginBottom: '16px', color: '#d9d9d9' }} />
                    <div>
                      <Text type="secondary">
                        {t('propertyDetail.mapCoordinatesNotAvailable')}
                      </Text>
                      <br />
                      <Text type="secondary" style={{ fontSize: '12px', marginTop: '8px', display: 'block' }}>
                        {apartment.location || apartment.propertyAddress || t('propertyDetail.addressNotAvailable')}
                      </Text>
                      {apartment.googleMapsUrl && (
                        <div style={{ marginTop: '16px' }}>
                          <a 
                            href={apartment.googleMapsUrl} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            style={{ color: '#dc2626' }}
                          >
                            {t('propertyDetail.viewOnGoogleMaps')}
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                  );
                })()}
              </Card>
            ) : null}

          {/* Additional Information */}
          <Card title={<><CalendarOutlined /> {t('propertyDetail.additionalInformation')}</>} style={{ marginBottom: 24 }}>
            <Descriptions bordered column={1} size="small">
              <Descriptions.Item label={t('propertyDetail.propertyId')}>{apartment._id}</Descriptions.Item>
              <Descriptions.Item label={t('propertyDetail.listedDate')}>
                {new Date(apartment.createdAt).toLocaleDateString('en-US', { 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </Descriptions.Item>
              <Descriptions.Item label={t('propertyDetail.lastUpdated')}>
                {new Date(apartment.updatedAt).toLocaleDateString('en-US', { 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </Descriptions.Item>
              <Descriptions.Item label={t('propertyDetail.company')}>
                {typeof apartment.company === 'object' && apartment.company !== null
                  ? apartment.company.name 
                  : typeof apartment.company === 'string'
                  ? apartment.company
                  : 'SeaHome Net'}
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>

        {/* Sidebar */}
        <Col xs={24} lg={8}>
          {/* Action Card */}
          <Card title={t('propertyDetail.takeAction')} style={{ marginBottom: 24, backgroundColor: '#f9f9f9' }}>
            <Space direction="vertical" style={{ width: '100%' }}>
              {Boolean(user && (user.role === 'company' || (user.role as string) === 'company_agent' || user.role === 'admin')) && (
                <div style={{ fontSize: 12, color: '#6b7280', background: '#f3f4f6', border: '1px solid #e5e7eb', borderRadius: 10, padding: '8px 12px', textAlign: 'center', fontWeight: 500 }}>
                  Apply, Contact, Visit &amp; Favorites are available for User accounts only.
                </div>
              )}
              {(() => {
                const unitsArr: any[] = Array.isArray((apartment as any).units) ? (apartment as any).units : [];
                const chosen = unitsArr.length > 0 ? (unitsArr[selectedUnitIndex] || unitsArr[0]) : null;
                const isAlreadyApplied = chosen
                  ? myActiveApplications.some((a) => !a.unitNumber || String(a.unitNumber).trim() === String(chosen.unitNumber).trim())
                  : myActiveApplications.length > 0;
                const isRoleDisabled = Boolean(user && (user.role === 'company' || (user.role as string) === 'company_agent' || user.role === 'admin'));
                const isUnitUnavailable = Boolean(chosen && chosen.status && chosen.status !== 'active');
                const btnDisabled = isRoleDisabled || isAlreadyApplied || isUnitUnavailable;
                const label = isAlreadyApplied
                  ? (chosen ? `Room ${chosen.unitNumber} — Already Applied` : 'Already Applied')
                  : chosen
                  ? isUnitUnavailable
                    ? `Room ${chosen.unitNumber} (${chosen.status})`
                    : `Apply for Room ${chosen.unitNumber}`
                  : t('propertyDetail.applyNow');

                return (
                  <Tooltip
                    title={
                      isAlreadyApplied
                        ? 'Already applied — you can apply again only if your application is cancelled or rejected'
                        : undefined
                    }
                  >
                    <span style={{ display: 'block', width: '100%' }}>
                      <Button
                        type="primary"
                        size="large"
                        icon={<FormOutlined />}
                        block
                        disabled={btnDisabled}
                        onClick={handleApplyNow}
                        style={{
                          height: '50px',
                          fontSize: '16px',
                          background: isAlreadyApplied ? '#e5e7eb' : 'linear-gradient(135deg, #dc2626 0%, #ef4444 100%)',
                          color: isAlreadyApplied ? '#6b7280' : '#ffffff',
                          border: 'none',
                          cursor: btnDisabled ? 'not-allowed' : 'pointer',
                        }}
                      >
                        {label}
                      </Button>
                    </span>
                  </Tooltip>
                );
              })()}
              {(() => {
                const agentPhone = (apartment as any).contactPhone || (apartment as any).company?.phone || (apartment as any).phone || '';
                const agentEmail = apartment.contactEmail || (apartment as any).company?.email || '';
                const isCompanyOrAdmin = Boolean(user && (user.role === 'company' || (user.role as string) === 'company_agent' || user.role === 'admin'));
                const contactBtn = (
                  <Button 
                    size="large" 
                    icon={<PhoneOutlined />}
                    block
                    disabled={isCompanyOrAdmin}
                    onClick={handleContactAgent}
                    style={{ height: '45px' }}
                  >
                    {t('propertyDetail.contactAgent')}
                  </Button>
                );

                if (!user || isCompanyOrAdmin || (!agentPhone && !agentEmail)) {
                  return contactBtn;
                }

                const popoverContent = (
                  <div style={{ minWidth: 250, display: 'flex', flexDirection: 'column', gap: 10, padding: '2px 0' }}>
                    {agentPhone && (
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: '8px 10px', borderRadius: 10, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                        <a
                          href={`tel:${agentPhone}`}
                          style={{ display: 'inline-flex', alignItems: 'center', gap: 7, color: '#0b0b0b', fontWeight: 600, fontSize: 13, textDecoration: 'none' }}
                        >
                          <PhoneOutlined /> {agentPhone}
                        </a>
                        <Button
                          size="small"
                          type="text"
                          icon={<CopyOutlined />}
                          onClick={(e) => {
                            e.stopPropagation();
                            navigator.clipboard?.writeText(agentPhone);
                            message.success('Phone number copied!');
                          }}
                        />
                      </div>
                    )}
                    {agentEmail && (
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: '8px 10px', borderRadius: 10, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                        <a
                          href={`mailto:${agentEmail}?subject=${encodeURIComponent('Inquiry about ' + (apartment.title || 'property'))}`}
                          style={{ display: 'inline-flex', alignItems: 'center', gap: 7, color: '#0b0b0b', fontWeight: 600, fontSize: 13, textDecoration: 'none', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 190 }}
                        >
                          <MailOutlined /> {agentEmail}
                        </a>
                        <Button
                          size="small"
                          type="text"
                          icon={<CopyOutlined />}
                          onClick={(e) => {
                            e.stopPropagation();
                            navigator.clipboard?.writeText(agentEmail);
                            message.success('Email copied!');
                          }}
                        />
                      </div>
                    )}
                  </div>
                );

                return (
                  <Popover
                    content={popoverContent}
                    title={<span style={{ fontWeight: 700, fontSize: 13 }}>Contact {apartment.agentName || 'Agent'}</span>}
                    trigger="hover"
                    placement="left"
                  >
                    {contactBtn}
                  </Popover>
                );
              })()}
              <Tooltip
                title={
                  hasActiveVisitRequest
                    ? 'Already applied — you already have an active visit request for this property'
                    : undefined
                }
              >
                <span style={{ display: 'block', width: '100%' }}>
                  <Button
                    size="large"
                    icon={<CalendarOutlined />}
                    block
                    disabled={Boolean(user && (user.role === 'company' || (user.role as string) === 'company_agent' || user.role === 'admin')) || hasActiveVisitRequest}
                    onClick={handleOpenVisitRequest}
                    style={{
                      height: '45px',
                      background: hasActiveVisitRequest ? '#e5e7eb' : 'linear-gradient(135deg, #52c41a 0%, #389e0d 100%)',
                      border: 'none',
                      color: hasActiveVisitRequest ? '#6b7280' : 'white',
                      cursor: hasActiveVisitRequest ? 'not-allowed' : 'pointer',
                    }}
                  >
                    {hasActiveVisitRequest ? 'Already Applied' : t('propertyDetail.requestVisit')}
                  </Button>
                </span>
              </Tooltip>
              <Button 
                icon={isFavorited ? <HeartFilled /> : <HeartOutlined />} 
                size="large"
                block
                disabled={Boolean(user && (user.role === 'company' || (user.role as string) === 'company_agent' || user.role === 'admin'))}
                onClick={handleFavorite}
                style={{ 
                  height: '45px',
                  color: isFavorited ? 'white' : 'inherit',
                  backgroundColor: isFavorited ? '#ff4d4f' : 'inherit',
                  borderColor: isFavorited ? '#ff4d4f' : 'inherit'
                }}
              >
                {isFavorited ? t('propertyDetail.removeFromFavorites') : t('propertyDetail.addToFavorites')}
              </Button>
              <Button 
                icon={<ShareAltOutlined />} 
                size="large"
                block
                onClick={handleShare}
                style={{ height: '45px' }}
              >
                {t('propertyDetail.shareProperty')}
              </Button>
            </Space>
          </Card>

          {/* Quick Info Card */}
          <Card title={t('propertyDetail.quickInfo')} style={{ marginBottom: 24 }}>
            <Space direction="vertical" style={{ width: '100%' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text><DollarOutlined /> {t('propertyDetail.monthlyRent')}:</Text>
                <Text strong style={{ color: '#dc2626', fontSize: '18px' }}>
                  {(() => {
                    const unitsArr: any[] = Array.isArray((apartment as any).units) ? (apartment as any).units : [];
                    const chosen = unitsArr.length > 0 ? (unitsArr[selectedUnitIndex] || unitsArr[0]) : null;
                    const currCode = (apartment as any).currency || 'JPY';
                    const currSymbol = currCode === 'JPY' ? '¥' : `${currCode} `;
                    const val = chosen?.rent ?? apartment.rent ?? 0;
                    return `${currSymbol}${Number(val).toLocaleString()}`;
                  })()}
                </Text>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text><HomeOutlined /> {t('propertyDetail.size')}:</Text>
                <Text strong>
                  {(() => {
                    const unitsArr: any[] = Array.isArray((apartment as any).units) ? (apartment as any).units : [];
                    const chosen = unitsArr.length > 0 ? (unitsArr[selectedUnitIndex] || unitsArr[0]) : null;
                    return `${chosen?.area ?? apartment.area ?? 0} sqm`;
                  })()}
                </Text>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text><BuildOutlined /> {t('propertyDetail.layout')}:</Text>
                <Text strong>
                  {(() => {
                    const unitsArr: any[] = Array.isArray((apartment as any).units) ? (apartment as any).units : [];
                    const chosen = unitsArr.length > 0 ? (unitsArr[selectedUnitIndex] || unitsArr[0]) : null;
                    return chosen?.layout || apartment.layout;
                  })()}
                </Text>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text><UserOutlined /> {t('propertyDetail.propertyType')}:</Text>
                <Text strong>{apartment.type || t('propertyDetail.notSpecified')}</Text>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text><HomeOutlined /> {t('propertyDetail.bedrooms')}:</Text>
                <Text strong>{apartment.bedrooms || t('propertyDetail.notSpecified')}</Text>
              </div>
              {(apartment as any).bathrooms !== undefined && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text>Bathrooms:</Text>
                  <Text strong>{(apartment as any).bathrooms}</Text>
                </div>
              )}
              {(apartment as any).postalCode && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text>Postal / ZIP Code:</Text>
                  <Text strong>{(apartment as any).postalCode}</Text>
                </div>
              )}
              {Number((apartment as any).deposit || 0) > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text>Security Deposit:</Text>
                  <Text strong>{Number((apartment as any).deposit).toLocaleString()}</Text>
                </div>
              )}
              {Number((apartment as any).keyMoney || 0) > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text>Key Money:</Text>
                  <Text strong>{Number((apartment as any).keyMoney).toLocaleString()}</Text>
                </div>
              )}
              {Number((apartment as any).maintenanceFee || 0) > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text>Maintenance Fee:</Text>
                  <Text strong>{Number((apartment as any).maintenanceFee).toLocaleString()}</Text>
                </div>
              )}
              {(apartment as any).nearestStation && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text>Nearest Station:</Text>
                  <Text strong>{(apartment as any).nearestStation}</Text>
                </div>
              )}
              {(apartment as any).roadAccess && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text>Road Access:</Text>
                  <Text strong>{(apartment as any).roadAccess}</Text>
                </div>
              )}
              

            </Space>
          </Card>

           {/* Features Summary & Country Highlights */}
           <Card title={t('propertyDetail.keyFeatures')} style={{ marginBottom: 24 }}>
             <Space direction="vertical" style={{ width: '100%' }} size={18}>
               {/* Prominent Main Property Details (Country, Type, Layout, Area, Bedrooms) */}
               <div
                 style={{
                   display: 'grid',
                   gridTemplateColumns: 'repeat(2, 1fr)',
                   gap: 10,
                 }}
               >
                 {(apartment as any)?.countryCode && (
                   <div style={{ gridColumn: '1 / -1', padding: '12px 14px', borderRadius: 12, background: '#18181b', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                     <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 12.5, opacity: 0.85 }}>
                       <GlobalOutlined /> Country
                     </span>
                     <span style={{ fontSize: 16, fontWeight: 700, letterSpacing: '0.02em' }}>
                       {(() => {
                        const code = String((apartment as any).countryCode || '').trim();
                        if (/^[A-Za-z]{2}$/.test(code)) {
                          try {
                            const regionNames = new Intl.DisplayNames(['en'], { type: 'region' });
                            return regionNames.of(code.toUpperCase()) || code;
                          } catch {
                            return code;
                          }
                        }
                        return code;
                      })()}
                     </span>
                   </div>
                 )}
                 <div style={{ padding: '10px 12px', borderRadius: 12, background: '#fafafa', border: '1px solid #eceef2' }}>
                   <div style={{ fontSize: 11, color: '#6b7280', fontWeight: 500 }}>Property Type</div>
                   <div style={{ fontSize: 15, fontWeight: 700, color: '#111827', marginTop: 2 }}>{apartment?.type || '—'}</div>
                 </div>
                 <div style={{ padding: '10px 12px', borderRadius: 12, background: '#fafafa', border: '1px solid #eceef2' }}>
                   <div style={{ fontSize: 11, color: '#6b7280', fontWeight: 500 }}>Layout</div>
                   <div style={{ fontSize: 15, fontWeight: 700, color: '#111827', marginTop: 2 }}>{((Array.isArray((apartment as any).units) && (apartment as any).units.length > 0 ? ((apartment as any).units[selectedUnitIndex] || (apartment as any).units[0])?.layout : null) || apartment?.layout || '—')}</div>
                 </div>
                 <div style={{ padding: '10px 12px', borderRadius: 12, background: '#fafafa', border: '1px solid #eceef2' }}>
                   <div style={{ fontSize: 11, color: '#6b7280', fontWeight: 500 }}>Bedrooms</div>
                   <div style={{ fontSize: 15, fontWeight: 700, color: '#111827', marginTop: 2 }}>{(Array.isArray((apartment as any).units) && (apartment as any).units.length > 0 ? ((apartment as any).units[selectedUnitIndex] || (apartment as any).units[0])?.bedrooms : undefined) ?? apartment?.bedrooms ?? 0}</div>
                 </div>
                 <div style={{ padding: '10px 12px', borderRadius: 12, background: '#fafafa', border: '1px solid #eceef2' }}>
                   <div style={{ fontSize: 11, color: '#6b7280', fontWeight: 500 }}>Area</div>
                   <div style={{ fontSize: 15, fontWeight: 700, color: '#111827', marginTop: 2 }}>
                     {(Array.isArray((apartment as any).units) && (apartment as any).units.length > 0 ? ((apartment as any).units[selectedUnitIndex] || (apartment as any).units[0])?.area : undefined) ?? apartment?.area ?? 0} {(apartment as any)?.areaUnit || 'sqm'}
                   </div>
                 </div>
               </div>

               {/* Monochrome Amenities (Icons Only, No Emojis) */}
               {apartment?.amenities && apartment.amenities.length > 0 && (
                 <div>
                   <div
                     style={{
                       display: 'flex',
                       alignItems: 'center',
                       justifyContent: 'space-between',
                       marginBottom: 12,
                       paddingBottom: 8,
                       borderBottom: '1px solid #eceef2',
                     }}
                   >
                     <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 14.5, fontWeight: 700, color: '#111827' }}>
                       <HomeOutlined /> {t('propertyDetail.amenities')}
                     </span>
                     <span style={{ fontSize: 11.5, fontWeight: 600, color: '#6b7280', background: '#f4f5f7', padding: '2px 9px', borderRadius: 999 }}>
                       {apartment.amenities.length}
                     </span>
                   </div>

                   <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                     {apartment.amenities.map((amenity: string, index: number) => (
                       <span
                         key={index}
                         style={{
                           display: 'inline-flex',
                           alignItems: 'center',
                           gap: 6,
                           padding: '7px 12px',
                           borderRadius: 999,
                           background: '#fafafa',
                           border: '1px solid #e5e7eb',
                           color: '#111827',
                           fontSize: 12.5,
                           fontWeight: 500,
                         }}
                       >
                         <CheckCircleOutlined style={{ fontSize: 12, color: '#18181b' }} />
                         {amenity}
                       </span>
                     ))}
                   </div>
                 </div>
               )}
               
               {/* Monochrome Rent Breakdown (Icons Only, Dynamic Currency) */}
               {((apartment.rentItems && apartment.rentItems.length > 0) || (apartment.initialCostItems && apartment.initialCostItems.length > 0)) ? (() => {
                 const curCode = (apartment as any)?.currency || 'JPY';
                 const curPrefix = curCode === 'JPY' ? '¥' : `${curCode} `;
                 return (
                 <div>
                   <div
                     style={{
                       display: 'flex',
                       alignItems: 'center',
                       gap: 8,
                       marginBottom: 12,
                       paddingBottom: 8,
                       borderBottom: '1px solid #eceef2',
                       fontSize: 14.5,
                       fontWeight: 700,
                       color: '#111827',
                     }}
                   >
                     <DollarOutlined /> {t('propertyDetail.rentBreakdown')}
                   </div>
                   
                   {apartment.rentItems && apartment.rentItems.length > 0 && (
                     <div style={{ marginBottom: 14 }}>
                       <div style={{ fontSize: 12, fontWeight: 600, color: '#6b7280', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                         {t('propertyDetail.monthlyRentItems')}
                       </div>
                       <div style={{ padding: '10px 14px', background: '#fafafa', borderRadius: 12, border: '1px solid #eceef2' }}>
                         {apartment.rentItems.map((item, index) => (
                           <div key={index} style={{ 
                             display: 'flex', 
                             justifyContent: 'space-between', 
                             alignItems: 'center',
                             padding: '6px 0',
                             borderBottom: index < apartment.rentItems.length - 1 ? '1px solid #eceef2' : 'none',
                             fontSize: 13
                           }}>
                             <span style={{ color: '#374151' }}>{item.information}</span>
                             <strong style={{ color: '#111827' }}>{curPrefix}{item.price.toLocaleString()}</strong>
                           </div>
                         ))}
                       </div>
                     </div>
                   )}
                   
                   {apartment.initialCostItems && apartment.initialCostItems.length > 0 && (
                     <div>
                       <div style={{ fontSize: 12, fontWeight: 600, color: '#6b7280', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                         {t('propertyDetail.initialCostItems')}
                       </div>
                       <div style={{ padding: '10px 14px', background: '#fafafa', borderRadius: 12, border: '1px solid #eceef2' }}>
                         {apartment.initialCostItems.map((item, index) => (
                           <div key={index} style={{ 
                             display: 'flex', 
                             justifyContent: 'space-between', 
                             alignItems: 'center',
                             padding: '6px 0',
                             borderBottom: index < apartment.initialCostItems.length - 1 ? '1px solid #eceef2' : 'none',
                             fontSize: 13
                           }}>
                             <span style={{ color: '#374151' }}>{item.information}</span>
                             <strong style={{ color: '#111827' }}>{curPrefix}{item.price.toLocaleString()}</strong>
                           </div>
                         ))}
                       </div>
                     </div>
                   )}
                 </div>
                 );
               })() : null}
               
             </Space>
           </Card>




          {/* Cost Breakdown */}
          <Card title={t('propertyDetail.pricingDetails')} style={{ marginBottom: 24 }}>
            <div style={{ background: '#fafafa', padding: '16px', borderRadius: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <Text>{t('propertyDetail.rent')}:</Text>
                <Text strong>
                 {(() => {
                   const unitsArr: any[] = Array.isArray((apartment as any).units) ? (apartment as any).units : [];
                   const chosen = unitsArr.length > 0 ? (unitsArr[selectedUnitIndex] || unitsArr[0]) : null;
                   const currCode = (apartment as any).currency || 'JPY';
                   const currSymbol = currCode === 'JPY' ? '¥' : `${currCode} `;
                   const val = chosen?.rent ?? apartment.rent ?? 0;
                   return `${currSymbol}${Number(val).toLocaleString()}`;
                 })()}
               </Text>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <Text>{t('propertyDetail.maintenanceFee')}:</Text>
                <Text strong>{((apartment as any)?.currency && (apartment as any).currency !== "JPY" ? `${(apartment as any).currency} ` : "¥")}{(apartment.maintenanceFee || 0).toLocaleString()}</Text>
              </div>
              <Divider style={{ margin: '8px 0' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                <Text strong>{t('propertyDetail.monthlyTotal')}:</Text>
                <Text strong style={{ color: '#1890ff', fontSize: '16px' }}>
                  {(() => {
                   const unitsArr: any[] = Array.isArray((apartment as any).units) ? (apartment as any).units : [];
                   const chosen = unitsArr.length > 0 ? (unitsArr[selectedUnitIndex] || unitsArr[0]) : null;
                   const currCode = (apartment as any).currency || 'JPY';
                   const currSymbol = currCode === 'JPY' ? '¥' : `${currCode} `;
                   const val = Number(chosen?.rent ?? apartment.rent ?? 0) + Number(apartment.maintenanceFee || 0);
                   return `${currSymbol}${val.toLocaleString()}`;
                 })()}
                </Text>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <Text>{t('propertyDetail.initialPayment')}:</Text>
                <Text>{((apartment as any)?.currency && (apartment as any).currency !== "JPY" ? `${(apartment as any).currency} ` : "¥")}{(apartment.deposit || 0).toLocaleString()}</Text>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <Text>{t('propertyDetail.keyMoney')}:</Text>
                <Text>{((apartment as any)?.currency && (apartment as any).currency !== "JPY" ? `${(apartment as any).currency} ` : "¥")}{(apartment.keyMoney || 0).toLocaleString()}</Text>
              </div>
              <Divider style={{ margin: '8px 0' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <Text strong>{t('propertyDetail.initialCost')}:</Text>
                <Text strong style={{ color: '#52c41a', fontSize: '16px' }}>
                  {((apartment as any)?.currency && (apartment as any).currency !== "JPY" ? `${(apartment as any).currency} ` : "¥")}{((apartment.deposit || 0) + (apartment.keyMoney || 0)).toLocaleString()}
                </Text>
              </div>
            </div>
          </Card>
        </Col>
      </Row>

      {/* Contact Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <PhoneOutlined style={{ marginRight: 8, color: '#1890ff' }} />
            Contact Agent for {apartment.title}
          </div>
        }
        open={contactModalVisible}
        onCancel={() => setContactModalVisible(false)}
        footer={null}
        width={600}
      >
        <Alert
          message={t('propertyDetail.propertyInformation')}
          description={
            <div>
              <Text strong>{t('propertyDetail.property')}:</Text> {apartment?.title || t('propertyDetail.property')}<br />
              <Text strong>{t('propertyDetail.rent')}:</Text> {((apartment as any)?.currency && (apartment as any).currency !== "JPY" ? `${(apartment as any).currency} ` : "¥")}{apartment?.rent?.toLocaleString() || '0'}/month<br />
              <Text strong>{t('propertyDetail.propertyAddressLabel')}:</Text> {apartment?.location?.split(',')[0] || t('propertyDetail.locationTbd')}<br />
              <Text strong>{t('propertyDetail.size')}:</Text> {apartment?.area || '0'} sqm ({apartment?.layout || t('propertyDetail.notSpecified')})
            </div>
          }
          type="info"
          style={{ marginBottom: 24 }}
          showIcon
        />

        <Form
          form={contactForm}
          layout="vertical"
          onFinish={handleContactSubmit}
        >
          <Row gutter={16}>
            <Col xs={24} sm={12}>
          <Form.Item
            name="name"
            label="Your Name"
            rules={[{ required: true, message: 'Please enter your name' }]}
          >
                <Input placeholder="Enter your full name" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="phone"
                label="Phone Number"
                rules={[{ required: true, message: 'Please enter your phone number' }]}
              >
                <Input placeholder="Enter your phone number" />
          </Form.Item>
            </Col>
          </Row>
          
          <Form.Item
            name="email"
            label="Email Address"
            rules={[
              { required: true, message: 'Please enter your email' },
              { type: 'email', message: 'Please enter a valid email' }
            ]}
          >
            <Input placeholder="Enter your email address" />
          </Form.Item>
          
          <Form.Item
            name="inquiryType"
            label="Inquiry Type"
            rules={[{ required: true, message: 'Please select inquiry type' }]}
          >
            <Select placeholder="Select inquiry type">
              <Option value="viewing">Schedule a Viewing</Option>
              <Option value="application">Submit Application</Option>
              <Option value="information">Request More Information</Option>
              <Option value="negotiation">Discuss Rent/Terms</Option>
              <Option value="other">Other</Option>
            </Select>
          </Form.Item>
          
          <Form.Item
            name="message"
            label="Message"
            rules={[{ required: true, message: 'Please enter your message' }]}
          >
            <TextArea 
              rows={4} 
              placeholder="Tell us about your requirements, preferred viewing times, or any questions you have about this property..."
            />
          </Form.Item>
          
          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setContactModalVisible(false)}>
                Cancel
              </Button>
              <Button type="primary" htmlType="submit" icon={<MessageOutlined />}>
                Send Message
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* Visit Request Modal — SOLTERA Monochrome Theme */}
      <Modal
        wrapClassName="sol-modal"
        centered
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span
              style={{
                width: 32,
                height: 32,
                borderRadius: 999,
                background: '#0b0b0b',
                color: '#ffffff',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 14,
              }}
            >
              <CalendarOutlined />
            </span>
            <span style={{ fontWeight: 600, color: '#0b0b0b', letterSpacing: '-0.02em' }}>
              Request Visit for {apartment?.title || 'Property'}
            </span>
          </div>
        }
        open={visitRequestModalVisible}
        onCancel={() => setVisitRequestModalVisible(false)}
        footer={null}
        width={600}
      >
        <div
          style={{
            background: '#f7f7f7',
            border: '1px solid #e5e5e5',
            borderRadius: 16,
            padding: '16px 18px',
            marginBottom: 22,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#0b0b0b', display: 'inline-block' }} />
            <Text strong style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#0b0b0b' }}>
              {t('propertyDetail.propertyInformation')}
            </Text>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 210px), 1fr))', gap: '6px 16px', fontSize: 13.5, color: '#262626' }}>
            <div>
              <Text style={{ color: '#6b7280' }}>{t('propertyDetail.property')}: </Text>
              <Text strong style={{ color: '#0b0b0b' }}>{apartment?.title || t('propertyDetail.property')}</Text>
            </div>
            <div>
              <Text style={{ color: '#6b7280' }}>{t('propertyDetail.rent')}: </Text>
              <Text strong style={{ color: '#0b0b0b' }}>
                {((apartment as any)?.currency && (apartment as any).currency !== "JPY" ? `${(apartment as any).currency} ` : "¥")}
                {apartment?.rent?.toLocaleString() || '0'}
                {(apartment as any)?.listingPurpose !== 'sale' ? '/month' : ''}
              </Text>
            </div>
            <div>
              <Text style={{ color: '#6b7280' }}>{t('propertyDetail.propertyAddressLabel')}: </Text>
              <Text strong style={{ color: '#0b0b0b' }}>{apartment?.location?.split(',')[0] || t('propertyDetail.locationTbd')}</Text>
            </div>
            <div>
              <Text style={{ color: '#6b7280' }}>{t('propertyDetail.size')}: </Text>
              <Text strong style={{ color: '#0b0b0b' }}>{apartment?.area || '0'} sqm ({apartment?.layout || t('propertyDetail.notSpecified')})</Text>
            </div>
          </div>
        </div>

        <Form
          form={visitRequestForm}
          layout="vertical"
          onFinish={handleVisitRequestSubmit}
        >
          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="name"
                label="Your Name"
                rules={[
                  { required: true, whitespace: true, message: 'Please enter your name' },
                  { min: 2, message: 'Name must be at least 2 characters' },
                ]}
              >
                <Input placeholder="Enter your full name" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="phone"
                label="Phone Number"
                rules={[
                  { required: true, whitespace: true, message: 'Please enter your phone number' },
                  { pattern: /^\+?[\d\s\-()]{7,20}$/, message: 'Please enter a valid phone number (7–15 digits)' },
                ]}
              >
                <Input placeholder="Enter your phone number" />
              </Form.Item>
            </Col>
          </Row>
          
          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="email"
                label="Email Address"
                rules={[
                  { required: true, message: 'Please enter your email' },
                  { type: 'email', message: 'Please enter a valid email' }
                ]}
              >
                <Input placeholder="Enter your email address" disabled={!!user?.email} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="country"
                label="Country"
                rules={[{ required: true, message: 'Please select your country' }]}
              >
                <Select showSearch placeholder="Select your country" optionFilterProp="children">
                  {INTERNATIONAL_COUNTRIES.map((c) => (
                    <Option key={c.code} value={c.name}>
                      {c.flag} {c.name}
                    </Option>
                  ))}
                  <Option value="Other">Other (Type country)</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>
          <Form.Item noStyle shouldUpdate={(prev, cur) => prev.country !== cur.country}>
            {({ getFieldValue }) =>
              getFieldValue('country') === 'Other' ? (
                <Form.Item
                  name="customCountry"
                  label="Specify Country"
                  rules={[{ required: true, whitespace: true, message: 'Please type your country name' }]}
                >
                  <Input placeholder="Enter your country name" />
                </Form.Item>
              ) : null
            }
          </Form.Item>

          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="preferredDate"
                label="Preferred Date"
                rules={[
                  { required: true, message: 'Please select a preferred date' },
                  {
                    validator: (_, value) => {
                      if (!value) return Promise.resolve();
                      const today = new Date().toISOString().split('T')[0];
                      if (String(value) < today) {
                        return Promise.reject(new Error('Preferred date cannot be in the past'));
                      }
                      return Promise.resolve();
                    },
                  },
                ]}
              >
                <Input type="date" min={new Date().toISOString().split('T')[0]} placeholder="Select preferred date" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="preferredTime"
                label="Preferred Time"
                rules={[{ required: true, message: 'Please select a preferred time' }]}
              >
                <TimePicker 
                  use12Hours 
                  format="h:mm a"
                  disabledHours={() => Array.from({ length: 24 }, (_, h) => h).filter(h => h < 11 || h > 18)}
                  minuteStep={5}
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="additionalNotes"
            label="Additional Notes (Optional)"
          >
            <TextArea 
              rows={3} 
              placeholder="Any additional information or special requests for the visit"
            />
          </Form.Item>
          
          <Form.Item style={{ marginBottom: 0, textAlign: 'right', paddingTop: 8 }}>
            <Space size={10}>
              <Button
                onClick={() => setVisitRequestModalVisible(false)}
                style={{
                  borderRadius: 999,
                  height: 40,
                  padding: '0 20px',
                  borderColor: '#d4d4d4',
                  color: '#0b0b0b',
                  fontWeight: 500,
                }}
              >
                Cancel
              </Button>
              <Button 
                type="primary" 
                htmlType="submit" 
                icon={<CalendarOutlined />}
                style={{
                  borderRadius: 999,
                  height: 40,
                  padding: '0 22px',
                  background: '#0b0b0b',
                  borderColor: '#0b0b0b',
                  color: '#ffffff',
                  fontWeight: 500,
                }}
              >
                Submit Visit Request
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* Edit Property Modal */}
      <Modal
        title={
          <Space>
            <EditOutlined />
            <span>{t('propertyDetail.editPropertyDetails')}</span>
          </Space>
        }
        open={editModalVisible}
        onCancel={() => setEditModalVisible(false)}
        footer={null}
        width={900}
        style={{ maxHeight: '90vh', overflowY: 'auto' }}
        styles={{ body: { maxHeight: '85vh', overflowY: 'auto' } }}
      >
        <Form
          form={editForm}
          layout="vertical"
          onFinish={handleEditSubmit}
        >
          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="title"
                label={t('propertyDetail.propertyTitle')}
                rules={[{ required: true, message: 'Please enter property title' }]}
              >
                <Input placeholder="Enter property title" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="type"
                label={t('propertyDetail.propertyType')}
                rules={[{ required: true, message: 'Please enter property type' }]}
              >
                <Input placeholder="e.g., Apartment, House, Studio" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="layout"
                label={t('propertyDetail.layoutLabel')}
                rules={[{ required: true, message: 'Please enter layout' }]}
              >
                <Input placeholder="e.g., 1DK, 2LDK" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="bedrooms"
                label={t('propertyDetail.bedrooms')}
                rules={[{ required: true, message: 'Please enter number of bedrooms' }]}
              >
                <Input type="number" placeholder="Enter number of bedrooms" />
              </Form.Item>
            </Col>
          </Row>



          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="rent"
                label="Monthly Rent (¥)"
                rules={[{ required: true, message: 'Please enter monthly rent' }]}
              >
                <Input type="number" placeholder="Enter monthly rent" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="deposit"
                label="Deposit (¥)"
                rules={[{ required: true, message: 'Please enter deposit amount' }]}
              >
                <Input type="number" placeholder="Enter deposit amount" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="keyMoney"
                label="Key Money (¥)"
                rules={[{ required: true, message: 'Please enter key money' }]}
              >
                <Input type="number" placeholder="Enter key money" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="maintenanceFee"
                label="Maintenance Fee (¥)"
                rules={[{ required: true, message: 'Please enter maintenance fee' }]}
              >
                <Input type="number" placeholder="Enter maintenance fee" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="area"
                label={t('propertyDetail.areaSqm')}
                rules={[{ required: true, message: 'Please enter property area' }]}
              >
                <Input type="number" placeholder="Enter property area" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="propertyAddress"
                label={t('propertyDetail.propertyAddressLabel')}
                rules={[{ required: true, message: 'Please enter property address' }]}
              >
                <Input placeholder="Enter detailed property address" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="visaType"
                label={t('propertyDetail.visaType')}
                tooltip="Enter visa types separated by commas (e.g., Student Visa, Working Visa)"
              >
                <Input placeholder="e.g., Student Visa, Working Visa" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="agentName"
                label={t('propertyDetail.agentName')}
              >
                <Input placeholder="Enter agent name" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="contactEmail"
                label={t('propertyDetail.contactEmail')}
                rules={[
                  { type: 'email', message: 'Please enter a valid email' }
                ]}
              >
                <Input placeholder="Enter contact email" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col xs={24} sm={8}>
              <Form.Item
                name="furnished"
                label="Furnished"
              >
                <Select placeholder="Select furnished status">
                  <Option value="Yes">Yes</Option>
                  <Option value="No">No</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} sm={8}>
              <Form.Item
                name="visaFriendly"
                label="Visa Friendly"
              >
                <Select placeholder="Select visa friendly status">
                  <Option value="Yes">Yes</Option>
                  <Option value="No">No</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} sm={8}>
              <Form.Item
                name="petFriendly"
                label="Pet Friendly"
              >
                <Select placeholder="Select pet friendly status">
                  <Option value="Yes">Yes</Option>
                  <Option value="No">No</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="noGuarantor"
                label="No Guarantor Required"
              >
                <Select placeholder="Select guarantor requirement">
                  <Option value="Yes">Yes</Option>
                  <Option value="No">No</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="isFeatured"
                label="Featured Property"
              >
                <Select placeholder="Select featured status">
                  <Option value="Yes">Yes</Option>
                  <Option value="No">No</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="availableFrom"
                label={t('propertyDetail.availableFrom')}
              >
                <DatePicker 
                  placeholder="Select date" 
                  style={{ width: '100%' }} 
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="availableTo"
                label={t('propertyDetail.availableTo')}
              >
                <DatePicker 
                  placeholder="Select date" 
                  style={{ width: '100%' }} 
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="googleMapsUrl"
            label={t('propertyDetail.googleMapsUrl')}
            rules={[
              { type: 'url', message: 'Please enter a valid URL' }
            ]}
          >
            <Input placeholder="https://maps.google.com/..." />
          </Form.Item>

          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="latitude"
                label="Latitude"
              >
                <InputNumber 
                  placeholder="Enter latitude" 
                  style={{ width: '100%' }} 
                  min={-90}
                  max={90}
                  step={0.000001}
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="longitude"
                label="Longitude"
              >
                <InputNumber 
                  placeholder="Enter longitude" 
                  style={{ width: '100%' }} 
                  min={-180}
                  max={180}
                  step={0.000001}
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            label="Room Numbers (comma-separated)"
          >
            <Input
              value={roomNumbersString}
              onChange={(e) => setRoomNumbersString(e.target.value)}
              placeholder="e.g., 101, 102, 103"
            />
          </Form.Item>

          <Form.Item
            name="additionalDetails"
            label={t('propertyDetail.additionalDetails')}
          >
            <TextArea 
              rows={4} 
              placeholder={t('additionalDetailsPlaceholder') || 'Enter any additional details about the property...'} 
            />
          </Form.Item>

          {/* Images Section */}
          <Divider orientation="left">
            <PictureOutlined /> Images ({editableImages.length})
          </Divider>
          <div style={{ marginBottom: 16 }}>
            {/* Add new images */}
            <Card size="small" style={{ marginBottom: 16 }}>
              <Space direction="vertical" style={{ width: '100%' }} size="small">
                <Text strong>Add new images</Text>
                <Upload
                  multiple
                  accept="image/*"
                  beforeUpload={() => false} // manual upload
                  fileList={pendingNewImageFiles}
                  onChange={({ fileList }) => {
                    // Enforce 5MB max per file (matches backend)
                    const filtered = (fileList || []).filter((f: any) => {
                      const size = f?.originFileObj?.size;
                      if (typeof size === 'number' && size > 5 * 1024 * 1024) {
                        message.error('Image too large (max 5MB)');
                        return false;
                      }
                      return true;
                    });
                    setPendingNewImageFiles(filtered.slice(0, 15));
                  }}
                  onRemove={(file) => {
                    setPendingNewImageFiles((prev) => prev.filter((f: any) => f?.uid !== (file as any)?.uid));
                    return true;
                  }}
                >
                  <Button icon={<UploadOutlined />} disabled={uploadingNewImages}>
                    Select images
                  </Button>
                </Upload>
                <Space>
                  <Button
                    type="primary"
                    icon={<UploadOutlined />}
                    onClick={handleUploadNewImages}
                    loading={uploadingNewImages}
                    disabled={pendingNewImageFiles.length === 0 || uploadingNewImages}
                  >
                    Upload selected
                  </Button>
                  <Button
                    onClick={() => setPendingNewImageFiles([])}
                    disabled={pendingNewImageFiles.length === 0 || uploadingNewImages}
                  >
                    Clear
                  </Button>
                </Space>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  Upload adds images to this form. Click <b>Save</b> to apply them to the property.
                </Text>
              </Space>
            </Card>

            {editableImages.length > 0 ? (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
                {editableImages.map((imageUrl, index) => (
                  <div key={index} style={{ position: 'relative', width: 120, height: 120 }}>
                    <img
                      src={normalizeImageUrl(imageUrl)}
                      alt={`Image ${index + 1}`}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        borderRadius: 4,
                        border: '1px solid #d9d9d9',
                        cursor: 'pointer'
                      }}
                      onClick={() => window.open(normalizeImageUrl(imageUrl), '_blank')}
                      onError={(e) => {
                        e.currentTarget.src = '/no-image.svg';
                      }}
                    />
                    <Button
                      type="text"
                      danger
                      icon={<DeleteOutlined />}
                      size="small"
                      style={{
                        position: 'absolute',
                        top: -8,
                        right: -8,
                        background: 'white',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
                        zIndex: 1
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        const newImages = editableImages.filter((_, i) => i !== index);
                        setEditableImages(newImages);
                      }}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <Alert
                message="No images"
                description="No images added yet. Use the uploader above to add images, then click Save."
                type="info"
                showIcon
                style={{ marginBottom: 16 }}
              />
            )}
          </div>

          {/* Rent Items Section */}
          <Divider orientation="left">Rent Items ({editableRentItems.length})</Divider>
          <div style={{ marginBottom: 16 }}>
            {editableRentItems.map((item, index) => (
              <Card 
                key={index} 
                size="small" 
                style={{ marginBottom: 12 }}
                title={`Rent Item ${index + 1}`}
                extra={
                  <Button 
                    type="text" 
                    danger 
                    size="small"
                    icon={<MinusCircleOutlined />}
                    onClick={() => {
                      const newItems = editableRentItems.filter((_, i) => i !== index);
                      setEditableRentItems(newItems);
                    }}
                  >
                    Remove
                  </Button>
                }
              >
                <Row gutter={16}>
                  <Col xs={24} md={16}>
                    <Input
                      placeholder="e.g., Electricity, Water, Internet"
                      value={item.information}
                      onChange={(e) => {
                        const newItems = [...editableRentItems];
                        newItems[index] = { ...newItems[index], information: e.target.value };
                        setEditableRentItems(newItems);
                      }}
                    />
                  </Col>
                  <Col xs={24} md={8}>
                    <InputNumber
                      placeholder="¥0"
                      style={{ width: '100%' }}
                      value={item.price}
                      onChange={(value) => {
                        const newItems = [...editableRentItems];
                        newItems[index] = { ...newItems[index], price: value || 0 };
                        setEditableRentItems(newItems);
                      }}
                      formatter={value => `¥ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                      parser={(value: string | undefined) => {
                        if (!value) return 0;
                        const cleaned = value.replace(/¥\s?|(,*)/g, '');
                        return cleaned ? parseFloat(cleaned) || 0 : 0;
                      }}
                    />
                  </Col>
                </Row>
              </Card>
            ))}
            {editableRentItems.length < 10 && (
              <Button 
                type="dashed" 
                onClick={() => setEditableRentItems([...editableRentItems, { information: '', price: 0 }])} 
                block 
                icon={<PlusOutlined />}
              >
                Add Rent Item
              </Button>
            )}
            {editableRentItems.length === 0 && (
              <Alert
                message="No rent items"
                description="Click 'Add Rent Item' to add rent items like Electricity, Water, etc."
                type="info"
                showIcon
                style={{ marginBottom: 16 }}
              />
            )}
          </div>

          {/* Initial Cost Items Section */}
          <Divider orientation="left">Initial Cost Items ({editableInitialCostItems.length})</Divider>
          <div style={{ marginBottom: 16 }}>
            {editableInitialCostItems.map((item, index) => (
              <Card 
                key={index} 
                size="small" 
                style={{ marginBottom: 12 }}
                title={`Initial Cost Item ${index + 1}`}
                extra={
                  <Button 
                    type="text" 
                    danger 
                    size="small"
                    icon={<MinusCircleOutlined />}
                    onClick={() => {
                      const newItems = editableInitialCostItems.filter((_, i) => i !== index);
                      setEditableInitialCostItems(newItems);
                    }}
                  >
                    Remove
                  </Button>
                }
              >
                <Row gutter={16}>
                  <Col xs={24} md={16}>
                    <Input
                      placeholder="e.g., Deposit, Key Money, Agency Fee"
                      value={item.information}
                      onChange={(e) => {
                        const newItems = [...editableInitialCostItems];
                        newItems[index] = { ...newItems[index], information: e.target.value };
                        setEditableInitialCostItems(newItems);
                      }}
                    />
                  </Col>
                  <Col xs={24} md={8}>
                    <InputNumber
                      placeholder="¥0"
                      style={{ width: '100%' }}
                      value={item.price}
                      onChange={(value) => {
                        const newItems = [...editableInitialCostItems];
                        newItems[index] = { ...newItems[index], price: value || 0 };
                        setEditableInitialCostItems(newItems);
                      }}
                      formatter={value => `¥ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                      parser={(value: string | undefined) => {
                        if (!value) return 0;
                        const cleaned = value.replace(/¥\s?|(,*)/g, '');
                        return cleaned ? parseFloat(cleaned) || 0 : 0;
                      }}
                    />
                  </Col>
                </Row>
              </Card>
            ))}
            {editableInitialCostItems.length < 10 && (
              <Button 
                type="dashed" 
                onClick={() => setEditableInitialCostItems([...editableInitialCostItems, { information: '', price: 0 }])} 
                block 
                icon={<PlusOutlined />}
              >
                Add Initial Cost Item
              </Button>
            )}
            {editableInitialCostItems.length === 0 && (
              <Alert
                message="No initial cost items"
                description="Click 'Add Initial Cost Item' to add items like Deposit, Key Money, etc."
                type="info"
                showIcon
                style={{ marginBottom: 16 }}
              />
            )}
          </div>

          {/* Nearby Stations Section */}
          <Divider orientation="left">Nearby Stations ({editableNearbyStations.length})</Divider>
          <div style={{ marginBottom: 16 }}>
            {editableNearbyStations.map((station, index) => (
              <Card 
                key={index} 
                size="small" 
                style={{ marginBottom: 12 }}
                title={`Station ${index + 1}`}
                extra={
                  <Button 
                    type="text" 
                    danger 
                    size="small"
                    icon={<MinusCircleOutlined />}
                    onClick={() => {
                      const newStations = editableNearbyStations.filter((_, i) => i !== index);
                      setEditableNearbyStations(newStations);
                    }}
                  >
                    Remove
                  </Button>
                }
              >
                <Row gutter={16}>
                  <Col xs={24} md={12}>
                    <Form.Item label="Station Name" style={{ marginBottom: 8 }}>
                      <Input
                        placeholder="e.g., Central Station"
                        value={station.name}
                        onChange={(e) => {
                          const newStations = [...editableNearbyStations];
                          newStations[index] = { ...newStations[index], name: e.target.value };
                          setEditableNearbyStations(newStations);
                        }}
                      />
                    </Form.Item>
                  </Col>
                  <Col xs={24} md={12}>
                    <Form.Item label="Train Line (optional)" style={{ marginBottom: 8 }}>
                      <Input
                        placeholder="e.g., Central Metro Line"
                        value={station.line || ''}
                        onChange={(e) => {
                          const newStations = [...editableNearbyStations];
                          newStations[index] = { ...newStations[index], line: e.target.value };
                          setEditableNearbyStations(newStations);
                        }}
                      />
                    </Form.Item>
                  </Col>
                </Row>
                <Row gutter={16}>
                  <Col xs={24} md={12}>
                    <Form.Item label="Distance (km)" style={{ marginBottom: 8 }}>
                      <InputNumber
                        placeholder="0.5"
                        min={0}
                        step={0.1}
                        style={{ width: '100%' }}
                        value={station.distance}
                        onChange={(value) => {
                          const newStations = [...editableNearbyStations];
                          newStations[index] = { ...newStations[index], distance: value || 0 };
                          setEditableNearbyStations(newStations);
                        }}
                        addonAfter="km"
                      />
                    </Form.Item>
                  </Col>
                  <Col xs={24} md={12}>
                    <Form.Item label="Walking Time (minutes)" style={{ marginBottom: 8 }}>
                      <InputNumber
                        placeholder="5"
                        min={0}
                        max={120}
                        style={{ width: '100%' }}
                        value={station.walkingTime}
                        onChange={(value) => {
                          const newStations = [...editableNearbyStations];
                          newStations[index] = { ...newStations[index], walkingTime: value || 0 };
                          setEditableNearbyStations(newStations);
                        }}
                        addonAfter="min"
                      />
                    </Form.Item>
                  </Col>
                </Row>
              </Card>
            ))}
            {editableNearbyStations.length < 4 && (
              <Button 
                type="dashed" 
                onClick={() => setEditableNearbyStations([...editableNearbyStations, { name: '', line: '', distance: 0, walkingTime: 0 }])} 
                block 
                icon={<PlusOutlined />}
              >
                Add Station
              </Button>
            )}
            {editableNearbyStations.length === 0 && (
              <Alert
                message="No nearby stations"
                description="Click 'Add Station' to add nearby train stations."
                type="info"
                showIcon
                style={{ marginBottom: 16 }}
              />
            )}
          </div>

          {/* Amenities Section */}
          <Divider orientation="left">{t('propertyDetail.amenities')}</Divider>
          
          <div style={{ marginBottom: 16 }}>
            <Space style={{ marginBottom: 16 }}>
              <Select
                placeholder="Select common amenity or type custom"
                value={newAmenity}
                onChange={(value) => setNewAmenity(value)}
                onSelect={(value) => setNewAmenity(value)}
                style={{ width: 250 }}
                showSearch
                allowClear
                filterOption={(input, option) =>
                  (option?.children as unknown as string)?.toLowerCase().includes(input.toLowerCase())
                }
              >
                <Option value="WiFi">{t('formOptions.amenities.wifi', 'WiFi')}</Option>
                <Option value="Air Conditioning">{t('formOptions.amenities.airConditioning', 'Air Conditioning')}</Option>
                <Option value="Heating">{t('formOptions.amenities.heating', 'Heating')}</Option>
                <Option value="Kitchen">{t('formOptions.amenities.kitchen', 'Kitchen')}</Option>
                <Option value="Washing Machine">{t('formOptions.amenities.washingMachine', 'Washing Machine')}</Option>
                <Option value="Dryer">{t('formOptions.amenities.dryer', 'Dryer')}</Option>
                <Option value="Dishwasher">{t('formOptions.amenities.dishwasher', 'Dishwasher')}</Option>
                <Option value="Microwave">{t('formOptions.amenities.microwave', 'Microwave')}</Option>
                <Option value="Refrigerator">{t('formOptions.amenities.refrigerator', 'Refrigerator')}</Option>
                <Option value="Oven">{t('formOptions.amenities.oven', 'Oven')}</Option>
                <Option value="Balcony">{t('formOptions.amenities.balcony', 'Balcony')}</Option>
                <Option value="Garden">{t('formOptions.amenities.garden', 'Garden')}</Option>
                <Option value="Parking">{t('formOptions.parking.available', 'Parking')}</Option>
                <Option value="Bicycle Storage">{t('formOptions.amenities.bicycleStorage', 'Bicycle Storage')}</Option>
                <Option value="Elevator">{t('formOptions.amenities.elevator', 'Elevator')}</Option>
                <Option value="Security System">{t('formOptions.amenities.securitySystem', 'Security System')}</Option>
                <Option value="Intercom">Intercom</Option>
                <Option value="Built-in Wardrobe">Built-in Wardrobe</Option>
                <Option value="Walk-in Closet">Walk-in Closet</Option>
                <Option value="En-suite Bathroom">En-suite Bathroom</Option>
                <Option value="Bath Tub">Bath Tub</Option>
                <Option value="Shower">Shower</Option>
                <Option value="Bidet">Bidet</Option>
                <Option value="Gym">Gym</Option>
                <Option value="Pool">Pool</Option>
                <Option value="Sauna">Sauna</Option>
                <Option value="Concierge">Concierge</Option>
                <Option value="Rooftop Terrace">Rooftop Terrace</Option>
                <Option value="BBQ Area">BBQ Area</Option>
                <Option value="Playground">Playground</Option>
                <Option value="Pet Area">Pet Area</Option>
                <Option value="Bike Path">Bike Path</Option>
                <Option value="Furnished">Furnished</Option>
                <Option value="Pet Friendly">Pet Friendly</Option>
                <Option value="Wheelchair Accessible">Wheelchair Accessible</Option>
                <Option value="Convenience Store Nearby">Convenience Store Nearby</Option>
                <Option value="Train Station Nearby">Train Station Nearby</Option>
                <Option value="Supermarket Nearby">Supermarket Nearby</Option>
                <Option value="Gas Bill Free">Gas Bill Free</Option>
                <Option value="Water Bill Free">Water Bill Free</Option>
                <Option value="Electricity Bill Free">Electricity Bill Free</Option>
                <Option value="Nearby Restaurant">Nearby Restaurant</Option>
                <Option value="Nearby Hospital">Nearby Hospital</Option>
                <Option value="Nearby School">Nearby School</Option>
                <Option value="Nearby Park">Nearby Park</Option>
                <Option value="Nearby Bank">Nearby Bank</Option>
                <Option value="Nearby Post Office">Nearby Post Office</Option>
                <Option value="Nearby Pharmacy">Nearby Pharmacy</Option>
              </Select>
              <Button 
                type="dashed" 
                onClick={handleAddAmenity}
                icon={<EditOutlined />}
                disabled={!newAmenity.trim()}
              >
                Add Amenity
              </Button>
            </Space>
            
            {/* Quick Add Common Amenities */}
            <div style={{ marginTop: 8 }}>
              <Text type="secondary" style={{ marginRight: 8 }}>Quick add:</Text>
              <Space wrap>
                {[
                  { value: 'WiFi', label: t('formOptions.amenities.wifi', 'WiFi') },
                  { value: 'Air Conditioning', label: t('formOptions.amenities.airConditioning', 'Air Conditioning') },
                  { value: 'Heating', label: t('formOptions.amenities.heating', 'Heating') },
                  { value: 'Kitchen', label: t('formOptions.amenities.kitchen', 'Kitchen') },
                  { value: 'Washing Machine', label: t('formOptions.amenities.washingMachine', 'Washing Machine') },
                  { value: 'Dryer', label: t('formOptions.amenities.dryer', 'Dryer') },
                  { value: 'Parking', label: t('formOptions.parking.available', 'Parking') },
                  { value: 'Balcony', label: t('formOptions.amenities.balcony', 'Balcony') },
                  { value: 'Garden', label: t('formOptions.amenities.garden', 'Garden') },
                  { value: 'Pool', label: t('formOptions.amenities.pool', 'Pool') },
                  { value: 'Gym', label: t('formOptions.amenities.gym', 'Gym') },
                  { value: 'Elevator', label: t('formOptions.amenities.elevator', 'Elevator') },
                  { value: 'Security System', label: t('formOptions.amenities.securitySystem', 'Security System') },
                  { value: 'Furnished', label: t('formOptions.furnishing.furnished', 'Furnished') },
                  { value: 'Pet Friendly', label: t('formOptions.petPolicy.allowed', 'Pet Friendly') },
                  { value: 'Wheelchair Accessible', label: t('formOptions.amenities.wheelchairAccessible', 'Wheelchair Accessible') },
                  { value: 'Convenience Store Nearby', label: t('formOptions.amenities.convenienceStoreNearby', 'Convenience Store Nearby') },
                  { value: 'Train Station Nearby', label: t('formOptions.amenities.trainStationNearby', 'Train Station Nearby') },
                  { value: 'Supermarket Nearby', label: t('formOptions.amenities.supermarketNearby', 'Supermarket Nearby') },
                  { value: 'Gas Bill Free', label: t('formOptions.amenities.gasBillFree', 'Gas Bill Free') },
                  { value: 'Water Bill Free', label: t('formOptions.amenities.waterBillFree', 'Water Bill Free') },
                  { value: 'Electricity Bill Free', label: t('formOptions.amenities.electricityBillFree', 'Electricity Bill Free') }
                ].map((amenity) => {
                  const amenityValue = typeof amenity === 'string' ? amenity : amenity.value;
                  const amenityLabel = typeof amenity === 'string' ? amenity : amenity.label;
                  return (
                  <Button
                    key={amenityValue}
                    size="small"
                    type="link"
                    onClick={() => {
                      if (!editableAmenities.includes(amenityValue)) {
                        setEditableAmenities([...editableAmenities, amenityValue]);
                      }
                    }}
                    disabled={editableAmenities.includes(amenityValue)}
                  >
                    + {amenityLabel}
                  </Button>
                  );
                })}
              </Space>
            </div>
          </div>

          {editableAmenities.map((amenity, index) => (
            <Card 
              key={index} 
              size="small" 
              style={{ marginBottom: 12 }}
              title={`Amenity ${index + 1}`}
              extra={
                <Button 
                  type="text" 
                  danger 
                  size="small"
                  onClick={() => handleRemoveAmenity(index)}
                >
                  Remove
                </Button>
              }
            >
              <Form.Item label="Amenity Name">
                <Input
                  value={amenity}
                  onChange={(e) => handleUpdateAmenity(index, e.target.value)}
                  placeholder="Enter amenity name"
                />
              </Form.Item>
            </Card>
          ))}

          {editableAmenities.length === 0 && (
            <Alert
              message="No amenities"
              description="Click 'Add Amenity' to add property amenities like WiFi, Air Conditioning, etc."
              type="info"
              showIcon
              style={{ marginBottom: 16 }}
            />
          )}

          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setEditModalVisible(false)}>
                Cancel
              </Button>
              <Button 
                type="primary" 
                htmlType="submit" 
                icon={<EditOutlined />}
                loading={editLoading}
              >
                Update Property
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
      </div>
      
      {/* Image Gallery Modal */}
      <Modal
        title={
          <span style={{ fontSize: 15, fontWeight: 600, color: '#111111' }}>
            {apartment?.title || 'Property'} — Image {currentImageIndex + 1} of {apartment?.images?.length || 0}
          </span>
        }
        open={imageModalVisible}
        onCancel={() => setImageModalVisible(false)}
        footer={null}
        centered
        width={isMobile ? '94vw' : 820}
        styles={{
          body: {
            padding: isMobile ? 12 : 16,
            textAlign: 'center',
            background: '#111111',
            borderRadius: 12,
            overflow: 'hidden',
          },
          mask: {
            background: 'rgba(0, 0, 0, 0.72)',
          },
        }}
      >
        {apartment?.images && apartment.images.length > 0 && (
          <div
            style={{
              position: 'relative',
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 12,
              overflow: 'hidden',
            }}
          >
            {/* Navigation Arrows */}
            {apartment.images.length > 1 && (
              <>
                <Button
                  type="text"
                  shape="circle"
                  icon={<ArrowLeftOutlined />}
                  onClick={handlePreviousImage}
                  style={{
                    position: 'absolute',
                    left: 8,
                    top: '44%',
                    transform: 'translateY(-50%)',
                    zIndex: 10,
                    width: 40,
                    height: 40,
                    fontSize: 15,
                    background: 'rgba(255, 255, 255, 0.9)',
                    color: '#111111',
                    border: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                />
                <Button
                  type="text"
                  shape="circle"
                  icon={<ArrowRightOutlined />}
                  onClick={handleNextImage}
                  style={{
                    position: 'absolute',
                    right: 8,
                    top: '44%',
                    transform: 'translateY(-50%)',
                    zIndex: 10,
                    width: 40,
                    height: 40,
                    fontSize: 15,
                    background: 'rgba(255, 255, 255, 0.9)',
                    color: '#111111',
                    border: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                />
              </>
            )}

            {/* Main Image Display */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '100%',
                height: isMobile ? '48vh' : '56vh',
                overflow: 'hidden',
              }}
            >
              <img
                src={normalizeImageUrl(apartment.images[currentImageIndex])}
                alt={`${apartment?.title || 'Property'} - Image ${currentImageIndex + 1}`}
                style={{
                  maxWidth: '100%',
                  maxHeight: '100%',
                  width: 'auto',
                  height: 'auto',
                  objectFit: 'contain',
                  borderRadius: 10,
                  userSelect: 'none',
                }}
                onError={(e) => {
                  e.currentTarget.src = '/no-image.svg';
                }}
              />
            </div>

            {/* Thumbnail Navigation */}
            {apartment.images.length > 1 && (
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'center',
                  flexWrap: 'wrap',
                  gap: 8,
                  width: '100%',
                  paddingTop: 4,
                }}
              >
                {apartment.images.map((image, index) => (
                  <img
                    key={index}
                    src={normalizeImageUrl(image)}
                    alt={`Thumbnail ${index + 1}`}
                    style={{
                      width: isMobile ? 52 : 64,
                      height: isMobile ? 40 : 48,
                      objectFit: 'cover',
                      borderRadius: 8,
                      cursor: 'pointer',
                      border:
                        index === currentImageIndex
                          ? '2px solid #ffffff'
                          : '2px solid rgba(255, 255, 255, 0.2)',
                      opacity: index === currentImageIndex ? 1 : 0.6,
                      transition: 'all 0.2s ease',
                    }}
                    onClick={() => goToImage(index)}
                    onError={(e) => {
                      e.currentTarget.src = '/no-image.svg';
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>

      <Footer />
    </React.Fragment>
  );
};

export default PropertyDetailPage; 