import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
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
  MailOutlined, 
  EnvironmentOutlined,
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
  EditOutlined
} from '@ant-design/icons';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Footer from '../components/Footer';
import PropertyCard from '../components/PropertyCard';
import { Property } from '../types/Property';
import apartmentService, { Apartment, Company, NearbyStation } from '../services/apartmentService';
import visitRequestService from '../services/visitRequestService';
import nearbyStationsService from '../services/nearbyStationsService';

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;
const { Option } = Select;

const PropertyDetailPage: React.FC = () => {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [apartment, setApartment] = useState<Apartment | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [contactModalVisible, setContactModalVisible] = useState(false);
  const [contactForm] = Form.useForm();
  const [visitRequestModalVisible, setVisitRequestModalVisible] = useState(false);
  const [visitRequestForm] = Form.useForm();
  const [nearbyStations, setNearbyStations] = useState<NearbyStation[]>([]);
  const [stationsLoading, setStationsLoading] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editForm] = Form.useForm();
  const [editLoading, setEditLoading] = useState(false);
  const [editableStations, setEditableStations] = useState<NearbyStation[]>([]);
  const [refreshingStations, setRefreshingStations] = useState(false);
  const [editableAmenities, setEditableAmenities] = useState<string[]>([]);
  const [newAmenity, setNewAmenity] = useState<string>('');
  const [isFavorited, setIsFavorited] = useState<boolean>(false);

  // Fetch nearby stations based on apartment coordinates
  const fetchNearbyStations = useCallback(async (apartment: Apartment): Promise<void> => {
    try {
      console.log('🚀 Starting fetchNearbyStations for apartment:', apartment.title);
      setStationsLoading(true);
      let latitude: number, longitude: number;
      
      console.log('🔍 Apartment coordinates:', { 
        lat: apartment.latitude, 
        lng: apartment.longitude,
        location: apartment.location 
      });
      
      // Use apartment coordinates if available
      if (apartment.latitude && apartment.longitude) {
        latitude = apartment.latitude;
        longitude = apartment.longitude;
        console.log('✅ Using apartment coordinates:', { latitude, longitude });
      } else {
        // Try to get coordinates from location string
        const defaultCoords = getDefaultCoordinates(apartment.location);
        if (defaultCoords) {
          latitude = defaultCoords.latitude;
          longitude = defaultCoords.longitude;
          console.log('✅ Using default coordinates from location:', { latitude, longitude });
        } else {
          // Fallback to Tokyo coordinates
          latitude = 35.6762;
          longitude = 139.6503;
          console.log('✅ Using fallback Tokyo coordinates:', { latitude, longitude });
        }
      }
      
      console.log('🔍 Fetching nearby stations for coordinates:', { latitude, longitude });
      const stations = await nearbyStationsService.getNearbyStations(latitude, longitude);
      console.log('✅ Received stations from service:', stations);
      setNearbyStations(stations);
      console.log('✅ Set nearby stations in state:', stations);
    } catch (error) {
      console.error('❌ Error fetching nearby stations:', error);
      // Set empty array on error
      setNearbyStations([]);
    } finally {
      setStationsLoading(false);
      console.log('🏁 Finished fetchNearbyStations');
    }
  }, []);

  // Helper function to get default coordinates for Tokyo areas (for testing)
  const getDefaultCoordinates = useCallback((location: string): { latitude: number; longitude: number } | null => {
    const tokyoAreas: { [key: string]: { latitude: number; longitude: number } } = {
      'shibuya': { latitude: 35.6598, longitude: 139.7036 },
      'shinjuku': { latitude: 35.6938, longitude: 139.7034 },
      'harajuku': { latitude: 35.6704, longitude: 139.7026 },
      'roppongi': { latitude: 35.6627, longitude: 139.7314 },
      'ginza': { latitude: 35.6762, longitude: 139.7651 },
      'tokyo': { latitude: 35.6762, longitude: 139.6503 },
      'akihabara': { latitude: 35.7022, longitude: 139.7745 },
      'ikebukuro': { latitude: 35.7295, longitude: 139.7109 },
      'ueno': { latitude: 35.7142, longitude: 139.7774 },
      'asakusa': { latitude: 35.7148, longitude: 139.7967 },
      'tsukiji': { latitude: 35.6654, longitude: 139.7704 },
      'odaiba': { latitude: 35.6300, longitude: 139.7804 },
      'yokohama': { latitude: 35.4437, longitude: 139.6380 },
      'kawasaki': { latitude: 35.5206, longitude: 139.7172 },
      'chiba': { latitude: 35.6073, longitude: 140.1063 },
      'saitama': { latitude: 35.8616, longitude: 139.6455 },
      'default': { latitude: 35.6762, longitude: 139.6503 } // Tokyo Station
    };

    if (!location) return tokyoAreas.default;

    const locationLower = location.toLowerCase();
    for (const area in tokyoAreas) {
      if (locationLower.includes(area)) {
        return tokyoAreas[area];
      }
    }
    
    return tokyoAreas.default;
  }, []);

  // Helper function to clean address by removing undefined values
  const cleanAddress = useCallback((address: string): string => {
    if (!address) return 'Address TBD';
    
    // Split by comma and filter out undefined, null, or empty values
    const parts = address.split(',').map(part => part.trim()).filter(part => 
      part && part !== 'undefined' && part !== 'null' && part.length > 0
    );
    
    return parts.join(', ') || 'Address TBD';
  }, []);

  // Helper function to get amenity configuration (icon, colors, etc.)
  const getAmenityConfig = useCallback((amenity: string) => {
    const amenityLower = amenity.toLowerCase();
    
    // Define different amenity categories with their styling
    if (amenityLower.includes('wifi') || amenityLower.includes('internet') || amenityLower.includes('wi-fi')) {
      return {
        icon: '📶',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        borderColor: '#667eea',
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

  // Helper function to get map URL
  const getMapEmbedUrl = useCallback((apartment: Apartment): string | null => {
    console.log('🗺️ Getting map URL for apartment:', {
      title: apartment.title,
      latitude: apartment.latitude,
      longitude: apartment.longitude,
      location: apartment.location,
      propertyAddress: apartment.propertyAddress,
      googleMapsUrl: apartment.googleMapsUrl
    });
    
    // Debug: Log the priority order
    console.log('🔍 Map URL Priority Check:');
    console.log('1. Google Maps URL available:', !!apartment.googleMapsUrl);
    console.log('2. Coordinates available:', !!(apartment.latitude && apartment.longitude));
    console.log('3. Location available:', !!apartment.location);
    
    // PRIORITY 1: Use Google Maps URL if available (most accurate)
    if (apartment.googleMapsUrl) {
      console.log('🗺️ Processing Google Maps URL:', apartment.googleMapsUrl);
      
      try {
        // Parse the original Google Maps URL to extract coordinates or place ID
        const originalUrl = new URL(apartment.googleMapsUrl);
        
        // Method 1: Try to extract coordinates from URL parameters
        const lat = originalUrl.searchParams.get('ll')?.split(',')[0];
        const lng = originalUrl.searchParams.get('ll')?.split(',')[1];
        
        if (lat && lng && !isNaN(parseFloat(lat)) && !isNaN(parseFloat(lng))) {
          // Use extracted coordinates for precise location
          const embedUrl = `https://maps.google.com/maps?q=${lat},${lng}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
          console.log('✅ Using extracted coordinates from Google Maps URL:', embedUrl);
          return embedUrl;
        }
        
        // Method 2: Try to extract place ID or address from URL
        const placeId = originalUrl.searchParams.get('cid') || originalUrl.searchParams.get('place_id');
        if (placeId) {
          const embedUrl = `https://maps.google.com/maps?cid=${placeId}&output=embed`;
          console.log('✅ Using place ID from Google Maps URL:', embedUrl);
          return embedUrl;
        }
        
        // Method 3: Extract address from URL parameters
        const address = originalUrl.searchParams.get('q') || originalUrl.searchParams.get('address');
        if (address) {
          const encodedAddress = encodeURIComponent(address);
          const embedUrl = `https://maps.google.com/maps?q=${encodedAddress}&output=embed`;
          console.log('✅ Using address from Google Maps URL:', embedUrl);
          return embedUrl;
        }
        
        // Method 4: Try to extract from URL path (for place URLs)
        const pathParts = originalUrl.pathname.split('/');
        const placeIndex = pathParts.findIndex(part => part === 'place');
        if (placeIndex !== -1 && pathParts[placeIndex + 1]) {
          const placeName = decodeURIComponent(pathParts[placeIndex + 1].replace(/\+/g, ' '));
          const encodedPlace = encodeURIComponent(placeName);
          const embedUrl = `https://maps.google.com/maps?q=${encodedPlace}&output=embed`;
          console.log('✅ Using place name from Google Maps URL:', embedUrl);
          return embedUrl;
        }
        
        // Method 5: Fallback to original URL conversion (preserve all parameters)
        let embedUrl = apartment.googleMapsUrl;
        
        // Convert to embed format while preserving all parameters
        if (embedUrl.includes('maps.google.com/maps?')) {
          embedUrl = embedUrl.replace('maps.google.com/maps?', 'maps.google.com/maps/embed?');
        } else if (embedUrl.includes('google.com/maps/place/')) {
          embedUrl = embedUrl.replace('google.com/maps/place/', 'google.com/maps/embed/place/');
        } else if (embedUrl.includes('google.com/maps/')) {
          embedUrl = embedUrl.replace('google.com/maps/', 'google.com/maps/embed/');
        } else if (embedUrl.includes('maps.google.com/')) {
          embedUrl = embedUrl.replace('maps.google.com/', 'maps.google.com/embed/');
        }
        
        // Ensure output=embed parameter is present
        if (!embedUrl.includes('output=embed')) {
          embedUrl += (embedUrl.includes('?') ? '&' : '?') + 'output=embed';
        }
        
        console.log('✅ Using converted Google Maps URL for map:', embedUrl);
        return embedUrl;
        
      } catch (error) {
        console.error('❌ Error processing Google Maps URL:', error);
        // Fallback to coordinates if available
        if (apartment.latitude && apartment.longitude) {
          const mapUrl = `https://maps.google.com/maps?q=${apartment.latitude},${apartment.longitude}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
          console.log('✅ Fallback to coordinates:', mapUrl);
          return mapUrl;
        }
      }
    }
    
    // PRIORITY 2: If we have coordinates, use them
    if (apartment.latitude && apartment.longitude && 
        !isNaN(apartment.latitude) && !isNaN(apartment.longitude)) {
      const mapUrl = `https://maps.google.com/maps?q=${apartment.latitude},${apartment.longitude}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
      console.log('✅ Using apartment coordinates for map:', mapUrl);
      return mapUrl;
    }
    
    // PRIORITY 3: Try to get default coordinates based on location
    if (apartment.location) {
      const defaultCoords = getDefaultCoordinates(apartment.location);
      if (defaultCoords) {
        const mapUrl = `https://maps.google.com/maps?q=${defaultCoords.latitude},${defaultCoords.longitude}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
        console.log('✅ Using default coordinates for map:', mapUrl);
        return mapUrl;
      }
    }
    
    // Fallback to address search
    const searchLocation = apartment.propertyAddress || apartment.location;
    if (searchLocation) {
      const encodedLocation = encodeURIComponent(searchLocation + ', Japan');
      const mapUrl = `https://maps.google.com/maps?q=${encodedLocation}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
      console.log('✅ Using address search for map:', mapUrl);
      return mapUrl;
    }
    
    console.log('❌ No coordinates or location available for map');
    return null;
  }, [getDefaultCoordinates]);

  useEffect(() => {
    const loadProperty = async () => {
      if (!id) return;
      
      try {
        setLoading(true);
        setError(null);
        
        const response = await apartmentService.getApartmentById(id);
        
        console.log('🔍 API Response:', response);
        
        if (response.success && response.data) {
          const apartmentData = response.data as Apartment;
          
          console.log('🏠 Loaded apartment data:', apartmentData);
          console.log('🗺️ Apartment coordinates:', {
            latitude: apartmentData.latitude,
            longitude: apartmentData.longitude,
            location: apartmentData.location
          });
          
          // Validate that we have the required data
          if (!apartmentData.title || !apartmentData.description) {
            console.error('❌ Invalid apartment data - missing title or description');
            setError('Invalid property data');
            return;
          }
          
          setApartment(apartmentData);
          
          // Use saved nearby stations if provided; otherwise fetch from API
          if (Array.isArray(apartmentData.nearbyStations) && apartmentData.nearbyStations.length > 0) {
            setNearbyStations(apartmentData.nearbyStations);
          } else {
            await fetchNearbyStations(apartmentData);
          }
        } else {
          console.error('❌ Property not found or API error:', response);
          setError(response.message || 'Property not found');
        }
      } catch (error: any) {
        console.error('Error loading property:', error);
        setError(error.response?.data?.message || 'Failed to load property');
      } finally {
        setLoading(false);
      }
    };

    loadProperty();
  }, [id, fetchNearbyStations]);

  const handleContactSubmit = (values: any) => {
    console.log('Contact form submitted:', values);
    message.success(t('propertyDetail.contactModal.successMessage'));
    setContactModalVisible(false);
    contactForm.resetFields();
  };

  // Require SeaHome Email before opening the visit request modal
  const handleOpenVisitRequest = () => {
    if (!user) {
      message.error(t('propertyDetail.visitRequestModal.loginRequired'));
      return;
    }
    if (!user.seahomeEmail) {
      message.warning(t('propertyDetail.visitRequestModal.seahomeEmailRequired'));
      navigate('/user-dashboard?section=communications&from=visit');
      return;
    }

    // Prefill form with user data
    visitRequestForm.setFieldsValue({
      name: user.name || '',
      phone: user.phone || '',
      email: user.seahomeEmail || user.email || ''
    });

    setVisitRequestModalVisible(true);
  };

  const handleVisitRequestSubmit = async (values: any) => {
    if (!apartment || !user) {
      message.error(t('propertyDetail.visitRequestModal.loginRequired'));
      return;
    }
    if (!user.seahomeEmail) {
      message.warning(t('propertyDetail.visitRequestModal.seahomeEmailWarning'));
      setVisitRequestModalVisible(false);
      navigate('/user-dashboard?section=communications&from=visit');
      return;
    }

    try {
      const preferredTimeStr = typeof values.preferredTime === 'string' 
        ? values.preferredTime 
        : (values.preferredTime && values.preferredTime.format ? values.preferredTime.format('HH:mm') : '');

      const visitRequestData = {
        apartmentId: apartment._id,
        apartmentTitle: apartment.title,
        apartmentLocation: apartment.location,
        preferredDate: values.preferredDate,
        preferredTime: preferredTimeStr,
        additionalNotes: ''
      };

      await visitRequestService.createVisitRequest(visitRequestData);
      
      message.success(t('propertyDetail.visitRequestModal.successMessage'));
      setVisitRequestModalVisible(false);
      visitRequestForm.resetFields();
    } catch (error) {
      console.error('Error submitting visit request:', error);
      message.error(t('propertyDetail.visitRequestModal.errorMessage'));
    }
  };

  const handleFavorite = () => {
    setIsFavorited(!isFavorited);
    if (!isFavorited) {
      message.success(t('propertyDetail.editModal.favoriteAdded'));
    } else {
      message.success(t('propertyDetail.editModal.favoriteRemoved'));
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
    navigate(`/application-form?apartmentId=${apartment?._id}`);
  };

  // Role-based access control
  const canEditProperty = () => {
    if (!user || !apartment) return false;
    
    // Admin can edit any property
    if (user.role === 'admin') return true;
    
    // Company can edit their own properties
    if (user.role === 'company') {
      return apartment.company && 
             (typeof apartment.company === 'object' ? 
               apartment.company._id === user._id || apartment.company._id === user.id :
               false);
    }
    
    return false;
  };

  const handleEditProperty = () => {
    if (!apartment) return;
    
    // Pre-fill the form with current values
    editForm.setFieldsValue({
      title: apartment.title,
      type: apartment.type,
      rent: apartment.rent,
      deposit: apartment.deposit,
      keyMoney: apartment.keyMoney,
      maintenanceFee: apartment.maintenanceFee,
      area: apartment.area,
      layout: apartment.layout,
      bedrooms: apartment.bedrooms,
      location: apartment.location,
      propertyAddress: apartment.propertyAddress,
      furnished: apartment.furnished,
      visaFriendly: apartment.visaFriendly,
      petFriendly: apartment.petFriendly,
      noGuarantor: apartment.noGuarantor,
      isFeatured: apartment.isFeatured,
      visaType: apartment.visaType,
      contactEmail: apartment.contactEmail,
      agentName: apartment.agentName
    });
    
    // Set current nearby stations for editing
    setEditableStations([...nearbyStations]);
    
    // Set current amenities for editing
    setEditableAmenities([...(apartment.amenities || [])]);
    
    setEditModalVisible(true);
  };

  const handleEditSubmit = async (values: any) => {
    if (!apartment) return;
    
    try {
      setEditLoading(true);
      
      const updatedApartment = {
        ...apartment,
        ...values
      };
      
      const response = await apartmentService.updateApartment(apartment._id, updatedApartment);
      
      if (response.success) {
        message.success('Property updated successfully!');
        setApartment(response.data);
        
        // Update nearby stations if they were modified
        if (JSON.stringify(editableStations) !== JSON.stringify(nearbyStations)) {
          setNearbyStations([...editableStations]);
          message.success('Nearby stations updated!');
        }
        
        // Update amenities if they were modified
        if (JSON.stringify(editableAmenities) !== JSON.stringify(apartment.amenities)) {
          setApartment(prev => prev ? { ...prev, amenities: [...editableAmenities] } : null);
          message.success('Amenities updated!');
        }
        
        setEditModalVisible(false);
        editForm.resetFields();
      } else {
        message.error(response.message || 'Failed to update property');
      }
    } catch (error: any) {
      console.error('Error updating property:', error);
      message.error(error.response?.data?.message || 'Failed to update property');
    } finally {
      setEditLoading(false);
    }
  };

  // Handle refreshing nearby stations
  const handleRefreshStations = async () => {
    if (!apartment) return;
    
    try {
      setRefreshingStations(true);
      await fetchNearbyStations(apartment);
      setEditableStations([...nearbyStations]);
      message.success('Nearby stations refreshed!');
    } catch (error) {
      console.error('Error refreshing stations:', error);
      message.error('Failed to refresh nearby stations');
    } finally {
      setRefreshingStations(false);
    }
  };

  // Handle adding a new station
  const handleAddStation = () => {
    const newStation: NearbyStation = {
      name: '',
      line: '',
      distanceKm: 0,
      walkingMinutes: 0
    };
    setEditableStations([...editableStations, newStation]);
  };

  // Handle removing a station
  const handleRemoveStation = (index: number) => {
    const updatedStations = editableStations.filter((_, i) => i !== index);
    setEditableStations(updatedStations);
  };

  // Handle updating a station
  const handleUpdateStation = (index: number, field: keyof NearbyStation, value: any) => {
    const updatedStations = [...editableStations];
    updatedStations[index] = {
      ...updatedStations[index],
      [field]: value
    };
    setEditableStations(updatedStations);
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

  // Handle Contact Agent button click - redirect to ChatSpot
  const handleContactAgent = () => {
    if (!apartment) return;

    // Get agent/company information
    const agentName = typeof apartment.company === 'object' && apartment.company !== null 
      ? apartment.company.name 
      : 'Property Agent';
    const agentEmail = typeof apartment.company === 'object' && apartment.company !== null 
      ? apartment.company.email 
      : '';

    // Store property and agent information for ChatSpot
    const chatspotData = {
      propertyId: apartment._id,
      propertyTitle: apartment.title,
      propertyLocation: apartment.location,
      propertyRent: apartment.rent,
      agentName: agentName,
      agentEmail: agentEmail,
      timestamp: new Date().toISOString()
    };

    // Store in localStorage for ChatSpot to access
    localStorage.setItem('chatspot_property_inquiry', JSON.stringify(chatspotData));

    // Show success message
    message.success(t('propertyDetail.contactModal.redirectingToChatSpot', { agentName }));

    // Navigate to ChatSpot
    navigate('/ChatSpot');
  };

  if (loading) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <Spin size="large" />
        <div style={{ marginTop: 16 }}>
          <Text>{t('propertyDetail.loading')}</Text>
        </div>
      </div>
    );
  }

  if (error || !apartment) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <Text type="danger">{error || t('propertyDetail.notFound')}</Text>
        <br />
        <Space style={{ marginTop: 16 }}>
          <Button type="primary" onClick={() => navigate('/properties')}>
            {t('propertyDetail.backToProperties')}
          </Button>
          {error && (
            <Button onClick={() => window.location.reload()}>
              {t('propertyDetail.retry')}
            </Button>
          )}
        </Space>
      </div>
    );
  }

  // Additional safety check to prevent null access errors
  if (!apartment || typeof apartment !== 'object') {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <Text type="danger">{t('propertyDetail.invalidData')}</Text>
        <br />
        <Space style={{ marginTop: 16 }}>
          <Button type="primary" onClick={() => navigate('/properties')}>
            {t('propertyDetail.backToProperties')}
          </Button>
          <Button onClick={() => window.location.reload()}>
            {t('propertyDetail.retry')}
          </Button>
        </Space>
      </div>
    );
  }

  return (
    <React.Fragment>
      <div className="property-detail-page" style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Header Section */}
      <div style={{ marginBottom: 24 }}>
        <Row justify="space-between" align="middle">
          <Col>
            <Title level={2} style={{ margin: 0 }}>
              {apartment?.title || 'Property Title'}
            </Title>
            <Space style={{ marginTop: 8 }}>
                             <Tag icon={<EnvironmentOutlined />} color="blue">{cleanAddress(apartment?.location || '')}</Tag>
              <Tag color={apartment?.status === 'active' ? 'green' : 'red'}>
                {apartment?.status?.toUpperCase() || 'UNKNOWN'}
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
      </div>

      <Row gutter={[24, 24]}>
        {/* Main Content */}
        <Col xs={24} lg={16}>
          {/* Image Carousel */}
          <Card style={{ marginBottom: 24 }}>
            {apartment?.images && apartment.images.length > 0 ? (
              <Carousel autoplay>
                {apartment.images.map((image, index) => (
                  <div key={index}>
                    <img 
                      src={image} 
                      alt={`${apartment?.title || 'Property'} - Image ${index + 1}`}
                      style={{ width: '100%', height: '400px', objectFit: 'cover' }}
                      onError={(e) => {
                        e.currentTarget.src = 'https://via.placeholder.com/600x400?text=No+Image+Available';
                      }}
                    />
                  </div>
                ))}
              </Carousel>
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
                  <div>No images available</div>
                </div>
              </div>
            )}
          </Card>

                     {/* Pricing Information */}
           <Card title={<><DollarOutlined /> Pricing Details</>} style={{ marginBottom: 24 }}>
             <Row gutter={[16, 16]}>
               <Col xs={24} sm={12}>
                 <div style={{ marginBottom: 16 }}>
                   <Text strong>Property Title:</Text>
                   <div style={{ marginTop: 4 }}>
                     <Text>{apartment.title}</Text>
                   </div>
                 </div>
               </Col>
               <Col xs={24} sm={12}>
                 <div style={{ marginBottom: 16 }}>
                   <Text strong>Property Type:</Text>
                   <div style={{ marginTop: 4 }}>
                     <Text>{apartment.layout || 'N/A'}</Text>
                   </div>
                 </div>
               </Col>
               <Col xs={24} sm={12}>
                 <div style={{ marginBottom: 16 }}>
                   <Text strong>Initial Cost (Japanese Yen):</Text>
                   <div style={{ marginTop: 4 }}>
                     <Text>¥{apartment.deposit ? apartment.deposit.toLocaleString() : '0'}</Text>
                   </div>
                 </div>
               </Col>
               <Col xs={24} sm={12}>
                 <div style={{ marginBottom: 16 }}>
                   <Text strong>Rent (Japanese Yen):</Text>
                   <div style={{ marginTop: 4 }}>
                     <Text>¥{apartment.rent ? apartment.rent.toLocaleString() : '0'}</Text>
                   </div>
                 </div>
               </Col>
               <Col xs={24} sm={12}>
                 <div style={{ marginBottom: 16 }}>
                   <Text strong>Maintenance Fee (Japanese Yen):</Text>
                   <div style={{ marginTop: 4 }}>
                     <Text>¥{apartment.maintenanceFee ? apartment.maintenanceFee.toLocaleString() : '0'}</Text>
                   </div>
                 </div>
               </Col>
               <Col xs={24} sm={12}>
                 <div style={{ marginBottom: 16 }}>
                   <Text strong>Key Money (Japanese Yen):</Text>
                   <div style={{ marginTop: 4 }}>
                     <Text>¥{apartment.keyMoney ? apartment.keyMoney.toLocaleString() : '0'}</Text>
                   </div>
                 </div>
               </Col>
               <Col xs={24}>
                 <div style={{ marginBottom: 16 }}>
                   <Text strong>Rent Description:</Text>
                   <div style={{ marginTop: 4 }}>
                     <Text>
                                               {apartment.rentItems && apartment.rentItems.length > 0 
                          ? apartment.rentItems.map((item: any, index: number) => (
                              <div key={index}>
                                {item.information}: ¥{item.price.toLocaleString()}
                              </div>
                            ))
                          : 'No additional rent items'
                        }
                     </Text>
                   </div>
                 </div>
               </Col>
               <Col xs={24}>
                 <div style={{ marginBottom: 16 }}>
                   <Text strong>Initial Cost Description:</Text>
                   <div style={{ marginTop: 4 }}>
                     <Text>
                                               {apartment.initialCostItems && apartment.initialCostItems.length > 0 
                          ? apartment.initialCostItems.map((item: any, index: number) => (
                              <div key={index}>
                                {item.information}: ¥{item.price.toLocaleString()}
                              </div>
                            ))
                          : 'No additional initial cost items'
                        }
                     </Text>
                   </div>
                 </div>
               </Col>
             </Row>
           </Card>

                     {/* Property Information */}
           <Card title={<><HomeOutlined /> Property Details</>} style={{ marginBottom: 24 }}>
             <Row gutter={[16, 16]}>
               <Col xs={24} sm={12}>
                 <div style={{ marginBottom: 16 }}>
                   <Text strong>Property Type:</Text>
                   <div style={{ marginTop: 4 }}>
                     <Text>{apartment.type || 'N/A'}</Text>
                   </div>
                 </div>
               </Col>
               <Col xs={24} sm={12}>
                 <div style={{ marginBottom: 16 }}>
                   <Text strong>Layout:</Text>
                   <div style={{ marginTop: 4 }}>
                     <Text>{apartment.layout}</Text>
                   </div>
                 </div>
               </Col>
               <Col xs={24} sm={12}>
                 <div style={{ marginBottom: 16 }}>
                   <Text strong>Bedrooms:</Text>
                   <div style={{ marginTop: 4 }}>
                     <Text>{apartment.bedrooms || 'N/A'}</Text>
                   </div>
                 </div>
               </Col>
               <Col xs={24} sm={12}>
                 <div style={{ marginBottom: 16 }}>
                   <Text strong>Area (sqm):</Text>
                   <div style={{ marginTop: 4 }}>
                     <Text>{apartment.area} sqm</Text>
                   </div>
                 </div>
               </Col>
               <Col xs={24} sm={12}>
                 <div style={{ marginBottom: 16 }}>
                   <Text strong>Available From:</Text>
                   <div style={{ marginTop: 4 }}>
                     <Text>
                       {apartment.availableFrom 
                         ? new Date(apartment.availableFrom).toLocaleDateString('en-US', { 
                             year: 'numeric', 
                             month: 'long', 
                             day: 'numeric' 
                           })
                         : 'N/A'
                       }
                     </Text>
                   </div>
                 </div>
               </Col>
               <Col xs={24} sm={12}>
                 <div style={{ marginBottom: 16 }}>
                   <Text strong>Available To:</Text>
                   <div style={{ marginTop: 4 }}>
                     <Text>
                       {apartment.availableTo 
                         ? new Date(apartment.availableTo).toLocaleDateString('en-US', { 
                             year: 'numeric', 
                             month: 'long', 
                             day: 'numeric' 
                           })
                         : 'Open-ended'
                       }
                     </Text>
                   </div>
                 </div>
               </Col>
               <Col xs={24}>
                 <div style={{ marginBottom: 16 }}>
                   <Text strong>Property Address:</Text>
                   <div style={{ marginTop: 4 }}>
                     <Text>
                       {apartment.propertyAddress || apartment.location ? cleanAddress(apartment.propertyAddress || apartment.location) : 'Address not available'}
                     </Text>
                   </div>
                 </div>
               </Col>
               {apartment.visaType && (
                 <Col xs={24}>
                   <div style={{ marginBottom: 16 }}>
                     <Text strong>Visa Type:</Text>
                     <div style={{ marginTop: 4 }}>
                       <Text>{apartment.visaType}</Text>
                     </div>
                   </div>
                 </Col>
               )}
               {apartment.roomNumbers && apartment.roomNumbers.length > 0 && (
                 <Col xs={24}>
                   <div style={{ marginBottom: 16 }}>
                     <Text strong>Room Numbers:</Text>
                     <div style={{ marginTop: 4 }}>
                       <Text>{apartment.roomNumbers.join(', ')}</Text>
                     </div>
                   </div>
                 </Col>
               )}
               <Col xs={24}>
                 <div style={{ marginBottom: 16 }}>
                   <Text strong>Nearby Stations:</Text>
                   <div style={{ marginTop: 4 }}>
                     {(() => {
                       console.log('🎯 Rendering nearby stations section:', {
                         stationsLoading,
                         nearbyStationsLength: nearbyStations?.length,
                         nearbyStations,
                         apartmentLat: apartment?.latitude,
                         apartmentLng: apartment?.longitude
                       });
                       
                       if (stationsLoading) {
                         return <Text type="secondary">Loading nearby stations...</Text>;
                       } else if (nearbyStations && nearbyStations.length > 0) {
                         return (
                           <div>
                             {nearbyStations.map((station: any, index: number) => (
                               <div key={index} style={{ marginBottom: '4px' }}>
                                 <Text>
                                   🚇 {station.name} ({station.line}) - {station.walkingMinutes || station.walkingTime} min walk ({station.distanceKm || station.distance}km)
                                 </Text>
                               </div>
                             ))}
                           </div>
                         );
                       } else {
                         return (
                           <Text type="secondary">
                             {apartment?.latitude && apartment?.longitude 
                               ? 'No nearby stations found for this location' 
                               : 'Location coordinates not available for nearby stations'
                             }
                           </Text>
                         );
                       }
                     })()}
                   </div>
                 </div>
               </Col>
             </Row>
           </Card>

                                {/* Property Agent Details */}
            <Card title={<><CheckCircleOutlined /> Property Agent Details</>} style={{ marginBottom: 24 }}>
              <Row gutter={[16, 16]}>
                <Col xs={24} sm={12}>
                  <div style={{ marginBottom: 16 }}>
                    <Text strong>Agent Name:</Text>
                    <div style={{ marginTop: 4 }}>
                      <Text>{apartment.agentName || (typeof apartment.company === 'object' && apartment.company !== null ? apartment.company.name : 'N/A')}</Text>
                    </div>
                  </div>
                </Col>
                <Col xs={24} sm={12}>
                  <div style={{ marginBottom: 16 }}>
                    <Text strong>Contact Email:</Text>
                    <div style={{ marginTop: 4 }}>
                      <Text>{apartment.contactEmail || (typeof apartment.company === 'object' && apartment.company !== null ? apartment.company.email : 'N/A')}</Text>
                    </div>
                  </div>
                </Col>
                <Col xs={24} sm={12}>
                  <div style={{ marginBottom: 16 }}>
                    <Text strong>Contact Phone:</Text>
                    <div style={{ marginTop: 4 }}>
                      <Text>{apartment.contactPhone || (typeof apartment.company === 'object' && apartment.company !== null ? apartment.company.phone : 'N/A')}</Text>
                    </div>
                  </div>
                </Col>
                {apartment.googleMapsUrl && (
                  <Col xs={24}>
                    <div style={{ marginBottom: 16 }}>
                      <Text strong>Google Maps URL:</Text>
                      <div style={{ marginTop: 4 }}>
                        <Text>
                          <a href={apartment.googleMapsUrl} target="_blank" rel="noopener noreferrer" style={{ color: '#1890ff' }}>
                            View on Google Maps
                          </a>
                        </Text>
                      </div>
                    </div>
                  </Col>
                )}
              </Row>
            </Card>

          {/* Location & Transportation */}
          <Card title={<><EnvironmentOutlined /> Location & Transportation</>} style={{ marginBottom: 24 }}>
            {/* Google Maps Embed */}
            <div style={{ marginBottom: 24 }}>
              <Title level={5} style={{ marginBottom: 16 }}>Map Location</Title>
              
              <div style={{ 
                width: '100%', 
                height: '300px', 
                border: '1px solid #d9d9d9', 
                borderRadius: '8px',
                overflow: 'hidden'
              }}>
                {(() => {
                  const mapUrl = getMapEmbedUrl(apartment);
                  console.log('🗺️ Rendering map with URL:', mapUrl);
                  return mapUrl ? (
                    <iframe
                      width="100%"
                      height="100%"
                      frameBorder="0"
                      src={mapUrl}
                      allowFullScreen
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      title="Property Location"
                      onError={() => console.log('❌ Map iframe failed to load')}
                      onLoad={() => console.log('✅ Map iframe loaded successfully')}
                    ></iframe>
                  ) : (
                  <div style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    height: '100%',
                    backgroundColor: '#f5f5f5',
                    color: '#999'
                  }}>
                    <div style={{ textAlign: 'center' }}>
                      <EnvironmentOutlined style={{ fontSize: '48px', marginBottom: '16px' }} />
                      <div>Map not available</div>
                      <Text type="secondary">
                        Location: {cleanAddress(apartment.propertyAddress || apartment.location)}
                      </Text>
                      {apartment.latitude && apartment.longitude && (
                        <div style={{ marginTop: '8px' }}>
                          <Text type="secondary" style={{ fontSize: '12px' }}>
                            Coordinates: {apartment.latitude}, {apartment.longitude}
                          </Text>
                        </div>
                      )}
                    </div>
                  </div>
                  );
                })()}
              </div>
              <div style={{ marginTop: 8, textAlign: 'center' }}>
                <Button 
                  type="link" 
                  icon={<LinkOutlined />}
                  onClick={() => {
                    let mapUrl;
                    if (apartment.latitude && apartment.longitude) {
                      mapUrl = `https://www.google.com/maps?q=${apartment.latitude},${apartment.longitude}`;
                    } else if (apartment.location) {
                      const defaultCoords = getDefaultCoordinates(apartment.location);
                      if (defaultCoords) {
                        mapUrl = `https://www.google.com/maps?q=${defaultCoords.latitude},${defaultCoords.longitude}`;
                      } else {
                        mapUrl = `https://www.google.com/maps/search/${encodeURIComponent(apartment.location + ', Japan')}`;
                      }
                    } else {
                      mapUrl = 'https://www.google.com/maps';
                    }
                    window.open(mapUrl, '_blank');
                  }}
                >
                  Open in Google Maps
                </Button>
              </div>
            </div>

            
          </Card>

          {/* Additional Information */}
          <Card title={<><CalendarOutlined /> Additional Information</>} style={{ marginBottom: 24 }}>
            <Descriptions bordered column={1} size="small">
              <Descriptions.Item label="Property ID">{apartment._id}</Descriptions.Item>
              <Descriptions.Item label="Listed Date">
                {new Date(apartment.createdAt).toLocaleDateString('en-US', { 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </Descriptions.Item>
              <Descriptions.Item label="Last Updated">
                {new Date(apartment.updatedAt).toLocaleDateString('en-US', { 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </Descriptions.Item>
              <Descriptions.Item label="Company">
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
              <Button 
                type="primary" 
                size="large" 
                icon={<FormOutlined />}
                block
                onClick={handleApplyNow}
                style={{ 
                  height: '50px', 
                  fontSize: '16px',
                  background: 'linear-gradient(135deg, #1890ff 0%, #722ed1 100%)',
                  border: 'none'
                }}
              >
                {t('propertyDetail.applyNow')}
              </Button>
              <Button 
                size="large" 
                icon={<PhoneOutlined />}
                block
                onClick={handleContactAgent}
                style={{ height: '45px' }}
              >
                {t('propertyDetail.contactAgent')}
              </Button>
              <Button 
                size="large" 
                icon={<CalendarOutlined />}
                block
                onClick={handleOpenVisitRequest}
                style={{ 
                  height: '45px',
                  background: 'linear-gradient(135deg, #52c41a 0%, #389e0d 100%)',
                  border: 'none',
                  color: 'white'
                }}
              >
                {t('propertyDetail.requestVisit')}
              </Button>
              <Button 
                icon={isFavorited ? <HeartFilled /> : <HeartOutlined />} 
                size="large"
                block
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
                <Text strong style={{ color: '#1890ff', fontSize: '18px' }}>¥{apartment.rent.toLocaleString()}</Text>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text><HomeOutlined /> {t('propertyDetail.size')}:</Text>
                <Text strong>{apartment.area} sqm</Text>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text><BuildOutlined /> {t('propertyDetail.layout')}:</Text>
                <Text strong>{apartment.layout}</Text>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text><UserOutlined /> Property Type:</Text>
                <Text strong>{apartment.type || 'N/A'}</Text>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text><HomeOutlined /> Bedrooms:</Text>
                <Text strong>{apartment.bedrooms || 'N/A'}</Text>
              </div>
              

            </Space>
          </Card>

                     {/* Features Summary */}
           <Card title="Key Features" style={{ marginBottom: 24 }}>
             <Space direction="vertical" style={{ width: '100%' }}>
               {/* Amenities */}
               {apartment?.amenities && apartment.amenities.length > 0 && (
                 <div>
                   <div style={{ 
                     display: 'flex', 
                     alignItems: 'center', 
                     marginBottom: '16px',
                     padding: '12px 16px',
                     background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                     borderRadius: '12px',
                     color: 'white',
                     boxShadow: '0 4px 15px rgba(102, 126, 234, 0.3)'
                   }}>
                     <span style={{ fontSize: '20px', marginRight: '12px' }}>🏠</span>
                     <Text strong style={{ color: 'white', fontSize: '16px' }}>Amenities</Text>
                   </div>
                   
                   <div style={{ 
                     display: 'grid',
                     gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                     gap: '12px',
                     padding: '20px',
                     background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
                     borderRadius: '16px',
                     border: '1px solid #e2e8f0',
                     boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)'
                   }}>
                     {apartment.amenities.map((amenity: string, index: number) => {
                       // Define amenity icons and colors
                       const amenityConfig = getAmenityConfig(amenity);
                       
                       return (
                         <div
                           key={index}
                           style={{
                             display: 'flex',
                             alignItems: 'center',
                             padding: '12px 16px',
                             background: amenityConfig.background,
                             borderRadius: '12px',
                             border: `1px solid ${amenityConfig.borderColor}`,
                             boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                             transition: 'all 0.3s ease',
                             cursor: 'pointer'
                           }}
                           onMouseEnter={(e) => {
                             e.currentTarget.style.transform = 'translateY(-2px)';
                             e.currentTarget.style.boxShadow = '0 4px 15px rgba(0, 0, 0, 0.15)';
                           }}
                           onMouseLeave={(e) => {
                             e.currentTarget.style.transform = 'translateY(0)';
                             e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.1)';
                           }}
                         >
                           <span style={{ 
                             fontSize: '18px', 
                             marginRight: '12px',
                             filter: 'drop-shadow(0 1px 2px rgba(0, 0, 0, 0.1))'
                           }}>
                             {amenityConfig.icon}
                           </span>
                           <Text 
                             strong 
                             style={{ 
                               color: amenityConfig.textColor,
                               fontSize: '14px',
                               textShadow: '0 1px 2px rgba(0, 0, 0, 0.1)'
                             }}
                           >
                             {amenity}
                           </Text>
                         </div>
                       );
                     })}
                   </div>
                 </div>
               )}
               
               {/* Rent Breakdown */}
               {(apartment.rentItems && apartment.rentItems.length > 0) || (apartment.initialCostItems && apartment.initialCostItems.length > 0) ? (
                 <div>
                   <div style={{ display: 'flex', alignItems: 'center', marginBottom: '12px' }}>
                     <span style={{ fontSize: '16px', marginRight: '8px' }}>💰</span>
                     <Text strong>Rent Breakdown</Text>
                   </div>
                   
                   {apartment.rentItems && apartment.rentItems.length > 0 && (
                     <div style={{ marginBottom: '16px' }}>
                       <Text strong style={{ color: '#1890ff' }}>Monthly Rent Items:</Text>
                       <div style={{ 
                         padding: '12px',
                         background: 'linear-gradient(135deg, #f6ffed 0%, #d9f7be 100%)',
                         borderRadius: '8px',
                         border: '1px solid #b7eb8f',
                         marginTop: '8px'
                       }}>
                         {apartment.rentItems.map((item, index) => (
                           <div key={index} style={{ 
                             display: 'flex', 
                             justifyContent: 'space-between', 
                             alignItems: 'center',
                             padding: '4px 0',
                             borderBottom: index < apartment.rentItems.length - 1 ? '1px solid #d9f7be' : 'none'
                           }}>
                             <Text>{item.information}</Text>
                             <Text strong style={{ color: '#52c41a' }}>¥{item.price.toLocaleString()}</Text>
                           </div>
                         ))}
                       </div>
                     </div>
                   )}
                   
                   {apartment.initialCostItems && apartment.initialCostItems.length > 0 && (
                     <div>
                       <Text strong style={{ color: '#fa8c16' }}>Initial Cost Items:</Text>
                       <div style={{ 
                         padding: '12px',
                         background: 'linear-gradient(135deg, #fff7e6 0%, #ffe7ba 100%)',
                         borderRadius: '8px',
                         border: '1px solid #ffd591',
                         marginTop: '8px'
                       }}>
                         {apartment.initialCostItems.map((item, index) => (
                           <div key={index} style={{ 
                             display: 'flex', 
                             justifyContent: 'space-between', 
                             alignItems: 'center',
                             padding: '4px 0',
                             borderBottom: index < apartment.initialCostItems.length - 1 ? '1px solid #ffe7ba' : 'none'
                           }}>
                             <Text>{item.information}</Text>
                             <Text strong style={{ color: '#fa8c16' }}>¥{item.price.toLocaleString()}</Text>
                           </div>
                         ))}
                       </div>
                     </div>
                   )}
                 </div>
               ) : null}
               
               {/* Property Features */}
               <div>
                 <div style={{ display: 'flex', alignItems: 'center', marginBottom: '12px' }}>
                   <span style={{ fontSize: '16px', marginRight: '8px' }}>✨</span>
                   <Text strong>Property Features</Text>
                 </div>
                 <div style={{ 
                   display: 'flex', 
                   flexWrap: 'wrap', 
                   gap: '8px',
                   padding: '12px',
                   background: 'linear-gradient(135deg, #fff7e6 0%, #ffe7ba 100%)',
                   borderRadius: '8px',
                   border: '1px solid #ffd591'
                 }}>
                   {apartment?.furnished && (
                     <Tag color="orange" style={{ margin: 0, padding: '4px 8px', borderRadius: '4px', fontSize: '12px' }}>
                       Furnished
                     </Tag>
                   )}
                   {apartment?.visaFriendly && (
                     <Tag color="green" style={{ margin: 0, padding: '4px 8px', borderRadius: '4px', fontSize: '12px' }}>
                       Visa Friendly
                     </Tag>
                   )}
                   {apartment?.petFriendly && (
                     <Tag color="purple" style={{ margin: 0, padding: '4px 8px', borderRadius: '4px', fontSize: '12px' }}>
                       Pet Friendly
                     </Tag>
                   )}
                   {apartment?.noGuarantor && (
                     <Tag color="cyan" style={{ margin: 0, padding: '4px 8px', borderRadius: '4px', fontSize: '12px' }}>
                       No Guarantor Required
                     </Tag>
                   )}
                   {apartment?.isFeatured && (
                     <Tag color="gold" style={{ margin: 0, padding: '4px 8px', borderRadius: '4px', fontSize: '12px' }}>
                       Featured Property
                     </Tag>
                   )}
                 </div>
               </div>
             </Space>
           </Card>



          {/* Location Summary */}
          <Card title="Location Summary" style={{ marginBottom: 24 }}>
            <Space direction="vertical" style={{ width: '100%' }}>
              <div style={{ 
                background: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)',
                padding: '12px',
                borderRadius: '8px',
                border: '1px solid #bae7ff'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '8px' }}>
                  <EnvironmentOutlined style={{ color: '#1890ff', marginRight: '8px', fontSize: '16px' }} />
                  <Text strong style={{ color: '#1890ff' }}>Address</Text>
                </div>
                                 <Text style={{ fontSize: '14px' }}>{cleanAddress(apartment.location)}</Text>
              </div>
              
              {nearbyStations.length > 0 && (
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', marginBottom: '12px' }}>
                    <span style={{ fontSize: '16px', marginRight: '8px' }}>🚇</span>
                    <Text strong>Nearest Station</Text>
                  </div>
                  <div style={{ 
                    background: '#f6ffed',
                    padding: '12px',
                    borderRadius: '6px',
                    border: '1px solid #b7eb8f'
                  }}>
                    <Text strong style={{ color: '#52c41a', display: 'block', marginBottom: '4px' }}>
                      {nearbyStations[0].name}
                    </Text>
                    <Text type="secondary" style={{ fontSize: '12px', display: 'block', marginBottom: '6px' }}>
                      {nearbyStations[0].line}
                    </Text>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Text style={{ fontSize: '12px' }}>
                        <EnvironmentOutlined /> {nearbyStations[0].distanceKm}km
                      </Text>
                      <Text style={{ fontSize: '12px' }}>
                        🚶 {nearbyStations[0].walkingMinutes} min
                      </Text>
                    </div>
                  </div>
                </div>
              )}
              
              <Button 
                block
                icon={<LinkOutlined />}
                onClick={() => {
                  let mapUrl;
                  if (apartment.latitude && apartment.longitude) {
                    mapUrl = `https://www.google.com/maps?q=${apartment.latitude},${apartment.longitude}`;
                  } else if (apartment.location) {
                    const defaultCoords = getDefaultCoordinates(apartment.location);
                    if (defaultCoords) {
                      mapUrl = `https://www.google.com/maps?q=${defaultCoords.latitude},${defaultCoords.longitude}`;
                    } else {
                      mapUrl = `https://www.google.com/maps/search/${encodeURIComponent(apartment.location + ', Japan')}`;
                    }
                  } else {
                    mapUrl = 'https://www.google.com/maps';
                  }
                  window.open(mapUrl, '_blank');
                }}
                style={{ marginTop: '12px' }}
              >
                View on Google Maps
              </Button>
            </Space>
          </Card>

          {/* Cost Breakdown */}
          <Card title="Cost Breakdown" style={{ marginBottom: 24 }}>
            <div style={{ background: '#fafafa', padding: '16px', borderRadius: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <Text>Monthly Rent:</Text>
                <Text strong>¥{apartment.rent.toLocaleString()}</Text>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <Text>Maintenance Fee:</Text>
                <Text strong>¥{(apartment.maintenanceFee || 0).toLocaleString()}</Text>
              </div>
              <Divider style={{ margin: '8px 0' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                <Text strong>Monthly Total:</Text>
                <Text strong style={{ color: '#1890ff', fontSize: '16px' }}>
                  ¥{(apartment.rent + (apartment.maintenanceFee || 0)).toLocaleString()}
                </Text>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <Text>Initial Payment:</Text>
                <Text>¥{(apartment.deposit || 0).toLocaleString()}</Text>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <Text>Key Money:</Text>
                <Text>¥{(apartment.keyMoney || 0).toLocaleString()}</Text>
              </div>
              <Divider style={{ margin: '8px 0' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <Text strong>Initial Cost:</Text>
                <Text strong style={{ color: '#52c41a', fontSize: '16px' }}>
                  ¥{((apartment.deposit || 0) + (apartment.keyMoney || 0)).toLocaleString()}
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
          message="Property Information"
          description={
            <div>
              <Text strong>Property:</Text> {apartment?.title || 'Property'}<br />
              <Text strong>Rent:</Text> ¥{apartment?.rent?.toLocaleString() || '0'}/month<br />
              <Text strong>Location:</Text> {apartment?.location?.split(',')[0] || 'Location TBD'}<br />
              <Text strong>Size:</Text> {apartment?.area || '0'} sqm ({apartment?.layout || 'N/A'})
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

      {/* Visit Request Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <CalendarOutlined style={{ marginRight: 8, color: '#52c41a' }} />
            Request Visit for {apartment?.title || 'Property'}
          </div>
        }
        open={visitRequestModalVisible}
        onCancel={() => setVisitRequestModalVisible(false)}
        footer={null}
        width={600}
      >
        <Alert
          message="Property Information"
          description={
            <div>
              <Text strong>Property:</Text> {apartment?.title || 'Property'}<br />
              <Text strong>Rent:</Text> ¥{apartment?.rent?.toLocaleString() || '0'}/month<br />
              <Text strong>Location:</Text> {apartment?.location?.split(',')[0] || 'Location TBD'}<br />
              <Text strong>Size:</Text> {apartment?.area || '0'} sqm ({apartment?.layout || 'N/A'})
            </div>
          }
          type="success"
          style={{ marginBottom: 24 }}
          showIcon
        />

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
            extra={user?.seahomeEmail ? 'This is your SeaHome Email and will be used for communications.' : undefined}
          >
            <Input placeholder="Enter your email address" disabled={!!user?.seahomeEmail} />
          </Form.Item>

          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="preferredDate"
                label="Preferred Date"
                rules={[{ required: true, message: 'Please select a preferred date' }]}
              >
                <Input type="date" placeholder="Select preferred date" />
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


          

          
          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setVisitRequestModalVisible(false)}>
                Cancel
              </Button>
              <Button 
                type="primary" 
                htmlType="submit" 
                icon={<CalendarOutlined />}
                style={{
                  background: 'linear-gradient(135deg, #52c41a 0%, #389e0d 100%)',
                  border: 'none'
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
            <span>Edit Property Details</span>
          </Space>
        }
        open={editModalVisible}
        onCancel={() => setEditModalVisible(false)}
        footer={null}
        width={800}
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
                label="Property Title"
                rules={[{ required: true, message: 'Please enter property title' }]}
              >
                <Input placeholder="Enter property title" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="type"
                label="Property Type"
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
                label="Layout"
                rules={[{ required: true, message: 'Please enter layout' }]}
              >
                <Input placeholder="e.g., 1DK, 2LDK" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="bedrooms"
                label="Bedrooms"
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
                label="Area (sqm)"
                rules={[{ required: true, message: 'Please enter property area' }]}
              >
                <Input type="number" placeholder="Enter property area" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="location"
                label="Location"
                rules={[{ required: true, message: 'Please enter location' }]}
              >
                <Input placeholder="Enter property location" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="propertyAddress"
                label="Property Address"
                rules={[{ required: true, message: 'Please enter property address' }]}
              >
                <Input placeholder="Enter detailed property address" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="visaType"
                label="Visa Type"
              >
                <Input placeholder="Enter visa type requirements" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="agentName"
                label="Agent Name"
              >
                <Input placeholder="Enter agent name" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="contactEmail"
                label="Contact Email"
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
                valuePropName="checked"
              >
                <Select placeholder="Select furnished status">
                  <Option value={true}>Yes</Option>
                  <Option value={false}>No</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} sm={8}>
              <Form.Item
                name="visaFriendly"
                label="Visa Friendly"
                valuePropName="checked"
              >
                <Select placeholder="Select visa friendly status">
                  <Option value={true}>Yes</Option>
                  <Option value={false}>No</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} sm={8}>
              <Form.Item
                name="petFriendly"
                label="Pet Friendly"
                valuePropName="checked"
              >
                <Select placeholder="Select pet friendly status">
                  <Option value={true}>Yes</Option>
                  <Option value={false}>No</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="noGuarantor"
                label="No Guarantor Required"
                valuePropName="checked"
              >
                <Select placeholder="Select guarantor requirement">
                  <Option value={true}>Yes</Option>
                  <Option value={false}>No</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="isFeatured"
                label="Featured Property"
                valuePropName="checked"
              >
                <Select placeholder="Select featured status">
                  <Option value={true}>Yes</Option>
                  <Option value={false}>No</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          {/* Nearby Stations Section */}
          <Divider orientation="left">Nearby Stations</Divider>
          
          <div style={{ marginBottom: 16 }}>
            <Space style={{ marginBottom: 16 }}>
              <Button 
                type="dashed" 
                onClick={handleAddStation}
                icon={<EditOutlined />}
              >
                Add Station
              </Button>
              <Button 
                onClick={handleRefreshStations}
                loading={refreshingStations}
                icon={<EnvironmentOutlined />}
              >
                Refresh from API
              </Button>
            </Space>
          </div>

          {editableStations.map((station, index) => (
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
                  onClick={() => handleRemoveStation(index)}
                >
                  Remove
                </Button>
              }
            >
              <Row gutter={16}>
                <Col xs={24} sm={12}>
                  <Form.Item label="Station Name">
                    <Input
                      value={station.name}
                      onChange={(e) => handleUpdateStation(index, 'name', e.target.value)}
                      placeholder="Enter station name"
                    />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item label="Train Line">
                    <Select
                      value={station.line}
                      onChange={(value) => handleUpdateStation(index, 'line', value)}
                      placeholder="Select or enter train line"
                      showSearch
                      allowClear
                      filterOption={(input, option) =>
                        (option?.children as unknown as string)?.toLowerCase().includes(input.toLowerCase())
                      }
                    >
                      <Option value="JR Yamanote Line">JR Yamanote Line</Option>
                      <Option value="JR Chuo Line">JR Chuo Line</Option>
                      <Option value="JR Sobu Line">JR Sobu Line</Option>
                      <Option value="JR Tokaido Line">JR Tokaido Line</Option>
                      <Option value="Tokyo Metro Ginza Line">Tokyo Metro Ginza Line</Option>
                      <Option value="Tokyo Metro Marunouchi Line">Tokyo Metro Marunouchi Line</Option>
                      <Option value="Tokyo Metro Hibiya Line">Tokyo Metro Hibiya Line</Option>
                      <Option value="Tokyo Metro Tozai Line">Tokyo Metro Tozai Line</Option>
                      <Option value="Tokyo Metro Chiyoda Line">Tokyo Metro Chiyoda Line</Option>
                      <Option value="Tokyo Metro Yurakucho Line">Tokyo Metro Yurakucho Line</Option>
                      <Option value="Tokyo Metro Hanzomon Line">Tokyo Metro Hanzomon Line</Option>
                      <Option value="Tokyo Metro Namboku Line">Tokyo Metro Namboku Line</Option>
                      <Option value="Tokyo Metro Fukutoshin Line">Tokyo Metro Fukutoshin Line</Option>
                      <Option value="Toei Asakusa Line">Toei Asakusa Line</Option>
                      <Option value="Toei Mita Line">Toei Mita Line</Option>
                      <Option value="Toei Shinjuku Line">Toei Shinjuku Line</Option>
                      <Option value="Toei Oedo Line">Toei Oedo Line</Option>
                      <Option value="Keikyu Line">Keikyu Line</Option>
                      <Option value="Keio Line">Keio Line</Option>
                      <Option value="Odakyu Line">Odakyu Line</Option>
                      <Option value="Seibu Line">Seibu Line</Option>
                      <Option value="Tobu Line">Tobu Line</Option>
                      <Option value="Tsukuba Express">Tsukuba Express</Option>
                      <Option value="Yurikamome">Yurikamome</Option>
                      <Option value="Rinkai Line">Rinkai Line</Option>
                    </Select>
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col xs={24} sm={12}>
                  <Form.Item label="Distance (km)">
                    <Input
                      type="number"
                      step="0.1"
                      value={station.distanceKm}
                      onChange={(e) => handleUpdateStation(index, 'distanceKm', parseFloat(e.target.value) || 0)}
                      placeholder="Enter distance"
                    />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item label="Walking Time (min)">
                    <Input
                      type="number"
                      value={station.walkingMinutes}
                      onChange={(e) => handleUpdateStation(index, 'walkingMinutes', parseInt(e.target.value) || 0)}
                      placeholder="Enter walking time"
                    />
                  </Form.Item>
                </Col>
              </Row>
            </Card>
          ))}

          {editableStations.length === 0 && (
            <Alert
              message="No nearby stations"
              description="Click 'Add Station' to add nearby train stations or 'Refresh from API' to fetch real nearby stations."
              type="info"
              showIcon
              style={{ marginBottom: 16 }}
            />
          )}

          {/* Amenities Section */}
          <Divider orientation="left">Amenities</Divider>
          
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
                <Option value="WiFi">WiFi</Option>
                <Option value="Air Conditioning">Air Conditioning</Option>
                <Option value="Heating">Heating</Option>
                <Option value="Kitchen">Kitchen</Option>
                <Option value="Washing Machine">Washing Machine</Option>
                <Option value="Dryer">Dryer</Option>
                <Option value="Dishwasher">Dishwasher</Option>
                <Option value="Microwave">Microwave</Option>
                <Option value="Refrigerator">Refrigerator</Option>
                <Option value="Oven">Oven</Option>
                <Option value="Balcony">Balcony</Option>
                <Option value="Garden">Garden</Option>
                <Option value="Parking">Parking</Option>
                <Option value="Bicycle Storage">Bicycle Storage</Option>
                <Option value="Elevator">Elevator</Option>
                <Option value="Security System">Security System</Option>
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
                  'WiFi',
                  'Air Conditioning',
                  'Heating',
                  'Kitchen',
                  'Washing Machine',
                  'Dryer',
                  'Parking',
                  'Balcony',
                  'Garden',
                  'Pool',
                  'Gym',
                  'Elevator',
                  'Security System',
                  'Furnished',
                  'Pet Friendly',
                  'Wheelchair Accessible',
                  'Convenience Store Nearby',
                  'Train Station Nearby',
                  'Supermarket Nearby',
                  'Gas Bill Free',
                  'Water Bill Free',
                  'Electricity Bill Free'
                ].map((amenity) => (
                  <Button
                    key={amenity}
                    size="small"
                    type="link"
                    onClick={() => {
                      if (!editableAmenities.includes(amenity)) {
                        setEditableAmenities([...editableAmenities, amenity]);
                      }
                    }}
                    disabled={editableAmenities.includes(amenity)}
                  >
                    + {amenity}
                  </Button>
                ))}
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
      
      <Footer />
    </React.Fragment>
  );
};

export default PropertyDetailPage; 