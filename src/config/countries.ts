export interface CountryConfig {
  code: string;
  name: string;
  flag: string;
  currency: string;
  defaultUnit: 'sqm' | 'sqft' | 'perches' | 'acres' | 'hectares' | 'tsubo';
  regionLabel: string;
  cityLabel: string;
  postalLabel: string;
}

export const INTERNATIONAL_COUNTRIES: CountryConfig[] = [
  { code: 'JP', name: 'Japan', flag: '🇯🇵', currency: 'JPY', defaultUnit: 'sqm', regionLabel: 'State / Province', cityLabel: 'City / Ward', postalLabel: 'Postal Code' },
  { code: 'LK', name: 'Sri Lanka', flag: '🇱🇰', currency: 'LKR', defaultUnit: 'perches', regionLabel: 'Province / District', cityLabel: 'City / Town', postalLabel: 'Postal Code' },
  { code: 'US', name: 'United States', flag: '🇺🇸', currency: 'USD', defaultUnit: 'sqft', regionLabel: 'State', cityLabel: 'City', postalLabel: 'ZIP Code' },
  { code: 'GB', name: 'United Kingdom', flag: '🇬🇧', currency: 'GBP', defaultUnit: 'sqft', regionLabel: 'County / Region', cityLabel: 'City / Town', postalLabel: 'Postcode' },
  { code: 'AU', name: 'Australia', flag: '🇦🇺', currency: 'AUD', defaultUnit: 'sqm', regionLabel: 'State / Territory', cityLabel: 'Suburb / City', postalLabel: 'Postcode' },
  { code: 'CA', name: 'Canada', flag: '🇨🇦', currency: 'CAD', defaultUnit: 'sqft', regionLabel: 'Province', cityLabel: 'City', postalLabel: 'Postal Code' },
  { code: 'AE', name: 'United Arab Emirates', flag: '🇦🇪', currency: 'AED', defaultUnit: 'sqft', regionLabel: 'Emirate', cityLabel: 'City / Community', postalLabel: 'P.O. Box / Postal' },
  { code: 'SG', name: 'Singapore', flag: '🇸🇬', currency: 'SGD', defaultUnit: 'sqft', regionLabel: 'Region', cityLabel: 'District', postalLabel: 'Postal Code' },
  { code: 'DE', name: 'Germany', flag: '🇩🇪', currency: 'EUR', defaultUnit: 'sqm', regionLabel: 'State (Bundesland)', cityLabel: 'City', postalLabel: 'Postleitzahl' },
  { code: 'FR', name: 'France', flag: '🇫🇷', currency: 'EUR', defaultUnit: 'sqm', regionLabel: 'Region', cityLabel: 'City', postalLabel: 'Code Postal' },
  { code: 'IN', name: 'India', flag: '🇮🇳', currency: 'INR', defaultUnit: 'sqft', regionLabel: 'State', cityLabel: 'City', postalLabel: 'PIN Code' },
  { code: 'KR', name: 'South Korea', flag: '🇰🇷', currency: 'KRW', defaultUnit: 'sqm', regionLabel: 'Province / Metro', cityLabel: 'City / District', postalLabel: 'Postal Code' },
  { code: 'TH', name: 'Thailand', flag: '🇹🇭', currency: 'THB', defaultUnit: 'sqm', regionLabel: 'Province', cityLabel: 'District / City', postalLabel: 'Postal Code' },
  { code: 'MY', name: 'Malaysia', flag: '🇲🇾', currency: 'MYR', defaultUnit: 'sqft', regionLabel: 'State', cityLabel: 'City', postalLabel: 'Postcode' },
  { code: 'NZ', name: 'New Zealand', flag: '🇳🇿', currency: 'NZD', defaultUnit: 'sqm', regionLabel: 'Region', cityLabel: 'City / Suburb', postalLabel: 'Postcode' },
  { code: 'CH', name: 'Switzerland', flag: '🇨🇭', currency: 'CHF', defaultUnit: 'sqm', regionLabel: 'Canton', cityLabel: 'City', postalLabel: 'Postal Code' },
  { code: 'NL', name: 'Netherlands', flag: '🇳🇱', currency: 'EUR', defaultUnit: 'sqm', regionLabel: 'Province', cityLabel: 'City', postalLabel: 'Postcode' },
  { code: 'ES', name: 'Spain', flag: '🇪🇸', currency: 'EUR', defaultUnit: 'sqm', regionLabel: 'Autonomous Community', cityLabel: 'City', postalLabel: 'Postal Code' },
  { code: 'IT', name: 'Italy', flag: '🇮🇹', currency: 'EUR', defaultUnit: 'sqm', regionLabel: 'Region', cityLabel: 'City', postalLabel: 'CAP' },
  { code: 'PT', name: 'Portugal', flag: '🇵🇹', currency: 'EUR', defaultUnit: 'sqm', regionLabel: 'District', cityLabel: 'City', postalLabel: 'Postal Code' },
  { code: 'QA', name: 'Qatar', flag: '🇶🇦', currency: 'QAR', defaultUnit: 'sqm', regionLabel: 'Municipality', cityLabel: 'City / Zone', postalLabel: 'Postal Code' },
  { code: 'SA', name: 'Saudi Arabia', flag: '🇸🇦', currency: 'SAR', defaultUnit: 'sqm', regionLabel: 'Province', cityLabel: 'City', postalLabel: 'Postal Code' },
  { code: 'PH', name: 'Philippines', flag: '🇵🇭', currency: 'PHP', defaultUnit: 'sqm', regionLabel: 'Province / Region', cityLabel: 'City', postalLabel: 'ZIP Code' },
  { code: 'ID', name: 'Indonesia', flag: '🇮🇩', currency: 'IDR', defaultUnit: 'sqm', regionLabel: 'Province', cityLabel: 'City / Regency', postalLabel: 'Postal Code' },
  { code: 'VN', name: 'Vietnam', flag: '🇻🇳', currency: 'VND', defaultUnit: 'sqm', regionLabel: 'Province / City', cityLabel: 'District', postalLabel: 'Postal Code' },
  { code: 'BR', name: 'Brazil', flag: '🇧🇷', currency: 'BRL', defaultUnit: 'sqm', regionLabel: 'State', cityLabel: 'City', postalLabel: 'CEP' },
  { code: 'MX', name: 'Mexico', flag: '🇲🇽', currency: 'MXN', defaultUnit: 'sqm', regionLabel: 'State', cityLabel: 'City', postalLabel: 'Postal Code' },
  { code: 'ZA', name: 'South Africa', flag: '🇿🇦', currency: 'ZAR', defaultUnit: 'sqm', regionLabel: 'Province', cityLabel: 'City', postalLabel: 'Postal Code' },
  { code: 'TR', name: 'Turkey', flag: '🇹🇷', currency: 'TRY', defaultUnit: 'sqm', regionLabel: 'Province', cityLabel: 'District / City', postalLabel: 'Postal Code' },
  { code: 'OTHER', name: 'Other International', flag: '🌍', currency: 'USD', defaultUnit: 'sqm', regionLabel: 'State / Province / Region', cityLabel: 'City / Town', postalLabel: 'Postal Code' },
];

