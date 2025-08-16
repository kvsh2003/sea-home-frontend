import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { furnitureVendorService, FurnitureVendor } from '../services/furnitureVendorService';

interface FurnitureVendorAuthContextType {
  vendor: FurnitureVendor | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<any>;
  logout: () => void;
  register: (data: any) => Promise<any>;
  updateVendor: (data: Partial<FurnitureVendor>) => Promise<any>;
  loading: boolean;
}

const FurnitureVendorAuthContext = createContext<FurnitureVendorAuthContextType | undefined>(undefined);

interface FurnitureVendorAuthProviderProps {
  children: ReactNode;
}

export const FurnitureVendorAuthProvider: React.FC<FurnitureVendorAuthProviderProps> = ({ children }) => {
  const [vendor, setVendor] = useState<FurnitureVendor | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  // Initialize auth state on mount
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        if (furnitureVendorService.isAuthenticated()) {
          const currentVendor = furnitureVendorService.getCurrentVendor();
          if (currentVendor) {
            setVendor(currentVendor);
            setIsAuthenticated(true);
            
            // Fetch latest profile data
            try {
              const response = await furnitureVendorService.getProfile();
              // Backend returns vendor data in response.data
              const latestVendor = response.data || response.vendor;
              setVendor(latestVendor);
            } catch (error) {
              // If profile fetch fails, user might be logged out
              console.error('Failed to fetch vendor profile:', error);
              furnitureVendorService.logout();
              setVendor(null);
              setIsAuthenticated(false);
            }
          }
        }
      } catch (error) {
        console.error('Error initializing furniture vendor auth:', error);
        furnitureVendorService.logout();
        setVendor(null);
        setIsAuthenticated(false);
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      setLoading(true);
      const response = await furnitureVendorService.login({ email, password });
      
      // Backend returns vendor data in response.data
      const vendorData = response.data || response.vendor;
      setVendor(vendorData);
      setIsAuthenticated(true);
      
      return response;
    } catch (error: any) {
      setVendor(null);
      setIsAuthenticated(false);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const register = async (data: any) => {
    try {
      setLoading(true);
      const response = await furnitureVendorService.register(data);
      return response;
    } catch (error: any) {
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    furnitureVendorService.logout();
    setVendor(null);
    setIsAuthenticated(false);
  };

  const updateVendor = async (data: Partial<FurnitureVendor>) => {
    try {
      const response = await furnitureVendorService.updateProfile(data);
      // Backend returns vendor data in response.data
      const vendorData = response.data || response.vendor;
      setVendor(vendorData);
      return response;
    } catch (error: any) {
      throw error;
    }
  };

  const value = {
    vendor,
    isAuthenticated,
    login,
    logout,
    register,
    updateVendor,
    loading
  };

  return (
    <FurnitureVendorAuthContext.Provider value={value}>
      {children}
    </FurnitureVendorAuthContext.Provider>
  );
};

export const useFurnitureVendorAuth = (): FurnitureVendorAuthContextType => {
  const context = useContext(FurnitureVendorAuthContext);
  if (context === undefined) {
    throw new Error('useFurnitureVendorAuth must be used within a FurnitureVendorAuthProvider');
  }
  return context;
};

export default FurnitureVendorAuthContext;

