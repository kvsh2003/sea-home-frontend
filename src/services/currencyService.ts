// Currency Service - Handles currency conversion
// Using a free API endpoint for currency conversion

interface CurrencyRates {
  [key: string]: number;
}

interface CurrencyResponse {
  success: boolean;
  rates?: CurrencyRates;
  base?: string;
  date?: string;
  error?: string;
}

class CurrencyService {
  private baseUrl = 'https://api.exchangerate-api.com/v4/latest';
  private cache: { [key: string]: { rates: CurrencyRates; timestamp: number } } = {};
  private cacheDuration = 3600000; // 1 hour in milliseconds

  // Clear cache (useful for debugging)
  clearCache() {
    this.cache = {};
    console.log('🗑️ Currency cache cleared');
  }

  // Get exchange rates for a base currency
  async getExchangeRates(baseCurrency: string = 'JPY'): Promise<CurrencyRates> {
    const cacheKey = baseCurrency;
    const cached = this.cache[cacheKey];

    // Return cached data if still valid
    if (cached && Date.now() - cached.timestamp < this.cacheDuration) {
      return cached.rates;
    }

    try {
      // Try to fetch from API
      const response = await fetch(`${this.baseUrl}/${baseCurrency}`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: CurrencyResponse = await response.json();

      if (data.success !== false && data.rates) {
        // Ensure base currency is always 1 in the rates
        const rates = { ...data.rates, [baseCurrency]: 1 };
        
        // Log for debugging
        console.log(`📊 API Response for ${baseCurrency}:`, {
          base: data.base || baseCurrency,
          ratesCount: Object.keys(rates).length,
          sampleRates: {
            USD: rates['USD'],
            LKR: rates['LKR'],
            EUR: rates['EUR']
          }
        });
        
        // Cache the rates
        this.cache[cacheKey] = {
          rates: rates,
          timestamp: Date.now()
        };
        
        return rates;
      } else {
        throw new Error(data.error || 'Failed to fetch exchange rates');
      }
    } catch (error) {
      console.warn('Error fetching exchange rates from API, using fallback rates:', error);
      
      // Return fallback rates if API fails
      const fallbackRates = this.getFallbackRates(baseCurrency);
      
      // Cache fallback rates for a shorter duration (15 minutes)
      this.cache[cacheKey] = {
        rates: fallbackRates,
        timestamp: Date.now() - (this.cacheDuration - 900000) // Cache for 15 min instead of 1 hour
      };
      
      return fallbackRates;
    }
  }

  // Convert amount from one currency to another
  async convert(
    amount: number,
    fromCurrency: string,
    toCurrency: string
  ): Promise<number> {
    if (fromCurrency === toCurrency) {
      return amount;
    }

    try {
      const rates = await this.getExchangeRates(fromCurrency);
      let rate = rates[toCurrency];

      if (!rate || rate <= 0 || isNaN(rate)) {
        console.warn(`⚠️ Exchange rate not found in API for ${toCurrency}, using fallback`);
        // Try fallback rates
        const fallbackRates = this.getFallbackRates(fromCurrency);
        const fallbackRate = fallbackRates[toCurrency];
        if (fallbackRate && fallbackRate > 0) {
          console.log(`📊 Using fallback rate: 1 ${fromCurrency} = ${fallbackRate} ${toCurrency}`);
          rate = fallbackRate;
        } else {
          throw new Error(`Exchange rate not found for ${toCurrency}`);
        }
      }

      console.log(`💱 Conversion: ${amount} ${fromCurrency} × ${rate} = ${amount * rate} ${toCurrency}`);
      return amount * rate;
    } catch (error) {
      console.error('Error converting currency:', error);
      // Return original amount if conversion fails
      return amount;
    }
  }

  // Get fallback rates (static rates as backup)
  private getFallbackRates(baseCurrency: string): CurrencyRates {
    // Fallback rates (approximate, should be updated periodically)
    const fallbackRates: { [key: string]: CurrencyRates } = {
      JPY: {
        USD: 0.0067,
        EUR: 0.0062,
        GBP: 0.0053,
        AUD: 0.0101,
        CAD: 0.0091,
        CHF: 0.0060,
        CNY: 0.048,
        INR: 0.56,
        KRW: 8.95,
        SGD: 0.0090,
        HKD: 0.052,
        THB: 0.24,
        PHP: 0.38,
        IDR: 105.5,
        MYR: 0.031,
        VND: 163.5,
        NZD: 0.011,
        MXN: 0.12,
        BRL: 0.033,
        ZAR: 0.12,
        RUB: 0.61,
        TRY: 0.22,
        AED: 0.025,
        SAR: 0.025,
        LKR: 2.01, // 1 JPY = ~2 LKR (calculated from USD: 300 LKR / 149.25 JPY ≈ 2.01)
        JPY: 1
      },
      USD: {
        JPY: 149.25,
        EUR: 0.92,
        GBP: 0.79,
        AUD: 1.51,
        CAD: 1.36,
        CHF: 0.89,
        CNY: 7.16,
        INR: 83.28,
        KRW: 1335.82,
        SGD: 1.34,
        HKD: 7.81,
        THB: 35.82,
        PHP: 56.75,
        IDR: 15750,
        MYR: 4.63,
        VND: 24400,
        NZD: 1.64,
        MXN: 17.05,
        BRL: 4.92,
        ZAR: 18.45,
        RUB: 91.05,
        TRY: 32.82,
        AED: 3.67,
        SAR: 3.75,
        LKR: 300,
        USD: 1
      }
    };

    return fallbackRates[baseCurrency] || fallbackRates.JPY;
  }
}

export default new CurrencyService();

