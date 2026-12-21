import React, { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Button, Card, Modal, Pagination, Space, Tag, message } from 'antd';
import { useTranslation } from 'react-i18next';
import {
  SearchOutlined,
  UploadOutlined,
  DeleteOutlined,
  HomeOutlined,
  CloseOutlined,
  EyeOutlined,
  SaveOutlined,
  DownOutlined,
  UpOutlined,
  EnvironmentOutlined,
} from '@ant-design/icons';
import apartmentService, {
  Apartment,
  ApartmentData,
  ApartmentUpdateData,
} from '../../services/apartmentService';
import frontendMailService from '../../services/frontendMailService';
import {
  INTERNATIONAL_COUNTRIES,
  ISO_CURRENCIES,
  MEASUREMENT_UNITS,
  PROPERTY_TYPES,
  getCountryConfig,
} from '../../config/countries';

type ListingFormValues = Omit<ApartmentData, 'images'>;

const emptyListing: ListingFormValues = {
  title: '',
  type: 'apartment',
  description: '',
  rent: 0,
  area: 0,
  layout: '',
  bedrooms: 0,
  availableFrom: '',
  propertyAddress: '',
  furnished: false,
  visaFriendly: false,
  petFriendly: false,
  noGuarantor: false,
  location: '',
};

const statusLabels: Record<Apartment['status'], string> = {
  applied: 'Awaiting review',
  active: 'Active',
  booking: 'Booking',
  inactive: 'Inactive',
  draft: 'Draft',
  rejected: 'Rejected',
  sold: 'Booked / Sold',
};

const statusColors: Record<Apartment['status'], string> = {
  applied: 'gold',
  active: 'green',
  booking: 'orange',
  inactive: 'default',
  draft: 'default',
  rejected: 'red',
  sold: 'blue',
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  height: 40,
  padding: '0 12px',
  borderRadius: 10,
  border: '1px solid #E5E5E5',
  background: '#FFFFFF',
  color: '#171717',
  fontSize: 13.5,
  outline: 'none',
  boxSizing: 'border-box',
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: 13,
  fontWeight: 500,
  color: '#171717',
  marginBottom: 6,
};

const sectionHeadingStyle: React.CSSProperties = {
  fontSize: 14,
  fontWeight: 600,
  color: '#171717',
  margin: '0 0 12px',
  paddingBottom: 8,
  borderBottom: '1px solid #F0F0F2',
};

const DRAFT_STORAGE_KEY = 'seahome_global_property_draft';
const MAX_PROPERTY_IMAGES = 5;

const COUNTRY_DEFAULT_COORDS: Record<string, { lat: number; lng: number }> = {
  JP: { lat: 35.6762, lng: 139.6503 },
  LK: { lat: 6.9271, lng: 79.8612 },
  US: { lat: 40.7128, lng: -74.006 },
  GB: { lat: 51.5074, lng: -0.1278 },
  AE: { lat: 25.2048, lng: 55.2708 },
  AU: { lat: -33.8688, lng: 151.2093 },
  CA: { lat: 43.6532, lng: -79.3832 },
  SG: { lat: 1.3521, lng: 103.8198 },
};

