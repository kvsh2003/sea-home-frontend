export interface Property {
  id: string;
  title: string;
  description: string;
  price: number;
  currency: string;
  location: string;
  city: string;
  propertyType: PropertyType;
  apartmentType?: ApartmentType;
  bedrooms: number;
  bathrooms: number;
  size: number;
  sizeUnit: string;
  images: string[];
  amenities: string[];
  availableFrom: string;
  isAvailable: boolean;
  isFurnished: boolean;
  hasParking: boolean;
  hasGarden: boolean;
  hasBalcony: boolean;
  isPetFriendly: boolean;
  isStudentFriendly: boolean;
  distanceToStation?: number; // in minutes
  stationName?: string;
  visaTypes?: VisaType[];
  contactInfo: ContactInfo;
  createdAt: string;
  updatedAt: string;
  status?: 'active' | 'applied' | 'sold' | 'rejected';
}

export type PropertyType = 
  | 'apartment'
  | 'house'
  | 'studio'
  | 'shared-room'
  | 'student-housing'
  | 'short-term';

export type ApartmentType = 
  | '1R'
  | '1K'
  | '1DK'
  | '1LDK'
  | '2K'
  | '2DK'
  | '2LDK'
  | '3K'
  | '3DK'
  | '3LDK'
  | '4K'
  | '4DK'
  | '4LDK'
  | '5K+';

export type VisaType = 
  | 'tourist'
  | 'student'
  | 'work'
  | 'spouse'
  | 'permanent-resident'
  | 'business'
  | 'working-holiday'
  | 'specified-skilled-worker'
  | 'refugee'
  | 'all';

export interface ContactInfo {
  name: string;
  email: string;
  phone: string;
  whatsapp?: string;
}

export interface SearchFilters {
  propertyType?: PropertyType[];
  apartmentType?: ApartmentType[];
  minPrice?: number;
  maxPrice?: number;
  bedrooms?: number;
  bathrooms?: number;
  prefecture?: string;
  city?: string;
  distanceToStation?: number;
  stationName?: string;
  nearStations?: string[];
  visaTypes?: VisaType[];
  isFurnished?: boolean;
  hasParking?: boolean;
  isPetFriendly?: boolean;
  isStudentFriendly?: boolean;
  // New fields for enhanced search
  applicationLocation?: string; // "lives_in_japan" or "lives_in_foreign_country"
  rentBudget?: string;
  initialCost?: string;
  residents?: string;
  moveInDate?: string;
  layout?: string;
  japaneseLevel?: string;
  visaType?: string;
  additionalNotes?: string;
  // New conditional fields for family/friends
  numberOfPersons?: string;
  hasChildrenUnder10?: string;
  // Contact information
  countryCode?: string;
  phoneNumber?: string;
  whatsappAvailable?: boolean;
  availableSocialMedia?: string[]; // Array of social media options: 'whatsapp', 'facebook', 'line'
  // User information for anonymous users
  customerName?: string;
  customerEmail?: string;
  // Extended housing request fields
  country?: string;
  schoolLocation?: string;
  schoolName?: string;
  workplaceLocation?: string;
  workplaceName?: string;
  relation?: string;
  hasJapaneseEmergencyContact?: string;
  customerSnsLink?: string;
  customerSnsGroupLink?: string;
  // Agent-specific fields
  customerUserId?: string;
} 