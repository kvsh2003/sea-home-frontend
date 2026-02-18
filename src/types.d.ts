export interface Property {
  id: string;
  title: string;
  description: string;
  price: number;
  location: string;
  bedrooms: number;
  bathrooms: number;
  area: number;
  type: 'apartment' | 'house' | 'condo';
  status: 'available' | 'sold' | 'rented';
  images: string[];
  amenities: string[];
  agent: {
    id: string;
    name: string;
    email: string;
    phone: string;
    avatar: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface User {
  _id: string;
  id?: string; // Alternative ID field (for compatibility)
  name: string;
  email: string;
  role: 'user' | 'company' | 'admin' | 'agent' | 'furniture_vendor' | 'marketing';
  visaType?: string;
  phone?: string;
  avatar?: string; // User avatar image URL
  seahomeEmail?: string;
  seahomeId?: string;
  seahomeEmailChanged?: boolean; // Flag indicating if seahome email was changed
  isVerified?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ApartmentType {
  id: string;
  name: string;
  description: string;
  price: number;
  location: string;
  bedrooms: number;
  bathrooms: number;
  area: number;
  images: string[];
  amenities: string[];
  status: 'available' | 'sold' | 'rented';
}

export interface Inquiry {
  id: string;
  propertyId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  message: string;
  status: 'new' | 'contacted' | 'qualified' | 'closed';
  createdAt: string;
  updatedAt: string;
} 