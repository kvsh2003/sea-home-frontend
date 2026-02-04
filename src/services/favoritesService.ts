import { Property, PropertyType, ApartmentType } from '../types/Property';
import { normalizeImageUrl } from '../utils/imageUrl';

export interface FavoriteProperty {
  id: string;
  propertyId: string;
  userId: string;
  property: MinimalProperty;
  addedAt: Date;
}

export interface MinimalProperty {
  id: string;
  title: string;
  price: number;
  currency: string;
  location: string;
  city: string;
  propertyType: PropertyType;
  apartmentType?: ApartmentType;
  bedrooms: number;
  size: number;
  sizeUnit: string;
  image: string;
  isFurnished: boolean;
  isPetFriendly: boolean;
  isStudentFriendly: boolean;
}

class FavoritesService {
  private readonly FAVORITES_KEY = 'seahome_favorites';

  // Get all favorites for the current user
  getFavorites(): FavoriteProperty[] {
    try {
      const favorites = localStorage.getItem(this.FAVORITES_KEY);
      if (favorites) {
        const parsed = JSON.parse(favorites);
        return parsed.map((fav: any) => ({
          ...fav,
          addedAt: new Date(fav.addedAt)
        }));
      }
      return [];
    } catch (error) {
      console.error('Error getting favorites:', error);
      return [];
    }
  }

  // Add a property to favorites
  addToFavorites(property: Property): boolean {
    try {
      // Validate property object
      if (!property || !property.id) {
        console.error('❌ Invalid property object:', property);
        return false;
      }
      
      const favorites = this.getFavorites();
      const userId = this.getCurrentUserId();
      
      // Check if already in favorites
      const exists = favorites.some(fav => fav.propertyId === property.id);
      
      if (exists) {
        return false; // Already in favorites
      }

      // Create a minimal property object to reduce storage size
      const cleanProperty = {
        id: property.id,
        title: property.title,
        price: property.price,
        currency: property.currency,
        location: property.location,
        city: property.city,
        propertyType: property.propertyType,
        apartmentType: property.apartmentType,
        bedrooms: property.bedrooms,
        size: property.size,
        sizeUnit: property.sizeUnit,
        // Only store first image to reduce size
        image: property.images && property.images.length > 0 ? normalizeImageUrl(property.images[0]) : '',
        isFurnished: property.isFurnished,
        isPetFriendly: property.isPetFriendly,
        isStudentFriendly: property.isStudentFriendly
      };

      const newFavorite: FavoriteProperty = {
        id: Date.now().toString(),
        propertyId: property.id,
        userId: userId,
        property: cleanProperty,
        addedAt: new Date()
      };

      favorites.push(newFavorite);
      
      // Serialize to JSON
      const jsonString = JSON.stringify(favorites);
      
      try {
        localStorage.setItem(this.FAVORITES_KEY, jsonString);
        console.log('✅ Successfully added to favorites');
        
        // Dispatch custom event for same-tab updates
        window.dispatchEvent(new CustomEvent('favoritesChanged', { 
          detail: { action: 'add', propertyId: property.id } 
        }));
        
        return true;
      } catch (storageError) {
        console.error('❌ Error adding to favorites:', storageError);
        if (storageError instanceof Error) {
          console.error('❌ Error details:', storageError.message);
          console.error('❌ Error stack:', storageError.stack);
          
          // If it's a quota error, try clearing existing favorites and retry
          if (storageError.message.includes('quota') || storageError.message.includes('QuotaExceededError')) {
            console.log('🔍 Quota exceeded, clearing existing favorites and retrying...');
            this.clearExistingFavorites();
            
            // Try again with just this one favorite
            try {
              const singleFavorite = [newFavorite];
              const jsonString = JSON.stringify(singleFavorite);
              localStorage.setItem(this.FAVORITES_KEY, jsonString);
              console.log('✅ Successfully added to favorites after clearing quota');
              return true;
            } catch (retryError) {
              console.error('❌ Still failed after clearing quota:', retryError);
              return false;
            }
          }
        }
        return false;
      }
    } catch (error) {
      console.error('❌ Error adding to favorites:', error);
      if (error instanceof Error) {
        console.error('❌ Error details:', error.message);
        console.error('❌ Error stack:', error.stack);
      }
      return false;
    }
  }

  // Remove a property from favorites
  removeFromFavorites(propertyId: string): boolean {
    try {
      const favorites = this.getFavorites();
      const filtered = favorites.filter(fav => fav.propertyId !== propertyId);
      localStorage.setItem(this.FAVORITES_KEY, JSON.stringify(filtered));
      
      // Dispatch custom event for same-tab updates
      window.dispatchEvent(new CustomEvent('favoritesChanged', { 
        detail: { action: 'remove', propertyId } 
      }));
      
      return true;
    } catch (error) {
      console.error('Error removing from favorites:', error);
      return false;
    }
  }

  // Check if a property is in favorites
  isFavorite(propertyId: string): boolean {
    try {
      const favorites = this.getFavorites();
      return favorites.some(fav => fav.propertyId === propertyId);
    } catch (error) {
      console.error('Error checking favorite status:', error);
      return false;
    }
  }

  // Get favorite count for current user
  getFavoriteCount(): number {
    try {
      const favorites = this.getFavorites();
      return favorites.length;
    } catch (error) {
      console.error('Error getting favorite count:', error);
      return 0;
    }
  }

  // Clear all favorites for current user
  clearFavorites(): boolean {
    try {
      localStorage.removeItem(this.FAVORITES_KEY);
      return true;
    } catch (error) {
      console.error('Error clearing favorites:', error);
      return false;
    }
  }

  // Clear existing favorites to fix quota issues
  clearExistingFavorites(): boolean {
    try {
      localStorage.removeItem(this.FAVORITES_KEY);
      return true;
    } catch (error) {
      console.error('❌ Error clearing existing favorites:', error);
      return false;
    }
  }

  // Get current user ID from authentication context
  private getCurrentUserId(): string {
    // Try to get user ID from localStorage first (set by AuthContext)
    const userData = localStorage.getItem('seahome_user_data');
    if (userData) {
      try {
        const user = JSON.parse(userData);
        return user._id || user.id || 'anonymous';
      } catch (error) {
        console.error('Error parsing user data:', error);
      }
    }
    
    // Fallback to simple user ID
    const userId = localStorage.getItem('seahome_user_id');
    if (userId) {
      return userId;
    }
    
    // Generate a simple user ID if none exists
    const newUserId = 'user_' + Date.now();
    localStorage.setItem('seahome_user_id', newUserId);
    return newUserId;
  }

  // Get favorites for a specific user
  getFavoritesForUser(userId: string): FavoriteProperty[] {
    try {
      const favorites = this.getFavorites();
      return favorites.filter(fav => fav.userId === userId);
    } catch (error) {
      console.error('Error getting favorites for user:', error);
      return [];
    }
  }
}

export default new FavoritesService(); 