const UserPropertiesSection: React.FC = () => {
  const { t } = useTranslation();
  const user = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('seahome_user') || 'null');
    } catch {
      return null;
    }
  }, []);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [apartments, setApartments] = useState<Apartment[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [mutationError, setMutationError] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingApartment, setEditingApartment] = useState<Apartment | null>(null);
  const [viewingApartment, setViewingApartment] = useState<Apartment | null>(null);
  const [formValues, setFormValues] = useState<ListingFormValues>(emptyListing);
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [saving, setSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [purposeFilter, setPurposeFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const PAGE_SIZE = 6;

  // Global Quick Listing State
  const [listingPurpose, setListingPurpose] = useState<'rent' | 'sale' | 'share' | 'commercial' | 'short_stay'>('rent');
  const [countryCode, setCountryCode] = useState<string>('JP');
  const [currency, setCurrency] = useState<string>('JPY');
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'weekly' | 'yearly' | 'nightly'>('monthly');
  const [areaUnit, setAreaUnit] = useState<string>('sqm');
  const [region, setRegion] = useState<string>('');
  const [postalCode, setPostalCode] = useState<string>('');
  const [bathrooms, setBathrooms] = useState<number>(1);
  const [maxGuests, setMaxGuests] = useState<number>(2);
  const [additionalOpen, setAdditionalOpen] = useState<boolean>(true);
  const [previewOpen, setPreviewOpen] = useState<boolean>(false);
  const [nearestStation, setNearestStation] = useState<string>('');
  const [roadAccess, setRoadAccess] = useState<string>('');
  const [deposit, setDeposit] = useState<string>('');
  const [keyMoney, setKeyMoney] = useState<string>('');
  const [maintenanceFee, setMaintenanceFee] = useState<string>('');
  const [additionalDetails, setAdditionalDetails] = useState<string>('');
  const [rentItems, setRentItems] = useState<Array<{ information: string; price: number }>>([]);
  const [initialCostItems, setInitialCostItems] = useState<Array<{ information: string; price: number }>>([]);
  const [latitude, setLatitude] = useState<number>(35.6762);
  const [longitude, setLongitude] = useState<number>(139.6503);
  const [savedDraftMeta, setSavedDraftMeta] = useState<{ title?: string; savedAt?: string } | null>(null);

  const userDraftKey = `${DRAFT_STORAGE_KEY}_${(user?.email || 'default').toLowerCase()}`;

  useEffect(() => {
    try {
      const raw = localStorage.getItem(userDraftKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        setSavedDraftMeta({ title: parsed?.formValues?.title || 'Untitled Draft', savedAt: parsed?.savedAt });
      }
    } catch {
      setSavedDraftMeta(null);
    }
  }, [userDraftKey]);

  const countryConfig = useMemo(() => getCountryConfig(countryCode), [countryCode]);
  const selectedTypeMeta = useMemo(
    () => PROPERTY_TYPES.find((p) => p.value === formValues.type) || PROPERTY_TYPES[0],
    [formValues.type]
  );
  const isLand = selectedTypeMeta.category === 'land';
  const isCommercial = selectedTypeMeta.category === 'commercial' || selectedTypeMeta.category === 'warehouse';

  const text = (key: string, fallback: string) =>
    t(`userDashboard.propertyListings.${key}`, fallback);

  const previewUrls = useMemo(
    () =>
      selectedImages.map((file) => {
        try {
          return typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function'
            ? URL.createObjectURL(file)
            : '';
        } catch {
          return '';
        }
      }),
    [selectedImages]
  );

  useEffect(() => {
    return () => {
      previewUrls.forEach((url) => {
        if (url && typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
          URL.revokeObjectURL(url);
        }
      });
    };
  }, [previewUrls]);

  const loadApartments = async () => {
    setLoading(true);
    setLoadError('');
    try {
      const response = await apartmentService.getMyLentApartments();
      if (!response?.success || !Array.isArray(response.data)) {
        throw new Error('Invalid apartment response');
      }
      setApartments(response.data);
    } catch (error) {
      console.error('Unable to load user apartments:', error);
      setLoadError(text('loadError', 'Properties could not be loaded'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadApartments();
  }, []);

  const filteredApartments = useMemo(() => {
    return apartments.filter((apt) => {
      const matchesStatus = statusFilter === 'all' || apt.status === statusFilter;
      const matchesType =
        typeFilter === 'all' || String(apt.type || '').toLowerCase() === typeFilter.toLowerCase();
      const matchesPurpose =
        purposeFilter === 'all' || (apt.listingPurpose || 'rent') === purposeFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        apt.title.toLowerCase().includes(q) ||
        apt.location.toLowerCase().includes(q) ||
        apt.propertyAddress.toLowerCase().includes(q) ||
        (apt.region || '').toLowerCase().includes(q) ||
        (apt.postalCode || '').toLowerCase().includes(q);
      return matchesStatus && matchesType && matchesPurpose && matchesSearch;
    });
  }, [apartments, searchQuery, statusFilter, typeFilter, purposeFilter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, typeFilter, purposeFilter]);

  const paginatedApartments = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredApartments.slice(start, start + PAGE_SIZE);
  }, [filteredApartments, currentPage]);

  const handleCountryChange = (newCode: string) => {
    setCountryCode(newCode);
    const cfg = getCountryConfig(newCode);
    setCurrency(cfg.currency);
    setAreaUnit(cfg.defaultUnit);
    const coords = COUNTRY_DEFAULT_COORDS[newCode];
    if (coords) {
      setLatitude(coords.lat);
      setLongitude(coords.lng);
    }
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      message.warning('Geolocation is not supported by your browser');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLatitude(Number(pos.coords.latitude.toFixed(6)));
        setLongitude(Number(pos.coords.longitude.toFixed(6)));
        message.success('Map pin updated to your current location');
      },
      () => {
        message.warning('Unable to read current location. You can enter coordinates manually.');
      }
    );
  };

  const openCreateForm = () => {
    setEditingApartment(null);
    setFormValues(emptyListing);
    setSelectedImages([]);
    setExistingImages([]);
    setDeposit('');
    setKeyMoney('');
    setMaintenanceFee('');
    setAdditionalDetails('');
    setRentItems([]);
    setInitialCostItems([]);
    setMutationError('');
    setFormOpen(true);
  };

  const openEditForm = (apartment: Apartment) => {
    setEditingApartment(apartment);
    setFormValues({
      ...emptyListing,
      title: apartment.title,
      type: apartment.type,
      description: apartment.description,
      rent: apartment.rent,
      area: apartment.area,
      layout: apartment.layout,
      bedrooms: apartment.bedrooms,
      availableFrom: apartment.availableFrom,
      propertyAddress: apartment.propertyAddress,
      furnished: apartment.furnished,
      visaFriendly: apartment.visaFriendly,
      petFriendly: apartment.petFriendly,
      noGuarantor: apartment.noGuarantor,
      location: apartment.location,
    });
    setExistingImages(apartment.images || []);
    setSelectedImages([]);
    if (apartment.listingPurpose) setListingPurpose(apartment.listingPurpose as any);
    if (apartment.countryCode) setCountryCode(apartment.countryCode);
    if (apartment.currency) setCurrency(apartment.currency);
    if (apartment.billingPeriod) setBillingPeriod(apartment.billingPeriod as any);
    if (apartment.areaUnit) setAreaUnit(apartment.areaUnit);
    setRegion(apartment.region || '');
    setPostalCode(apartment.postalCode || '');
    if (typeof apartment.bathrooms === 'number') setBathrooms(apartment.bathrooms);
    if (typeof apartment.maxGuests === 'number') setMaxGuests(apartment.maxGuests);
    if (typeof apartment.latitude === 'number') setLatitude(apartment.latitude);
    if (typeof apartment.longitude === 'number') setLongitude(apartment.longitude);
    setNearestStation(apartment.nearestStation || '');
    setRoadAccess(apartment.roadAccess || '');
    setDeposit(apartment.deposit ? String(apartment.deposit) : '');
    setKeyMoney(apartment.keyMoney ? String(apartment.keyMoney) : '');
    setMaintenanceFee(apartment.maintenanceFee ? String(apartment.maintenanceFee) : '');
    setAdditionalDetails(apartment.additionalDetails || '');
    setRentItems(Array.isArray(apartment.rentItems) ? apartment.rentItems : []);
    setInitialCostItems(Array.isArray(apartment.initialCostItems) ? apartment.initialCostItems : []);
    setMutationError('');
    setFormOpen(true);
  };

  const setField = <K extends keyof ListingFormValues>(
    key: K,
    value: ListingFormValues[K]
  ) => {
    setFormValues((current) => ({ ...current, [key]: value }));
  };

  const handleImageFiles = (files: File[]) => {
    const existingCount = editingApartment ? existingImages.length : 0;
    const combined = [...selectedImages, ...files];
    if (existingCount + combined.length > MAX_PROPERTY_IMAGES) {
      setMutationError(text('imageLimit', `A property can have no more than ${MAX_PROPERTY_IMAGES} images`));
      return;
    }
    setMutationError('');
    setSelectedImages(combined);
  };

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.currentTarget.files ?? []);
    if (files.length === 0) return;
    handleImageFiles(files);
    event.currentTarget.value = '';
  };

  const removeSelectedImage = (index: number) => {
    setSelectedImages((prev) => prev.filter((_, i) => i !== index));
  };

  const removeExistingImage = (index: number) => {
    setExistingImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSaveDraft = () => {
    try {
      const payload = {
        listingPurpose,
        countryCode,
        currency,
        billingPeriod,
        areaUnit,
        region,
        postalCode,
        bathrooms,
        maxGuests,
        latitude,
        longitude,
        nearestStation,
        roadAccess,
        formValues,
        savedAt: new Date().toISOString(),
      };
      localStorage.setItem(userDraftKey, JSON.stringify(payload));
      setSavedDraftMeta({ title: formValues.title || 'Untitled Draft', savedAt: payload.savedAt });
      message.success('Draft saved! You can resume editing anytime.');
    } catch {
      message.error('Unable to save draft');
    }
  };

  const handleResumeDraft = () => {
    try {
      const raw = localStorage.getItem(userDraftKey);
      if (!raw) return;
      const d = JSON.parse(raw);
      if (d.listingPurpose) setListingPurpose(d.listingPurpose);
      if (d.countryCode) setCountryCode(d.countryCode);
      if (d.currency) setCurrency(d.currency);
      if (d.billingPeriod) setBillingPeriod(d.billingPeriod);
      if (d.areaUnit) setAreaUnit(d.areaUnit);
      if (d.region !== undefined) setRegion(d.region);
      if (d.postalCode !== undefined) setPostalCode(d.postalCode);
      if (d.bathrooms !== undefined) setBathrooms(d.bathrooms);
      if (d.maxGuests !== undefined) setMaxGuests(d.maxGuests);
      if (d.latitude !== undefined) setLatitude(d.latitude);
      if (d.longitude !== undefined) setLongitude(d.longitude);
      if (d.nearestStation !== undefined) setNearestStation(d.nearestStation);
      if (d.roadAccess !== undefined) setRoadAccess(d.roadAccess);
      if (d.formValues) setFormValues({ ...emptyListing, ...d.formValues });
      setEditingApartment(null);
      setFormOpen(true);
      message.info('Draft restored');
    } catch {
      message.error('Could not load saved draft');
    }
  };

  const handleDiscardDraft = () => {
    localStorage.removeItem(userDraftKey);
    setSavedDraftMeta(null);
    message.info('Draft discarded');
  };

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMutationError('');
    const currentImageCount = editingApartment ? existingImages.length : 0;
    if (selectedImages.length + currentImageCount > MAX_PROPERTY_IMAGES) {
      setMutationError(text('imageLimit', `A property can have no more than ${MAX_PROPERTY_IMAGES} images`));
      return;
    }
    if (selectedImages.length + currentImageCount === 0) {
      setMutationError(text('imageRequired', 'Upload at least one property image'));
      return;
    }

    setSaving(true);
    try {
      const normalizedValues: ListingFormValues = {
        ...formValues,
        bedrooms: isLand ? 0 : formValues.bedrooms,
        layout: isLand ? 'Land' : formValues.layout || (isCommercial ? 'Commercial' : '1LDK'),
        listingPurpose,
        countryCode,
        currency,
        billingPeriod,
        areaUnit,
        region: region.trim() || undefined,
        postalCode: postalCode.trim() || undefined,
        bathrooms: isLand || isCommercial ? undefined : bathrooms,
        maxGuests: listingPurpose === 'short_stay' ? maxGuests : undefined,
        nearestStation: nearestStation.trim() || undefined,
        roadAccess: roadAccess.trim() || undefined,
        deposit: deposit !== '' ? Number(deposit) : undefined,
        keyMoney: keyMoney !== '' ? Number(keyMoney) : undefined,
        maintenanceFee: maintenanceFee !== '' ? Number(maintenanceFee) : undefined,
        additionalDetails: additionalDetails.trim() || undefined,
        rentItems: rentItems.filter((item) => item.information.trim() !== ''),
        initialCostItems: initialCostItems.filter((item) => item.information.trim() !== ''),
        latitude,
        longitude,
        googleMapsUrl: `https://www.google.com/maps?q=${latitude},${longitude}`,
        agentName: user?.name || undefined,
        contactEmail: user?.email || undefined,
        contactPhone: user?.phone || undefined,
      };

      if (editingApartment) {
        let images = [...existingImages];
        if (selectedImages.length > 0) {
          const uploadResponse = await apartmentService.uploadApartmentImages(
            editingApartment._id,
            selectedImages
          );
          if (!uploadResponse?.success || !Array.isArray(uploadResponse.data)) {
            throw new Error('Image upload failed');
          }
          images = [...images, ...uploadResponse.data];
        }

        const updateData: ApartmentUpdateData = { ...normalizedValues, images };
        const response = await apartmentService.updateApartment(
          editingApartment._id,
          updateData
        );
        if (!response?.success) {
          throw new Error('Apartment update failed');
        }
        if (user?.email) {
          void frontendMailService.sendPropertyNotificationEmail({
            to: user.email,
            userName: user.name,
            action: 'updated',
            apartment: response.data || { ...editingApartment, ...updateData },
          });
        }
      } else {
        const response = await apartmentService.createApartment({
          ...normalizedValues,
          images: selectedImages,
        });
        if (!response?.success) {
          throw new Error('Apartment creation failed');
        }
        if (user?.email) {
          void frontendMailService.sendPropertyNotificationEmail({
            to: user.email,
            userName: user.name,
            action: 'created',
            apartment: response.data || normalizedValues,
          });
        }
      }

      localStorage.removeItem(userDraftKey);
      setSavedDraftMeta(null);
      setFormOpen(false);
      setEditingApartment(null);
      await loadApartments();
    } catch (error) {
      console.error('Unable to save user apartment:', error);
      setMutationError(text('saveError', 'Property could not be saved'));
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (apartment: Apartment, nextStatus: Apartment['status']) => {
    try {
      const response = await apartmentService.updateApartment(apartment._id, { status: nextStatus });
      if (!response?.success) {
        throw new Error('Status update failed');
      }
      if (user?.email) {
        void frontendMailService.sendPropertyNotificationEmail({
          to: user.email,
          userName: user.name,
          action: 'updated',
          apartment: response.data || { ...apartment, status: nextStatus },
        });
      }
      message.success(`Property status updated to ${statusLabels[nextStatus]}`);
      setViewingApartment((prev) => (prev && prev._id === apartment._id ? { ...prev, status: nextStatus } : prev));
      await loadApartments();
    } catch (error) {
      console.error('Unable to update property status:', error);
      message.error('Could not update property status');
    }
  };

  const handleDelete = async (apartment: Apartment) => {
    if (!window.confirm(text('confirmDelete', 'Delete this property?'))) {
      return;
    }

    setMutationError('');
    try {
      const response = await apartmentService.deleteApartment(apartment._id);
      if (!response?.success) {
        throw new Error('Apartment deletion failed');
      }
      if (user?.email) {
        void frontendMailService.sendPropertyNotificationEmail({
          to: user.email,
          userName: user.name,
          action: 'deleted',
          apartment,
        });
      }
      await loadApartments();
    } catch (error) {
      console.error('Unable to delete user apartment:', error);
      setMutationError(text('deleteError', 'Property could not be deleted'));
    }
  };

  return (
    <section aria-label={text('sectionTitle', 'My properties')} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* My Properties List Card */}
      <Card
        title={
          <div>
            <div style={{ fontSize: 18, fontWeight: 600, color: '#171717' }}>
              {text('sectionTitle', 'My properties')}
            </div>
            <div style={{ fontSize: 12.5, fontWeight: 400, color: '#737373', marginTop: 2 }}>
              List and manage properties worldwide in minutes
            </div>
          </div>
        }
        extra={
          <Button type="primary" onClick={openCreateForm}>
            {text('addProperty', 'Add property')}
          </Button>
        }
      >
        {loadError && <Alert type="error" showIcon message={loadError} style={{ marginBottom: 16 }} />}
        {mutationError && !formOpen && (
          <Alert type="error" showIcon message={mutationError} style={{ marginBottom: 16 }} />
        )}

        {savedDraftMeta && !formOpen && (
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              padding: '12px 16px',
              marginBottom: 16,
              borderRadius: 12,
              background: '#FAFAFA',
              border: '1px solid #E5E7EB',
            }}
          >
            <div>
              <div style={{ fontSize: 13.5, fontWeight: 600, color: '#111827' }}>
                Saved Draft: {savedDraftMeta.title}
              </div>
              {savedDraftMeta.savedAt && (
                <div style={{ fontSize: 12, color: '#6B7280' }}>
                  Last saved {new Date(savedDraftMeta.savedAt).toLocaleString()}
                </div>
              )}
            </div>
            <Space>
              <Button size="small" type="primary" onClick={handleResumeDraft}>
                Resume Draft
              </Button>
              <Button size="small" onClick={handleDiscardDraft}>
                Discard
              </Button>
            </Space>
          </div>
        )}

        {apartments.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 16, alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ position: 'relative', flex: '1 1 240px', maxWidth: 340 }}>
              <SearchOutlined style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#A3A3A3' }} />
              <input
                type="text"
                placeholder="Search by title, address, or location..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ ...inputStyle, paddingLeft: 34, height: 36, background: '#F9F9F9' }}
              />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <select
                aria-label="Filter by purpose"
                value={purposeFilter}
                onChange={(e) => setPurposeFilter(e.target.value)}
                style={{ ...inputStyle, width: 140, height: 36, background: '#F9F9F9' }}
              >
                <option value="all">All purposes</option>
                <option value="rent">For Rent</option>
                <option value="sale">For Sale</option>
                <option value="short_stay">Short Stay</option>
              </select>
              <select
                aria-label="Filter by type"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                style={{ ...inputStyle, width: 150, height: 36, background: '#F9F9F9' }}
              >
                <option value="all">All types</option>
                {PROPERTY_TYPES.map((pt) => (
                  <option key={pt.value} value={pt.value}>
                    {pt.label}
                  </option>
                ))}
              </select>
              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                style={{ ...inputStyle, width: 160, height: 36, background: '#F9F9F9' }}
              >
                <option value="all">All statuses</option>
                <option value="active">Active</option>
                <option value="booking">Booking</option>
                <option value="inactive">Inactive</option>
                <option value="sold">Booked / Sold</option>
                <option value="applied">Pending review</option>
                <option value="rejected">Rejected</option>
              </select>
              <div style={{ display: 'inline-flex', background: '#F4F4F5', padding: 3, borderRadius: 8, border: '1px solid #E4E4E7' }}>
                <button
                  type="button"
                  onClick={() => setViewMode('cards')}
                  style={{
                    height: 28,
                    padding: '0 10px',
                    borderRadius: 6,
                    border: 'none',
                    background: viewMode === 'cards' ? '#FFFFFF' : 'transparent',
                    color: '#111827',
                    fontSize: 12,
                    fontWeight: viewMode === 'cards' ? 600 : 500,
                    cursor: 'pointer',
                  }}
                >
                  Cards
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('table')}
                  style={{
                    height: 28,
                    padding: '0 10px',
                    borderRadius: 6,
                    border: 'none',
                    background: viewMode === 'table' ? '#FFFFFF' : 'transparent',
                    color: '#111827',
                    fontSize: 12,
                    fontWeight: viewMode === 'table' ? 600 : 500,
                    cursor: 'pointer',
                  }}
                >
                  Table
                </button>
              </div>
            </div>
          </div>
        )}

        {loading ? (
          <p role="status" style={{ color: '#737373', padding: '24px 0', textAlign: 'center', margin: 0 }}>
            {text('loading', 'Loading properties...')}
          </p>
        ) : apartments.length === 0 ? (
          <div style={{ border: '1px dashed #E5E5E5', borderRadius: 16, padding: '40px 24px', textAlign: 'center', background: '#FAFAFA' }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: '#FFFFFF', border: '1px solid #E5E5E5', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: '#171717', fontSize: 18, marginBottom: 12 }}>
              <HomeOutlined />
            </div>
            <p style={{ fontSize: 15, fontWeight: 600, color: '#171717', margin: '0 0 6px' }}>
              {text('empty', 'No properties yet')}
            </p>
            <p style={{ fontSize: 13, color: '#737373', margin: '0 0 18px' }}>
              Publish your first global property listing with photos and pricing in under 2 minutes.
            </p>
            <Button type="primary" onClick={openCreateForm}>
              {text('addProperty', 'Add property')}
            </Button>
          </div>
        ) : viewMode === 'cards' ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 290px), 1fr))', gap: 16 }}>
            {paginatedApartments.map((apartment) => {
              const cardCurrency = apartment.currency || 'JPY';
              const cardPrefix = cardCurrency === 'JPY' ? '¥' : `${cardCurrency} `;
              const cardPurpose = (apartment.listingPurpose || 'rent').replace('_', ' ').toUpperCase();
              return (
                <div
                  key={apartment._id}
                  style={{
                    border: '1px solid #ECEEF2',
                    borderRadius: 16,
                    overflow: 'hidden',
                    background: '#FFFFFF',
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <div style={{ position: 'relative', height: 174, background: '#F4F4F5' }}>
                    {apartment.images?.[0] ? (
                      <img
                        src={apartment.images[0]}
                        alt={apartment.title}
                        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                      />
                    ) : (
                      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#A3A3A3', fontSize: 28 }}>
                        <HomeOutlined />
                      </div>
                    )}
                    <div style={{ position: 'absolute', top: 10, left: 10, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <Tag color={statusColors[apartment.status]} style={{ margin: 0 }}>
                        {text(`statusLabels.${apartment.status}`, statusLabels[apartment.status])}
                      </Tag>
                      <span style={{ background: '#111111', color: '#FFFFFF', fontSize: 10, fontWeight: 600, padding: '2px 8px', borderRadius: 999 }}>
                        {cardPurpose}
                      </span>
                    </div>
                    {Array.isArray(apartment.images) && apartment.images.length > 0 && (
                      <span style={{ position: 'absolute', bottom: 8, right: 10, background: 'rgba(17,17,17,0.75)', color: '#FFFFFF', fontSize: 11, padding: '2px 8px', borderRadius: 999 }}>
                        {apartment.images.length} photo{apartment.images.length > 1 ? 's' : ''}
                      </span>
                    )}
                  </div>
                  <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
                    <div>
                      <div style={{ fontSize: 15.5, fontWeight: 600, color: '#111827' }}>{apartment.title}</div>
                      <div style={{ fontSize: 12.5, color: '#6B7280', marginTop: 2 }}>
                        {[apartment.location, apartment.propertyAddress, apartment.region, apartment.postalCode]
                          .filter(Boolean)
                          .join(' • ')}
                      </div>
                    </div>

                    {apartment.description && (
                      <div
                        style={{
                          fontSize: 12.5,
                          color: '#737373',
                          lineHeight: 1.45,
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                        }}
                      >
                        {apartment.description}
                      </div>
                    )}

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, fontSize: 11.5, color: '#171717' }}>
                      <span style={{ padding: '2px 8px', borderRadius: 999, background: '#F5F5F5', border: '1px solid #E5E5E5', textTransform: 'capitalize' }}>
                        <strong>Type:</strong> {apartment.type}
                      </span>
                      <span style={{ padding: '2px 8px', borderRadius: 999, background: '#F5F5F5', border: '1px solid #E5E5E5' }}>
                        <strong>Bedrooms:</strong> {apartment.bedrooms ?? 0}
                      </span>
                      {apartment.bathrooms !== undefined && (
                        <span style={{ padding: '2px 8px', borderRadius: 999, background: '#F5F5F5', border: '1px solid #E5E5E5' }}>
                          <strong>Bathrooms:</strong> {apartment.bathrooms}
                        </span>
                      )}
                      <span style={{ padding: '2px 8px', borderRadius: 999, background: '#F5F5F5', border: '1px solid #E5E5E5' }}>
                        <strong>Area:</strong> {apartment.area || 0} {apartment.areaUnit || 'sqm'}
                      </span>
                      {apartment.layout && (
                        <span style={{ padding: '2px 8px', borderRadius: 999, background: '#F5F5F5', border: '1px solid #E5E5E5' }}>
                          <strong>Layout:</strong> {apartment.layout}
                        </span>
                      )}
                    </div>

                    {(apartment.furnished || apartment.visaFriendly || apartment.petFriendly || apartment.noGuarantor) && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                        {apartment.furnished && <Tag style={{ margin: 0, fontSize: 11 }}>Furnished</Tag>}
                        {apartment.visaFriendly && <Tag style={{ margin: 0, fontSize: 11 }}>Visa Friendly</Tag>}
                        {apartment.petFriendly && <Tag style={{ margin: 0, fontSize: 11 }}>Pet Friendly</Tag>}
                        {apartment.noGuarantor && <Tag style={{ margin: 0, fontSize: 11 }}>No Guarantor</Tag>}
                      </div>
                    )}

                    {apartment.additionalDetails && (
                      <div style={{ fontSize: 12, color: '#4B5563', background: '#F9FAFB', padding: '6px 10px', borderRadius: 8, border: '1px solid #ECEEF2', wordBreak: 'break-word' }}>
                        <strong>Additional Notes:</strong> {apartment.additionalDetails}
                      </div>
                    )}

                    {Array.isArray(apartment.rentItems) && apartment.rentItems.length > 0 && (
                      <div style={{ fontSize: 11.5, color: '#111827', background: '#F9FAFB', padding: '6px 10px', borderRadius: 8, border: '1px solid #ECEEF2' }}>
                        <div style={{ fontSize: 10, fontWeight: 600, color: '#6B7280', textTransform: 'uppercase', marginBottom: 2 }}>
                          Rent Description Items
                        </div>
                        {apartment.rentItems.map((item, idx) => (
                          <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', gap: 8, wordBreak: 'break-word' }}>
                            <span>{item.information}</span>
                            <strong style={{ whiteSpace: 'nowrap' }}>{cardPrefix}{Number(item.price || 0).toLocaleString()}</strong>
                          </div>
                        ))}
                      </div>
                    )}

                    {Array.isArray(apartment.initialCostItems) && apartment.initialCostItems.length > 0 && (
                      <div style={{ fontSize: 11.5, color: '#111827', background: '#F9FAFB', padding: '6px 10px', borderRadius: 8, border: '1px solid #ECEEF2' }}>
                        <div style={{ fontSize: 10, fontWeight: 600, color: '#6B7280', textTransform: 'uppercase', marginBottom: 2 }}>
                          Initial Cost Description Items
                        </div>
                        {apartment.initialCostItems.map((item, idx) => (
                          <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', gap: 8, wordBreak: 'break-word' }}>
                            <span>{item.information}</span>
                            <strong style={{ whiteSpace: 'nowrap' }}>{cardPrefix}{Number(item.price || 0).toLocaleString()}</strong>
                          </div>
                        ))}
                      </div>
                    )}

                    <div style={{ fontSize: 16.5, fontWeight: 700, color: '#111827', marginTop: 2 }}>
                      {cardPrefix}{apartment.rent.toLocaleString()}
                      {apartment.listingPurpose !== 'sale' && (
                        <span style={{ fontSize: 12, fontWeight: 400, color: '#6B7280' }}>
                          {' '}/ {apartment.billingPeriod || 'month'}
                        </span>
                      )}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginTop: 4 }}>
                      <span style={{ fontSize: 12, fontWeight: 500, color: '#6B7280' }}>Status</span>
                      <select
                        aria-label={`Change status for ${apartment.title}`}
                        value={apartment.status}
                        onChange={(e) => void handleStatusChange(apartment, e.target.value as Apartment['status'])}
                        style={{ ...inputStyle, width: 140, height: 30, padding: '0 10px', fontSize: 12, borderRadius: 999 }}
                      >
                        <option value="active">Active</option>
                        <option value="booking">Booking</option>
                        <option value="inactive">Inactive</option>
                      </select>
                    </div>

                    <div style={{ display: 'flex', gap: 8, marginTop: 'auto', paddingTop: 10, borderTop: '1px solid #F3F4F6' }}>
                      <Button
                        size="small"
                        type="primary"
                        style={{ flex: 1, borderRadius: 999, background: '#111111', borderColor: '#111111', height: 32 }}
                        onClick={() => setViewingApartment(apartment)}
                      >
                        {text('view', 'View')}
                      </Button>
                      <Button
                        size="small"
                        style={{ flex: 1, borderRadius: 999, height: 32 }}
                        onClick={() => openEditForm(apartment)}
                      >
                        {text('edit', 'Edit')}
                      </Button>
                      <Button
                        size="small"
                        danger
                        style={{ borderRadius: 999, height: 32, padding: '0 12px' }}
                        onClick={() => void handleDelete(apartment)}
                      >
                        {text('delete', 'Delete')}
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5 }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #E5E5E5', background: '#FAFAFA', textAlign: 'left' }}>
                  <th style={{ padding: '12px 14px', fontSize: 12, fontWeight: 600, color: '#737373', textTransform: 'uppercase' }}>{text('property', 'Property')}</th>
                  <th style={{ padding: '12px 14px', fontSize: 12, fontWeight: 600, color: '#737373', textTransform: 'uppercase' }}>{text('type', 'Type')}</th>
                  <th style={{ padding: '12px 14px', fontSize: 12, fontWeight: 600, color: '#737373', textTransform: 'uppercase' }}>{text('location', 'Location')}</th>
                  <th style={{ padding: '12px 14px', fontSize: 12, fontWeight: 600, color: '#737373', textTransform: 'uppercase' }}>{text('rent', 'Monthly rent')}</th>
                  <th style={{ padding: '12px 14px', fontSize: 12, fontWeight: 600, color: '#737373', textTransform: 'uppercase' }}>{text('status', 'Status')}</th>
                  <th style={{ padding: '12px 14px', fontSize: 12, fontWeight: 600, color: '#737373', textTransform: 'uppercase', textAlign: 'right' }}>{text('actions', 'Actions')}</th>
                </tr>
              </thead>
              <tbody>
                {paginatedApartments.map((apartment) => (
                  <tr key={apartment._id} style={{ borderBottom: '1px solid #F0F0F2' }}>
                    <td style={{ padding: '14px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        {apartment.images?.[0] ? (
                          <img src={apartment.images[0]} alt={apartment.title} style={{ width: 44, height: 44, borderRadius: 10, objectFit: 'cover', flexShrink: 0, border: '1px solid #E5E5E5' }} />
                        ) : (
                          <div style={{ width: 44, height: 44, borderRadius: 10, background: '#F5F5F5', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#A3A3A3', flexShrink: 0 }}>
                            <HomeOutlined />
                          </div>
                        )}
                        <div>
                          <strong style={{ color: '#171717', fontWeight: 600 }}>{apartment.title}</strong>
                          <div style={{ fontSize: 12, color: '#737373', marginTop: 2 }}>{apartment.propertyAddress}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '14px', textTransform: 'capitalize', color: '#404040' }}>{apartment.type}</td>
                    <td style={{ padding: '14px', color: '#404040' }}>{apartment.location}</td>
                    <td style={{ padding: '14px', fontWeight: 600, color: '#171717' }}>¥{apartment.rent.toLocaleString()}</td>
                    <td style={{ padding: '14px' }}>
                      <Tag color={statusColors[apartment.status]}>
                        {text(`statusLabels.${apartment.status}`, statusLabels[apartment.status])}
                      </Tag>
                    </td>
                    <td style={{ padding: '14px', textAlign: 'right' }}>
                      <Space wrap>
                        <Button size="small" onClick={() => setViewingApartment(apartment)}>{text('view', 'View')}</Button>
                        <Button size="small" onClick={() => openEditForm(apartment)}>{text('edit', 'Edit')}</Button>
                        <Button size="small" danger onClick={() => void handleDelete(apartment)}>{text('delete', 'Delete')}</Button>
                      </Space>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {filteredApartments.length > PAGE_SIZE && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginTop: 18, paddingTop: 14, borderTop: '1px solid #F0F0F2' }}>
            <span style={{ fontSize: 12.5, color: '#6B7280' }}>
              Showing {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, filteredApartments.length)} of {filteredApartments.length} properties
            </span>
            <Pagination
              current={currentPage}
              pageSize={PAGE_SIZE}
              total={filteredApartments.length}
              onChange={(page) => setCurrentPage(page)}
              showSizeChanger={false}
              size="small"
            />
          </div>
        )}
      </Card>

      {/* Global Quick Property Listing Form */}
      {formOpen && (
        <Card
          title={
            <div>
              <div style={{ fontSize: 18, fontWeight: 600, color: '#171717' }}>
                {editingApartment ? text('editTitle', 'Edit property') : text('createTitle', 'Add property')}
              </div>
              <div style={{ fontSize: 12.5, fontWeight: 400, color: '#737373', marginTop: 2 }}>
                Quick international listing — complete essential details and publish
              </div>
            </div>
          }
          extra={
            <Button
              type="text"
              icon={<CloseOutlined />}
              onClick={() => {
                setFormOpen(false);
                setEditingApartment(null);
                setMutationError('');
              }}
            />
          }
        >
          {mutationError && <Alert type="error" showIcon message={mutationError} style={{ marginBottom: 20 }} />}

          <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            {/* 1. Listing Information */}
            <div>
              <h4 style={sectionHeadingStyle}>Listing Information</h4>

              {/* Listing Purpose Pills */}
              <div style={{ marginBottom: 16 }}>
                <span style={labelStyle}>Listing Purpose</span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {([
                    ['rent', 'For Rent'],
                    ['sale', 'For Sale'],
                    ['share', 'Share Apartment'],
                    ['short_stay', 'Short Stay'],
                  ] as const).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        setListingPurpose(key);
                        if (key === 'short_stay') setBillingPeriod('nightly');
                        else if (key === 'rent') setBillingPeriod('monthly');
                      }}
                      style={{
                        height: 36,
                        padding: '0 16px',
                        borderRadius: 9999,
                        border: `1px solid ${listingPurpose === key ? '#171717' : '#E5E5E5'}`,
                        background: listingPurpose === key ? '#171717' : '#FFFFFF',
                        color: listingPurpose === key ? '#FFFFFF' : '#525252',
                        fontSize: 13,
                        fontWeight: 500,
                        cursor: 'pointer',
                      }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: 16 }}>
                <div>
                  <label htmlFor="property-country" style={labelStyle}>Country</label>
                  <select
                    id="property-country"
                    value={countryCode}
                    onChange={(e) => handleCountryChange(e.currentTarget.value)}
                    style={inputStyle}
                  >
                    {INTERNATIONAL_COUNTRIES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.flag} {c.name} ({c.code})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="property-type" style={labelStyle}>{text('typeField', 'Type')}</label>
                  <select
                    id="property-type"
                    value={formValues.type}
                    onChange={(event) => setField('type', event.currentTarget.value)}
                    style={inputStyle}
                  >
                    {PROPERTY_TYPES.map((pt) => (
                      <option key={pt.value} value={pt.value}>{pt.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="property-title" style={labelStyle}>{text('titleField', 'Title')}</label>
                  <input
                    id="property-title"
                    required
                    placeholder={`e.g. Modern ${selectedTypeMeta.label} in ${countryConfig.name}`}
                    value={formValues.title}
                    onChange={(event) => setField('title', event.currentTarget.value)}
                    style={inputStyle}
                  />
                </div>
              </div>

              <div style={{ marginTop: 16 }}>
                <label htmlFor="property-description" style={labelStyle}>{text('descriptionField', 'Description')}</label>
                <textarea
                  id="property-description"
                  required
                  rows={3}
                  placeholder="Supports English, 日本語, සිංහල, and any international language..."
                  value={formValues.description}
                  onChange={(event) => setField('description', event.currentTarget.value)}
                  style={{ ...inputStyle, height: 'auto', padding: '10px 12px', resize: 'vertical' }}
                />
              </div>
            </div>

            {/* 2. Pricing & Dynamic Property Details */}
            <div>
              <h4 style={sectionHeadingStyle}>Pricing &amp; Property Details</h4>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 16 }}>
                <div>
                  <label htmlFor="property-currency" style={labelStyle}>Currency</label>
                  <select
                    id="property-currency"
                    value={currency}
                    onChange={(e) => setCurrency(e.currentTarget.value)}
                    style={inputStyle}
                  >
                    {ISO_CURRENCIES.map((cur) => (
                      <option key={cur} value={cur}>{cur}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="property-rent" style={labelStyle}>
                    {text('rentField', 'Rent')}
                  </label>
                  <input
                    id="property-rent"
                    type="number"
                    min="1"
                    required
                    placeholder={currency === 'JPY' ? '120000' : '1500'}
                    value={formValues.rent || ''}
                    onChange={(event) => setField('rent', Number(event.currentTarget.value))}
                    style={inputStyle}
                  />
                </div>

                {listingPurpose !== 'sale' && (
                  <div>
                    <label htmlFor="property-billing" style={labelStyle}>Billing Period</label>
                    <select
                      id="property-billing"
                      value={billingPeriod}
                      onChange={(e) => setBillingPeriod(e.currentTarget.value as any)}
                      style={inputStyle}
                    >
                      <option value="monthly">Monthly</option>
                      <option value="weekly">Weekly</option>
                      <option value="yearly">Yearly</option>
                      <option value="nightly">Nightly</option>
                    </select>
                  </div>
                )}

                <div>
                  <label htmlFor="property-area" style={labelStyle}>{text('areaField', 'Area')}</label>
                  <input
                    id="property-area"
                    type="number"
                    min="1"
                    required
                    placeholder="45"
                    value={formValues.area || ''}
                    onChange={(event) => setField('area', Number(event.currentTarget.value))}
                    style={inputStyle}
                  />
                </div>

                <div>
                  <label htmlFor="property-area-unit" style={labelStyle}>Measurement Unit</label>
                  <select
                    id="property-area-unit"
                    value={areaUnit}
                    onChange={(e) => setAreaUnit(e.currentTarget.value)}
                    style={inputStyle}
                  >
                    {MEASUREMENT_UNITS.map((u) => (
                      <option key={u.value} value={u.value}>{u.label}</option>
                    ))}
                  </select>
                </div>

                {!isLand && (
                  <>
                    <div>
                      <label htmlFor="property-layout" style={labelStyle}>{text('layoutField', 'Layout')}</label>
                      <input
                        id="property-layout"
                        required
                        placeholder={countryCode === 'JP' ? 'e.g. 1LDK, 2LDK' : 'e.g. Open Plan, 2 Bed'}
                        value={formValues.layout}
                        onChange={(event) => setField('layout', event.currentTarget.value)}
                        style={inputStyle}
                      />
                    </div>
                    <div>
                      <label htmlFor="property-bedrooms" style={labelStyle}>{text('bedroomsField', 'Bedrooms')}</label>
                      <input
                        id="property-bedrooms"
                        type="number"
                        min="0"
                        required
                        value={formValues.bedrooms}
                        onChange={(event) => setField('bedrooms', Number(event.currentTarget.value))}
                        style={inputStyle}
                      />
                    </div>
                    {!isCommercial && (
                      <div>
                        <label htmlFor="property-bathrooms" style={labelStyle}>Bathrooms</label>
                        <input
                          id="property-bathrooms"
                          type="number"
                          min="0"
                          value={bathrooms}
                          onChange={(e) => setBathrooms(Number(e.currentTarget.value))}
                          style={inputStyle}
                        />
                      </div>
                    )}
                  </>
                )}

                {listingPurpose === 'short_stay' && (
                  <div>
                    <label htmlFor="property-guests" style={labelStyle}>Max Guests</label>
                    <input
                      id="property-guests"
                      type="number"
                      min="1"
                      value={maxGuests}
                      onChange={(e) => setMaxGuests(Number(e.currentTarget.value))}
                      style={inputStyle}
                    />
                  </div>
                )}

                <div>
                  <label htmlFor="property-available-from" style={labelStyle}>{text('availableFromField', 'Available from')}</label>
                  <input
                    id="property-available-from"
                    type="date"
                    required
                    value={String(formValues.availableFrom).slice(0, 10)}
                    onChange={(event) => setField('availableFrom', event.currentTarget.value)}
                    style={inputStyle}
                  />
                </div>
              </div>
            </div>

            {/* 3. International Location */}
            <div>
              <h4 style={sectionHeadingStyle}>Location ({countryConfig.flag} {countryConfig.name})</h4>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: 16 }}>
                <div>
                  <label htmlFor="property-region" style={labelStyle}>{countryConfig.regionLabel}</label>
                  <input
                    id="property-region"
                    placeholder={`Enter ${countryConfig.regionLabel.toLowerCase()}`}
                    value={region}
                    onChange={(e) => setRegion(e.currentTarget.value)}
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label htmlFor="property-location" style={labelStyle}>{text('locationField', 'Location')}</label>
                  <input
                    id="property-location"
                    required
                    placeholder={`Enter ${countryConfig.cityLabel.toLowerCase()}`}
                    value={formValues.location}
                    onChange={(event) => setField('location', event.currentTarget.value)}
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label htmlFor="property-address" style={labelStyle}>{text('addressField', 'Property address')}</label>
                  <input
                    id="property-address"
                    required
                    placeholder="Street, building name, unit number"
                    value={formValues.propertyAddress}
                    onChange={(event) => setField('propertyAddress', event.currentTarget.value)}
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label htmlFor="property-postal" style={labelStyle}>{countryConfig.postalLabel} (Optional)</label>
                  <input
                    id="property-postal"
                    placeholder={`Enter ${countryConfig.postalLabel.toLowerCase()}`}
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.currentTarget.value)}
                    style={inputStyle}
                  />
                </div>
              </div>

              {/* Interactive Map Pin Selector */}
              <div style={{ marginTop: 16, border: '1px solid #ECEEF2', borderRadius: 12, padding: 14, background: '#FAFAFA' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600, color: '#171717' }}>
                    <EnvironmentOutlined />
                    <span>Map Location Pin</span>
                  </div>
                  <Button size="small" htmlType="button" onClick={handleUseCurrentLocation}>
                    Use My Current Location
                  </Button>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 180px), 1fr))', gap: 12, marginBottom: 12 }}>
                  <div>
                    <label htmlFor="property-lat" style={labelStyle}>Latitude</label>
                    <input
                      id="property-lat"
                      type="number"
                      step="any"
                      value={latitude}
                      onChange={(e) => setLatitude(Number(e.currentTarget.value))}
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label htmlFor="property-lng" style={labelStyle}>Longitude</label>
                    <input
                      id="property-lng"
                      type="number"
                      step="any"
                      value={longitude}
                      onChange={(e) => setLongitude(Number(e.currentTarget.value))}
                      style={inputStyle}
                    />
                  </div>
                </div>
                <div style={{ borderRadius: 10, overflow: 'hidden', border: '1px solid #E5E5E5', height: 220, background: '#FFFFFF' }}>
                  <iframe
                    title="Property location map"
                    width="100%"
                    height="100%"
                    style={{ border: 0, height: 'calc(100% + 26px)' }}
                    loading="lazy"
                    src={`https://www.openstreetmap.org/export/embed.html?bbox=${longitude - 0.02}%2C${latitude - 0.02}%2C${longitude + 0.02}%2C${latitude + 0.02}&layer=mapnik&marker=${latitude}%2C${longitude}`}
                  />
                </div>
              </div>
            </div>

            {/* 4. Property Photos (Custom Uploader — No Native Button, No Technical Jargon) */}
            <div>
              <h4 style={sectionHeadingStyle}>Property Photos</h4>
              {editingApartment && existingImages.length > 0 && (
                <div style={{ marginBottom: 14 }}>
                  <p style={{ fontSize: 13, color: '#737373', margin: '0 0 8px' }}>
                    {text('existingImages', 'Existing images')}: {existingImages.length}
                  </p>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(96px, 1fr))', gap: 10 }}>
                    {existingImages.map((imgUrl, idx) => (
                      <div
                        key={`${imgUrl}-${idx}`}
                        style={{
                          position: 'relative',
                          borderRadius: 10,
                          overflow: 'hidden',
                          border: idx === 0 ? '2px solid #171717' : '1px solid #E5E5E5',
                          background: '#F5F5F5',
                          height: 86,
                        }}
                      >
                        <img src={imgUrl} alt={`Existing ${idx + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        <button
                          type="button"
                          onClick={() => removeExistingImage(idx)}
                          aria-label={`Remove existing image ${idx + 1}`}
                          style={{
                            position: 'absolute',
                            top: 4,
                            right: 4,
                            width: 22,
                            height: 22,
                            borderRadius: '50%',
                            background: 'rgba(23,23,23,0.85)',
                            color: '#FFFFFF',
                            border: 'none',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: 11,
                          }}
                        >
                          <DeleteOutlined />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const dropped = Array.from(e.dataTransfer.files || []).filter((f) => f.type.startsWith('image/'));
                  if (dropped.length > 0) handleImageFiles(dropped);
                }}
                style={{
                  border: '1.5px dashed #D4D4D4',
                  borderRadius: 14,
                  padding: '24px 16px',
                  background: '#FAFAFA',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 10,
                  textAlign: 'center',
                }}
              >
                <UploadOutlined style={{ fontSize: 22, color: '#171717' }} />
                <label htmlFor="property-images" style={{ ...labelStyle, marginBottom: 0, cursor: 'pointer' }}>
                  {editingApartment
                    ? text('additionalImages', 'Additional property images')
                    : text('images', 'Property images')}
                </label>
                <p style={{ fontSize: 12.5, color: '#737373', margin: 0 }}>
                  Drag and drop photos here, or browse from your device (JPEG, PNG, WebP)
                </p>
                <Button htmlType="button" onClick={() => fileInputRef.current?.click()}>
                  Browse Photos
                </Button>
                <input
                  ref={fileInputRef}
                  id="property-images"
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,image/webp"
                  multiple
                  required={!editingApartment && selectedImages.length === 0}
                  onChange={handleImageChange}
                  style={{ position: 'absolute', opacity: 0, width: 1, height: 1, pointerEvents: 'none' }}
                />
                <p style={{ fontSize: 12.5, color: '#737373', margin: 0 }}>
                  {text('imageCount', 'Selected images')}: {selectedImages.length}
                  {editingApartment ? ` / ${Math.max(0, MAX_PROPERTY_IMAGES - editingApartment.images.length)} available` : ` / ${MAX_PROPERTY_IMAGES}`}
                </p>
              </div>

              {selectedImages.length > 0 && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(96px, 1fr))', gap: 10, marginTop: 14 }}>
                  {selectedImages.map((file, idx) => (
                    <div
                      key={`${file.name}-${idx}`}
                      style={{
                        position: 'relative',
                        borderRadius: 10,
                        overflow: 'hidden',
                        border: idx === 0 ? '2px solid #171717' : '1px solid #E5E5E5',
                        background: '#F5F5F5',
                        height: 86,
                      }}
                    >
                      {previewUrls[idx] ? (
                        <img src={previewUrls[idx]} alt={file.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <div style={{ fontSize: 11, padding: 6, color: '#737373' }}>{file.name}</div>
                      )}
                      {idx === 0 && (
                        <span style={{ position: 'absolute', bottom: 4, left: 4, background: '#171717', color: '#FFFFFF', fontSize: 10, fontWeight: 600, padding: '2px 6px', borderRadius: 4 }}>
                          Cover
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => removeSelectedImage(idx)}
                        aria-label={`Remove ${file.name}`}
                        style={{
                          position: 'absolute',
                          top: 4,
                          right: 4,
                          width: 22,
                          height: 22,
                          borderRadius: '50%',
                          background: 'rgba(23,23,23,0.85)',
                          color: '#FFFFFF',
                          border: 'none',
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 11,
                        }}
                      >
                        <DeleteOutlined />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 5. Collapsible Optional Additional Details & Amenities */}
            <div style={{ border: '1px solid #ECEEF2', borderRadius: 12, padding: '14px 16px', background: '#FAFAFA' }}>
              <button
                type="button"
                onClick={() => setAdditionalOpen((o) => !o)}
                style={{
                  width: '100%',
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  cursor: 'pointer',
                  fontSize: 14,
                  fontWeight: 600,
                  color: '#171717',
                }}
              >
                <span>Additional Details &amp; Amenities (Optional)</span>
                {additionalOpen ? <UpOutlined style={{ fontSize: 12 }} /> : <DownOutlined style={{ fontSize: 12 }} />}
              </button>

              <div style={{ marginTop: 14, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 10 }}>
                {([
                  ['furnished', 'Furnished'],
                  ['visaFriendly', 'Visa friendly'],
                  ['petFriendly', 'Pet friendly'],
                  ['noGuarantor', 'No guarantor'],
                ] as const).map(([field, label]) => (
                  <label
                    key={field}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      padding: '9px 12px',
                      borderRadius: 10,
                      border: `1px solid ${formValues[field] ? '#171717' : '#E5E5E5'}`,
                      background: '#FFFFFF',
                      cursor: 'pointer',
                      fontSize: 13,
                      fontWeight: 500,
                      color: '#171717',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={formValues[field]}
                      onChange={(event) => setField(field, event.currentTarget.checked)}
                      style={{ accentColor: '#171717', width: 15, height: 15 }}
                    />
                    <span>{text(field, label)}</span>
                  </label>
                ))}
              </div>

              {additionalOpen && (
                <div style={{ marginTop: 16, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: 14 }}>
                  <div>
                    <label htmlFor="opt-deposit" style={labelStyle}>Security Deposit ({currency}, Optional)</label>
                    <input
                      id="opt-deposit"
                      type="number"
                      min={0}
                      placeholder="e.g. 50000"
                      value={deposit}
                      onChange={(e) => setDeposit(e.currentTarget.value)}
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label htmlFor="opt-key-money" style={labelStyle}>Key Money ({currency}, Optional)</label>
                    <input
                      id="opt-key-money"
                      type="number"
                      min={0}
                      placeholder="e.g. 50000"
                      value={keyMoney}
                      onChange={(e) => setKeyMoney(e.currentTarget.value)}
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label htmlFor="opt-maint-fee" style={labelStyle}>Maintenance Fee ({currency}, Optional)</label>
                    <input
                      id="opt-maint-fee"
                      type="number"
                      min={0}
                      placeholder="e.g. 5000"
                      value={maintenanceFee}
                      onChange={(e) => setMaintenanceFee(e.currentTarget.value)}
                      style={inputStyle}
                    />
                  </div>
                  {countryCode === 'JP' && (
                    <div>
                      <label htmlFor="jp-station" style={labelStyle}>Nearest Train Station (Japan)</label>
                      <input
                        id="jp-station"
                        placeholder="e.g. Central Station (5 min walk)"
                        value={nearestStation}
                        onChange={(e) => setNearestStation(e.currentTarget.value)}
                        style={inputStyle}
                      />
                    </div>
                  )}
                  {countryCode === 'LK' && (
                    <div>
                      <label htmlFor="lk-road" style={labelStyle}>Road Access &amp; Utilities (Sri Lanka)</label>
                      <input
                        id="lk-road"
                        placeholder="e.g. 20ft carpeted road, pipe-borne water, 3-phase power"
                        value={roadAccess}
                        onChange={(e) => setRoadAccess(e.currentTarget.value)}
                        style={inputStyle}
                      />
                    </div>
                  )}
                  <div style={{ gridColumn: '1 / -1' }}>
                    <label htmlFor="opt-additional-notes" style={labelStyle}>Additional Notes / House Rules (Optional)</label>
                    <input
                      id="opt-additional-notes"
                      placeholder="e.g. No smoking indoors, quiet hours after 10 PM, bicycle parking included"
                      value={additionalDetails}
                      onChange={(e) => setAdditionalDetails(e.currentTarget.value)}
                      style={inputStyle}
                    />
                  </div>

                  {/* Optional Rent Description Items */}
                  <div style={{ gridColumn: '1 / -1', borderTop: '1px solid #ECEEF2', paddingTop: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                      <span style={{ fontSize: 13, fontWeight: 600, color: '#171717' }}>Rent Description Items (Optional)</span>
                      <Button
                        size="small"
                        htmlType="button"
                        onClick={() => setRentItems((prev) => [...prev, { information: '', price: 0 }])}
                      >
                        + Add Rent Item
                      </Button>
                    </div>
                    {rentItems.map((item, idx) => (
                      <div key={idx} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr auto', gap: 8, marginBottom: 8 }}>
                        <input
                          placeholder="e.g. Water Fee, Wi-Fi, Parking"
                          value={item.information}
                          onChange={(e) => {
                            const val = e.currentTarget.value;
                            setRentItems((prev) =>
                              prev.map((row, i) => (i === idx ? { ...row, information: val } : row))
                            );
                          }}
                          style={inputStyle}
                        />
                        <input
                          type="number"
                          min={0}
                          placeholder={`Price (${currency})`}
                          value={item.price}
                          onChange={(e) => {
                            const val = Number(e.currentTarget.value) || 0;
                            setRentItems((prev) =>
                              prev.map((row, i) => (i === idx ? { ...row, price: val } : row))
                            );
                          }}
                          style={inputStyle}
                        />
                        <Button
                          htmlType="button"
                          onClick={() => setRentItems((prev) => prev.filter((_, i) => i !== idx))}
                        >
                          Remove
                        </Button>
                      </div>
                    ))}
                  </div>

                  {/* Optional Initial Cost Description Items */}
                  <div style={{ gridColumn: '1 / -1', borderTop: '1px solid #ECEEF2', paddingTop: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                      <span style={{ fontSize: 13, fontWeight: 600, color: '#171717' }}>Initial Cost Description Items (Optional)</span>
                      <Button
                        size="small"
                        htmlType="button"
                        onClick={() => setInitialCostItems((prev) => [...prev, { information: '', price: 0 }])}
                      >
                        + Add Initial Cost Item
                      </Button>
                    </div>
                    {initialCostItems.map((item, idx) => (
                      <div key={idx} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr auto', gap: 8, marginBottom: 8 }}>
                        <input
                          placeholder="e.g. Cleaning Fee, Lock Change, Agency Fee"
                          value={item.information}
                          onChange={(e) => {
                            const val = e.currentTarget.value;
                            setInitialCostItems((prev) =>
                              prev.map((row, i) => (i === idx ? { ...row, information: val } : row))
                            );
                          }}
                          style={inputStyle}
                        />
                        <input
                          type="number"
                          min={0}
                          placeholder={`Price (${currency})`}
                          value={item.price}
                          onChange={(e) => {
                            const val = Number(e.currentTarget.value) || 0;
                            setInitialCostItems((prev) =>
                              prev.map((row, i) => (i === idx ? { ...row, price: val } : row))
                            );
                          }}
                          style={inputStyle}
                        />
                        <Button
                          htmlType="button"
                          onClick={() => setInitialCostItems((prev) => prev.filter((_, i) => i !== idx))}
                        >
                          Remove
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* 6. Form Actions (Save Draft, Preview, Cancel, Publish) */}
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10, paddingTop: 16, borderTop: '1px solid #F0F0F2' }}>
              <Space wrap>
                <Button htmlType="button" icon={<SaveOutlined />} onClick={handleSaveDraft}>
                  Save Draft
                </Button>
                <Button htmlType="button" icon={<EyeOutlined />} onClick={() => setPreviewOpen(true)}>
                  Preview Listing
                </Button>
              </Space>
              <Space wrap>
                <Button
                  htmlType="button"
                  onClick={() => {
                    setFormOpen(false);
                    setEditingApartment(null);
                    setMutationError('');
                  }}
                >
                  {text('cancel', 'Cancel')}
                </Button>
                <Button type="primary" htmlType="submit" loading={saving}>
                  {editingApartment ? text('saveProperty', 'Save property') : text('createProperty', 'Create property')}
                </Button>
              </Space>
            </div>
          </form>
        </Card>
      )}

      {/* Wide No-Scroll 2-Column Listing Preview Modal */}
      <Modal
        wrapClassName="sol-modal"
        open={previewOpen}
        onCancel={() => setPreviewOpen(false)}
        footer={null}
        centered
        width={1020}
        title="Full Listing Preview"
      >
        {(() => {
          const allPreviewPhotos = [...existingImages, ...previewUrls];
          const validRentItems = rentItems.filter((item) => item.information.trim() !== '');
          const validInitialCostItems = initialCostItems.filter((item) => item.information.trim() !== '');

          return (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 290px), 1fr))', gap: 22, alignItems: 'start' }}>
              {/* Left Column: Photos + Description + Features + Cost Items */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {allPreviewPhotos.length > 0 ? (
                  <div style={{ display: 'grid', gridTemplateColumns: allPreviewPhotos.length === 1 ? '1fr' : '2fr 1fr', gap: 8 }}>
                    <img
                      src={allPreviewPhotos[0]}
                      alt="Cover preview"
                      style={{ width: '100%', height: 210, objectFit: 'cover', borderRadius: 12, border: '1px solid #E5E7EB' }}
                    />
                    {allPreviewPhotos.length > 1 && (
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                        {allPreviewPhotos.slice(1, 5).map((url, idx) => (
                          <img
                            key={idx}
                            src={url}
                            alt={`Photo ${idx + 2}`}
                            style={{ width: '100%', height: 101, objectFit: 'cover', borderRadius: 8, border: '1px solid #E5E7EB' }}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <div style={{ height: 160, borderRadius: 12, background: '#F4F4F5', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9CA3AF', fontSize: 13 }}>
                    No photos selected yet
                  </div>
                )}

                <div>
                  <div style={{ fontSize: 12.5, fontWeight: 600, color: '#111827', marginBottom: 4 }}>Description</div>
                  <p style={{ margin: 0, fontSize: 13, color: '#4B5563', lineHeight: 1.55 }}>
                    {formValues.description || 'No description provided yet.'}
                  </p>
                </div>

                {additionalDetails.trim() && (
                  <div style={{ fontSize: 13, color: '#4B5563', background: '#F9FAFB', padding: 10, borderRadius: 10, border: '1px solid #ECEEF2' }}>
                    <strong>Additional Notes:</strong> {additionalDetails}
                  </div>
                )}

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {formValues.furnished && <Tag>Furnished</Tag>}
                  {formValues.visaFriendly && <Tag>Visa Friendly</Tag>}
                  {formValues.petFriendly && <Tag>Pet Friendly</Tag>}
                  {formValues.noGuarantor && <Tag>No Guarantor</Tag>}
                  {nearestStation && <Tag>Station: {nearestStation}</Tag>}
                  {roadAccess && <Tag>Access: {roadAccess}</Tag>}
                </div>

                {validRentItems.length > 0 && (
                  <div style={{ fontSize: 12.5, color: '#111827', background: '#F9FAFB', padding: 10, borderRadius: 10, border: '1px solid #ECEEF2' }}>
                    <div style={{ fontSize: 11, fontWeight: 600, color: '#6B7280', textTransform: 'uppercase', marginBottom: 4 }}>
                      Rent Description Items
                    </div>
                    {validRentItems.map((item, idx) => (
                      <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '2px 0' }}>
                        <span>{item.information}</span>
                        <strong>{currency} {Number(item.price || 0).toLocaleString()}</strong>
                      </div>
                    ))}
                  </div>
                )}

                {validInitialCostItems.length > 0 && (
                  <div style={{ fontSize: 12.5, color: '#111827', background: '#F9FAFB', padding: 10, borderRadius: 10, border: '1px solid #ECEEF2' }}>
                    <div style={{ fontSize: 11, fontWeight: 600, color: '#6B7280', textTransform: 'uppercase', marginBottom: 4 }}>
                      Initial Cost Description Items
                    </div>
                    {validInitialCostItems.map((item, idx) => (
                      <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '2px 0' }}>
                        <span>{item.information}</span>
                        <strong>{currency} {Number(item.price || 0).toLocaleString()}</strong>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Right Column: Title, Price, Specs, Location & Owner Contact */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div>
                  <div style={{ fontSize: 20, fontWeight: 700, color: '#111827', lineHeight: 1.2 }}>
                    {formValues.title || 'Untitled Property'}
                  </div>
                  <div style={{ fontSize: 12.5, color: '#6B7280', marginTop: 4 }}>
                    {countryConfig.flag} {countryConfig.name} • {selectedTypeMeta.label} • {listingPurpose.replace('_', ' ').toUpperCase()}
                  </div>
                  <div style={{ fontSize: 22, fontWeight: 700, color: '#111827', marginTop: 8 }}>
                    {currency} {Number(formValues.rent || 0).toLocaleString()}
                    {listingPurpose !== 'sale' && <span style={{ fontSize: 13, fontWeight: 500, color: '#6B7280' }}> / {billingPeriod}</span>}
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, background: '#F9FAFB', padding: 12, borderRadius: 12, border: '1px solid #ECEEF2' }}>
                  <div>
                    <div style={{ fontSize: 11, color: '#6B7280' }}>Area</div>
                    <div style={{ fontSize: 13.5, fontWeight: 600, color: '#111827' }}>{formValues.area || 0} {areaUnit}</div>
                  </div>
                  {!isLand && (
                    <>
                      <div>
                        <div style={{ fontSize: 11, color: '#6B7280' }}>Layout</div>
                        <div style={{ fontSize: 13.5, fontWeight: 600, color: '#111827' }}>{formValues.layout || '—'}</div>
                      </div>
                      <div>
                        <div style={{ fontSize: 11, color: '#6B7280' }}>Bedrooms</div>
                        <div style={{ fontSize: 13.5, fontWeight: 600, color: '#111827' }}>{formValues.bedrooms}</div>
                      </div>
                      {!isCommercial && (
                        <div>
                          <div style={{ fontSize: 11, color: '#6B7280' }}>Bathrooms</div>
                          <div style={{ fontSize: 13.5, fontWeight: 600, color: '#111827' }}>{bathrooms}</div>
                        </div>
                      )}
                    </>
                  )}
                  {listingPurpose === 'short_stay' && (
                    <div>
                      <div style={{ fontSize: 11, color: '#6B7280' }}>Max Guests</div>
                      <div style={{ fontSize: 13.5, fontWeight: 600, color: '#111827' }}>{maxGuests}</div>
                    </div>
                  )}
                  <div>
                    <div style={{ fontSize: 11, color: '#6B7280' }}>Available</div>
                    <div style={{ fontSize: 13.5, fontWeight: 600, color: '#111827' }}>{formValues.availableFrom ? String(formValues.availableFrom).slice(0, 10) : 'Immediate'}</div>
                  </div>
                  {Number(deposit || 0) > 0 && (
                    <div>
                      <div style={{ fontSize: 11, color: '#6B7280' }}>Deposit</div>
                      <div style={{ fontSize: 13.5, fontWeight: 600, color: '#111827' }}>{currency} {Number(deposit).toLocaleString()}</div>
                    </div>
                  )}
                  {Number(keyMoney || 0) > 0 && (
                    <div>
                      <div style={{ fontSize: 11, color: '#6B7280' }}>Key Money</div>
                      <div style={{ fontSize: 13.5, fontWeight: 600, color: '#111827' }}>{currency} {Number(keyMoney).toLocaleString()}</div>
                    </div>
                  )}
                  {Number(maintenanceFee || 0) > 0 && (
                    <div>
                      <div style={{ fontSize: 11, color: '#6B7280' }}>Maintenance</div>
                      <div style={{ fontSize: 13.5, fontWeight: 600, color: '#111827' }}>{currency} {Number(maintenanceFee).toLocaleString()}</div>
                    </div>
                  )}
                </div>

                <div>
                  <div style={{ fontSize: 12.5, fontWeight: 600, color: '#111827', marginBottom: 2 }}>Location &amp; Address</div>
                  <div style={{ fontSize: 13, color: '#4B5563' }}>
                    {[formValues.propertyAddress, formValues.location, region, postalCode, countryConfig.name].filter(Boolean).join(', ')}
                  </div>
                  <div style={{ fontSize: 11.5, color: '#6B7280', marginTop: 2 }}>
                    Map Pin: {latitude}, {longitude}
                  </div>
                </div>

                <div style={{ background: '#F9FAFB', border: '1px solid #ECEEF2', borderRadius: 12, padding: 12 }}>
                  <div style={{ fontSize: 11, fontWeight: 600, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 6 }}>
                    Listed By (Property Owner)
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13, color: '#111827' }}>
                    <div><strong>Name:</strong> {user?.name || 'SeaHomeNet User'}</div>
                    <div><strong>Email:</strong> {user?.email || 'Not provided'}</div>
                    <div><strong>Phone:</strong> {user?.phone || 'Not provided'}</div>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}
      </Modal>

      {/* Property Details View Card */}
      {viewingApartment && (() => {
        const viewCountry = getCountryConfig(viewingApartment.countryCode || 'JP');
        const viewCurrency = viewingApartment.currency || 'JPY';
        const viewPurpose = (viewingApartment.listingPurpose || 'rent').replace('_', ' ').toUpperCase();
        const viewBilling = viewingApartment.billingPeriod || 'monthly';
        const viewAreaUnit = viewingApartment.areaUnit || 'sqm';
        const viewImages = Array.isArray(viewingApartment.images) ? viewingApartment.images : [];
        const fullAddress = [
          viewingApartment.propertyAddress,
          viewingApartment.location,
          viewingApartment.region,
          viewingApartment.postalCode,
          viewCountry.name,
        ].filter(Boolean).join(', ');

        return (
          <Card
            title={
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 17, fontWeight: 700, color: '#171717' }}>
                  {viewingApartment.title}
                </span>
                <Tag color={statusColors[viewingApartment.status]} style={{ margin: 0 }}>
                  {text(`statusLabels.${viewingApartment.status}`, statusLabels[viewingApartment.status])}
                </Tag>
              </div>
            }
            extra={
              <Space wrap>
                <select
                  aria-label="Change property status"
                  value={viewingApartment.status}
                  onChange={(e) => handleStatusChange(viewingApartment, e.target.value as Apartment['status'])}
                  style={{ ...inputStyle, width: 'auto', height: 32, padding: '0 10px', fontSize: 12.5 }}
                >
                  <option value="active">Active</option>
                  <option value="booking">Booking</option>
                  <option value="inactive">Inactive</option>
                  <option value="sold">Booked / Sold</option>
                </select>
                <Button onClick={() => { openEditForm(viewingApartment); setViewingApartment(null); }}>
                  {text('edit', 'Edit')}
                </Button>
                <Button onClick={() => setViewingApartment(null)}>
                  {text('close', 'Close')}
                </Button>
              </Space>
            }
          >
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: 22, alignItems: 'start' }}>
              {/* Left Column: Photos + Description + Features */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {viewImages.length > 0 ? (
                  <div style={{ display: 'grid', gridTemplateColumns: viewImages.length === 1 ? '1fr' : '2fr 1fr', gap: 8 }}>
                    <img
                      src={viewImages[0]}
                      alt={viewingApartment.title}
                      style={{ width: '100%', height: 220, objectFit: 'cover', borderRadius: 12, border: '1px solid #E5E7EB' }}
                    />
                    {viewImages.length > 1 && (
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                        {viewImages.slice(1, 5).map((url, idx) => (
                          <img
                            key={idx}
                            src={url}
                            alt={`${viewingApartment.title} ${idx + 2}`}
                            style={{ width: '100%', height: 106, objectFit: 'cover', borderRadius: 8, border: '1px solid #E5E7EB' }}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <div style={{ height: 160, borderRadius: 12, background: '#F4F4F5', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9CA3AF', fontSize: 13 }}>
                    No photos uploaded
                  </div>
                )}

                <div>
                  <div style={{ fontSize: 12.5, fontWeight: 600, color: '#111827', marginBottom: 4 }}>Description</div>
                  <p style={{ margin: 0, fontSize: 13.5, color: '#4B5563', lineHeight: 1.6 }}>
                    {viewingApartment.description || 'No description provided.'}
                  </p>
                </div>

                <div>
                  <div style={{ fontSize: 12.5, fontWeight: 600, color: '#111827', marginBottom: 6 }}>Features &amp; Amenities</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {viewingApartment.furnished && <Tag>Furnished</Tag>}
                    {viewingApartment.visaFriendly && <Tag>Visa Friendly</Tag>}
                    {viewingApartment.petFriendly && <Tag>Pet Friendly</Tag>}
                    {viewingApartment.noGuarantor && <Tag>No Guarantor</Tag>}
                    {viewingApartment.nearestStation && <Tag>Station: {viewingApartment.nearestStation}</Tag>}
                    {viewingApartment.roadAccess && <Tag>Access: {viewingApartment.roadAccess}</Tag>}
                    {!viewingApartment.furnished &&
                      !viewingApartment.visaFriendly &&
                      !viewingApartment.petFriendly &&
                      !viewingApartment.noGuarantor &&
                      !viewingApartment.nearestStation &&
                      !viewingApartment.roadAccess && (
                        <span style={{ fontSize: 12.5, color: '#9CA3AF' }}>No additional features selected</span>
                      )}
                  </div>
                </div>
              </div>

              {/* Right Column: Price, Specs, Location & Owner */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div>
                  <div style={{ fontSize: 12.5, color: '#6B7280' }}>
                    {viewCountry.flag} {viewCountry.name} • {viewingApartment.type} • {viewPurpose}
                  </div>
                  <div style={{ fontSize: 24, fontWeight: 700, color: '#111827', marginTop: 6 }}>
                    {viewCurrency === 'JPY' ? '¥' : `${viewCurrency} `}
                    {Number(viewingApartment.rent || 0).toLocaleString()}
                    {viewingApartment.listingPurpose !== 'sale' && (
                      <span style={{ fontSize: 13, fontWeight: 500, color: '#6B7280' }}> / {viewBilling}</span>
                    )}
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, background: '#F9FAFB', padding: 14, borderRadius: 12, border: '1px solid #ECEEF2' }}>
                  <div>
                    <div style={{ fontSize: 11, color: '#6B7280' }}>Area</div>
                    <div style={{ fontSize: 13.5, fontWeight: 600, color: '#111827' }}>
                      {viewingApartment.area || 0} {viewAreaUnit}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: 11, color: '#6B7280' }}>Layout</div>
                    <div style={{ fontSize: 13.5, fontWeight: 600, color: '#111827' }}>
                      {viewingApartment.layout || '—'}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: 11, color: '#6B7280' }}>Bedrooms</div>
                    <div style={{ fontSize: 13.5, fontWeight: 600, color: '#111827' }}>
                      {viewingApartment.bedrooms ?? 0}
                    </div>
                  </div>
                  {viewingApartment.bathrooms !== undefined && (
                    <div>
                      <div style={{ fontSize: 11, color: '#6B7280' }}>Bathrooms</div>
                      <div style={{ fontSize: 13.5, fontWeight: 600, color: '#111827' }}>
                        {viewingApartment.bathrooms}
                      </div>
                    </div>
                  )}
                  {viewingApartment.maxGuests !== undefined && (
                    <div>
                      <div style={{ fontSize: 11, color: '#6B7280' }}>Max Guests</div>
                      <div style={{ fontSize: 13.5, fontWeight: 600, color: '#111827' }}>
                        {viewingApartment.maxGuests}
                      </div>
                    </div>
                  )}
                  <div>
                    <div style={{ fontSize: 11, color: '#6B7280' }}>Available From</div>
                    <div style={{ fontSize: 13.5, fontWeight: 600, color: '#111827' }}>
                      {viewingApartment.availableFrom ? String(viewingApartment.availableFrom).slice(0, 10) : 'Immediate'}
                    </div>
                  </div>
                  {Number(viewingApartment.deposit || 0) > 0 && (
                    <div>
                      <div style={{ fontSize: 11, color: '#6B7280' }}>Deposit</div>
                      <div style={{ fontSize: 13.5, fontWeight: 600, color: '#111827' }}>
                        {viewCurrency === 'JPY' ? '¥' : `${viewCurrency} `}{Number(viewingApartment.deposit).toLocaleString()}
                      </div>
                    </div>
                  )}
                  {Number(viewingApartment.keyMoney || 0) > 0 && (
                    <div>
                      <div style={{ fontSize: 11, color: '#6B7280' }}>Key Money</div>
                      <div style={{ fontSize: 13.5, fontWeight: 600, color: '#111827' }}>
                        {viewCurrency === 'JPY' ? '¥' : `${viewCurrency} `}{Number(viewingApartment.keyMoney).toLocaleString()}
                      </div>
                    </div>
                  )}
                  {Number(viewingApartment.maintenanceFee || 0) > 0 && (
                    <div>
                      <div style={{ fontSize: 11, color: '#6B7280' }}>Maintenance Fee</div>
                      <div style={{ fontSize: 13.5, fontWeight: 600, color: '#111827' }}>
                        {viewCurrency === 'JPY' ? '¥' : `${viewCurrency} `}{Number(viewingApartment.maintenanceFee).toLocaleString()}
                      </div>
                    </div>
                  )}
                </div>
                {viewingApartment.additionalDetails && (
                  <div style={{ fontSize: 13, color: '#4B5563', background: '#F9FAFB', padding: 12, borderRadius: 10, border: '1px solid #ECEEF2' }}>
                    <strong>Additional Notes:</strong> {viewingApartment.additionalDetails}
                  </div>
                )}
                {Array.isArray(viewingApartment.rentItems) && viewingApartment.rentItems.length > 0 && (
                  <div style={{ fontSize: 13, color: '#111827', background: '#F9FAFB', padding: 12, borderRadius: 10, border: '1px solid #ECEEF2' }}>
                    <div style={{ fontSize: 11, fontWeight: 600, color: '#6B7280', textTransform: 'uppercase', marginBottom: 6 }}>
                      Rent Description Items
                    </div>
                    {viewingApartment.rentItems.map((item, idx) => (
                      <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '2px 0' }}>
                        <span>{item.information}</span>
                        <strong>{viewCurrency === 'JPY' ? '¥' : `${viewCurrency} `}{Number(item.price || 0).toLocaleString()}</strong>
                      </div>
                    ))}
                  </div>
                )}
                {Array.isArray(viewingApartment.initialCostItems) && viewingApartment.initialCostItems.length > 0 && (
                  <div style={{ fontSize: 13, color: '#111827', background: '#F9FAFB', padding: 12, borderRadius: 10, border: '1px solid #ECEEF2' }}>
                    <div style={{ fontSize: 11, fontWeight: 600, color: '#6B7280', textTransform: 'uppercase', marginBottom: 6 }}>
                      Initial Cost Description Items
                    </div>
                    {viewingApartment.initialCostItems.map((item, idx) => (
                      <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '2px 0' }}>
                        <span>{item.information}</span>
                        <strong>{viewCurrency === 'JPY' ? '¥' : `${viewCurrency} `}{Number(item.price || 0).toLocaleString()}</strong>
                      </div>
                    ))}
                  </div>
                )}

                <div style={{ background: '#F9FAFB', border: '1px solid #ECEEF2', borderRadius: 12, padding: 14, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div style={{ fontSize: 11, fontWeight: 600, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    Location &amp; Address
                  </div>
                  <div style={{ fontSize: 13.5, color: '#111827' }}>
                    <strong>Address:</strong> {viewingApartment.propertyAddress || '—'}
                  </div>
                  <div style={{ fontSize: 13.5, color: '#111827' }}>
                    <strong>Location:</strong> {viewingApartment.location || '—'}
                  </div>
                  {viewingApartment.region && (
                    <div style={{ fontSize: 13.5, color: '#111827' }}>
                      <strong>Region / State:</strong> {viewingApartment.region}
                    </div>
                  )}
                  {viewingApartment.postalCode && (
                    <div style={{ fontSize: 13.5, color: '#111827' }}>
                      <strong>Postal / ZIP Code:</strong> {viewingApartment.postalCode}
                    </div>
                  )}
                  <div style={{ fontSize: 12.5, color: '#6B7280' }}>{fullAddress}</div>
                  {viewingApartment.googleMapsUrl && (
                    <a
                      href={viewingApartment.googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ fontSize: 12.5, color: '#171717', fontWeight: 600, textDecoration: 'underline', marginTop: 2 }}
                    >
                      Open Location in Google Maps
                    </a>
                  )}
                  {(viewingApartment.latitude !== undefined || viewingApartment.longitude !== undefined) && (
                    <div style={{ fontSize: 11.5, color: '#6B7280' }}>
                      Coordinates: {viewingApartment.latitude ?? '—'}, {viewingApartment.longitude ?? '—'}
                    </div>
                  )}
                </div>

                <div style={{ background: '#F9FAFB', border: '1px solid #ECEEF2', borderRadius: 12, padding: 14 }}>
                  <div style={{ fontSize: 11, fontWeight: 600, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 6 }}>
                    Property Owner Contact &amp; Record Info
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13, color: '#111827' }}>
                    <div><strong>Name:</strong> {viewingApartment.agentName || user?.name || 'SeaHomeNet User'}</div>
                    <div><strong>Email:</strong> {viewingApartment.contactEmail || user?.email || 'Not provided'}</div>
                    <div><strong>Phone:</strong> {viewingApartment.contactPhone || user?.phone || 'Not provided'}</div>
                    <div style={{ fontSize: 12, color: '#6B7280', marginTop: 4 }}>
                      <strong>Property ID:</strong> {viewingApartment._id}
                    </div>
                    {viewingApartment.createdAt && (
                      <div style={{ fontSize: 12, color: '#6B7280' }}>
                        <strong>Created:</strong> {new Date(viewingApartment.createdAt).toLocaleString()}
                      </div>
                    )}
                    {viewingApartment.updatedAt && (
                      <div style={{ fontSize: 12, color: '#6B7280' }}>
                        <strong>Last Updated:</strong> {new Date(viewingApartment.updatedAt).toLocaleString()}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </Card>
        );
      })()}
    </section>
  );
};

export default UserPropertiesSection;
