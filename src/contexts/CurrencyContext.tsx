import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import currencyService from '../services/currencyService';

interface CurrencyContextType {
  currency: string;
  currencySymbol: string;
  exchangeRate: number;
  setCurrency: (currencyCode: string) => Promise<void>;
  convertPrice: (priceInJPY: number) => number;
  formatPrice: (priceInJPY: number) => string;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

const CURRENCY_STORAGE_KEY = 'seahome_selected_currency';
const DEFAULT_CURRENCY = 'JPY';

// Currency symbol mapping
const currencySymbols: { [key: string]: string } = {
  'JPY': '¥',
  'USD': '$',
  'EUR': '€',
  'GBP': '£',
  'AUD': 'A$',
  'CAD': 'C$',
  'CHF': 'CHF',
  'CNY': '¥',
  'INR': '₹',
  'KRW': '₩',
  'SGD': 'S$',
  'HKD': 'HK$',
  'THB': '฿',
  'PHP': '₱',
  'IDR': 'Rp',
  'MYR': 'RM',
  'VND': '₫',
  'NZD': 'NZ$',
  'MXN': '$',
  'BRL': 'R$',
  'ZAR': 'R',
  'RUB': '₽',
  'TRY': '₺',
  'AED': 'د.إ',
  'SAR': '﷼',
  'LKR': 'Rs',
  'DKK': 'kr',
  'SEK': 'kr',
  'PLN': 'zł',
};

export const CurrencyProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currency, setCurrencyState] = useState<string>(DEFAULT_CURRENCY);
  const [exchangeRate, setExchangeRate] = useState<number>(1);
  const [loading, setLoading] = useState(false);

  // Load currency from localStorage on mount
  useEffect(() => {
    const loadSavedCurrency = async () => {
      const savedCurrency = localStorage.getItem(CURRENCY_STORAGE_KEY);
      if (savedCurrency) {
        if (savedCurrency === DEFAULT_CURRENCY) {
          setCurrencyState(DEFAULT_CURRENCY);
          setExchangeRate(1);
        } else {
          await setCurrencyInternal(savedCurrency);
        }
      } else {
        // Set default currency
        setCurrencyState(DEFAULT_CURRENCY);
        setExchangeRate(1);
      }
    };
    loadSavedCurrency();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setCurrencyInternal = async (currencyCode: string) => {
    if (currencyCode === 'JPY') {
      setCurrencyState('JPY');
      setExchangeRate(1);
      localStorage.setItem(CURRENCY_STORAGE_KEY, 'JPY');
      return;
    }

    try {
      setLoading(true);
      // Get exchange rate from JPY to selected currency
      // convert(1, 'JPY', currencyCode) returns the rate directly (1 JPY = rate currencyCode)
      const rate = await currencyService.convert(1, 'JPY', currencyCode);
      
      console.log(`💰 Setting currency: ${currencyCode}, Rate from service: ${rate}`);
      
      if (rate && rate > 0 && !isNaN(rate) && isFinite(rate)) {
        setCurrencyState(currencyCode);
        setExchangeRate(rate);
        localStorage.setItem(CURRENCY_STORAGE_KEY, currencyCode);
        console.log(`✅ Currency set: ${currencyCode} with exchange rate: ${rate}`);
      } else {
        console.error(`❌ Invalid exchange rate: ${rate}`);
        throw new Error(`Invalid exchange rate: ${rate}`);
      }
    } catch (error) {
      console.error('Error setting currency:', error);
      // Fallback to JPY if conversion fails
      setCurrencyState('JPY');
      setExchangeRate(1);
      localStorage.setItem(CURRENCY_STORAGE_KEY, 'JPY');
    } finally {
      setLoading(false);
    }
  };

  const setCurrency = async (currencyCode: string) => {
    await setCurrencyInternal(currencyCode);
  };

  const convertPrice = (priceInJPY: number): number => {
    if (!priceInJPY || isNaN(priceInJPY)) {
      return 0;
    }
    const converted = priceInJPY * exchangeRate;
    // Debug log for first few conversions
    if (Math.random() < 0.1) { // Log 10% of conversions to avoid spam
      console.log(`💵 Price conversion: ${priceInJPY} JPY × ${exchangeRate} = ${converted} ${currency}`);
    }
    return converted;
  };

  const formatPrice = (priceInJPY: number): string => {
    if (!priceInJPY || isNaN(priceInJPY)) {
      return currencySymbols[currency] || currency + '0';
    }
    
    const convertedPrice = convertPrice(priceInJPY);
    const symbol = currencySymbols[currency] || currency;
    
    // Currencies that don't use decimals
    const noDecimalCurrencies = ['JPY', 'KRW', 'VND', 'IDR', 'LKR'];
    
    if (noDecimalCurrencies.includes(currency)) {
      return `${symbol}${Math.round(convertedPrice).toLocaleString()}`;
    }
    
    return `${symbol}${convertedPrice.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
  };

  const value: CurrencyContextType = {
    currency,
    currencySymbol: currencySymbols[currency] || currency,
    exchangeRate,
    setCurrency,
    convertPrice,
    formatPrice,
  };

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
};

export const useCurrency = (): CurrencyContextType => {
  const context = useContext(CurrencyContext);
  if (context === undefined) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  return context;
};