export const ISO_CURRENCIES = [
  'JPY', 'LKR', 'USD', 'GBP', 'EUR', 'AUD', 'CAD', 'AED', 'SGD', 'INR',
  'KRW', 'THB', 'MYR', 'NZD', 'CHF', 'QAR', 'SAR', 'PHP', 'IDR', 'VND', 'BRL', 'MXN', 'ZAR', 'TRY',
];

export const MEASUREMENT_UNITS = [
  { value: 'sqm', label: 'Square meters (m²)' },
  { value: 'sqft', label: 'Square feet (sq ft)' },
  { value: 'perches', label: 'Perches' },
  { value: 'acres', label: 'Acres' },
  { value: 'hectares', label: 'Hectares' },
  { value: 'tsubo', label: 'Tsubo (坪)' },
] as const;

export const PROPERTY_TYPES = [
  { value: 'apartment', label: 'Apartment', category: 'residential' },
  { value: 'house', label: 'House', category: 'residential' },
  { value: 'condo', label: 'Condominium', category: 'residential' },
  { value: 'studio', label: 'Studio', category: 'residential' },
  { value: 'villa', label: 'Villa', category: 'residential' },
  { value: 'room', label: 'Room', category: 'residential' },
  { value: 'shared', label: 'Shared Accommodation', category: 'residential' },
  { value: 'land', label: 'Land', category: 'land' },
  { value: 'office', label: 'Office', category: 'commercial' },
  { value: 'commercial', label: 'Commercial Property', category: 'commercial' },
  { value: 'shop', label: 'Shop', category: 'commercial' },
  { value: 'warehouse', label: 'Warehouse', category: 'warehouse' },
  { value: 'building', label: 'Building', category: 'commercial' },
  { value: 'hotel', label: 'Hotel', category: 'commercial' },
  { value: 'other', label: 'Other', category: 'residential' },
] as const;

export const getCountryConfig = (code: string): CountryConfig =>
  INTERNATIONAL_COUNTRIES.find((c) => c.code === code) || INTERNATIONAL_COUNTRIES[0];
