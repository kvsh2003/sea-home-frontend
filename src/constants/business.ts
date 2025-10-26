// Business Constants - Centralized business logic values
export const BUSINESS_CONSTANTS = {
  // Visa Types
  VISA_TYPES: [
    'Student Visa',
    'Working Visa', 
    'Permanent Resident',
    'Citizen',
    'Refugee Visa',
    'SSW Visa',
    'All Visa Types'
  ],

  // Property Amenities
  AMENITIES: [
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
    'Pet Friendly',
    'Furnished',
    'Unfurnished'
  ],

  // Property Layouts
  LAYOUTS: [
    '1R', '1K', '1DK', '1LDK',
    '2K', '2DK', '2LDK',
    '3K', '3DK', '3LDK',
    '4K', '4DK', '4LDK',
    '5K+', '5DK+', '5LDK+'
  ],

  // Price Ranges (in JPY)
  PRICE_RANGES: {
    RENT: [
      { value: '0-30000', label: '¥30,000 below' },
      { value: '30000-40000', label: '¥30,000 - ¥40,000' },
      { value: '40000-50000', label: '¥40,000 - ¥50,000' },
      { value: '50000-60000', label: '¥50,000 - ¥60,000' },
      { value: '60000-70000', label: '¥60,000 - ¥70,000' },
      { value: '70000-80000', label: '¥70,000 - ¥80,000' },
      { value: '80000-100000', label: '¥80,000 - ¥100,000' },
      { value: '100000-120000', label: '¥100,000 - ¥120,000' },
      { value: '120000-150000', label: '¥120,000 - ¥150,000' },
      { value: '150000+', label: '¥150,000+' }
    ],
    INITIAL_COST: [
      { value: '0-100000', label: '¥0 - ¥100,000' },
      { value: '100000-150000', label: '¥100,000 - ¥150,000' },
      { value: '150000-200000', label: '¥150,000 - ¥200,000' },
      { value: '200000-250000', label: '¥200,000 - ¥250,000' },
      { value: '250000-300000', label: '¥250,000 - ¥300,000' },
      { value: '300000-350000', label: '¥300,000 - ¥350,000' },
      { value: '350000-400000', label: '¥350,000 - ¥400,000' },
      { value: '400000+', label: '¥400,000+' }
    ]
  },

  // Property Status
  PROPERTY_STATUS: {
    ACTIVE: 'active',
    INACTIVE: 'inactive',
    RENTED: 'rented',
    MAINTENANCE: 'maintenance'
  },

  // Application Status
  APPLICATION_STATUS: {
    PENDING: 'pending',
    APPROVED: 'approved',
    REJECTED: 'rejected',
    UNDER_REVIEW: 'under_review'
  },

  // User Roles
  USER_ROLES: {
    USER: 'user',
    AGENT: 'agent',
    ADMIN: 'admin',
    VENDOR: 'vendor'
  },

  // Default Values
  DEFAULTS: {
    PAGE_SIZE: 10,
    REFRESH_INTERVAL: 30000, // 30 seconds
    UPLOAD_MAX_SIZE: 5 * 1024 * 1024, // 5MB
    SESSION_TIMEOUT: 24 * 60 * 60 * 1000, // 24 hours
    MAX_PROPERTY_IMAGES: 15 // Maximum number of property images allowed
  },

  // Validation Rules
  VALIDATION: {
    MIN_RENT: 10000,
    MAX_RENT: 1000000,
    MIN_SIZE: 10,
    MAX_SIZE: 1000,
    MIN_DEPOSIT: 0,
    MAX_DEPOSIT: 10000000
  }
};

// Helper functions
export const getVisaTypeLabel = (value: string) => {
  const visaType = BUSINESS_CONSTANTS.VISA_TYPES.find(type => 
    type.toLowerCase().replace(' ', '_') === value.toLowerCase()
  );
  return visaType || value;
};

export const getAmenityLabel = (value: string) => {
  return BUSINESS_CONSTANTS.AMENITIES.includes(value) ? value : value;
};

export const formatCurrency = (amount: number, currency: string = 'JPY') => {
  return new Intl.NumberFormat('ja-JP', {
    style: 'currency',
    currency: currency
  }).format(amount);
};

export const getPriceRangeLabel = (value: string, type: 'rent' | 'initial_cost' = 'rent') => {
  const ranges = type === 'rent' ? BUSINESS_CONSTANTS.PRICE_RANGES.RENT : BUSINESS_CONSTANTS.PRICE_RANGES.INITIAL_COST;
  const range = ranges.find(r => r.value === value);
  return range ? range.label : value;
};
