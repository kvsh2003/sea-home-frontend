import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { API_BASE_URL } from '../config/api';
import { 
  Layout, 
  Card, 
  Form, 
  Input, 
  Select, 
  InputNumber, 
  Button, 
  Row, 
  Col, 
  Upload, 
  message, 
  Alert, 
  Steps,
  Modal,
  Space,
  Typography,
  Divider,
  Tag,
  Checkbox,
  DatePicker,
  Progress
} from 'antd';
import { 
  UploadOutlined, 
  PlusOutlined, 
  MinusCircleOutlined,
  CheckCircleOutlined,
  FileTextOutlined,
  HomeOutlined,
  BankOutlined,
  SaveOutlined,
  EyeOutlined,
  EnvironmentOutlined
} from '@ant-design/icons';
import { useNavigate, useSearchParams, useParams } from 'react-router-dom';
import dayjs from 'dayjs';
import '../styles/property-listing-monochrome.css';
import { INTERNATIONAL_COUNTRIES, ISO_CURRENCIES, getCountryConfig } from '../config/countries';
import apartmentService, { ApartmentData } from '../services/apartmentService';
import { frontendMailService } from '../services/frontendMailService';
import { switchSiteLanguage } from '../utils/googleTranslate';
import userService from '../services/userService';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { BUSINESS_CONSTANTS } from '../constants/business';
import { getApiUrl, setAuthToken } from '../config/environment';

const { Title, Paragraph, Text } = Typography;

const { Content } = Layout;
const { TextArea } = Input;
const { Option } = Select;
const { Step } = Steps;
const { RangePicker } = DatePicker;

interface CompanyInfo {
  companyName: string;
  email: string;
  password: string;
  confirmPassword: string;
  address: string;
  city: string;
  prefecture: string;
  website?: string;
  description?: string;
}

interface StationInfo {
  name: string;
  line?: string;
  distance: number;
  walkingTime?: number;
}

interface Agent {
  _id: string;
  name: string;
  email: string;
  phone?: string;
}

interface RentItem {
  information: string;
  price: number;
}

interface PropertyInfo {
  title: string;
  description: string;
  initialCost: number;
  rent: number;
  maintenanceFee: number;
  keyMoney: number;
  rentDescription: string;
  rentItems: RentItem[];
  initialCostItems: RentItem[];
  propertyType: string;
  listingPurpose?: 'rent' | 'sale' | 'share' | 'commercial';
  layout: string;
  bedrooms: number;
  roomNumbers?: string[];
  units?: Array<{
    unitNumber: string;
    layout?: string;
    rent?: number;
    area?: number;
    bedrooms?: number;
    bathrooms?: number;
    floor?: string;
    status?: 'active' | 'booking' | 'inactive' | 'sold' | 'rented';
  }>;
  visaType: string[];
  propertyOwnerCompany?: string;
  customPropertyOwnerCompany?: string;

  area: number;
  address: string;
  city: string;
  prefecture: string;
  googleMapsUrl: string;
  availableFrom: dayjs.Dayjs | null;
  availableTo: dayjs.Dayjs | null;
  amenities: string[];
  images: any[];
  contactEmail: string;
  additionalDetails?: string;
  agentName?: string;
  agentId?: string;
  stations: StationInfo[];
}

const PropertyListingPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const tp = (key: string, fallback?: string) => t(`listProperty.${key}`, fallback || key);
  const navigate = useNavigate();
  const { companyName } = useParams<{ companyName?: string }>();
  const [searchParams] = useSearchParams();
  const skipCompanyRegistration = searchParams.get('skipCompany') === 'true';
  const { user, isAuthenticated } = useAuth();
  const [companyEmail, setCompanyEmail] = useState<string>('');
  
  const isCompanyOrSubAgent = user?.role === 'company' || (user?.role as string) === 'company_agent';
  const subAgentCanManageProperties =
    (user?.role as string) !== 'company_agent' || Boolean((user as any)?.agentPermissions?.properties);
  const canCreateProperty = isAuthenticated && (user?.role === 'admin' || (isCompanyOrSubAgent && subAgentCanManageProperties));
  const [currentStep, setCurrentStep] = useState(0);
  const [unitMode, setUnitMode] = useState<'single' | 'multiple'>('single');
  
  // Token validation function
  const validateToken = async () => {
    const token = localStorage.getItem('seahome_token');
    if (!token) {
      return false;
    }
    
    // Check if user is authenticated through AuthContext
    if (!isAuthenticated || !user) {
      return false;
    }
    
    // Check if user has the correct role
    if (user.role !== 'admin' && user.role !== 'company' && (user.role as string) !== 'company_agent') {
      return false;
    }
    return true;
  };
  
  const [companyForm] = Form.useForm();
  const [propertyForm] = Form.useForm();
  const watchedListingPurpose = Form.useWatch('listingPurpose', propertyForm) || 'rent';
  const isForSale = watchedListingPurpose === 'sale';
  const [uploading, setUploading] = useState(false);
  const [successModalVisible, setSuccessModalVisible] = useState(false);
  const [stations, setStations] = useState<StationInfo[]>([]);
  const [imageFileList, setImageFileList] = useState<any[]>([]);
  const [propertyFormData, setPropertyFormData] = useState<PropertyInfo | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loadingAgents, setLoadingAgents] = useState(false);
  const [showManualCoordinateInput, setShowManualCoordinateInput] = useState(false);
  const [manualCoordinates, setManualCoordinates] = useState<{ latitude: number; longitude: number } | null>({
    latitude: 35.6762,
    longitude: 139.6503,
  });
  const [selectedCountryCode, setSelectedCountryCode] = useState<string>('JP');
  const [customCountry, setCustomCountry] = useState<string>('');
  const [selectedCurrency, setSelectedCurrency] = useState<string>('JPY');
  const [customCurrency, setCustomCurrency] = useState<string>('');
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [customAmenities, setCustomAmenities] = useState<string[]>([]);
  const [customAmenityInput, setCustomAmenityInput] = useState<string>('');
  const [previewModalOpen, setPreviewModalOpen] = useState(false);

  const effectiveCountryCode =
    selectedCountryCode === 'OTHER' ? (customCountry.trim() || 'OTHER') : selectedCountryCode;
  const effectiveCurrency =
    selectedCurrency === 'OTHER' ? (customCurrency.trim().toUpperCase() || 'USD') : selectedCurrency;
  const activeCurrencyCode = effectiveCurrency || 'JPY';
  const activeCurrencyPrefix = activeCurrencyCode === 'JPY' ? '¥' : activeCurrencyCode;

  const toggleAmenity = (amenity: string) => {
    setSelectedAmenities((prev) => {
      const next = prev.includes(amenity)
        ? prev.filter((a) => a !== amenity)
        : [...prev, amenity];
      propertyForm.setFieldsValue({ amenities: next });
      return next;
    });
  };

  const handleAddCustomAmenity = () => {
    const trimmed = customAmenityInput.trim();
    if (!trimmed) return;
    if (!customAmenities.includes(trimmed)) {
      setCustomAmenities((prev) => [...prev, trimmed]);
    }
    setSelectedAmenities((prev) => {
      const next = prev.includes(trimmed) ? prev : [...prev, trimmed];
      propertyForm.setFieldsValue({ amenities: next });
      return next;
    });
    setCustomAmenityInput('');
  };

  const handleRemoveCustomAmenity = (amenity: string) => {
    setCustomAmenities((prev) => prev.filter((a) => a !== amenity));
    setSelectedAmenities((prev) => {
      const next = prev.filter((a) => a !== amenity);
      propertyForm.setFieldsValue({ amenities: next });
      return next;
    });
  };

  const COUNTRY_DEFAULT_COORDS: Record<string, { latitude: number; longitude: number }> = {
    JP: { latitude: 35.6762, longitude: 139.6503 },
    LK: { latitude: 6.9271, longitude: 79.8612 },
    US: { latitude: 40.7128, longitude: -74.006 },
    GB: { latitude: 51.5074, longitude: -0.1278 },
    AE: { latitude: 25.2048, longitude: 55.2708 },
    AU: { latitude: -33.8688, longitude: 151.2093 },
    CA: { latitude: 43.6532, longitude: -79.3832 },
    SG: { latitude: 1.3521, longitude: 103.8198 },
    IN: { latitude: 19.076, longitude: 72.8777 },
    DE: { latitude: 52.52, longitude: 13.405 },
    FR: { latitude: 48.8566, longitude: 2.3522 },
  };

  const handleCountrySelect = (code: string) => {
    setSelectedCountryCode(code);
    if (code === 'OTHER') {
      propertyForm.setFieldsValue({ countryCode: customCountry.trim() || 'OTHER' });
      return;
    }
    const cfg = getCountryConfig(code);
    setSelectedCurrency(cfg.currency);
    const coords = COUNTRY_DEFAULT_COORDS[code] || { latitude: 35.6762, longitude: 139.6503 };
    setManualCoordinates(coords);
    propertyForm.setFieldsValue({
      countryCode: code,
      currency: cfg.currency,
      googleMapsUrl: `https://www.google.com/maps?q=${coords.latitude},${coords.longitude}`,
    });
  };

  const [savedDrafts, setSavedDrafts] = useState<any[]>([]);
  const [activeDraftId, setActiveDraftId] = useState<string | null>(null);
  const [lastAutoSavedAt, setLastAutoSavedAt] = useState<string | null>(null);
  const [previewActiveImageIdx, setPreviewActiveImageIdx] = useState<number>(0);
  const autoSyncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasUserInteractedRef = useRef<boolean>(false);
  const isSyncingDraftRef = useRef<boolean>(false);
  const pendingSyncRef = useRef<boolean>(false);
  const isLoadingDraftRef = useRef<boolean>(false);
  const activeDraftIdRef = useRef<string | null>(null);

  const loadDbDrafts = async () => {
    if (!isAuthenticated) return;
    try {
      const resp = await apartmentService.getMyLentApartments();
      const list = Array.isArray(resp?.data) ? resp.data : [];
      const drafts = list.filter((apt: any) => apt.status === 'draft');
      setSavedDrafts(drafts);
    } catch {
      // ignore if user not logged in yet
    }
  };

  useEffect(() => {
    loadDbDrafts();
    // If opened with ?edit=<id>, load that property/draft into the form
    const params = new URLSearchParams(window.location.search);
    const editId = params.get('edit');
    if (editId && isAuthenticated) {
      apartmentService.getApartmentById(editId).then((res) => {
        if (res?.data) {
          handleLoadDraftItem(res.data);
        }
      }).catch(() => {
        // ignore
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, user?.email]);

  const buildDbDraftPayload = (overrideVals?: any): Partial<ApartmentData> => {
    const vals = overrideVals ? { ...propertyForm.getFieldsValue(true), ...overrideVals } : propertyForm.getFieldsValue(true);
    const availableFromIso = vals.availableFrom
      ? (typeof vals.availableFrom?.toISOString === 'function' ? vals.availableFrom.toISOString() : String(vals.availableFrom))
      : new Date().toISOString();
    const availableToIso = vals.availableTo
      ? (typeof vals.availableTo?.toISOString === 'function' ? vals.availableTo.toISOString() : String(vals.availableTo))
      : undefined;
    return {
      title: vals.title?.trim() || 'Untitled Property Draft',
      description: vals.description?.trim() || vals.title?.trim() || 'Draft property',
      type: vals.propertyType || 'Apartment',
      listingPurpose: vals.listingPurpose || 'rent',
      rent: Number(vals.rent) || 0,
      countryCode: effectiveCountryCode,
      currency: effectiveCurrency,
      deposit: Number(vals.initialCost) || 0,
      keyMoney: Number(vals.keyMoney) || 0,
      maintenanceFee: Number(vals.maintenanceFee) || 0,
      area: Number(vals.area) || 0,
      layout: vals.layout || '1K',
      bedrooms: Number(vals.bedrooms) || 0,
      availableFrom: availableFromIso,
      ...(availableToIso ? { availableTo: availableToIso } : {}),
      propertyAddress: vals.address || '',
      city: vals.city || '',
      prefecture: vals.prefecture || '',
      furnished: selectedAmenities.includes('Furnished'),
      visaFriendly: true,
      petFriendly: selectedAmenities.includes('Pet Friendly'),
      noGuarantor: false,
      location: `${vals.address || ''}${vals.city ? `, ${vals.city}` : ''}${vals.prefecture ? `, ${vals.prefecture}` : ''}`,
      latitude: manualCoordinates?.latitude ?? 35.6762,
      longitude: manualCoordinates?.longitude ?? 139.6503,
      rentItems: (vals.rentItems || [])
        .filter((item: any) => item && item.information && item.information.trim())
        .map((item: any) => ({ information: item.information.trim(), price: Number(item.price) || 0 })),
      initialCostItems: (vals.initialCostItems || [])
        .filter((item: any) => item && item.information && item.information.trim())
        .map((item: any) => ({ information: item.information.trim(), price: Number(item.price) || 0 })),
      nearbyStations: stations
        .filter((s) => s && s.name && s.name.trim())
        .map((s) => ({
          name: s.name.trim(),
          line: s.line || 'Train Station',
          distanceKm: Number(s.distance) || 0,
          walkingMinutes: Number(s.walkingTime) || 0,
        })),
      additionalDetails: vals.additionalDetails?.trim() || '',
      roomNumbers: vals.roomNumbers || [],
      units: Array.isArray(vals.units) ? vals.units.filter((u: any) => u && String(u.unitNumber || '').trim()) : [],
      amenities: Array.from(new Set([...(vals.amenities || []), ...selectedAmenities, ...customAmenities])),
      visaType: vals.visaType || [],
      agentName: vals.agentName || user?.name || '',
      contactEmail: vals.contactEmail || user?.email || '',
      googleMapsUrl: vals.googleMapsUrl || '',
      propertyOwnerCompany:
        vals.propertyOwnerCompany === 'Other'
          ? String(vals.customPropertyOwnerCompany || '').trim() || 'Other'
          : vals.propertyOwnerCompany || '',
      status: 'draft',
    };
  };

  const syncDraftNow = async (overrideVals?: any, showToast = false) => {
    if (!isAuthenticated) return;
    if (isSyncingDraftRef.current) {
      pendingSyncRef.current = true;
      return;
    }
    try {
      const vals = overrideVals ? { ...propertyForm.getFieldsValue(true), ...overrideVals } : propertyForm.getFieldsValue(true);
      const hasAnyFormValue = Object.entries(vals).some(([k, v]) => {
        if (k === 'contactEmail' || k === 'agentName') return false;
        if (Array.isArray(v)) return v.length > 0;
        if (typeof v === 'string') return v.trim().length > 0;
        if (typeof v === 'number') return !Number.isNaN(v) && v > 0;
        return Boolean(v);
      });
      const hasContent = Boolean(
        hasAnyFormValue ||
        selectedAmenities.length > 0 ||
        customAmenities.length > 0 ||
        stations.length > 0 ||
        imageFileList.length > 0 ||
        customCountry.trim() ||
        customCurrency.trim()
      );
      if (!hasContent && !showToast) return;

      isSyncingDraftRef.current = true;
      message.open({
        key: 'draft-auto-sync',
        type: 'loading',
        content: 'Auto-syncing draft to database...',
        duration: 0,
      });
      const payload = buildDbDraftPayload(overrideVals);
      let savedRecord: any = null;

      if (activeDraftIdRef.current) {
        const updatePayload = { ...payload };
        delete (updatePayload as any).images;
        const res = await apartmentService.updateApartment(activeDraftIdRef.current, updatePayload as any);
        savedRecord = res?.data || res;
      } else {
        const res = await apartmentService.createApartment(payload as ApartmentData);
        savedRecord = res?.data || res;
        if (savedRecord?._id) {
          activeDraftIdRef.current = savedRecord._id;
          setActiveDraftId(savedRecord._id);
          // Persist ?edit=<id> in URL so refreshing the page restores all saved draft data
          const nextUrl = `${window.location.pathname}?edit=${savedRecord._id}`;
          window.history.replaceState(null, '', nextUrl);
        }
      }

      if (savedRecord?._id) {
        setSavedDrafts((prev) => [savedRecord, ...prev.filter((d) => d._id !== savedRecord._id)]);
        setLastAutoSavedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
        message.open({
          key: 'draft-auto-sync',
          type: 'success',
          content: showToast
            ? 'Property draft saved to database (auto-deletes in 48h if not published)'
            : 'Draft auto-synced to database (auto-deletes in 48h)',
          duration: 2.5,
        });
      }
    } catch {
      message.open({
        key: 'draft-auto-sync',
        type: 'error',
        content: 'Could not auto-sync draft',
        duration: 2.5,
      });
    } finally {
      isSyncingDraftRef.current = false;
      if (pendingSyncRef.current) {
        pendingSyncRef.current = false;
        setTimeout(() => syncDraftNow(undefined, false), 200);
      }
    }
  };

  const scheduleAutoSyncDraft = (overrideVals?: any) => {
    if (isLoadingDraftRef.current) return;
    hasUserInteractedRef.current = true;
    if (autoSyncTimerRef.current) {
      clearTimeout(autoSyncTimerRef.current);
    }
    autoSyncTimerRef.current = setTimeout(() => {
      syncDraftNow(overrideVals, false);
    }, 400);
  };

  useEffect(() => {
    if (!hasUserInteractedRef.current || isLoadingDraftRef.current) return;
    scheduleAutoSyncDraft();
    return () => {
      if (autoSyncTimerRef.current) clearTimeout(autoSyncTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCountryCode, customCountry, selectedCurrency, customCurrency, selectedAmenities, customAmenities, manualCoordinates, stations]);

  const handleSaveDraft = () => {
    hasUserInteractedRef.current = true;
    syncDraftNow(undefined, true);
  };

  const handleLoadDraftItem = (draft: any) => {
    try {
      isLoadingDraftRef.current = true;
      activeDraftIdRef.current = draft._id;
      setActiveDraftId(draft._id);

      const cleanTitle = draft.title === 'Untitled Property Draft' ? '' : (draft.title || '');
      const cleanAddress = draft.propertyAddress === 'Draft Address' ? '' : (draft.propertyAddress || '');

      propertyForm.setFieldsValue({
        title: cleanTitle,
        propertyType: draft.type || undefined,
        listingPurpose: draft.listingPurpose || 'rent',
        rent: draft.rent || undefined,
        initialCost: draft.deposit || undefined,
        maintenanceFee: draft.maintenanceFee || undefined,
        keyMoney: draft.keyMoney || undefined,
        area: draft.area || undefined,
        layout: draft.layout || undefined,
        bedrooms: draft.bedrooms || undefined,
        address: cleanAddress,
        city: draft.city || '',
        prefecture: draft.prefecture || '',
        description: draft.description === 'Draft property' ? '' : (draft.description || ''),
        additionalDetails: draft.additionalDetails || '',
        availableFrom: draft.availableFrom ? dayjs(draft.availableFrom) : undefined,
        availableTo: draft.availableTo ? dayjs(draft.availableTo) : undefined,
        amenities: draft.amenities || [],
        visaType: draft.visaType || [],
        roomNumbers: draft.roomNumbers || [],
        units: Array.isArray(draft.units) ? draft.units : [],
        rentItems: draft.rentItems || [],
        initialCostItems: draft.initialCostItems || [],
        googleMapsUrl: draft.googleMapsUrl || '',
        propertyOwnerCompany:
          draft.propertyOwnerCompany &&
          !['Seahome', 'Leopalace21', 'Apaman-shop', 'United', 'Eiburu', 'Village House'].includes(draft.propertyOwnerCompany)
            ? 'Other'
            : draft.propertyOwnerCompany || undefined,
        customPropertyOwnerCompany:
          draft.propertyOwnerCompany &&
          !['Seahome', 'Leopalace21', 'Apaman-shop', 'United', 'Eiburu', 'Village House'].includes(draft.propertyOwnerCompany)
            ? draft.propertyOwnerCompany
            : undefined,
        contactEmail: draft.contactEmail || user?.email || '',
      });

      // Automatically select Multiple Units mode when the property has units/rooms
      setUnitMode(Array.isArray(draft.units) && draft.units.length > 0 ? 'multiple' : 'single');

      // Restore Country (standard or custom Other)
      if (draft.countryCode) {
        const isKnownCountry = INTERNATIONAL_COUNTRIES.some((c) => c.code === draft.countryCode);
        if (isKnownCountry) {
          setSelectedCountryCode(draft.countryCode);
          setCustomCountry('');
        } else {
          setSelectedCountryCode('OTHER');
          setCustomCountry(draft.countryCode === 'OTHER' ? '' : draft.countryCode);
        }
      }

      // Restore Currency (standard or custom Other)
      if (draft.currency) {
        if (ISO_CURRENCIES.includes(draft.currency)) {
          setSelectedCurrency(draft.currency);
          setCustomCurrency('');
        } else {
          setSelectedCurrency('OTHER');
          setCustomCurrency(draft.currency);
        }
      }

      // Restore Amenities (standard + custom Other)
      if (Array.isArray(draft.amenities)) {
        setSelectedAmenities(draft.amenities);
        const restoredCustom = draft.amenities.filter((a: string) => !amenities.includes(a));
        setCustomAmenities(restoredCustom);
      }

      // Restore Nearby Stations
      if (Array.isArray(draft.nearbyStations) && draft.nearbyStations.length > 0) {
        setStations(
          draft.nearbyStations.map((s: any, idx: number) => ({
            id: `station-${idx}-${Date.now()}`,
            name: s.name || '',
            line: s.line || '',
            distance: s.distanceKm ?? 0,
            walkingTime: s.walkingMinutes ?? 0,
          }))
        );
      }

      // Restore Map Coordinates
      if (draft.latitude && draft.longitude) {
        setManualCoordinates({ latitude: draft.latitude, longitude: draft.longitude });
      }

      // Restore existing uploaded images so they show in the Property Photos uploader
      if (Array.isArray(draft.images) && draft.images.length > 0) {
        const existingFiles = draft.images
          .filter((imgUrl: any) => typeof imgUrl === 'string' && imgUrl.trim().length > 0)
          .slice(0, 5)
          .map((imgUrl: string, idx: number) => ({
            uid: `existing-${idx}-${Date.now()}`,
            name: `Property Photo ${idx + 1}`,
            status: 'done',
            url: imgUrl,
            thumbUrl: imgUrl,
          }));
        setImageFileList(existingFiles);
        propertyForm.setFieldsValue({ images: existingFiles });
      }

      setTimeout(() => {
        isLoadingDraftRef.current = false;
      }, 150);
    } catch {
      isLoadingDraftRef.current = false;
      message.error('Could not load draft');
    }
  };

  const handleDeleteDraftItem = async (draftId: string) => {
    try {
      await apartmentService.deleteApartment(draftId);
      setSavedDrafts((prev) => prev.filter((d) => d._id !== draftId));
      if (activeDraftIdRef.current === draftId) {
        activeDraftIdRef.current = null;
        setActiveDraftId(null);
      }
      message.success('Draft deleted from database');
    } catch {
      message.error('Could not delete draft');
    }
  };

  const handleDraftStatusChange = async (draftId: string, nextStatus: 'active' | 'booking' | 'inactive' | 'draft') => {
    try {
      await apartmentService.updateApartment(draftId, { status: nextStatus });
      if (nextStatus !== 'draft') {
        setSavedDrafts((prev) => prev.filter((d) => d._id !== draftId));
        if (activeDraftIdRef.current === draftId) {
          activeDraftIdRef.current = null;
          setActiveDraftId(null);
        }
      }
      message.success(`Property status updated to ${nextStatus}`);
    } catch {
      message.error('Failed to update status');
    }
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      message.warning('Geolocation is not supported in this browser');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lng = Number(pos.coords.longitude.toFixed(6));
        setManualCoordinates({ latitude: lat, longitude: lng });
        propertyForm.setFieldsValue({
          googleMapsUrl: `https://www.google.com/maps?q=${lat},${lng}`,
        });
        message.success('Map pin updated to current location');
      },
      () => message.warning('Could not read current location')
    );
  };

  // Fetch company email if accessed via company-specific URL
  useEffect(() => {
    const fetchCompanyEmail = async () => {
      let emailToUse = '';
      
      if (companyName && isCompanyOrSubAgent && isAuthenticated) {
        try {
          const token = localStorage.getItem('seahome_token');
          const response = await fetch(`${API_BASE_URL}/companies/my-company`, {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          });
          
          if (response.ok) {
            const data = await response.json();
            if (data.success && data.data?.email) {
              emailToUse = data.data.email;
            }
          }
        } catch (error) {
          console.error('Error fetching company email:', error);
        }
      }
      
      // Fallback to user email if company email not found
      if (!emailToUse && user?.email) {
        emailToUse = user.email;
      }
      
      // Set email state and form value
      if (emailToUse) {
        setCompanyEmail(emailToUse);
        // Set form value immediately
        propertyForm.setFieldsValue({ contactEmail: emailToUse });
        // Clear any existing validation errors for this field
        const fieldError = propertyForm.getFieldError('contactEmail');
        if (fieldError && fieldError.length > 0) {
          propertyForm.setFields([
            {
              name: 'contactEmail',
              errors: []
            }
          ]);
        }
      }
    };
    
    if (isAuthenticated && user) {
      fetchCompanyEmail();
    }
  }, [companyName, user, isAuthenticated, propertyForm]);

  // Note: blob URLs are revoked individually in Upload onRemove so adding new images never revokes earlier previews.

  // Check authentication status
  useEffect(() => {
    const token = localStorage.getItem('seahome_token');
    const user = localStorage.getItem('seahome_user');
    
    if (!token || !user) {
      // You could redirect to login here or show a login prompt
    } else {
      setAuthChecked(true);
    }
  }, []);

  // Fetch agents when component mounts
  useEffect(() => {
    const fetchAgents = async () => {
      try {
        setLoadingAgents(true);
        const response = await userService.getAgents();
        if (response.success) {
          setAgents(response.data);
        }
      } catch (error) {
        console.error('Error fetching agents:', error);
        message.error(tp('failedLoadAgents', 'Failed to load agents'));
      } finally {
        setLoadingAgents(false);
      }
    };

    if (isAuthenticated) {
      fetchAgents();
    }
  }, [isAuthenticated]);

  // Reset forms when step changes to prevent useForm warnings
  useEffect(() => {
  if (currentStep === 0 && !(skipCompanyRegistration || canCreateProperty)) {
    companyForm.resetFields();
  }

  if (
    (currentStep === 1 && !(skipCompanyRegistration || canCreateProperty)) ||
    (currentStep === 0 && (skipCompanyRegistration || canCreateProperty))
  ) {
    propertyForm.resetFields();
  }
}, [currentStep, skipCompanyRegistration, canCreateProperty, companyForm, propertyForm]);


  const steps = (skipCompanyRegistration || canCreateProperty) ? [
    {
      title: tp('stepProperty', 'Property Details'),
      icon: <HomeOutlined />,
      description: tp('stepPropertyDesc', 'Add property information')
    },
    {
      title: tp('stepReview', 'Review & Submit'),
      icon: <CheckCircleOutlined />,
      description: tp('stepReviewDesc', 'Review and publish')
    }
  ] : [
    {
      title: tp('stepCompany', 'Company Registration'),
      icon: <BankOutlined />,
      description: tp('stepCompanyDesc', 'Register your company')
    },
    {
      title: tp('stepProperty', 'Property Details'),
      icon: <HomeOutlined />,
      description: tp('stepPropertyDesc', 'Add property information')
    },
    {
      title: tp('stepReview', 'Review & Submit'),
      icon: <CheckCircleOutlined />,
      description: tp('stepReviewDesc', 'Review and publish')
    }
  ];

  const prefectures = [
    'Hokkaido', 'Aomori', 'Iwate', 'Miyagi', 'Akita', 'Yamagata', 'Fukushima',
    'Ibaraki', 'Tochigi', 'Gunma', 'Saitama', 'Chiba', 'Tokyo', 'Kanagawa',
    'Niigata', 'Toyama', 'Ishikawa', 'Fukui', 'Yamanashi', 'Nagano', 'Gifu',
    'Shizuoka', 'Aichi', 'Mie', 'Shiga', 'Kyoto', 'Osaka', 'Hyogo', 'Nara',
    'Wakayama', 'Tottori', 'Shimane', 'Okayama', 'Hiroshima', 'Yamaguchi',
    'Tokushima', 'Kagawa', 'Ehime', 'Kochi', 'Fukuoka', 'Saga', 'Nagasaki',
    'Kumamoto', 'Oita', 'Miyazaki', 'Kagoshima', 'Okinawa'
  ];

  const propertyTypes = [
    'Apartment', 'House', 'Condo', 'Studio', 'Loft', 'Penthouse', 
    'Townhouse', 'Villa', 'Guesthouse', 'Hotel', 'Ryokan', 'Minshuku'
  ];

  const layoutTypes = BUSINESS_CONSTANTS.LAYOUTS;
  const amenities = BUSINESS_CONSTANTS.AMENITIES;
  const visaTypes = BUSINESS_CONSTANTS.VISA_TYPES;



  // Handle agent selection and auto-fill contact email
  const handleAgentChange = (agentId: string) => {
    const selectedAgent = agents.find(agent => agent._id === agentId);
    if (selectedAgent) {
      propertyForm.setFieldsValue({
        agentName: selectedAgent.name,
        contactEmail: selectedAgent.email
      });
    }
  };

  const handleCompanySubmit = async (values: CompanyInfo) => {
    try {
      // Company registration logic
      
      // Register the company user
      const response = await fetch(`${getApiUrl('/auth/register')}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: values.email,
          password: values.password,
          name: values.companyName,
          role: 'company',
          // phone removed
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        message.error(errorData.message || tp('failedRegisterCompany', 'Failed to register company account'));
        return;
      }

      // Login the user automatically
      const loginResponse = await fetch(`${getApiUrl('/auth/login')}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: values.email,
          password: values.password,
        }),
      });

      if (!loginResponse.ok) {
        const errorData = await loginResponse.json();
        message.error(errorData.message || tp('failedLoginAfterRegister', 'Failed to login after registration'));
        return;
      }

      const loginData = await loginResponse.json();
      setAuthToken(loginData.token);
      
      message.success(tp('companyCreatedSuccess', 'Company account created and logged in successfully!'));
      setCurrentStep(1);
    } catch (error) {
      console.error('Error registering company:', error);
      message.error(tp('failedRegisterRetry', 'Failed to register company account. Please try again.'));
    }
  };

  const handlePropertySubmit = (values: PropertyInfo) => {
    // Validate that at least one image is uploaded
    if (!imageFileList || imageFileList.length === 0) {
      message.error(tp('pleaseUploadImage', 'Please upload at least one property image'));
      return;
    }
    
    // Add stations data and images to the form values
    const propertyData = { 
      ...values, 
      stations,
      images: imageFileList.map(file => ({
        name: file.name,
        url: file.url,
        uid: file.uid
      }))
    };
    // Prepare property data with stations and images
    
    // Store the form values in state to ensure they're available in review step
    setPropertyFormData(values);
    setCurrentStep((skipCompanyRegistration || canCreateProperty) ? 1 : 2);
  };

  const handleFinalSubmit = async () => {
    try {
      setUploading(true);
      
      // Check if user is authenticated through AuthContext
      if (!isAuthenticated || !user) {
        message.error(tp('pleaseLoginToCreate', 'Please log in to create a property listing'));
        setUploading(false);
        return;
      }

      // Check if user has the correct role
      if (user.role !== 'admin' && user.role !== 'company' && (user.role as string) !== 'company_agent') {
        message.error(tp('onlyAdminCompanyShort', 'Only admin and company users can create property listings'));
        setUploading(false);
        return;
      }
      
      // Validate that at least one image is uploaded
      if (!imageFileList || imageFileList.length === 0) {
        message.error(tp('pleaseUploadImage', 'Please upload at least one property image'));
        setUploading(false);
        return;
      }
      
      // Validate the form only if propertyFormData hasn't already been validated in step 1
      const rawFormValues = propertyForm.getFieldsValue(true) || {};
      const definedFormValues = Object.fromEntries(
        Object.entries(rawFormValues).filter(([, v]) => v !== undefined)
      );
      if (!propertyFormData) {
        try {
          await propertyForm.validateFields();
        } catch (validationError) {
          console.error('❌ Form validation failed:', validationError);
          message.error(tp('fillRequiredFields', 'Please fill out all required fields correctly'));
          setUploading(false);
          return;
        }
      }

      // Always merge stored propertyFormData with any defined fresh form values + latest stations & images
      const propertyValues: PropertyInfo = {
        ...(propertyFormData || {}),
        ...definedFormValues,
        stations: stations.length > 0 ? stations : (propertyFormData?.stations || []),
        images: imageFileList.length > 0 ? imageFileList : (propertyFormData?.images || [])
      } as PropertyInfo;
      
      // Store updated values
      setPropertyFormData(propertyValues);
      
      // Ensure propertyValues is not null
      if (!propertyValues) {
        message.error(tp('fillRequiredPropertyInfo', 'Please fill out all required property information'));
        setUploading(false);
        return;
      }
      
      // Validate Multiple Units mode: must have at least 2 valid units/rooms with positive rent & area and unique room numbers
      if (unitMode === 'multiple') {
        const rawUnits = Array.isArray(propertyValues.units) ? propertyValues.units : [];
        const validUnits = rawUnits.filter((u: any) => u && String(u.unitNumber || '').trim());
        if (validUnits.length < 2) {
          message.error('Multiple Units mode requires at least 2 rooms. For a single room, please switch to Single Unit.');
          setUploading(false);
          return;
        }
        const roomSet = new Set<string>();
        for (const u of validUnits) {
          const rn = String(u.unitNumber).trim().toLowerCase();
          if (roomSet.has(rn)) {
            message.error(`Duplicate room number "${u.unitNumber}". Each unit must have a unique room number.`);
            setUploading(false);
            return;
          }
          roomSet.add(rn);
          if (!Number(u.rent) || Number(u.rent) <= 0) {
            message.error(`Room ${u.unitNumber}: Price / Rent must be greater than 0.`);
            setUploading(false);
            return;
          }
          if (!Number(u.area) || Number(u.area) <= 0) {
            message.error(`Room ${u.unitNumber}: Area (sqm) must be greater than 0.`);
            setUploading(false);
            return;
          }
        }
        // Populate top-level summary fields from the first unit if not set
        const firstUnit = validUnits[0];
        if (!propertyValues.layout) propertyValues.layout = firstUnit.layout || '1K';
        if (propertyValues.bedrooms === undefined || propertyValues.bedrooms === null) {
          propertyValues.bedrooms = Number(firstUnit.bedrooms ?? 1);
        }
        if (propertyValues.area === undefined || propertyValues.area === null) {
          propertyValues.area = Number(firstUnit.area ?? 0);
        }
      }

      // Full value validation for title, price, area, dates
      if (String(propertyValues.title || '').trim().length < 3) {
        message.error('Property Title must be at least 3 characters.');
        setUploading(false);
        return;
      }
      if (!Number(propertyValues.rent) || Number(propertyValues.rent) <= 0) {
        message.error(propertyValues.listingPurpose === 'sale' ? 'Selling Price must be greater than 0.' : 'Rent must be greater than 0.');
        setUploading(false);
        return;
      }
      if (!Number(propertyValues.area) || Number(propertyValues.area) <= 0) {
        message.error('Area (sqm) must be greater than 0.');
        setUploading(false);
        return;
      }
      if (propertyValues.availableFrom && propertyValues.availableTo) {
        const fromTs = new Date(propertyValues.availableFrom as any).getTime();
        const toTs = new Date(propertyValues.availableTo as any).getTime();
        if (!Number.isNaN(fromTs) && !Number.isNaN(toTs) && toTs < fromTs) {
          message.error('Available To date cannot be earlier than Available From date.');
          setUploading(false);
          return;
        }
      }

      // Validate required fields - check both form values and stored values
      const requiredFields = ['title', 'propertyType', 'rent', 'layout', 'bedrooms', 'area', 'address'];
      const missingFields = requiredFields.filter(field => {
        const value = propertyValues[field as keyof typeof propertyValues];
        // Check if value is undefined, null, or empty string
        return value === undefined || value === null || (typeof value === 'string' && value.trim() === '');
      });
      
      if (missingFields.length > 0) {
        console.error('❌ Missing required fields:', missingFields);
        console.error('📋 Current form values:', definedFormValues);
        console.error('📋 Stored property data:', propertyFormData);
        message.error(tp('fillRequiredFieldsNamed', 'Please fill out all required fields: {{fields}}').replace('{{fields}}', missingFields.join(', ')));
        setUploading(false);
        return;
      }
      
      // Extract coordinates from Google Maps URL if available, or use manual coordinates
      let coordinates: { latitude: number; longitude: number } | null = null;
      
      // First check if manual coordinates are available
      if (manualCoordinates) {
        coordinates = manualCoordinates;
      } else if (propertyValues.googleMapsUrl) {
        coordinates = await extractCoordinatesFromGoogleMaps(propertyValues.googleMapsUrl);
        if (coordinates) {
        } else {
        }
      }
      
      // Skip if no coordinates are available
      if (!coordinates) {
        // Show a more helpful error message with options
        message.error(tp('coordsExtractFailed', 'Could not extract coordinates from the Google Maps URL. Please try a different URL format or provide coordinates manually using the manual input option below.'));
        
        // Show manual coordinate input modal
        setShowManualCoordinateInput(true);
        return;
      }

      // Validate all image files before submission
      const maxSizeMB = 4.9;
      const maxSizeBytes = maxSizeMB * 1024 * 1024;
      const invalidFiles: string[] = [];
      
      imageFileList.forEach((file) => {
        if (file.originFileObj) {
          const fileSizeMB = file.originFileObj.size / 1024 / 1024;
          if (file.originFileObj.size > maxSizeBytes) {
            invalidFiles.push(`${file.name} (${fileSizeMB.toFixed(2)}MB)`);
          }
        }
      });
      
      if (invalidFiles.length > 0) {
        message.error(
          `The following images are too large (max ${maxSizeMB}MB per file): ${invalidFiles.join(', ')}. Please remove or compress these images before submitting.`,
          10
        );
        return;
      }
      
      // For company users, ensure property is associated with company, not agent
      // Only send agentId if user is admin or if explicitly needed
      // For company users, the backend will use user.id (company ID) if agentId is not provided
      const shouldSendAgentId = user?.role === 'admin' || (isCompanyOrSubAgent && propertyValues.agentId);
      
      const apartmentData: ApartmentData = {
         title: propertyValues.title,
  description: propertyValues.description || propertyValues.title || tp('noDescriptionProvided', 'No description provided'),
  type: propertyValues.propertyType,
  listingPurpose: propertyValues.listingPurpose || 'rent',
  billingPeriod: propertyValues.listingPurpose === 'sale' ? 'one_time' : 'monthly',
  rent: propertyValues.rent,
  countryCode: effectiveCountryCode,
  currency: effectiveCurrency,
  deposit: propertyValues.initialCost || 0,
  keyMoney: propertyValues.listingPurpose === 'sale' ? 0 : (propertyValues.keyMoney || 0),
  maintenanceFee: propertyValues.maintenanceFee || 0,
  area: propertyValues.area,  
  layout: propertyValues.layout,
  bedrooms: propertyValues.bedrooms, 
  availableFrom: propertyValues.availableFrom 
  ? (typeof propertyValues.availableFrom === 'string'
      ? propertyValues.availableFrom
      : propertyValues.availableFrom.toISOString())
  : new Date().toISOString(),
  propertyAddress: propertyValues.address, 
  city: propertyValues.city || '',
  prefecture: propertyValues.prefecture || '',
  furnished: selectedAmenities.includes('Furnished') || propertyValues.amenities?.includes('Furnished') || false,
  visaFriendly: true,
  petFriendly: selectedAmenities.includes('Pet Friendly') || propertyValues.amenities?.includes('Pet Friendly') || false,
  noGuarantor: false,
  location: `${propertyValues.address}${propertyValues.city ? `, ${propertyValues.city}` : ''}${propertyValues.prefecture ? `, ${propertyValues.prefecture}` : ''}`,
  latitude: coordinates?.latitude,
  longitude: coordinates?.longitude,
  images: imageFileList.map(file => file.originFileObj).filter(Boolean) as File[],
  existingImages: imageFileList
    .filter((file) => !file.originFileObj && typeof file.url === 'string' && file.url.startsWith('http'))
    .map((file) => file.url),
  rentItems: propertyValues.listingPurpose === 'sale' ? [] : (propertyValues.rentItems || []),
  initialCostItems: propertyValues.listingPurpose === 'sale' ? [] : (propertyValues.initialCostItems || []),
  nearbyStations: stations.map(s => ({
    name: s.name,
    line: s.line || tp('trainStationFallback', 'Train Station'),
    distanceKm: s.distance || 0,
    walkingMinutes: s.walkingTime || 0
  })),
  additionalDetails: propertyValues.additionalDetails?.trim() || '',
  roomNumbers: propertyValues.roomNumbers || [],
  units:
    unitMode === 'multiple' && Array.isArray(propertyValues.units)
      ? propertyValues.units.filter((u: any) => u && String(u.unitNumber || '').trim())
      : [],
  amenities: Array.from(new Set([...(propertyValues.amenities || []), ...selectedAmenities])),
  visaType: propertyValues.visaType || [],
  // For company users: don't send agentId so backend uses company ID (user.id)
      // For admin users: send agentId if provided
      ...(shouldSendAgentId && propertyValues.agentId ? { agentId: propertyValues.agentId } : {}),
  agentName: propertyValues.agentName || user?.name || '',
  contactEmail: propertyValues.contactEmail || user?.email || '',
  googleMapsUrl: propertyValues.googleMapsUrl,
  propertyOwnerCompany:
    propertyValues.propertyOwnerCompany === 'Other'
      ? String(propertyValues.customPropertyOwnerCompany || '').trim() || 'Other'
      : propertyValues.propertyOwnerCompany
      };
      
      // Send apartment data to API (promote existing DB draft to active, or create new)
      const response = activeDraftIdRef.current
        ? await apartmentService.updateApartment(activeDraftIdRef.current, { ...apartmentData, status: 'active' } as any)
        : await apartmentService.createApartment({ ...apartmentData, status: 'active' });
      
      if (response.success) {
        // Send email notification to the property owner / company
        const notifyEmail = companyEmail || apartmentData.contactEmail || user?.email;
        if (notifyEmail) {
          frontendMailService.sendPropertyNotificationEmail({
            to: notifyEmail,
            userName: user?.name,
            action: 'created',
            apartment: response.data || apartmentData,
          }).catch(() => {});
          if ((user?.role as string) === 'company_agent') {
            frontendMailService.sendSubAgentActivityEmail({
              companyEmail: notifyEmail,
              companyName: companyName || 'Company',
              subAgentName: user?.name || 'Sub-Agent',
              subAgentEmail: user?.email,
              section: 'Property',
              action: activeDraftIdRef.current ? 'Updated & Published' : 'Created & Published',
              recordTitle: apartmentData.title || 'Property',
            }).catch(() => {});
          }
        }

        // Clear active draft once published
        if (activeDraftIdRef.current) {
          const publishedId = activeDraftIdRef.current;
          setSavedDrafts((prev) => prev.filter((d) => d._id !== publishedId));
          activeDraftIdRef.current = null;
          setActiveDraftId(null);
        }

        // Send message to properties page to refresh
        window.postMessage({
          type: 'NEW_APARTMENT_ADDED',
          apartmentData: response.data
        }, '*');
        
        // Also store in localStorage as fallback
        localStorage.setItem('pendingNewApartment', JSON.stringify(response.data));
        
        message.success(tp('propertyListedSuccess', 'Property listed successfully and saved to database!'));
        setSuccessModalVisible(true);
        
        // Check if user came from admin dashboard
        const fromAdmin = window.location.pathname.includes('/admin') || 
                         document.referrer.includes('/admin') ||
                         localStorage.getItem('fromAdminDashboard') === 'true';
        
        // Clear the flag
        localStorage.removeItem('fromAdminDashboard');
        
        // Redirect to admin dashboard if came from there, otherwise to properties page
        setTimeout(() => {
          if (fromAdmin) {
            navigate('/admin');
          } else {
            navigate('/properties');
          }
        }, 3000);
      } else {
        message.error(tp('failedSaveProperty', 'Failed to save property to database'));
      }
      
    } catch (error: any) {
      console.error('❌ Error saving apartment:', error);
      console.error('📊 Error details:', {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message,
        errors: error.response?.data?.errors
      });
      
      // Log full error response for debugging
      if (error.response?.data) {
        console.error('📋 Full error response:', JSON.stringify(error.response.data, null, 2));
        console.error('❌ Server error details:', error.response.data);
      }
      
      // Handle specific authentication errors
      if (error.response?.status === 401) {
        message.error(tp('sessionExpired', 'Your session has expired. Please log in again.'));
        // Don't clear localStorage immediately, let the user try again
        return;
      }
      
      // Handle file size errors specifically
      if (error.response?.data?.message?.includes('File too large') || 
          error.response?.data?.message?.includes('File size exceeds') ||
          error.response?.data?.code === 'LIMIT_FILE_SIZE') {
        message.error(tp('imagesTooLarge', 'One or more images are too large. Maximum file size is 4.9MB per image. Please compress or resize your images before uploading.'), 10);
        setUploading(false);
        return;
      }
      
      // Handle validation errors
      if (error.response?.status === 400) {
        const errorData = error.response?.data;
        console.error('❌ Validation error details:', errorData);
        
        // Use the error message from backend if available
        if (errorData?.message) {
          message.error(errorData.message, 8);
          setUploading(false);
          return;
        }
        
        if (errorData?.errors && Array.isArray(errorData.errors) && errorData.errors.length > 0) {
          const errorMessages = errorData.errors.map((e: string) => e).join(', ');
          console.error('❌ Validation errors:', errorMessages);
          message.error(`${tp('fillRequiredFields', 'Please fill out all required fields correctly')}: ${errorMessages}`);
        } else if (errorData?.message?.includes('images')) {
          message.error(errorData.message || tp('failedListProperty', 'Failed to list property. Please try again.'));
        } else if (errorData?.message) {
          console.error('❌ Error message:', errorData.message);
          message.error(errorData.message || tp('fillRequiredFields', 'Please fill out all required fields correctly'));
        } else {
          console.error('❌ Unknown validation error');
          message.error(tp('checkFormData', 'Please check your form data and try again. Check console for details.'));
        }
        return;
      }
      
      // Handle other specific errors
      if (error.response?.status === 403) {
        message.error(tp('accessDeniedCreate', 'Access denied. You do not have permission to create property listings.'));
        return;
      }
      
      // Handle 500 errors with more detail
      if (error.response?.status === 500) {
        const errorData = error.response?.data;
        const errorMessage = errorData?.error || errorData?.message || error.message || tp('serverError', 'Server error occurred. Please check the console for details.');
        console.error('❌ Server error details:', errorData);
        message.error(errorMessage);
        return;
      }
      
      const errorMessage = error.response?.data?.message || error.message || tp('failedListProperty', 'Failed to list property. Please try again.');
      message.error(errorMessage);
    } finally {
      setUploading(false);
    }
  };

  const handleAddStation = () => {
    if (stations.length >= 4) {
      message.warning(tp('maxStations', 'Maximum 4 stations allowed'));
      return;
    }
    setStations([...stations, { name: '', line: '', distance: 0, walkingTime: 0 }]);
  };

  const handleRemoveStation = (index: number) => {
    setStations(stations.filter((_, i) => i !== index));
  };

  const handleStationChange = (index: number, field: 'name' | 'line' | 'distance' | 'walkingTime', value: string | number) => {
    hasUserInteractedRef.current = true;
    const newStations = [...stations];
    newStations[index] = { ...newStations[index], [field]: value };
    setStations(newStations);
  };

  // Function to extract address from Google Maps URL
  const extractAddressFromGoogleMaps = (url: string) => {
    try {
      // Handle different Google Maps URL formats
      let address = '';
      
      if (url.includes('maps.google.com') || url.includes('google.com/maps')) {
        // Extract from URL parameters
        const urlObj = new URL(url);
        const query = urlObj.searchParams.get('q') || urlObj.searchParams.get('address');
        
        if (query) {
          address = decodeURIComponent(query);
        } else {
          // Try to extract from path
          const pathParts = urlObj.pathname.split('/');
          const placeIndex = pathParts.findIndex(part => part === 'place');
          if (placeIndex !== -1 && pathParts[placeIndex + 1]) {
            address = decodeURIComponent(pathParts[placeIndex + 1].replace(/\+/g, ' '));
          }
        }
      }
      
      return address;
    } catch (error) {
      console.error('Error extracting address from Google Maps URL:', error);
      return '';
    }
  };

  // Function to resolve short URLs (like maps.app.goo.gl) to get the actual Google Maps URL
  const resolveShortUrl = async (url: string): Promise<string> => {
    try {
      if (url.includes('maps.app.goo.gl') || url.includes('goo.gl/maps')) {
        
        // Try to resolve using a CORS proxy or direct method
        try {
          // First try: Use a CORS proxy (you can replace this with your own proxy)
          const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(url)}`;
          const response = await fetch(proxyUrl);
          const data = await response.json();
          
          if (data.contents) {
            // Extract the final URL from the response
            const finalUrl = data.contents;
            return finalUrl;
          }
        } catch (proxyError) {
        }
        
        // Fallback: Try to extract coordinates directly from short URL patterns
        // Some short URLs contain encoded coordinate information
        const shortUrlPatterns = [
          // Pattern for maps.app.goo.gl with coordinates
          /maps\.app\.goo\.gl\/[^\/]+\/([^\/]+)/,
          // Pattern for goo.gl/maps with coordinates  
          /goo\.gl\/maps\/([^\/]+)/
        ];
        
        for (const pattern of shortUrlPatterns) {
          const match = url.match(pattern);
          if (match) {
            // For now, return the original URL and let the coordinate extraction handle it
            return url;
          }
        }
        return url;
      }
      return url;
    } catch (error) {
      console.error('❌ Error resolving short URL:', error);
      return url;
    }
  };

  // Function to extract coordinates from Google Maps URL
  const extractCoordinatesFromGoogleMaps = async (url: string): Promise<{ latitude: number; longitude: number } | null> => {
    try {
      
      // Check for various Google Maps URL formats
      const isGoogleMapsUrl = url.includes('maps.google.com') || 
                             url.includes('google.com/maps') || 
                             url.includes('maps.app.goo.gl') ||
                             url.includes('goo.gl/maps') ||
                             url.includes('maps.google.co.jp');
      
      if (!isGoogleMapsUrl) {
        return null;
      }

      // Resolve short URLs first
      const resolvedUrl = await resolveShortUrl(url);
      const urlObj = new URL(resolvedUrl);
      
      // Method 1: Check for @lat,lng,zoom format in URL (most common)
      const atMatch = resolvedUrl.match(/@(-?\d+\.?\d*),(-?\d+\.?\d*)/);
      if (atMatch) {
        const coords = {
          latitude: parseFloat(atMatch[1]),
          longitude: parseFloat(atMatch[2])
        };
        return coords;
      }
      
      // Method 2: Check for ll parameter
      const ll = urlObj.searchParams.get('ll');
      if (ll) {
        const [lat, lng] = ll.split(',');
        if (lat && lng) {
          const coords = {
            latitude: parseFloat(lat),
            longitude: parseFloat(lng)
          };
          return coords;
        }
      }
      
      // Method 3: Check for center parameter
      const center = urlObj.searchParams.get('center');
      if (center) {
        const [lat, lng] = center.split(',');
        if (lat && lng) {
          const coords = {
            latitude: parseFloat(lat),
            longitude: parseFloat(lng)
          };
          return coords;
        }
      }
      
      // Method 4: Check for query parameter with coordinates
      const query = urlObj.searchParams.get('q');
      if (query) {
        const coordMatch = query.match(/(-?\d+\.?\d*),(-?\d+\.?\d*)/);
        if (coordMatch) {
          const coords = {
            latitude: parseFloat(coordMatch[1]),
            longitude: parseFloat(coordMatch[2])
          };
          return coords;
        }
      }
      
      // Method 5: Check for coordinates in the resolved URL path
      const pathCoordMatch = resolvedUrl.match(/(-?\d+\.?\d*),(-?\d+\.?\d*)/);
      if (pathCoordMatch) {
        const coords = {
          latitude: parseFloat(pathCoordMatch[1]),
          longitude: parseFloat(pathCoordMatch[2])
        };
        return coords;
      }
      
      // Method 5: Check for place_id and try to extract from URL path
      const placeIdMatch = url.match(/place\/([^\/]+)/);
      if (placeIdMatch) {
        return null;
      }
      return null;
    } catch (error) {
      console.error('❌ Error extracting coordinates from Google Maps URL:', error);
      return null;
    }
  };

  // Function to parse address components
  const parseAddressComponents = (address: string) => {
    const components = {
      address: '',
      city: '',
      prefecture: ''
    };

    if (!address) return components;

    // Remove postal code from the beginning if present
    let cleanAddress = address.replace(/^\d{3}-?\d{4}\s*/, '');
    
    // Split address by commas and clean up
    const parts = cleanAddress.split(',').map(part => part.trim()).filter(part => part.length > 0);
    
    // Handle different address formats
    if (parts.length >= 1) {
      // First part is usually the street address
      components.address = parts[0];
    }
    
    if (parts.length >= 2) {
      // Second part is usually the city
      components.city = parts[1];
    }
    
    if (parts.length >= 3) {
      // Third part is usually the prefecture
      components.prefecture = parts[2];
    }
    
    // Postal code intentionally ignored

    // Clean up prefecture names (remove common suffixes)
    if (components.prefecture) {
      components.prefecture = components.prefecture
        .replace(/\s*Prefecture\s*$/i, '')
        .replace(/\s*都\s*$/, '')
        .replace(/\s*道\s*$/, '')
        .replace(/\s*府\s*$/, '')
        .replace(/\s*県\s*$/, '');
    }

    // Clean up city names (remove common suffixes)
    if (components.city) {
      components.city = components.city
        .replace(/\s*City\s*$/i, '')
        .replace(/\s*市\s*$/, '')
        .replace(/\s*区\s*$/, '')
        .replace(/\s*町\s*$/, '')
        .replace(/\s*村\s*$/, '');
    }

    return components;
  };

  // Function to handle Google Maps URL change
  const handleGoogleMapsUrlChange = async (url: string) => {
    const extractedAddress = extractAddressFromGoogleMaps(url);
    const extractedCoords = await extractCoordinatesFromGoogleMaps(url);
    
    if (extractedAddress) {
      const addressComponents = parseAddressComponents(extractedAddress);
      
      // Update form fields
      const formUpdates: any = {
        address: addressComponents.address
      };
      
      // If coordinates were extracted, also update them
      if (extractedCoords) {
        formUpdates.latitude = extractedCoords.latitude;
        formUpdates.longitude = extractedCoords.longitude;
      }
      
      propertyForm.setFieldsValue(formUpdates);
      
      if (extractedCoords) {
        message.success(tp('addressAndCoordsExtracted', 'Address and coordinates extracted from Google Maps URL!'));
      } else {
        message.success(tp('addressExtracted', 'Address extracted from Google Maps URL!'));
      }
    } else if (extractedCoords) {
      // Even if no address was extracted, update coordinates
      propertyForm.setFieldsValue({
        latitude: extractedCoords.latitude,
        longitude: extractedCoords.longitude
      });
      message.success(tp('coordsExtracted', 'Coordinates extracted from Google Maps URL!'));
    }
  };


  const renderCompanyForm = () => {
    // Only render if we need company registration
    if (skipCompanyRegistration || canCreateProperty) {
      return null;
    }
    
    return (
      <Card title={tp('companyRegistration', 'Company Registration')} style={{ marginBottom: 24 }}>
        <Alert
          message={tp('companyAccountCreation', 'Company Account Creation')}
          description={tp('companyAccountDesc', "By listing your property, we'll automatically create a company account for you. You can use these credentials to log in and manage your listings in the future.")}
          type="info"
          showIcon
          style={{ marginBottom: 24 }}
        />
        
        <Form
          form={companyForm}
          layout="vertical"
          onFinish={handleCompanySubmit}
        >
        <Row gutter={16}>
          <Col xs={24} md={12}>
            <Form.Item
              name="companyName"
              label={tp('companyName', 'Company Name')}
              rules={[{ required: true, message: tp('companyNameRequired', 'Please enter company name') }]}
            >
              <Input placeholder={tp('companyNamePlaceholder', 'Enter your company name')} size="large" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item
              name="email"
              label={tp('emailAddress', 'Email Address')}
              rules={[
                { required: true, message: tp('emailRequired', 'Please enter email address') },
                { type: 'email', message: tp('emailInvalid', 'Please enter a valid email') }
              ]}
            >
              <Input placeholder={tp('emailPlaceholder', 'Enter company email')} size="large" />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item label={tp('roomNumbersOptional', 'Room Numbers (optional)')}>
          <div style={{ marginBottom: 8 }}>
            <Text type="secondary" style={{ fontSize: '12px' }}>
              {tp('roomNumbersHint', 'Add up to 15 room numbers (e.g., 101, 402, 5A)')}
            </Text>
          </div>
          <Form.List name="roomNumbers">
            {(fields, { add, remove }) => (
              <>
                {fields.map(({ key, name, ...restField }) => (
                  <Row gutter={16} key={key} style={{ marginBottom: 12, alignItems: 'center' }}>
                    <Col xs={24} md={20}>
                      <Form.Item
                        {...restField}
                        name={name}
                        style={{ marginBottom: 0 }}
                        rules={[{ required: true, message: tp('roomNumberRequired', 'Please enter room number') }]}
                      >
                        <Input placeholder={tp('roomNumberPlaceholder', 'Enter room number (e.g., 101)')} size="large" />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={4}>
                      <Button 
                        type="text" 
                        danger 
                        icon={<MinusCircleOutlined />} 
                        onClick={() => remove(name)}
                        size="large"
                        style={{ marginTop: 4 }}
                      />
                    </Col>
                  </Row>
                ))}
                {fields.length < 15 && (
                  <Form.Item>
                    <Button 
                      type="dashed" 
                      onClick={() => add()} 
                      block 
                      icon={<PlusOutlined />}
                      size="large"
                    >
                      {tp('addRoomNumber', 'Add Room Number')}
                    </Button>
                  </Form.Item>
                )}
              </>
            )}
          </Form.List>
        </Form.Item>

        <Row gutter={16}>
          <Col xs={24} md={12}>
            <Form.Item
              name="password"
              label={tp('password', 'Password')}
              rules={[
                { required: true, message: tp('passwordRequired', 'Please enter password') },
                { min: 8, message: tp('passwordMin', 'Password must be at least 8 characters') }
              ]}
            >
              <Input.Password placeholder={tp('passwordPlaceholder', 'Create a password')} size="large" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item
              name="confirmPassword"
              label={tp('confirmPassword', 'Confirm Password')}
              rules={[
                { required: true, message: tp('confirmPasswordRequired', 'Please confirm password') },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue('password') === value) {
                      return Promise.resolve();
                    }
                    return Promise.reject(new Error(tp('passwordsNotMatch', 'Passwords do not match')));
                  },
                }),
              ]}
            >
              <Input.Password placeholder={tp('confirmPasswordPlaceholder', 'Confirm password')} size="large" />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col xs={24} md={12}>
            <Form.Item
              name="website"
              label={tp('websiteOptional', 'Website (Optional)')}
            >
              <Input placeholder={tp('websitePlaceholder', 'Enter company website')} size="large" />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item
          name="address"
          label={tp('address', 'Address')}
          rules={[{ required: true, message: tp('addressRequired', 'Please enter address') }]}
        >
          <Input placeholder={tp('addressPlaceholder', 'Enter company address')} size="large" />
        </Form.Item>

        <Row gutter={16}>
          <Col xs={24} md={12}>
            <Form.Item
              name="city"
              label={tp('city', 'City')}
              rules={[{ required: true, message: tp('cityRequired', 'Please enter city') }]}
            >
              <Input placeholder={tp('cityPlaceholder', 'Enter city')} size="large" />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item
              name="prefecture"
              label={tp('prefecture', 'State / Province')}
              rules={[{ required: true, message: tp('prefectureRequired', 'Please select prefecture') }]}
            >
              <Select placeholder={tp('prefecturePlaceholder', 'Select state / province')} size="large">
                {prefectures.map(pref => (
                  <Option key={pref} value={pref}>{tp(`prefectures.${pref}`, pref)}</Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
        </Row>

        <Form.Item
          name="description"
          label={tp('companyDescriptionOptional', 'Company Description (Optional)')}
        >
          <TextArea 
            rows={4} 
            placeholder={tp('companyDescriptionPlaceholder', 'Tell us about your company...')}
          />
        </Form.Item>

        <Form.Item>
          <Button type="primary" htmlType="submit" size="large" block>
            {tp('continueToProperty', 'Continue to Property Details')}
          </Button>
        </Form.Item>
      </Form>
    </Card>
    );
  };

  const renderPropertyForm = () => {
    // Check if user has permission to create properties
    if (!canCreateProperty) {
      return (
        <Card title={tp('propertyInformation', 'Property Information')} style={{ marginBottom: 24 }}>
          <Alert
            message={tp('accessDenied', 'Access Denied')}
            description={tp('accessDeniedDesc', 'Only admin and company users can create property listings. Please contact an administrator to upgrade your account.')}
            type="error"
            showIcon
          />
        </Card>
      );
    }

    return (
      <Card title={tp('propertyInformation', 'Property Information')} style={{ marginBottom: 24 }}>
        <Form
          form={propertyForm}
          preserve={true}
          layout="vertical"
          onFinish={handlePropertySubmit}
          onValuesChange={(_, allValues) => scheduleAutoSyncDraft(allValues)}
        >
        <Row gutter={16}>
          <Col xs={24} md={selectedCountryCode === 'OTHER' ? 8 : 14}>
            <Form.Item label="Country">
              <Select
                showSearch
                size="large"
                value={selectedCountryCode}
                onChange={handleCountrySelect}
                optionFilterProp="children"
                placeholder="Select country"
              >
                {INTERNATIONAL_COUNTRIES.map((c) => (
                  <Option key={c.code} value={c.code}>
                    {c.flag} {c.name}
                  </Option>
                ))}
                <Option key="OTHER" value="OTHER">
                  🌐 Other (Type custom country)
                </Option>
              </Select>
            </Form.Item>
          </Col>
          {selectedCountryCode === 'OTHER' && (
            <Col xs={24} md={6}>
              <Form.Item label="Custom Country">
                <Input
                  size="large"
                  value={customCountry}
                  onChange={(e) => {
                    setCustomCountry(e.target.value);
                    propertyForm.setFieldsValue({ countryCode: e.target.value });
                  }}
                  placeholder="Enter country name"
                />
              </Form.Item>
            </Col>
          )}
          <Col xs={24} md={selectedCurrency === 'OTHER' ? 5 : 10}>
            <Form.Item label="Currency">
              <Select
                showSearch
                size="large"
                value={selectedCurrency}
                onChange={(val) => setSelectedCurrency(val)}
                placeholder="Select currency"
              >
                {ISO_CURRENCIES.map((cur) => (
                  <Option key={cur} value={cur}>
                    {cur}
                  </Option>
                ))}
                <Option key="OTHER" value="OTHER">
                  Other (Type custom)
                </Option>
              </Select>
            </Form.Item>
          </Col>
          {selectedCurrency === 'OTHER' && (
            <Col xs={24} md={5}>
              <Form.Item label="Custom Currency">
                <Input
                  size="large"
                  value={customCurrency}
                  onChange={(e) => {
                    const val = e.target.value.toUpperCase();
                    setCustomCurrency(val);
                    propertyForm.setFieldsValue({ currency: val });
                  }}
                  placeholder="e.g. THB, MVR"
                  maxLength={8}
                />
              </Form.Item>
            </Col>
          )}
        </Row>

        <Row gutter={16}>
          <Col xs={24} md={16}>
            <Form.Item
              name="title"
              label={tp('propertyTitle', 'Property Title')}
              rules={[{ required: true, message: tp('propertyTitleRequired', 'Please enter property title') }]}
            >
              <Input placeholder={tp('propertyTitlePlaceholder', 'Enter property title')} size="large" />
            </Form.Item>
          </Col>
          <Col xs={24} md={8}>
            <Form.Item
              name="propertyType"
              label={tp('propertyType', 'Property Type')}
              rules={[{ required: true, message: tp('propertyTypeRequired', 'Please select property type') }]}
            >
              <Select placeholder={tp('propertyTypePlaceholder', 'Select type')} size="large">
                {propertyTypes.map(type => (
                  <Option key={type} value={type}>{type}</Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
        </Row>

        <Form.Item
          name="listingPurpose"
          label="Listing Category (Rent / Buy / Share / Commercial)"
          initialValue="rent"
          rules={[{ required: true, message: 'Please select listing category' }]}
        >
          <Select placeholder="Select listing category" size="large">
            <Option value="rent">Apartment Lending (For Rent)</Option>
            <Option value="sale">Apartments and Houses Buying (For Sale)</Option>
            <Option value="share">Share Apartments</Option>
          </Select>
        </Form.Item>

        <Form.Item
          name="propertyOwnerCompany"
          label={tp('propertyOwnerCompany', 'Property Owner Company')}
          rules={[{ required: true, message: tp('propertyOwnerCompanyRequired', 'Please select property owner company') }]}
        >
          <Select placeholder={tp('propertyOwnerCompanyPlaceholder', 'Select Property Owner Company')} size="large">
            {['Seahome', 'Leopalace21', 'Apaman-shop', 'United', 'Eiburu', 'Village House', 'Other'].map((company) => (
              <Option key={company} value={company}>
                {tp(`ownerCompanies.${company}`, company)}
              </Option>
            ))}
          </Select>
        </Form.Item>

        <Form.Item noStyle shouldUpdate={(prev, cur) => prev.propertyOwnerCompany !== cur.propertyOwnerCompany}>
          {({ getFieldValue }) =>
            getFieldValue('propertyOwnerCompany') === 'Other' ? (
              <Form.Item
                name="customPropertyOwnerCompany"
                label="Custom Company / Owner Name"
                rules={[{ required: true, message: 'Please enter the company or owner name' }]}
              >
                <Input size="large" placeholder="Type company or owner name..." />
              </Form.Item>
            ) : null
          }
        </Form.Item>

        {!isForSale && (
          <Form.Item
            name="visaType"
            label={tp('visaTypesAccepted', 'Visa Types Accepted')}
            rules={[{ required: true, message: tp('visaTypesRequired', 'Please select at least one visa type') }]}
          >
            <Select
              mode="multiple"
              placeholder={tp('visaTypesPlaceholder', 'Select visa types')}
              size="large"
              style={{ width: '100%' }}
              optionLabelProp="label"
            >
              {visaTypes.map(type => (
                <Option key={type} value={type} label={tp(`visaTypes.${type}`, type)}>
                  {tp(`visaTypes.${type}`, type)}
                </Option>
              ))}
            </Select>
          </Form.Item>
        )}

        {isForSale ? (
          <Row gutter={16}>
            <Col xs={24} md={8}>
              <Form.Item
                name="rent"
                label={`Selling Price (${activeCurrencyCode})`}
                rules={[{ required: true, message: 'Please enter selling price' }]}
              >
                <InputNumber
                  min={0}
                  placeholder="0"
                  style={{ width: '100%' }}
                  size="large"
                  key={activeCurrencyPrefix}
                  formatter={value => `${activeCurrencyPrefix} ${value ?? ""}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                  parser={value => (value ? value.replace(/[^0-9.]/g, "") : "") as any}
                />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item
                name="initialCost"
                label={`Down Payment / Deposit (${activeCurrencyCode})`}
                rules={[{ required: false }]}
              >
                <InputNumber
                  min={0}
                  placeholder="0 (Optional)"
                  style={{ width: '100%' }}
                  size="large"
                  key={activeCurrencyPrefix}
                  formatter={value => `${activeCurrencyPrefix} ${value ?? ""}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                  parser={value => (value ? value.replace(/[^0-9.]/g, "") : "") as any}
                />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item
                name="maintenanceFee"
                label={`HOA / Maintenance Fee (${activeCurrencyCode})`}
                rules={[{ required: false }]}
              >
                <InputNumber
                  min={0}
                  placeholder="0 (Optional)"
                  style={{ width: '100%' }}
                  size="large"
                  key={activeCurrencyPrefix}
                  formatter={value => `${activeCurrencyPrefix} ${value ?? ""}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                  parser={value => (value ? value.replace(/[^0-9.]/g, "") : "") as any}
                />
              </Form.Item>
            </Col>
          </Row>
        ) : (
          <>
            <Row gutter={16}>
              <Col xs={24} md={12}>
                <Form.Item
                  name="initialCost"
                  label={`Initial Cost (${activeCurrencyCode})`}
                  rules={[{ required: true, message: tp('initialCostRequired', 'Please enter initial cost') }]}
                >
                  <InputNumber 
                    min={0} 
                    placeholder="0" 
                    style={{ width: '100%' }} 
                    size="large"
                    key={activeCurrencyPrefix}
                    formatter={value => `${activeCurrencyPrefix} ${value ?? ""}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                    parser={value => (value ? value.replace(/[^0-9.]/g, "") : "") as any}
                  />
                </Form.Item>
              </Col>
              <Col xs={24} md={12}>
                <Form.Item
                  name="rent"
                  label={`Rent (${activeCurrencyCode})`}
                  rules={[{ required: true, message: tp('rentRequired', 'Please enter rent amount') }]}
                >
                  <InputNumber 
                    min={0} 
                    placeholder="0" 
                    style={{ width: '100%' }} 
                    size="large"
                    key={activeCurrencyPrefix}
                    formatter={value => `${activeCurrencyPrefix} ${value ?? ""}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                    parser={value => (value ? value.replace(/[^0-9.]/g, "") : "") as any}
                  />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col xs={24} md={12}>
                <Form.Item
                  name="maintenanceFee"
                  label={`Maintenance Fee (${activeCurrencyCode})`}
                  rules={[{ required: false, message: tp('maintenanceFeeRequired', 'Please enter maintenance fee') }]}
                >
                  <InputNumber 
                    min={0} 
                    placeholder="0" 
                    style={{ width: '100%' }} 
                    size="large"
                    key={activeCurrencyPrefix}
                    formatter={value => `${activeCurrencyPrefix} ${value ?? ""}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                    parser={value => (value ? value.replace(/[^0-9.]/g, "") : "") as any}
                  />
                </Form.Item>
              </Col>
              <Col xs={24} md={12}>
                <Form.Item
                  name="keyMoney"
                  label={`Key Money (${activeCurrencyCode})`}
                  rules={[{ required: false, message: tp('keyMoneyRequired', 'Please enter key money amount') }]}
                >
                  <InputNumber 
                    min={0} 
                    placeholder="0" 
                    style={{ width: '100%' }} 
                    size="large"
                    key={activeCurrencyPrefix}
                    formatter={value => `${activeCurrencyPrefix} ${value ?? ""}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                    parser={value => (value ? value.replace(/[^0-9.]/g, "") : "") as any}
                  />
                </Form.Item>
              </Col>
            </Row>

            <Form.Item
              label={tp('rentDescription', 'Rent Description')}
              required
              rules={[
                {
                  validator: async (_, value) => {
                    const rentItems = propertyForm.getFieldValue('rentItems') || [];
                    if (!rentItems || rentItems.length === 0) {
                      throw new Error(tp('addAtLeastOneRentItem', 'Please add at least one rent item'));
                    }
                  }
                }
              ]}
            >
              <div style={{ marginBottom: 16 }}>
                <Text type="secondary" style={{ fontSize: '12px', marginBottom: 8, display: 'block' }}>
                  Add up to 10 items that are included in the rent with their prices
                </Text>
              </div>
              
              <Form.List name="rentItems">
                {(fields, { add, remove }) => (
                  <>
                    {fields.map(({ key, name, ...restField }) => (
                      <Row gutter={16} key={key} style={{ marginBottom: 16, alignItems: 'center' }}>
                        <Col xs={24} md={16}>
                          <Form.Item
                            {...restField}
                            name={[name, 'information']}
                            rules={[{ required: true, message: tp('enterInformation', 'Please enter information') }]}
                            style={{ marginBottom: 0 }}
                          >
                            <Input 
                              placeholder={tp('rentItemPlaceholder', 'e.g., Electricity, Water, Internet, etc.')}
                              size="large"
                            />
                          </Form.Item>
                        </Col>
                        <Col xs={24} md={6}>
                          <Form.Item
                            {...restField}
                            name={[name, 'price']}
                            rules={[{ required: true, message: tp('enterPrice', 'Please enter price') }]}
                            style={{ marginBottom: 0 }}
                          >
                            <InputNumber 
                              placeholder={`${activeCurrencyPrefix} 0`}
                              style={{ width: '100%' }} 
                              size="large"
                              key={activeCurrencyPrefix}
                    formatter={value => `${activeCurrencyPrefix} ${value ?? ""}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                              parser={(value: string | undefined) => value ? value.replace(/[^0-9.]/g, "") : ""}
                            />
                          </Form.Item>
                        </Col>
                        <Col xs={24} md={2}>
                          <Button 
                            type="text" 
                            danger 
                            icon={<MinusCircleOutlined />} 
                            onClick={() => remove(name)}
                            size="large"
                            style={{ marginTop: 4 }}
                          />
                        </Col>
                      </Row>
                    ))}
                    
                    {fields.length < 10 && (
                      <Form.Item>
                        <Button 
                          type="dashed" 
                          onClick={() => add()} 
                          block 
                          icon={<PlusOutlined />}
                          size="large"
                        >
                          {tp('addRentItem', 'Add Rent Item')}
                        </Button>
                      </Form.Item>
                    )}
                  </>
                )}
              </Form.List>
            </Form.Item>

            <Form.Item
              label={tp('initialCostDescription', 'Initial Cost Description')}
              required
              rules={[
                {
                  validator: async (_, value) => {
                    const initialCostItems = propertyForm.getFieldValue('initialCostItems') || [];
                    if (!initialCostItems || initialCostItems.length === 0) {
                      throw new Error(tp('addAtLeastOneInitialCostItem', 'Please add at least one initial cost item'));
                    }
                  }
                }
              ]}
            >
              <div style={{ marginBottom: 16 }}>
                <Text type="secondary" style={{ fontSize: '12px', marginBottom: 8, display: 'block' }}>
                  Add up to 10 items that are included in the initial cost with their prices
                </Text>
              </div>
              
              <Form.List name="initialCostItems">
                {(fields, { add, remove }) => (
                  <>
                    {fields.map(({ key, name, ...restField }) => (
                      <Row gutter={16} key={key} style={{ marginBottom: 16, alignItems: 'center' }}>
                        <Col xs={24} md={16}>
                          <Form.Item
                            {...restField}
                            name={[name, 'information']}
                            rules={[{ required: true, message: tp('enterInformation', 'Please enter information') }]}
                            style={{ marginBottom: 0 }}
                          >
                            <Input 
                              placeholder={tp('initialCostItemPlaceholder', 'e.g., Deposit, Key Money, Agency Fee, etc.')}
                              size="large"
                            />
                          </Form.Item>
                        </Col>
                        <Col xs={24} md={6}>
                          <Form.Item
                            {...restField}
                            name={[name, 'price']}
                            rules={[{ required: true, message: tp('enterPrice', 'Please enter price') }]}
                            style={{ marginBottom: 0 }}
                          >
                            <InputNumber 
                              placeholder={`${activeCurrencyPrefix} 0`}
                              style={{ width: '100%' }} 
                              size="large"
                              key={activeCurrencyPrefix}
                    formatter={value => `${activeCurrencyPrefix} ${value ?? ""}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                              parser={(value: string | undefined) => value ? value.replace(/[^0-9.]/g, "") : ""}
                            />
                          </Form.Item>
                        </Col>
                        <Col xs={24} md={2}>
                          <Button 
                            type="text" 
                            danger 
                            icon={<MinusCircleOutlined />} 
                            onClick={() => remove(name)}
                            size="large"
                            style={{ marginTop: 4 }}
                          />
                        </Col>
                      </Row>
                    ))}
                    
                    {fields.length < 10 && (
                      <Form.Item>
                        <Button 
                          type="dashed" 
                          onClick={() => add()} 
                          block 
                          icon={<PlusOutlined />}
                          size="large"
                        >
                          {tp('addInitialCostItem', 'Add Initial Cost Item')}
                        </Button>
                      </Form.Item>
                    )}
                  </>
                )}
              </Form.List>
            </Form.Item>
          </>
        )}

        {/* Listing Unit Mode Toggle: Single Unit vs Multiple Units (Building) */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
          <div style={{ fontSize: 13.5, fontWeight: 700, color: '#0b0b0b' }}>
            Unit Configuration
          </div>
          <div
            style={{
              display: 'inline-flex',
              padding: 4,
              borderRadius: 999,
              background: '#f4f4f5',
              border: '1px solid #e4e4e7',
              gap: 4,
            }}
          >
            <button
              type="button"
              onClick={() => {
                setUnitMode('single');
              }}
              style={{
                height: 34,
                padding: '0 16px',
                borderRadius: 999,
                border: 'none',
                cursor: 'pointer',
                fontSize: 12.5,
                fontWeight: 600,
                background: unitMode === 'single' ? '#0b0b0b' : 'transparent',
                color: unitMode === 'single' ? '#ffffff' : '#52525b',
                transition: 'all 0.2s ease',
              }}
            >
              Single Unit
            </button>
            <button
              type="button"
              onClick={() => {
                setUnitMode('multiple');
                const existingUnits = propertyForm.getFieldValue('units');
                if (!Array.isArray(existingUnits) || existingUnits.length === 0) {
                  propertyForm.setFieldsValue({
                    units: [
                      {
                        unitNumber: '',
                        layout: propertyForm.getFieldValue('layout') || '1K',
                        rent: propertyForm.getFieldValue('rent') || 0,
                        area: propertyForm.getFieldValue('area') || 0,
                        bedrooms: propertyForm.getFieldValue('bedrooms') || 1,
                        bathrooms: propertyForm.getFieldValue('bathrooms') || 1,
                        floor: '',
                        status: 'active',
                      },
                    ],
                  });
                }
              }}
              style={{
                height: 34,
                padding: '0 16px',
                borderRadius: 999,
                border: 'none',
                cursor: 'pointer',
                fontSize: 12.5,
                fontWeight: 600,
                background: unitMode === 'multiple' ? '#0b0b0b' : 'transparent',
                color: unitMode === 'multiple' ? '#ffffff' : '#52525b',
                transition: 'all 0.2s ease',
              }}
            >
              Multiple Units (Building)
            </button>
          </div>
        </div>

        {unitMode === 'single' && (
                 <Row gutter={16}>
           <Col xs={24} md={6}>
             <Form.Item
               name="layout"
               label={tp('layout', 'Layout')}
               rules={[{ required: true, message: tp('layoutRequired', 'Please select layout') }]}
             >
               <Select placeholder={tp('layoutPlaceholder', 'Select layout')} size="large">
                 {layoutTypes.map(layout => (
                   <Option key={layout} value={layout}>{layout}</Option>
                 ))}
               </Select>
             </Form.Item>
           </Col>
           <Col xs={24} md={6}>
             <Form.Item
               name="bedrooms"
               label={tp('bedrooms', 'Bedrooms')}
               rules={[{ required: true, message: tp('bedroomsRequired', 'Please enter number of bedrooms') }]}
             >
               <InputNumber 
                 min={0} 
                 max={20} 
                 placeholder="0" 
                 style={{ width: '100%' }} 
                 size="large"
               />
             </Form.Item>
           </Col>
           <Col xs={24} md={6}>
             <Form.Item
               name="bathrooms"
               label={tp('bathrooms', 'Bathrooms')}
               initialValue={1}
             >
               <InputNumber 
                 min={0} 
                 max={20} 
                 placeholder="1" 
                 style={{ width: '100%' }} 
                 size="large"
               />
             </Form.Item>
           </Col>
           
           <Col xs={24} md={6}>
             <Form.Item
               name="area"
               label={tp('areaSqm', 'Area (sqm)')}
               rules={[{ required: true, message: tp('areaRequired', 'Please enter area') }]}
             >
               <InputNumber 
                 min={1} 
                 placeholder="0" 
                 style={{ width: '100%' }} 
                 size="large"
               />
             </Form.Item>
           </Col>
         </Row>
        )}

         {/* Multiple Units / Rooms in Same Building */}
         {unitMode === 'multiple' && (
         <div
           style={{
             background: '#fafafa',
             border: '1px solid #e5e7eb',
             borderRadius: 16,
             padding: '16px 18px',
             marginBottom: 20,
           }}
         >
           <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, flexWrap: 'wrap', gap: 8 }}>
             <div>
               <div style={{ fontSize: 14, fontWeight: 700, color: '#0b0b0b' }}>
                 Multiple Units / Rooms in This Building (Optional)
               </div>
               <div style={{ fontSize: 12, color: '#6b7280' }}>
                 Add individual rooms with different room numbers, layouts, or prices under this same listing. Leave empty for a single-unit property.
               </div>
             </div>
           </div>

           <Form.List name="units">
             {(fields, { add, remove }) => (
               <>
                 {fields.map(({ key, name, ...restField }) => (
                   <div
                     key={key}
                     style={{
                       background: '#ffffff',
                       border: '1px solid #e5e7eb',
                       borderRadius: 12,
                       padding: '12px 12px 2px',
                       marginBottom: 10,
                     }}
                   >
                     <Row gutter={[10, 8]} align="middle">
                       <Col xs={12} sm={6} md={4}>
                         <Form.Item
                           {...restField}
                           name={[name, 'unitNumber']}
                           label="Unit / Room"
                           rules={[{ required: true, message: 'Required' }]}
                           style={{ marginBottom: 10 }}
                         >
                           <Input placeholder="e.g. 103" />
                         </Form.Item>
                       </Col>
                       <Col xs={12} sm={6} md={3}>
                         <Form.Item {...restField} name={[name, 'layout']} label="Layout" style={{ marginBottom: 10 }}>
                           <Input placeholder="1R / 1K" />
                         </Form.Item>
                       </Col>
                       <Col xs={12} sm={6} md={4}>
                         <Form.Item {...restField} name={[name, 'rent']} label="Price / Rent" style={{ marginBottom: 10 }}>
                           <InputNumber style={{ width: '100%' }} min={0} placeholder="34000" />
                         </Form.Item>
                       </Col>
                       <Col xs={12} sm={6} md={3}>
                         <Form.Item {...restField} name={[name, 'area']} label="Area (sqm)" style={{ marginBottom: 10 }}>
                           <InputNumber style={{ width: '100%' }} min={0} placeholder="18.5" />
                         </Form.Item>
                       </Col>
                       <Col xs={8} sm={4} md={2}>
                         <Form.Item {...restField} name={[name, 'bedrooms']} label="Beds" initialValue={1} style={{ marginBottom: 10 }}>
                           <InputNumber style={{ width: '100%' }} min={0} max={20} />
                         </Form.Item>
                       </Col>
                       <Col xs={8} sm={4} md={2}>
                         <Form.Item {...restField} name={[name, 'bathrooms']} label="Baths" initialValue={1} style={{ marginBottom: 10 }}>
                           <InputNumber style={{ width: '100%' }} min={0} max={20} />
                         </Form.Item>
                       </Col>
                       <Col xs={8} sm={4} md={2}>
                         <Form.Item {...restField} name={[name, 'floor']} label="Floor" style={{ marginBottom: 10 }}>
                           <Input placeholder="2F" />
                         </Form.Item>
                       </Col>
                       <Col xs={18} sm={8} md={3}>
                         <Form.Item {...restField} name={[name, 'status']} label="Status" initialValue="active" style={{ marginBottom: 10 }}>
                           <Select
                             options={[
                               { value: 'active', label: 'Available' },
                               { value: 'booking', label: 'Booking' },
                               { value: 'rented', label: 'Rented' },
                               { value: 'sold', label: 'Sold' },
                               { value: 'inactive', label: 'Inactive' },
                             ]}
                           />
                         </Form.Item>
                       </Col>
                       <Col xs={6} sm={4} md={1} style={{ textAlign: 'right', paddingTop: 14 }}>
                         <Button
                           type="text"
                           danger
                           onClick={() => remove(name)}
                           aria-label="Remove unit"
                         >
                           ×
                         </Button>
                       </Col>
                     </Row>
                   </div>
                 ))}
                 <Button
                   type="dashed"
                   onClick={() =>
                     add({
                       unitNumber: '',
                       layout: propertyForm.getFieldValue('layout') || '1K',
                       rent: propertyForm.getFieldValue('rent') || 0,
                       area: propertyForm.getFieldValue('area') || 0,
                       bedrooms: propertyForm.getFieldValue('bedrooms') || 1,
                       bathrooms: propertyForm.getFieldValue('bathrooms') || 1,
                       floor: '',
                       status: 'active',
                     })
                   }
                   icon={<PlusOutlined />}
                   style={{ borderRadius: 10, fontWeight: 600 }}
                 >
                   Add Unit / Room
                 </Button>
               </>
             )}
           </Form.List>
         </div>
         )}

                 <Row gutter={16}>
           <Col xs={24} md={12}>
             <Form.Item
               name="availableFrom"
               label={tp('availableFrom', 'Available From')}
               rules={[{ required: true, message: tp('availableFromRequired', 'Please select available date') }]}
             >
               <DatePicker
                 placeholder={tp('selectDate', 'Select date')}
                 style={{ width: '100%' }}
                 size="large"
                 disabledDate={(current) => !!current && current < dayjs().startOf('day')}
                 onChange={(date) => {
                   const end = propertyForm.getFieldValue('availableTo');
                   if (date && end && !end.isAfter(date, 'day')) {
                     propertyForm.setFieldsValue({ availableTo: null });
                   }
                 }}
               />
             </Form.Item>
           </Col>
           <Col xs={24} md={12}>
             <Form.Item noStyle shouldUpdate={(prev, cur) => prev.availableFrom !== cur.availableFrom}>
               {({ getFieldValue }) => {
                 const startDate = getFieldValue('availableFrom');
                 return (
                   <Form.Item
                     name="availableTo"
                     label={tp('availableToOptional', 'Available To (Optional)')}
                     rules={[
                       {
                         validator: (_, value) => {
                           if (!value || !startDate) return Promise.resolve();
                           if (value.isAfter(startDate, 'day')) return Promise.resolve();
                           return Promise.reject(new Error('End date must be after the start date'));
                         },
                       },
                     ]}
                   >
                     <DatePicker
                       placeholder={tp('selectDate', 'Select date')}
                       style={{ width: '100%' }}
                       size="large"
                       disabledDate={(current) => {
                         if (!current) return false;
                         if (startDate) {
                           return !current.isAfter(startDate, 'day');
                         }
                         return current < dayjs().startOf('day');
                       }}
                     />
                   </Form.Item>
                 );
               }}
             </Form.Item>
           </Col>
         </Row>

                 <Form.Item
           name="address"
           label={tp('propertyAddress', 'Property Address')}
           rules={[{ required: true, message: tp('propertyAddressRequired', 'Please enter property address') }]}
         >
           <Input 
              placeholder={tp('propertyAddressPlaceholder', 'Enter property address')} 
              size="large"
            />
         </Form.Item>

        {/* Postal Code field removed */}

                                   <Form.Item
            name="googleMapsUrl"
            label={tp('googleMapsUrl', 'Google Maps URL')}
            rules={[
              { required: true, message: tp('googleMapsUrlRequired', 'Please enter Google Maps URL') },
              { type: 'url', message: tp('validUrlRequired', 'Please enter a valid URL') }
            ]}
          >
              <Input 
                placeholder={tp('googleMapsPlaceholder', 'https://maps.google.com/...')} 
                size="large"
                onBlur={async (e) => {
                  const url = e.target.value;
                  if (url && (url.includes('maps.google.com') || url.includes('google.com/maps') || url.includes('maps.app.goo.gl') || url.includes('goo.gl/maps'))) {
                    await handleGoogleMapsUrlChange(url);
                  }
                }}
                onPressEnter={async (e) => {
                  const url = (e.target as HTMLInputElement).value;
                  if (url && (url.includes('maps.google.com') || url.includes('google.com/maps') || url.includes('maps.app.goo.gl') || url.includes('goo.gl/maps'))) {
                    await handleGoogleMapsUrlChange(url);
                  }
                }}
              />
          </Form.Item>

        <Form.Item label={tp('nearbyStations', 'Nearby Stations')}>
          <div style={{ marginBottom: 16 }}>
            <Text type="secondary">
              {tp('stationsHint', 'Add up to 4 nearby train stations with walking distance (in minutes)')}
            </Text>
          </div>
          
          {stations.map((station, index) => (
            <Card 
              key={index} 
              size="small" 
              style={{ marginBottom: 12 }}
              extra={
                <Button 
                  type="text" 
                  danger 
                  size="small"
                  onClick={() => handleRemoveStation(index)}
                >{tp('remove', 'Remove')}</Button>
              }
            >
              <Row gutter={16}>
                <Col xs={24} md={12}>
                  <Form.Item
                    label={t('requestPanel.stationName')}
                    style={{ marginBottom: 8 }}
                  >
                    <Input
                      placeholder={t('requestPanel.stationNameExample')}
                      value={station.name}
                      onChange={(e) => handleStationChange(index, 'name', e.target.value)}
                      size="large"
                    />
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item
                    label={t('requestPanel.trainLineOptional')}
                    style={{ marginBottom: 8 }}
                  >
                    <Input
                      placeholder={t('requestPanel.trainLinePlaceholder')}
                      value={station.line}
                      onChange={(e) => handleStationChange(index, 'line', e.target.value)}
                      size="large"
                    />
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col xs={24} md={12}>
                  <Form.Item
                    label={t('requestPanel.distanceKm')}
                    style={{ marginBottom: 8 }}
                  >
                    <InputNumber
                      placeholder={t('requestPanel.distancePlaceholder')}
                      min={0}
                      step={0.1}
                      value={station.distance}
                      onChange={(value) => handleStationChange(index, 'distance', value || 0)}
                      style={{ width: '100%' }}
                      size="large"
                      addonAfter={t('requestPanel.km')}
                    />
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item
                    label={t('requestPanel.walkingTimeMinutes')}
                    style={{ marginBottom: 8 }}
                  >
                    <InputNumber
                      placeholder={t('requestPanel.walkingTimePlaceholder')}
                      min={0}
                      max={120}
                      value={station.walkingTime}
                      onChange={(value) => handleStationChange(index, 'walkingTime', value || 0)}
                      style={{ width: '100%' }}
                      size="large"
                      addonAfter={t('requestPanel.min')}
                    />
                  </Form.Item>
                </Col>
              </Row>
            </Card>
          ))}
          
          {stations.length < 4 && (
            <Button 
              type="dashed" 
              onClick={handleAddStation}
              icon={<PlusOutlined />}
              style={{ width: '100%', marginTop: 8 }}
            >
              {t('requestPanel.addStation')}
            </Button>
          )}
        </Form.Item>

        {/* Creative Monochrome Amenities Studio Panel */}
        <div className="pl-section-panel">
          <div className="pl-section-header">
            <div>
              <div className="pl-section-title">{tp('amenities', 'Amenities & Features')}</div>
              <div className="pl-section-sub">Select included amenities or add custom ones below</div>
            </div>
            <span className="pl-count-badge">{selectedAmenities.length} selected</span>
          </div>

          <Form.Item name="amenities" style={{ marginBottom: 12 }}>
            <div className="pl-amenity-grid">
              {amenities.map((amenity) => {
                const isActive = selectedAmenities.includes(amenity);
                return (
                  <button
                    key={amenity}
                    type="button"
                    className={`pl-amenity-pill ${isActive ? 'active' : ''}`}
                    onClick={() => toggleAmenity(amenity)}
                  >
                    <span className="pl-amenity-check">{isActive ? '✓' : '+'}</span>
                    <span>{tp(`amenitiesList.${amenity}`, amenity)}</span>
                  </button>
                );
              })}
              {customAmenities.map((amenity) => (
                <button
                  key={`custom-${amenity}`}
                  type="button"
                  className="pl-amenity-pill active"
                  onClick={() => handleRemoveCustomAmenity(amenity)}
                  title="Click to remove"
                >
                  <span className="pl-amenity-check">✓</span>
                  <span>{amenity}</span>
                  <span style={{ marginLeft: 4, opacity: 0.7 }}>×</span>
                </button>
              ))}
            </div>
          </Form.Item>

          <div className="pl-custom-amenity-row">
            <Input
              value={customAmenityInput}
              onChange={(e) => setCustomAmenityInput(e.target.value)}
              onPressEnter={(e) => {
                e.preventDefault();
                handleAddCustomAmenity();
              }}
              placeholder="Other amenity — type and add (e.g. Rooftop Terrace, Sauna, EV Charger)"
              size="middle"
            />
            <Button type="primary" htmlType="button" icon={<PlusOutlined />} onClick={handleAddCustomAmenity}>
              Add Other
            </Button>
          </div>
        </div>

        {/* Side-by-Side Additional Details & Property Photos */}
        <Row gutter={16} style={{ marginBottom: 16 }}>
          <Col xs={24} lg={11}>
            <div className="pl-section-panel" style={{ height: '100%', marginBottom: 0 }}>
              <div className="pl-section-header">
                <div>
                  <div className="pl-section-title">{tp('additionalDetailsOptional', 'Additional Details (Optional)')}</div>
                  <div className="pl-section-sub">Special features, nearby attractions, or house rules</div>
                </div>
              </div>
              <Form.Item
                name="additionalDetails"
                style={{ marginBottom: 0 }}
              >
                <TextArea
                  rows={5}
                  placeholder={tp('additionalDetailsPlaceholder', 'Enter any additional details about the property, such as special features, nearby attractions, building rules, etc.')}
                  showCount
                  maxLength={2000}
                />
              </Form.Item>
            </div>
          </Col>

          <Col xs={24} lg={13}>
            <div className="pl-section-panel" style={{ height: '100%', marginBottom: 0 }}>
              <div className="pl-section-header">
                <div>
                  <div className="pl-section-title">{tp('propertyImages', 'Property Photos')}</div>
                  <div className="pl-section-sub">JPG, PNG, GIF • Max 4.9MB per photo</div>
                </div>
                <span className="pl-count-badge">{imageFileList.length} / 5</span>
              </div>
              <Form.Item
                name="images"
                style={{ marginBottom: 0 }}
                rules={[
                  {
                    validator: (_, value) => {
                      if (!imageFileList || imageFileList.length === 0) {
                        return Promise.reject(new Error(tp('imagesRequired', 'Please upload at least one property image')));
                      }
                      if (imageFileList.length > 5) {
                        return Promise.reject(new Error('Maximum 5 images allowed'));
                      }
                      return Promise.resolve();
                    }
                  }
                ]}
              >
                <Upload
                  listType="picture-card"
                  fileList={imageFileList}
                  itemRender={(originNode, file, fileList, { remove, download }) => (
              <div style={{ position: 'relative', width: '100%', height: '100%' }}>
                <img
                  src={file.url || file.thumbUrl}
                  alt={file.name}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    borderRadius: '6px'
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    top: '4px',
                    right: '4px',
                    background: 'rgba(0,0,0,0.6)',
                    borderRadius: '50%',
                    width: '20px',
                    height: '20px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    color: 'white',
                    fontSize: '12px'
                  }}
                  onClick={() => remove()}
                >
                  ×
                </div>
              </div>
            )}
            beforeUpload={(file) => {
              const isImage = file.type.startsWith('image/');
              if (!isImage) {
                message.error(tp('onlyImageFiles', 'You can only upload image files!'));
                return Upload.LIST_IGNORE;
              }
              
              // Strict file size check: 4.9MB to account for any encoding overhead
              const maxSizeMB = 4.9;
              const fileSizeMB = file.size / 1024 / 1024;
              if (fileSizeMB > maxSizeMB) {
                message.error(tp('imageTooLargeNamed', 'Image "{{name}}" is too large ({{size}}MB). Maximum size is {{max}}MB per image. Please compress or resize the image.').replace('{{name}}', file.name).replace('{{size}}', fileSizeMB.toFixed(2)).replace('{{max}}', String(maxSizeMB)));
                return Upload.LIST_IGNORE;
              }
              
              if (imageFileList.length >= 5) {
                message.warning('Maximum 5 images allowed. Only the first 5 will be saved.');
                return Upload.LIST_IGNORE;
              }
              
              return false; // Prevent auto upload; onChange manages imageFileList cleanly
            }}
            onChange={(info) => {
              const { fileList } = info;
              
              // Process each file to ensure proper preview
              const processedFileList = fileList.map(file => {
                if (file.originFileObj && !file.url) {
                  return {
                    ...file,
                    url: URL.createObjectURL(file.originFileObj),
                    thumbUrl: URL.createObjectURL(file.originFileObj)
                  };
                }
                return file;
              });
              
              // Limit to 5 images
              const limitedFileList = processedFileList.slice(0, 5);
              setImageFileList(limitedFileList);
              
              if (fileList.length > 5) {
                message.warning('Maximum 5 images allowed. Only the first 5 will be saved.');
              }
            }}
            onRemove={(file) => {
              // Clean up object URLs before removing
              if (file.url && file.url.startsWith('blob:')) {
                URL.revokeObjectURL(file.url);
              }
              if (file.thumbUrl && file.thumbUrl.startsWith('blob:')) {
                URL.revokeObjectURL(file.thumbUrl);
              }
              setImageFileList(prev => prev.filter(img => img.uid !== file.uid));
            }}
            multiple
            accept="image/*"
            maxCount={5}
          >
            {imageFileList.length < 5 && (
              <div>
                <PlusOutlined />
                <div style={{ marginTop: 8 }}>{tp('upload', 'Upload')}</div>
                <div style={{ fontSize: '12px', color: '#999', marginTop: 4 }}>
                  Max 5 images
                </div>
              </div>
            )}
          </Upload>
          <div style={{ marginTop: 8, fontSize: '12px', color: '#666' }}>
            Upload up to 5 high-quality images of your property. Supported formats: JPG, PNG, GIF. Max file size: 4.9MB per image.
          </div>
          {imageFileList.length > 0 && (
            <div style={{ marginTop: 8, fontSize: '12px', color: '#111827', fontWeight: 500 }}>
              {tp('imagesUploaded', '{{count}} image(s) uploaded successfully').replace('{{count}}', String(imageFileList.length))}
            </div>
          )}
        </Form.Item>
            </div>
          </Col>
        </Row>

                 <Row gutter={16}>
          <Col xs={24} md={12}>
            <Form.Item
              name="contactEmail"
              label={tp('contactEmail', 'Contact Email')}
              rules={[
                { required: true, message: tp('contactEmailRequired', 'Please enter contact email') },
                { type: 'email', message: tp('emailInvalid', 'Please enter a valid email') }
              ]}
            >
              <Input 
                placeholder={companyEmail || user?.email || tp('contactEmailPlaceholder', 'Contact email will be auto-filled')} 
                size="large" 
                disabled 
              />
            </Form.Item>
          </Col>
        </Row>

         {/* Only show agent selection for admin users */}
         {user?.role === 'admin' && (
           <>
             <Form.Item
               name="agentId"
               label={tp('selectAgent', 'Select Agent')}
               rules={[{ required: true, message: tp('selectAgentRequired', 'Please select an agent') }]}
             >
               <Select
                 placeholder={tp('selectAgentPlaceholder', 'Select an agent')}
                 size="large"
                 loading={loadingAgents}
                 onChange={handleAgentChange}
                 showSearch
                 filterOption={(input, option) =>
                   (option?.children as unknown as string)?.toLowerCase().includes(input.toLowerCase())
                 }
               >
                 {agents.map(agent => (
                   <Option key={agent._id} value={agent._id}>
                     {agent.name} ({agent.email})
                   </Option>
                 ))}
               </Select>
             </Form.Item>

             <Form.Item
               name="agentName"
               label={tp('agentName', 'Agent Name')}
               rules={[{ required: true, message: tp('agentNameRequired', 'Please enter agent name') }]}
             >
               <Input placeholder={tp('agentNamePlaceholder', 'Agent name will be auto-filled')} size="large" disabled />
             </Form.Item>
           </>
         )}
         
         {/* For company users and sub-agents, show a read-only field indicating the company */}
         {isCompanyOrSubAgent && (
           <Form.Item
             label={tp('company', 'Company')}
           >
             <Input 
               value={(user?.role as string) === 'company_agent' ? (companyName || tp('yourCompany', 'Your Company')) : (user?.name || tp('yourCompany', 'Your Company'))} 
               size="large" 
               disabled 
               style={{ backgroundColor: '#f5f5f5' }}
             />
           </Form.Item>
         )}

        {/* Interactive Map Pin & Coordinates */}
        <div
          style={{
            marginBottom: 20,
            padding: 16,
            borderRadius: 14,
            background: '#fafafa',
            border: '1px solid #eceef2',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
            <span style={{ fontSize: 13.5, fontWeight: 600, color: '#111827', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <EnvironmentOutlined /> Interactive Map Pin &amp; Coordinates
            </span>
            <Button size="small" icon={<EnvironmentOutlined />} onClick={handleUseCurrentLocation}>
              Use Current Location
            </Button>
          </div>
          <Row gutter={12} style={{ marginBottom: 12 }}>
            <Col xs={24} sm={12}>
              <div style={{ fontSize: 12, fontWeight: 500, color: '#525252', marginBottom: 4 }}>Latitude</div>
              <Input
                type="number"
                step="any"
                value={manualCoordinates?.latitude ?? 35.6762}
                onChange={(e) => {
                  const lat = parseFloat(e.target.value);
                  if (!Number.isNaN(lat)) {
                    setManualCoordinates((prev) => ({ latitude: lat, longitude: prev?.longitude ?? 139.6503 }));
                  }
                }}
              />
            </Col>
            <Col xs={24} sm={12}>
              <div style={{ fontSize: 12, fontWeight: 500, color: '#525252', marginBottom: 4 }}>Longitude</div>
              <Input
                type="number"
                step="any"
                value={manualCoordinates?.longitude ?? 139.6503}
                onChange={(e) => {
                  const lng = parseFloat(e.target.value);
                  if (!Number.isNaN(lng)) {
                    setManualCoordinates((prev) => ({ latitude: prev?.latitude ?? 35.6762, longitude: lng }));
                  }
                }}
              />
            </Col>
          </Row>
          <div style={{ height: 260, borderRadius: 12, overflow: 'hidden', border: '1px solid #e5e7eb', background: '#f4f5f7' }}>
            <iframe
              title="Property location map"
              width="100%"
              height="100%"
              style={{ border: 0, display: 'block', width: '100%', height: '100%' }}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              src={`https://maps.google.com/maps?q=${manualCoordinates?.latitude ?? 35.6762},${manualCoordinates?.longitude ?? 139.6503}&z=15&output=embed`}
            />
          </div>
        </div>

        <Form.Item>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, paddingTop: 12, borderTop: '1px solid #f1f2f4' }}>
            <Space wrap>
              <Button htmlType="button" icon={<SaveOutlined />} onClick={handleSaveDraft}>
                Save Draft
              </Button>
              <Button htmlType="button" icon={<EyeOutlined />} onClick={() => { setPreviewActiveImageIdx(0); setPreviewModalOpen(true); }}>
                Preview Listing
              </Button>
              {lastAutoSavedAt && (
                <span style={{ fontSize: 12, color: '#6b7280', display: 'inline-flex', alignItems: 'center', gap: 6, marginLeft: 4 }}>
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#111827', display: 'inline-block' }} />
                  Auto-synced at {lastAutoSavedAt}
                </span>
              )}
            </Space>
            <Space wrap>
              <Button onClick={() => navigate(-1)} size="large">
                {tp('back', 'Back')}
              </Button>
              <Button type="primary" htmlType="submit" size="large">
                {tp('reviewAndSubmit', 'Review & Submit')}
              </Button>
            </Space>
          </div>
        </Form.Item>
      </Form>
    </Card>
    );
  };

  const renderReviewStep = () => {
    const vals: any = { ...(propertyForm.getFieldsValue(true) || {}), ...(propertyFormData || {}) };
    const countryObj = INTERNATIONAL_COUNTRIES.find((c) => c.code === selectedCountryCode);
    const countryDisplay = selectedCountryCode === 'OTHER'
      ? (customCountry.trim() || 'Other')
      : (countryObj ? `${countryObj.flag} ${countryObj.name}` : selectedCountryCode);
    const currencyPrefix = effectiveCurrency === 'JPY' ? '¥' : `${effectiveCurrency} `;
    const visaList: string[] = Array.isArray(vals.visaType) ? vals.visaType : [];
    const initialItems: RentItem[] = Array.isArray(vals.initialCostItems) ? vals.initialCostItems.filter((i: any) => i && i.information) : [];
    const rentItemsList: RentItem[] = Array.isArray(vals.rentItems) ? vals.rentItems.filter((i: any) => i && i.information) : [];
    const roomList: string[] = Array.isArray(vals.roomNumbers) ? vals.roomNumbers.filter(Boolean) : [];
    const allAmenities = Array.from(new Set([...(Array.isArray(vals.amenities) ? vals.amenities : []), ...selectedAmenities, ...customAmenities]));
    const reviewImages = imageFileList
      .map((file) => {
        if (file.url) return file.url;
        if (file.thumbUrl) return file.thumbUrl;
        if (file.originFileObj) {
          const objUrl = URL.createObjectURL(file.originFileObj);
          file.url = objUrl;
          file.thumbUrl = objUrl;
          return objUrl;
        }
        return '';
      })
      .filter(Boolean);
    const activeReviewIdx = previewActiveImageIdx < reviewImages.length ? previewActiveImageIdx : 0;
    const formattedAvailableFrom = vals.availableFrom
      ? (typeof vals.availableFrom === 'string' ? dayjs(vals.availableFrom).format('YYYY-MM-DD') : vals.availableFrom.format('YYYY-MM-DD'))
      : '—';
    const formattedAvailableTo = vals.availableTo
      ? (typeof vals.availableTo === 'string' ? dayjs(vals.availableTo).format('YYYY-MM-DD') : vals.availableTo.format('YYYY-MM-DD'))
      : '—';
    const fullAddress = [vals.address, vals.city, vals.prefecture].filter(Boolean).join(', ') || '—';

    return (
      <Card style={{ marginBottom: 24 }}>
        {/* Ready Banner */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
            padding: '14px 18px',
            borderRadius: 14,
            background: '#fafafa',
            border: '1px solid #eceef2',
            marginBottom: 20,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <CheckCircleOutlined style={{ fontSize: 20, color: '#111827' }} />
            <div>
              <div style={{ fontSize: 14.5, fontWeight: 700, color: '#111827' }}>
                {tp('readyToPublish', 'Ready to Publish')}
              </div>
              <div style={{ fontSize: 12.5, color: '#6b7280' }}>
                {tp('readyToPublishDesc', 'Review all property details, photos, and map location below before publishing.')}
              </div>
            </div>
          </div>
          <span className="pl-count-badge">{reviewImages.length} / 5 photos ready</span>
        </div>

        {/* Full Photo Gallery */}
        {reviewImages.length > 0 && (
          <div style={{ marginBottom: 20 }}>
            <div style={{ width: '100%', height: 340, borderRadius: 16, overflow: 'hidden', border: '1px solid #eceef2', background: '#f4f5f7', marginBottom: 10 }}>
              <img
                src={reviewImages[activeReviewIdx]}
                alt={`Property photo ${activeReviewIdx + 1}`}
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              />
            </div>
            {reviewImages.length > 1 && (
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {reviewImages.map((src, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setPreviewActiveImageIdx(idx)}
                    style={{
                      width: 96,
                      height: 68,
                      padding: 0,
                      borderRadius: 10,
                      overflow: 'hidden',
                      border: idx === activeReviewIdx ? '2px solid #111827' : '1px solid #e5e7eb',
                      cursor: 'pointer',
                      background: '#f4f5f7',
                    }}
                  >
                    <img src={src} alt={`Thumb ${idx + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Title & Price Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16, paddingBottom: 18, marginBottom: 18, borderBottom: '1px solid #eceef2' }}>
          <div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
              <span style={{ padding: '4px 12px', borderRadius: 999, background: '#111827', color: '#ffffff', fontSize: 11.5, fontWeight: 600 }}>
                {vals.propertyType || 'Property'}
              </span>
              {vals.layout && (
                <span style={{ padding: '4px 12px', borderRadius: 999, background: '#f4f5f7', color: '#111827', border: '1px solid #e5e7eb', fontSize: 11.5, fontWeight: 600 }}>
                  {vals.layout}
                </span>
              )}
              <span style={{ padding: '4px 12px', borderRadius: 999, background: '#f4f5f7', color: '#374151', border: '1px solid #e5e7eb', fontSize: 11.5, fontWeight: 500 }}>
                {countryDisplay}
              </span>
            </div>
            <div style={{ fontSize: 24, fontWeight: 700, color: '#111827', lineHeight: 1.25 }}>
              {vals.title || 'Untitled Property'}
            </div>
            <div style={{ fontSize: 13.5, color: '#6b7280', marginTop: 4 }}>
              {fullAddress}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 26, fontWeight: 800, color: '#111827' }}>
              {currencyPrefix}{Number(vals.rent || 0).toLocaleString()}
            </div>
            <div style={{ fontSize: 12.5, color: '#6b7280' }}>per month ({effectiveCurrency})</div>
          </div>
        </div>

        {/* 2-Column Complete Details */}
        <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
          <Col xs={24} lg={12}>
            <div className="pl-section-panel" style={{ height: '100%', marginBottom: 0 }}>
              <div className="pl-section-title" style={{ marginBottom: 12 }}>Key Specifications</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px 16px', fontSize: 13.5 }}>
                <div><span style={{ color: '#6b7280' }}>Property Type:</span> <strong>{vals.propertyType || '—'}</strong></div>
                <div><span style={{ color: '#6b7280' }}>Layout:</span> <strong>{vals.layout || '—'}</strong></div>
                <div><span style={{ color: '#6b7280' }}>Bedrooms:</span> <strong>{vals.bedrooms ?? '—'}</strong></div>
                <div><span style={{ color: '#6b7280' }}>Area:</span> <strong>{vals.area ? `${vals.area} sqm` : '—'}</strong></div>
                <div><span style={{ color: '#6b7280' }}>Available From:</span> <strong>{formattedAvailableFrom}</strong></div>
                <div><span style={{ color: '#6b7280' }}>Available To:</span> <strong>{formattedAvailableTo}</strong></div>
                <div><span style={{ color: '#6b7280' }}>Company / Owner:</span> <strong>{vals.propertyOwnerCompany || user?.name || '—'}</strong></div>
                <div><span style={{ color: '#6b7280' }}>Contact Email:</span> <strong>{vals.contactEmail || user?.email || '—'}</strong></div>
                {roomList.length > 0 && (
                  <div style={{ gridColumn: '1 / -1' }}>
                    <span style={{ color: '#6b7280' }}>Room Numbers:</span>{' '}
                    <strong>{roomList.join(', ')}</strong>
                  </div>
                )}
                {visaList.length > 0 && (
                  <div style={{ gridColumn: '1 / -1' }}>
                    <span style={{ color: '#6b7280' }}>Visa Types Accepted:</span>{' '}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
                      {visaList.map((visa, idx) => (
                        <span key={idx} style={{ padding: '3px 10px', borderRadius: 999, background: '#ffffff', border: '1px solid #e5e7eb', fontSize: 12, fontWeight: 500 }}>
                          {visa}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </Col>

          <Col xs={24} lg={12}>
            <div className="pl-section-panel" style={{ height: '100%', marginBottom: 0 }}>
              <div className="pl-section-title" style={{ marginBottom: 12 }}>Cost Breakdown ({effectiveCurrency})</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13.5 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#6b7280' }}>Monthly Rent</span>
                  <strong>{currencyPrefix}{Number(vals.rent || 0).toLocaleString()}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#6b7280' }}>Initial Cost / Deposit</span>
                  <strong>{currencyPrefix}{Number(vals.initialCost || 0).toLocaleString()}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#6b7280' }}>Maintenance Fee</span>
                  <strong>{currencyPrefix}{Number(vals.maintenanceFee || 0).toLocaleString()}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#6b7280' }}>Key Money</span>
                  <strong>{currencyPrefix}{Number(vals.keyMoney || 0).toLocaleString()}</strong>
                </div>

                {initialItems.length > 0 && (
                  <div style={{ marginTop: 8, paddingTop: 8, borderTop: '1px solid #e5e7eb' }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 6 }}>Initial Cost Items</div>
                    {initialItems.map((item, idx) => (
                      <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, padding: '2px 0' }}>
                        <span>{item.information}</span>
                        <strong>{currencyPrefix}{Number(item.price || 0).toLocaleString()}</strong>
                      </div>
                    ))}
                  </div>
                )}

                {rentItemsList.length > 0 && (
                  <div style={{ marginTop: 8, paddingTop: 8, borderTop: '1px solid #e5e7eb' }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 6 }}>Rent Items</div>
                    {rentItemsList.map((item, idx) => (
                      <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, padding: '2px 0' }}>
                        <span>{item.information}</span>
                        <strong>{currencyPrefix}{Number(item.price || 0).toLocaleString()}</strong>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </Col>
        </Row>

        {/* Amenities, Stations & Additional Details */}
        <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
          <Col xs={24} lg={12}>
            <div className="pl-section-panel" style={{ height: '100%', marginBottom: 0 }}>
              <div className="pl-section-title" style={{ marginBottom: 10 }}>Amenities &amp; Features ({allAmenities.length})</div>
              {allAmenities.length > 0 ? (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {allAmenities.map((item) => (
                    <span key={item} style={{ padding: '4px 11px', borderRadius: 999, background: '#18181b', color: '#ffffff', fontSize: 12, fontWeight: 500 }}>
                      ✓ {item}
                    </span>
                  ))}
                </div>
              ) : (
                <div style={{ fontSize: 13, color: '#6b7280' }}>No amenities selected</div>
              )}

              {stations.filter((s) => s.name).length > 0 && (
                <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid #e5e7eb' }}>
                  <div className="pl-section-title" style={{ marginBottom: 8 }}>Nearby Stations</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13 }}>
                    {stations.filter((s) => s.name).map((s, idx) => (
                      <div key={idx} style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span><strong>{s.name}</strong>{s.line ? ` (${s.line})` : ''}</span>
                        <span style={{ color: '#6b7280' }}>
                          {s.walkingTime ? `${s.walkingTime} min walk` : ''}{s.distance ? ` • ${s.distance} km` : ''}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </Col>

          <Col xs={24} lg={12}>
            <div className="pl-section-panel" style={{ height: '100%', marginBottom: 0 }}>
              <div className="pl-section-title" style={{ marginBottom: 8 }}>Description &amp; Additional Details</div>
              <div style={{ fontSize: 13, color: '#374151', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                {vals.additionalDetails || vals.description || 'No additional details provided.'}
              </div>
            </div>
          </Col>
        </Row>

        {/* Full-Width Location & Embedded Map */}
        <div className="pl-section-panel" style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
            <div>
              <div className="pl-section-title">Location &amp; Map</div>
              <div style={{ fontSize: 12.5, color: '#6b7280', marginTop: 2 }}>
                {fullAddress} • Coordinates: {manualCoordinates?.latitude ?? 35.6762}, {manualCoordinates?.longitude ?? 139.6503}
              </div>
            </div>
            {vals.googleMapsUrl && (
              <a href={vals.googleMapsUrl} target="_blank" rel="noopener noreferrer" style={{ fontSize: 12.5, fontWeight: 600, color: '#111827', textDecoration: 'underline' }}>
                Open in Google Maps ↗
              </a>
            )}
          </div>
          <div style={{ height: 260, borderRadius: 12, overflow: 'hidden', border: '1px solid #e5e7eb', background: '#f4f5f7' }}>
            <iframe
              title="Review location map"
              width="100%"
              height="100%"
              style={{ border: 0, display: 'block' }}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              src={`https://maps.google.com/maps?q=${manualCoordinates?.latitude ?? 35.6762},${manualCoordinates?.longitude ?? 139.6503}&z=15&output=embed`}
            />
          </div>
        </div>

        {/* Bottom Action Bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, paddingTop: 14, borderTop: '1px solid #eceef2' }}>
          <Button
            onClick={() => {
              const targetStep = (skipCompanyRegistration || canCreateProperty) ? 0 : 1;
              setCurrentStep(targetStep);
              if (propertyFormData) {
                requestAnimationFrame(() => {
                  propertyForm.setFieldsValue(propertyFormData);
                });
              }
            }}
            size="large"
          >
            ← {tp('back', 'Back to Edit')}
          </Button>
          <Button
            type="primary"
            size="large"
            loading={uploading}
            onClick={handleFinalSubmit}
          >
            {uploading ? tp('publishing', 'Publishing...') : tp('publishProperty', 'Publish Property')}
          </Button>
        </div>
      </Card>
    );
  };

  // Show login prompt if not authenticated
  if (!isAuthenticated) {
    return (
      <Layout className="property-listing-monochrome" style={{ minHeight: '100vh', background: '#f4f5f7' }}>
        <Content style={{ padding: '24px' }}>
          <div style={{ maxWidth: 600, margin: '0 auto', textAlign: 'center' }}>
            <Card>
              <Title level={2} style={{ color: '#1890ff', marginBottom: 16 }}>
                Authentication Required
              </Title>
              <Paragraph>
                {tp('loginRequiredListing', 'You need to be logged in to create property listings. Please log in with a company or admin account.')}
              </Paragraph>
              <Alert
                message={tp('loginInstructions', 'Login Instructions')}
                description={tp('loginInstructionsDesc', 'Open your browser console (F12) and run the login script to authenticate with test credentials.')}
                type="info"
                showIcon
                style={{ marginBottom: 16 }}
              />
              <Button 
                type="primary" 
                size="large"
                onClick={() => {
                  // Copy login script to clipboard
                  const script = "// Copy and paste this in your browser console:\n" +
"async function testLogin() {\n" +
"  try {\n" +
"    const response = await fetch('" + API_BASE_URL + "/auth/login', {\n" +
"      method: 'POST',\n" +
"      headers: { 'Content-Type': 'application/json' },\n" +
"      body: JSON.stringify({\n" +
"        email: 'company@test.com',\n" +
"        password: 'password123'\n" +
"      })\n" +
"    });\n" +
"    const data = await response.json();\n" +
"    if (data.success && data.token) {\n" +
"      localStorage.setItem('seahome_token', data.token);\n" +
"      localStorage.setItem('seahome_user', JSON.stringify({\n" +
"        id: '688b3cbd0067788a46dfbf20',\n" +
"        name: 'Test Company',\n" +
"        email: 'company@test.com',\n" +
"        role: 'company'\n" +
"      }));\n" +
"      window.location.reload();\n" +
"    }\n" +
"  } catch (error) {\n" +
"    console.error('Login error:', error);\n" +
"  }\n" +
"}\n" +
"testLogin();";
                  navigator.clipboard.writeText(script);
                  message.success(tp('loginInstructionsDesc', 'Open your browser console (F12) and run the login script to authenticate with test credentials.'));
                }}
              >
                Copy Login Script
              </Button>
            </Card>
          </div>
        </Content>
      </Layout>
    );
  }

  return (
    <React.Fragment>
      <Layout className="property-listing-monochrome" style={{ minHeight: '100vh', background: '#f4f5f7' }}>
      <Content style={{ padding: '0' }}>
        <div style={{ maxWidth: '100%', margin: '0 auto' }} key={i18n.language}>
          {/* Top Navigation Bar */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 20,
              flexWrap: 'wrap',
              gap: 10,
            }}
          >
            <Button onClick={() => navigate(-1)} style={{ borderRadius: 999, padding: '0 16px', height: 36 }}>
              ← Back to Dashboard
            </Button>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <div className="notranslate" style={{ display: 'inline-flex', alignItems: 'center', background: '#ffffff', padding: 3, borderRadius: 999, border: '1px solid #eceef2' }}>
                <button
                  type="button"
                  onClick={() => switchSiteLanguage('en')}
                  style={{
                    height: 26,
                    padding: '0 10px',
                    borderRadius: 999,
                    border: 'none',
                    background: !i18n.language?.startsWith('ja') ? '#111827' : 'transparent',
                    color: !i18n.language?.startsWith('ja') ? '#ffffff' : '#6b7280',
                    fontSize: 11.5,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => switchSiteLanguage('ja')}
                  style={{
                    height: 26,
                    padding: '0 10px',
                    borderRadius: 999,
                    border: 'none',
                    background: i18n.language?.startsWith('ja') ? '#111827' : 'transparent',
                    color: i18n.language?.startsWith('ja') ? '#ffffff' : '#6b7280',
                    fontSize: 11.5,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  日本語
                </button>
              </div>
              {isAuthenticated && (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '6px 14px',
                  borderRadius: 999,
                  background: '#ffffff',
                  border: '1px solid #eceef2',
                  fontSize: 12.5,
                  fontWeight: 500,
                  color: '#111827',
                }}
              >
                <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#111827', display: 'inline-block' }} />
                {user?.name || 'Company'} • {(user?.role || 'company').toUpperCase()}
              </span>
              )}
            </div>
          </div>

          {/* Editorial Monochrome Hero Header */}
          <div
            style={{
              background: '#ffffff',
              border: '1px solid #eceef2',
              borderRadius: 18,
              padding: '24px 28px',
              marginBottom: 20,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 16,
            }}
          >
            <div>
              <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#6b7280', marginBottom: 6 }}>
                PROPERTY LISTING STUDIO
              </div>
              <Title level={2} style={{ color: '#111827', margin: 0, fontSize: 24, fontWeight: 700, letterSpacing: '-0.02em' }}>
                {(skipCompanyRegistration || canCreateProperty) ? tp('titleApartment', 'List Your Property') : tp('title', 'List Your Property on SeaHome Net')}
              </Title>
              <Text style={{ color: '#6b7280', fontSize: 13.5, display: 'block', marginTop: 4 }}>
                {(skipCompanyRegistration || canCreateProperty)
                  ? tp('subtitleApartment', 'Complete the details below to publish your residence worldwide')
                  : tp('subtitle', 'Join property owners on SeaHomeNet and reach verified tenants')
                }
              </Text>
            </div>

            {/* Sleek Pill Stepper */}
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: '#f4f5f7', padding: 5, borderRadius: 999, border: '1px solid #eceef2' }}>
              {steps.map((step, idx) => {
                const isActive = idx === currentStep;
                const isDone = idx < currentStep;
                return (
                  <div
                    key={idx}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 7,
                      padding: '6px 14px',
                      borderRadius: 999,
                      background: isActive ? '#111827' : isDone ? '#ffffff' : 'transparent',
                      color: isActive ? '#ffffff' : isDone ? '#111827' : '#6b7280',
                      fontSize: 12.5,
                      fontWeight: isActive || isDone ? 600 : 500,
                      transition: 'all 0.18s ease',
                    }}
                  >
                    <span
                      style={{
                        width: 18,
                        height: 18,
                        borderRadius: '50%',
                        background: isActive ? 'rgba(255,255,255,0.2)' : isDone ? '#111827' : '#e5e7eb',
                        color: isActive || isDone ? '#ffffff' : '#6b7280',
                        fontSize: 11,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {isDone ? '✓' : idx + 1}
                    </span>
                    <span>{step.title}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {currentStep === 0 && !(skipCompanyRegistration || canCreateProperty) && (
            <div key="company-form">
              {renderCompanyForm()}
            </div>
          )}
          {currentStep === 1 && !(skipCompanyRegistration || canCreateProperty) && (
            <div key="property-form">
              {renderPropertyForm()}
            </div>
          )}
          {currentStep === 2 && !(skipCompanyRegistration || canCreateProperty) && (
            <div key="review-step">
              {renderReviewStep()}
            </div>
          )}
          {currentStep === 0 && (skipCompanyRegistration || canCreateProperty) && (
            <div key="property-form-skip">
              {renderPropertyForm()}
            </div>
          )}
          {currentStep === 1 && (skipCompanyRegistration || canCreateProperty) && (
            <div key="review-step-skip">
              {renderReviewStep()}
            </div>
          )}

          <Modal
            title={tp('successTitle', 'Success!')}
            open={successModalVisible}
            footer={null}
            closable={false}
            centered
          >
            <div style={{ textAlign: 'center' }}>
              <CheckCircleOutlined style={{ fontSize: 64, color: '#52c41a', marginBottom: 16 }} />
              <Title level={3}>{tp('listedSuccessfully', 'Property Listed Successfully!')}</Title>
              <Paragraph>
                {(skipCompanyRegistration || canCreateProperty)
                  ? tp('publishedOnly', 'Your property has been published on SeaHome Net.')
                  : tp('publishedWithAccount', "Your property has been published on SeaHome Net. We've created a company account for you.")
                }
              </Paragraph>
              <Progress percent={100} status="success" />
              <Paragraph>
                {(skipCompanyRegistration || canCreateProperty)
                  ? tp('redirectingApartments', 'Redirecting to apartments dashboard...')
                  : tp('redirectingCompany', 'Redirecting to your company dashboard...')
                }
              </Paragraph>
            </div>
          </Modal>

          {/* Manual Coordinate Input Modal */}
          <Modal
            title={tp('coordsModalTitle', 'Enter Coordinates Manually')}
            open={showManualCoordinateInput}
            onCancel={() => setShowManualCoordinateInput(false)}
            onOk={() => {
              if (manualCoordinates) {
                setShowManualCoordinateInput(false);
                // Retry the form submission with manual coordinates
                handleFinalSubmit();
              } else {
                message.error(tp('enterValidCoordinates', 'Please enter valid coordinates'));
              }
            }}
            okText={tp('useTheseCoordinates', 'Use These Coordinates')}
            cancelText={tp('cancel', 'Cancel')}
            centered
          >
            <div style={{ padding: '20px 0' }}>
              <Paragraph>
                Could not automatically extract coordinates from the Google Maps URL. 
                Please enter the coordinates manually:
              </Paragraph>
              
              <Row gutter={16}>
                <Col span={12}>
                  <div style={{ marginBottom: '8px' }}>
                    <Text strong>{tp('latitude', 'Latitude')}</Text>
                  </div>
                  <Input
                    placeholder={tp('latitudePlaceholder', 'e.g., 40.7128')}
                    type="number"
                    step="any"
                    value={manualCoordinates?.latitude || ''}
                    onChange={(e) => {
                      const lat = parseFloat(e.target.value);
                      setManualCoordinates(prev => ({
                        latitude: lat,
                        longitude: prev?.longitude || 0
                      }));
                    }}
                  />
                </Col>
                <Col span={12}>
                  <div style={{ marginBottom: '8px' }}>
                    <Text strong>{tp('longitude', 'Longitude')}</Text>
                  </div>
                  <Input
                    placeholder={tp('longitudePlaceholder', 'e.g., -74.0060')}
                    type="number"
                    step="any"
                    value={manualCoordinates?.longitude || ''}
                    onChange={(e) => {
                      const lng = parseFloat(e.target.value);
                      setManualCoordinates(prev => ({
                        latitude: prev?.latitude || 0,
                        longitude: lng
                      }));
                    }}
                  />
                </Col>
              </Row>
              
              <div style={{ marginTop: '16px', padding: '12px', background: '#f5f5f5', borderRadius: '6px' }}>
                <Text type="secondary" style={{ fontSize: '12px' }}>
                  💡 <strong>{tp('coordsHowTo', 'How to get coordinates:')}</strong><br/>
                  {tp('coordsStep1', '1. Open Google Maps and search for your property location')}<br/>
                  {tp('coordsStep2', '2. Right-click on the exact location and select "What\'s here?"')}<br/>
                  {tp('coordsStep3', '3. Copy the coordinates that appear in the search box')}
                </Text>
              </div>
            </div>
          </Modal>
          {/* Full Listing Preview Modal */}
          <Modal
            wrapClassName="sol-modal"
            title={
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingRight: 48 }}>
                <span style={{ fontSize: 16, fontWeight: 700, color: '#111827' }}>Full Listing Preview</span>
                <span style={{ fontSize: 12, fontWeight: 500, color: '#6b7280' }}>
                  {imageFileList.length} photo{imageFileList.length === 1 ? '' : 's'} attached
                </span>
              </div>
            }
            open={previewModalOpen}
            onCancel={() => setPreviewModalOpen(false)}
            footer={null}
            centered
            width={1020}
          >
            {(() => {
              const vals = propertyForm.getFieldsValue(true) || {};
              const countryObj = INTERNATIONAL_COUNTRIES.find((c) => c.code === selectedCountryCode);
              const countryDisplay = selectedCountryCode === 'OTHER'
                ? (customCountry.trim() || 'Other')
                : (countryObj ? `${countryObj.flag} ${countryObj.name}` : selectedCountryCode);
              const currencyPrefix = effectiveCurrency === 'JPY' ? '¥' : `${effectiveCurrency} `;
              const allAmenities = Array.from(new Set([...(vals.amenities || []), ...selectedAmenities, ...customAmenities]));
              const previewImages = imageFileList
                .map((f) => f.url || f.thumbUrl || (f.originFileObj ? URL.createObjectURL(f.originFileObj) : ''))
                .filter(Boolean);
              const safeIdx = previewActiveImageIdx < previewImages.length ? previewActiveImageIdx : 0;
              const formattedAvailableFrom = vals.availableFrom
                ? (typeof vals.availableFrom === 'string'
                    ? dayjs(vals.availableFrom).format('YYYY-MM-DD')
                    : vals.availableFrom.format('YYYY-MM-DD'))
                : '—';
              const formattedAvailableTo = vals.availableTo
                ? (typeof vals.availableTo === 'string'
                    ? dayjs(vals.availableTo).format('YYYY-MM-DD')
                    : vals.availableTo.format('YYYY-MM-DD'))
                : '—';
              const fullLocation = [vals.address, vals.city, vals.prefecture].filter(Boolean).join(', ') || '—';

              return (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                  {/* Photo Gallery */}
                  {previewImages.length > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      <div style={{ width: '100%', height: 320, borderRadius: 14, overflow: 'hidden', border: '1px solid #eceef2', background: '#f4f5f7' }}>
                        <img
                          src={previewImages[safeIdx]}
                          alt={`Property preview ${safeIdx + 1}`}
                          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                        />
                      </div>
                      {previewImages.length > 1 && (
                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                          {previewImages.map((src, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => setPreviewActiveImageIdx(idx)}
                              style={{
                                width: 84,
                                height: 60,
                                padding: 0,
                                borderRadius: 10,
                                overflow: 'hidden',
                                border: idx === safeIdx ? '2px solid #111827' : '1px solid #e5e7eb',
                                cursor: 'pointer',
                                background: '#f4f5f7',
                              }}
                            >
                              <img src={src} alt={`Thumb ${idx + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div style={{ padding: '24px 16px', borderRadius: 14, border: '1px dashed #d1d5db', background: '#fafafa', textAlign: 'center', color: '#6b7280', fontSize: 13 }}>
                      No property photos uploaded yet (add up to 5 photos in Property Photos).
                    </div>
                  )}

                  {/* Header Title + Price */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12, paddingBottom: 14, borderBottom: '1px solid #eceef2' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
                        <span style={{ padding: '3px 10px', borderRadius: 999, background: '#111827', color: '#ffffff', fontSize: 11.5, fontWeight: 600 }}>
                          {vals.propertyType || 'Property'}
                        </span>
                        {vals.layout && (
                          <span style={{ padding: '3px 10px', borderRadius: 999, background: '#f4f5f7', color: '#111827', border: '1px solid #e5e7eb', fontSize: 11.5, fontWeight: 600 }}>
                            {vals.layout}
                          </span>
                        )}
                        <span style={{ padding: '3px 10px', borderRadius: 999, background: '#f4f5f7', color: '#374151', border: '1px solid #e5e7eb', fontSize: 11.5, fontWeight: 500 }}>
                          {countryDisplay}
                        </span>
                      </div>
                      <div style={{ fontSize: 22, fontWeight: 700, color: '#111827', lineHeight: 1.25 }}>
                        {vals.title || 'Untitled Property'}
                      </div>
                      <div style={{ fontSize: 13, color: '#6b7280', marginTop: 4 }}>
                        {fullLocation}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: 24, fontWeight: 800, color: '#111827' }}>
                        {currencyPrefix}{Number(vals.rent || 0).toLocaleString()}
                      </div>
                      <div style={{ fontSize: 12, color: '#6b7280' }}>per month ({effectiveCurrency})</div>
                    </div>
                  </div>

                  {/* Two-Column Complete Details */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: 16 }}>
                    {/* Left Column: Specs, Pricing Breakdown, Description */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                      <div style={{ background: '#fafafa', border: '1px solid #eceef2', borderRadius: 12, padding: 14 }}>
                        <div style={{ fontSize: 13, fontWeight: 700, color: '#111827', marginBottom: 10 }}>Key Specifications</div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 14px', fontSize: 13 }}>
                          <div><span style={{ color: '#6b7280' }}>Bedrooms:</span> <strong>{vals.bedrooms ?? '—'}</strong></div>
                          <div><span style={{ color: '#6b7280' }}>Area:</span> <strong>{vals.area ? `${vals.area} sqm` : '—'}</strong></div>
                          <div><span style={{ color: '#6b7280' }}>Layout:</span> <strong>{vals.layout || '—'}</strong></div>
                          <div><span style={{ color: '#6b7280' }}>Currency:</span> <strong>{effectiveCurrency}</strong></div>
                          <div><span style={{ color: '#6b7280' }}>Available From:</span> <strong>{formattedAvailableFrom}</strong></div>
                          <div><span style={{ color: '#6b7280' }}>Available To:</span> <strong>{formattedAvailableTo}</strong></div>
                          {Array.isArray(vals.roomNumbers) && vals.roomNumbers.filter(Boolean).length > 0 && (
                            <div style={{ gridColumn: '1 / -1' }}>
                              <span style={{ color: '#6b7280' }}>Room Numbers:</span>{' '}
                              <strong>{vals.roomNumbers.filter(Boolean).join(', ')}</strong>
                            </div>
                          )}
                          {Array.isArray(vals.visaType) && vals.visaType.length > 0 && (
                            <div style={{ gridColumn: '1 / -1' }}>
                              <span style={{ color: '#6b7280' }}>Visa Types:</span>{' '}
                              <strong>{vals.visaType.join(', ')}</strong>
                            </div>
                          )}
                        </div>
                      </div>

                      <div style={{ background: '#fafafa', border: '1px solid #eceef2', borderRadius: 12, padding: 14 }}>
                        <div style={{ fontSize: 13, fontWeight: 700, color: '#111827', marginBottom: 10 }}>Cost Breakdown</div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span style={{ color: '#6b7280' }}>Monthly Rent</span>
                            <strong>{currencyPrefix}{Number(vals.rent || 0).toLocaleString()}</strong>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span style={{ color: '#6b7280' }}>Initial Cost / Deposit</span>
                            <strong>{currencyPrefix}{Number(vals.initialCost || 0).toLocaleString()}</strong>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span style={{ color: '#6b7280' }}>Maintenance Fee</span>
                            <strong>{currencyPrefix}{Number(vals.maintenanceFee || 0).toLocaleString()}</strong>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span style={{ color: '#6b7280' }}>Key Money</span>
                            <strong>{currencyPrefix}{Number(vals.keyMoney || 0).toLocaleString()}</strong>
                          </div>
                          {Array.isArray(vals.rentItems) && vals.rentItems.length > 0 && (
                            <div style={{ marginTop: 6, paddingTop: 6, borderTop: '1px solid #e5e7eb' }}>
                              <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 4 }}>Rent Items</div>
                              {vals.rentItems.map((it: any, idx: number) => (
                                <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
                                  <span>{it?.information || 'Item'}</span>
                                  <strong>{currencyPrefix}{Number(it?.price || 0).toLocaleString()}</strong>
                                </div>
                              ))}
                            </div>
                          )}
                          {Array.isArray(vals.initialCostItems) && vals.initialCostItems.length > 0 && (
                            <div style={{ marginTop: 6, paddingTop: 6, borderTop: '1px solid #e5e7eb' }}>
                              <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 4 }}>Initial Cost Items</div>
                              {vals.initialCostItems.map((it: any, idx: number) => (
                                <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
                                  <span>{it?.information || 'Item'}</span>
                                  <strong>{currencyPrefix}{Number(it?.price || 0).toLocaleString()}</strong>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      {(vals.description || vals.additionalDetails) && (
                        <div style={{ background: '#fafafa', border: '1px solid #eceef2', borderRadius: 12, padding: 14 }}>
                          <div style={{ fontSize: 13, fontWeight: 700, color: '#111827', marginBottom: 6 }}>Description &amp; Notes</div>
                          {vals.description && (
                            <div style={{ fontSize: 13, color: '#374151', lineHeight: 1.55, marginBottom: vals.additionalDetails ? 8 : 0 }}>
                              {vals.description}
                            </div>
                          )}
                          {vals.additionalDetails && (
                            <div style={{ fontSize: 12.5, color: '#4b5563', lineHeight: 1.55, whiteSpace: 'pre-wrap' }}>
                              {vals.additionalDetails}
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Right Column: Amenities, Stations, Contact & Map */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                      <div style={{ background: '#fafafa', border: '1px solid #eceef2', borderRadius: 12, padding: 14 }}>
                        <div style={{ fontSize: 13, fontWeight: 700, color: '#111827', marginBottom: 8 }}>
                          Amenities ({allAmenities.length})
                        </div>
                        {allAmenities.length > 0 ? (
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                            {allAmenities.map((item) => (
                              <span
                                key={item}
                                style={{
                                  padding: '4px 10px',
                                  borderRadius: 999,
                                  background: '#18181b',
                                  color: '#ffffff',
                                  fontSize: 12,
                                  fontWeight: 500,
                                }}
                              >
                                ✓ {item}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <div style={{ fontSize: 12.5, color: '#6b7280' }}>No amenities selected</div>
                        )}
                      </div>

                      {stations.length > 0 && (
                        <div style={{ background: '#fafafa', border: '1px solid #eceef2', borderRadius: 12, padding: 14 }}>
                          <div style={{ fontSize: 13, fontWeight: 700, color: '#111827', marginBottom: 8 }}>Nearby Stations</div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12.5 }}>
                            {stations.map((s, idx) => (
                              <div key={idx} style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span><strong>{s.name || 'Station'}</strong>{s.line ? ` (${s.line})` : ''}</span>
                                <span style={{ color: '#6b7280' }}>
                                  {s.walkingTime ? `${s.walkingTime} min walk` : ''}{s.distance ? ` • ${s.distance} km` : ''}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <div style={{ background: '#fafafa', border: '1px solid #eceef2', borderRadius: 12, padding: 14 }}>
                        <div style={{ fontSize: 13, fontWeight: 700, color: '#111827', marginBottom: 8 }}>Location &amp; Contact</div>
                        <div style={{ fontSize: 12.5, color: '#374151', display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 10 }}>
                          <div><strong>Company / Owner:</strong> {user?.name || '—'}</div>
                          <div><strong>Contact Email:</strong> {vals.contactEmail || user?.email || '—'}</div>
                          <div><strong>Coordinates:</strong> {manualCoordinates?.latitude ?? 35.6762}, {manualCoordinates?.longitude ?? 139.6503}</div>
                        </div>
                        <div style={{ height: 170, borderRadius: 10, overflow: 'hidden', border: '1px solid #e5e7eb' }}>
                          <iframe
                            title="Preview map"
                            width="100%"
                            height="100%"
                            style={{ border: 0, display: 'block' }}
                            loading="lazy"
                            src={`https://maps.google.com/maps?q=${manualCoordinates?.latitude ?? 35.6762},${manualCoordinates?.longitude ?? 139.6503}&z=15&output=embed`}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}
          </Modal>
        </div>
      </Content>
      </Layout>
    </React.Fragment>
  );
};

export default PropertyListingPage; 