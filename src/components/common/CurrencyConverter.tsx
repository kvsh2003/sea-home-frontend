import React, { useState, useEffect } from 'react';
import { Popover, Select, Button, Typography, Divider, message, Grid, Modal } from 'antd';
import { DollarSign, ArrowRightLeft, Globe } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import currencyService from '../../services/currencyService';
import { useCurrency } from '../../contexts/CurrencyContext';

const { Text } = Typography;
const { Option } = Select;
const { useBreakpoint } = Grid;

// Country to Currency mapping (A to Z)
const countryCurrencyMap: { [key: string]: { code: string; name: string; symbol: string } } = {
  'Australia': { code: 'AUD', name: 'Australian Dollar', symbol: 'A$' },
  'Austria': { code: 'EUR', name: 'Euro', symbol: '€' },
  'Belgium': { code: 'EUR', name: 'Euro', symbol: '€' },
  'Brazil': { code: 'BRL', name: 'Brazilian Real', symbol: 'R$' },
  'Canada': { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$' },
  'China': { code: 'CNY', name: 'Chinese Yuan', symbol: '¥' },
  'Denmark': { code: 'DKK', name: 'Danish Krone', symbol: 'kr' },
  'Finland': { code: 'EUR', name: 'Euro', symbol: '€' },
  'France': { code: 'EUR', name: 'Euro', symbol: '€' },
  'Germany': { code: 'EUR', name: 'Euro', symbol: '€' },
  'Greece': { code: 'EUR', name: 'Euro', symbol: '€' },
  'Hong Kong': { code: 'HKD', name: 'Hong Kong Dollar', symbol: 'HK$' },
  'India': { code: 'INR', name: 'Indian Rupee', symbol: '₹' },
  'Indonesia': { code: 'IDR', name: 'Indonesian Rupiah', symbol: 'Rp' },
  'Ireland': { code: 'EUR', name: 'Euro', symbol: '€' },
  'Italy': { code: 'EUR', name: 'Euro', symbol: '€' },
  'Japan': { code: 'JPY', name: 'Japanese Yen', symbol: '¥' },
  'Malaysia': { code: 'MYR', name: 'Malaysian Ringgit', symbol: 'RM' },
  'Mexico': { code: 'MXN', name: 'Mexican Peso', symbol: '$' },
  'Netherlands': { code: 'EUR', name: 'Euro', symbol: '€' },
  'New Zealand': { code: 'NZD', name: 'New Zealand Dollar', symbol: 'NZ$' },
  'Philippines': { code: 'PHP', name: 'Philippine Peso', symbol: '₱' },
  'Poland': { code: 'PLN', name: 'Polish Zloty', symbol: 'zł' },
  'Portugal': { code: 'EUR', name: 'Euro', symbol: '€' },
  'Russia': { code: 'RUB', name: 'Russian Ruble', symbol: '₽' },
  'Saudi Arabia': { code: 'SAR', name: 'Saudi Riyal', symbol: '﷼' },
  'Singapore': { code: 'SGD', name: 'Singapore Dollar', symbol: 'S$' },
  'South Africa': { code: 'ZAR', name: 'South African Rand', symbol: 'R' },
  'South Korea': { code: 'KRW', name: 'South Korean Won', symbol: '₩' },
  'Sri Lanka': { code: 'LKR', name: 'Sri Lankan Rupee', symbol: 'Rs' },
  'Spain': { code: 'EUR', name: 'Euro', symbol: '€' },
  'Sweden': { code: 'SEK', name: 'Swedish Krona', symbol: 'kr' },
  'Switzerland': { code: 'CHF', name: 'Swiss Franc', symbol: 'CHF' },
  'Thailand': { code: 'THB', name: 'Thai Baht', symbol: '฿' },
  'Turkey': { code: 'TRY', name: 'Turkish Lira', symbol: '₺' },
  'United Arab Emirates': { code: 'AED', name: 'UAE Dirham', symbol: 'د.إ' },
  'United Kingdom': { code: 'GBP', name: 'British Pound', symbol: '£' },
  'United States': { code: 'USD', name: 'US Dollar', symbol: '$' },
  'Vietnam': { code: 'VND', name: 'Vietnamese Dong', symbol: '₫' },
};

// Sort countries alphabetically
const sortedCountries = Object.keys(countryCurrencyMap).sort();

interface CurrencyConverterProps {
  style?: React.CSSProperties;
}

const CurrencyConverter: React.FC<CurrencyConverterProps> = ({ style }) => {
  const { t } = useTranslation();
  const { currency, setCurrency } = useCurrency();
  const screens = useBreakpoint();
  const isMobile = !screens.md; // < 768px
  const [visible, setVisible] = useState(false);
  const [fromCountry, setFromCountry] = useState<string>('Japan');
  const [toCountry, setToCountry] = useState<string>('United States');
  const [loading, setLoading] = useState(false);
  const [applying, setApplying] = useState(false);
  const [rates, setRates] = useState<{ [key: string]: number }>({});

  // Helper function to handle missing translations
  const translate = (key: string, fallback: string): string => {
    const result = t(key);
    // Ensure result is a string
    if (typeof result !== 'string' || !result || result === key) return fallback;
    return result;
  };

  // Helper function for translations with interpolation and fallback
  const translateWithOptions = (key: string, options: Record<string, any>, fallback: string): string => {
    const result = t(key, options);
    // Ensure result is a string
    if (typeof result !== 'string' || !result || result === key) return fallback;
    return result;
  };

  const fromCurrency = countryCurrencyMap[fromCountry]?.code || 'JPY';
  const toCurrency = countryCurrencyMap[toCountry]?.code || 'USD';

  // Load exchange rates when component mounts or currencies change
  useEffect(() => {
    if (visible && fromCurrency) {
      loadExchangeRates();
    }
  }, [visible, fromCurrency, fromCountry, toCountry]);

  const loadExchangeRates = async () => {
    try {
      setLoading(true);
      const exchangeRates = await currencyService.getExchangeRates(fromCurrency);
      setRates(exchangeRates);
    } catch (error) {
      console.error('Error loading exchange rates:', error);
      message.error(translate('currencyConverter.failedToLoad', 'Failed to load exchange rates'));
    } finally {
      setLoading(false);
    }
  };

  const handleSwap = () => {
    const tempCountry = fromCountry;
    setFromCountry(toCountry);
    setToCountry(tempCountry);
  };

  const handleApplyToWeb = async () => {
    try {
      setApplying(true);
      
      // Ensure we have the latest exchange rate
      if (!rates[toCurrency] || rates[toCurrency] <= 0) {
        // Reload rates if not available
        await loadExchangeRates();
      }
      
      const displayedRate = rates[toCurrency];
      console.log(`🔄 Applying currency ${toCurrency} with rate: ${displayedRate}`);
      
      if (!displayedRate || displayedRate <= 0) {
        throw new Error(translateWithOptions('currencyConverter.rateNotAvailable', { currency: toCurrency }, `Exchange rate not available for ${toCurrency}. Please try again.`));
      }
      
      // Set the currency - this will fetch the rate again to ensure consistency
      await setCurrency(toCurrency);
      
      // Verify it was saved
      const savedCurrency = localStorage.getItem('seahome_selected_currency');
      if (savedCurrency === toCurrency) {
        const currencyName = countryCurrencyMap[toCountry]?.name || toCurrency;
        message.success(translateWithOptions('currencyConverter.currencyChanged', { name: currencyName }, `Currency changed to ${currencyName}`));
        setVisible(false);
        
        // Small delay to ensure state is updated, then reload
        setTimeout(() => {
          window.location.reload();
        }, 500);
      } else {
        throw new Error(translate('currencyConverter.currencyNotSaved', 'Currency was not saved correctly'));
      }
    } catch (error) {
      console.error('Error applying currency:', error);
      const errorMessage = error instanceof Error ? error.message : translate('currencyConverter.failedToApply', 'Failed to apply currency to website. Please try again.');
      message.error(errorMessage);
      setApplying(false);
    }
  };


  const content = (
    <div style={{ 
      width: '100%',
      padding: isMobile ? '0' : '8px 0' 
    }}>
      <div style={{ marginBottom: isMobile ? 16 : 16 }}>
        <Text strong style={{ fontSize: isMobile ? 18 : 16 }}>
          {translate('currencyConverter.title', 'Currency Converter')}
        </Text>
      </div>

      <div style={{ marginBottom: isMobile ? 16 : 16 }}>
        <Text type="secondary" style={{ fontSize: isMobile ? 13 : 12, display: 'block', marginBottom: 8 }}>
          {translate('currencyConverter.fromCountry', 'From Country')}
        </Text>
        <Select
          style={{ width: '100%' }}
          value={fromCountry}
          onChange={setFromCountry}
          showSearch
          filterOption={(input, option) => {
            const searchText = input.toLowerCase();
            const country = option?.value as string;
            const countryCode = countryCurrencyMap[country]?.code || '';
            return country.toLowerCase().includes(searchText) || 
                   countryCode.toLowerCase().includes(searchText);
          }}
          size={isMobile ? "large" : "large"}
        >
          {sortedCountries.map((country) => (
            <Option key={country} value={country}>
              {country} ({countryCurrencyMap[country].code})
            </Option>
          ))}
        </Select>
      </div>

      <div style={{ textAlign: 'center', marginBottom: isMobile ? 16 : 16 }}>
        <Button
          type="text"
          icon={<ArrowRightLeft size={isMobile ? 16 : 16} />}
          onClick={handleSwap}
          style={{ color: '#dc2626', fontSize: isMobile ? 14 : 14 }}
          size={isMobile ? "middle" : "middle"}
        >
          {translate('currencyConverter.swap', 'Swap')}
        </Button>
      </div>

      <div style={{ marginBottom: isMobile ? 16 : 16 }}>
        <Text type="secondary" style={{ fontSize: isMobile ? 13 : 12, display: 'block', marginBottom: 8 }}>
          {translate('currencyConverter.toCountry', 'To Country')}
        </Text>
        <Select
          style={{ width: '100%' }}
          value={toCountry}
          onChange={setToCountry}
          showSearch
          filterOption={(input, option) => {
            const searchText = input.toLowerCase();
            const country = option?.value as string;
            const countryCode = countryCurrencyMap[country]?.code || '';
            return country.toLowerCase().includes(searchText) || 
                   countryCode.toLowerCase().includes(searchText);
          }}
          size={isMobile ? "large" : "large"}
        >
          {sortedCountries.map((country) => (
            <Option key={country} value={country}>
              {country} ({countryCurrencyMap[country].code})
            </Option>
          ))}
        </Select>
      </div>

      <Divider style={{ margin: isMobile ? '16px 0' : '16px 0' }} />

      <div style={{
        padding: isMobile ? '16px' : '16px',
        backgroundColor: '#f5f5f5',
        borderRadius: '8px',
        textAlign: 'center'
      }}>
        <Text type="secondary" style={{ fontSize: isMobile ? 12 : 12, display: 'block', marginBottom: 8 }}>
          {translate('currencyConverter.exchangeRate', 'Exchange Rate')}
        </Text>
        {loading ? (
          <Text strong style={{ fontSize: isMobile ? 18 : 20, color: '#dc2626' }}>
            {translate('currencyConverter.loading', 'Loading...')}
          </Text>
        ) : fromCurrency === toCurrency ? (
          <Text strong style={{ fontSize: isMobile ? 18 : 20, color: '#dc2626' }}>
            1 {fromCurrency} = 1 {toCurrency}
          </Text>
        ) : (
          <Text strong style={{ fontSize: isMobile ? 18 : 20, color: '#dc2626' }}>
            1 {fromCurrency} = {rates[toCurrency] ? rates[toCurrency].toFixed(4) : '...'} {toCurrency}
          </Text>
        )}
        {rates[toCurrency] && (
          <Text type="secondary" style={{ fontSize: isMobile ? 11 : 10, display: 'block', marginTop: 6 }}>
            {translate('currencyConverter.thisRateWillBeApplied', 'This rate will be applied to all prices')}
          </Text>
        )}
      </div>

      <Divider style={{ margin: isMobile ? '16px 0' : '16px 0' }} />

      <Button
        type="primary"
        icon={<Globe size={isMobile ? 16 : 16} />}
        onClick={handleApplyToWeb}
        loading={applying}
        block
        size={isMobile ? "large" : "large"}
        style={{
          borderRadius: '8px',
          height: isMobile ? '44px' : '40px',
          fontWeight: '600',
          fontSize: isMobile ? 15 : 14
        }}
      >
        {translate('currencyConverter.applyToWeb', 'Apply to Web')}
      </Button>

      <Text type="secondary" style={{ fontSize: isMobile ? 12 : 11, display: 'block', marginTop: 12, textAlign: 'center' }}>
        {currency === toCurrency 
          ? translateWithOptions('currencyConverter.websiteCurrency', { currency }, `Website currency: ${currency}`)
          : translateWithOptions('currencyConverter.currentWillChange', { current: currency, to: toCurrency }, `Current: ${currency} → Will change to: ${toCurrency}`)}
      </Text>
    </div>
  );

  const triggerButton = (
    <Button
      type="text"
      icon={<DollarSign size={isMobile ? 14 : 16} strokeWidth={2.5} color="#dc2626" />}
      size="small"
      onClick={() => setVisible(true)}
      style={{
        borderRadius: '10px',
        width: isMobile ? '32px' : '36px',
        height: isMobile ? '32px' : '36px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(102, 126, 234, 0.1)',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(102, 126, 234, 0.2)',
        boxShadow: '0 4px 12px rgba(102, 126, 234, 0.15)',
        transition: 'all 0.3s ease',
        ...style
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = 'rgba(102, 126, 234, 0.2)';
        e.currentTarget.style.transform = 'translateY(-2px) scale(1.05)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = 'rgba(102, 126, 234, 0.1)';
        e.currentTarget.style.transform = 'translateY(0) scale(1)';
      }}
      aria-label={translate('currencyConverter.title', 'Currency Converter')}
    />
  );

  // Use Modal for mobile, Popover for desktop
  if (isMobile) {
    return (
      <>
        {triggerButton}
        <Modal
          title={translate('currencyConverter.modalTitle', 'Currency Converter')}
          open={visible}
          onCancel={() => setVisible(false)}
          footer={null}
          width="90%"
          style={{ top: 20 }}
          styles={{
            body: {
              padding: '20px'
            }
          }}
        >
          {content}
        </Modal>
      </>
    );
  }

  return (
    <Popover
      content={content}
      title={null}
      trigger="click"
      placement="bottomRight"
      open={visible}
      onOpenChange={setVisible}
      overlayStyle={{ zIndex: 1001 }}
      styles={{ 
        body: {
          width: 320
        }
      }}
    >
      {triggerButton}
    </Popover>
  );
};

export default CurrencyConverter;

