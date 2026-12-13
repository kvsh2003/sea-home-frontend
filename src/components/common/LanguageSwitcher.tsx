import React from 'react';
import { useTranslation } from 'react-i18next';
import { Select } from 'antd';
import { Globe } from 'lucide-react';

const { Option } = Select;

interface LanguageSwitcherProps {
  style?: React.CSSProperties;
}

const languages = [
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語' },
  { code: 'zh', name: 'Mandarin', nativeName: '中文' },
  { code: 'ko', name: 'Korean', nativeName: '한국어' },
  { code: 'ne', name: 'Nepali', nativeName: 'नेपाली' },
  { code: 'my', name: 'Burmese', nativeName: 'မြန်မာ' },
  { code: 'tl', name: 'Tagalog', nativeName: 'Tagalog' },
  { code: 'vi', name: 'Vietnamese', nativeName: 'Tiếng Việt' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी' },
  { code: 'si', name: 'Sinhala', nativeName: 'සිංහල' }
];

const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({ style }) => {
  const { i18n } = useTranslation();
  const currentLang = i18n.language || 'en';

  const handleLanguageChange = (value: string) => {
    i18n.changeLanguage(value);
    localStorage.setItem('language', value);
  };

  return (
    <div 
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '6px 10px',
        background: 'rgba(102, 126, 234, 0.1)',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(102, 126, 234, 0.2)',
        borderRadius: '10px',
        boxShadow: '0 4px 12px rgba(102, 126, 234, 0.15)',
        transition: 'all 0.3s ease',
        ...style
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = 'rgba(102, 126, 234, 0.2)';
        e.currentTarget.style.transform = 'translateY(-2px)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = 'rgba(102, 126, 234, 0.1)';
        e.currentTarget.style.transform = 'translateY(0)';
      }}
    >
      <Globe size={14} strokeWidth={2.5} color="#dc2626" />
      <Select
        value={currentLang}
        onChange={handleLanguageChange}
        size="small"
        style={{
          minWidth: 100,
          fontSize: '11px'
        }}
        variant="borderless"
        classNames={{
          popup: {
            root: 'language-switcher-dropdown'
          }
        }}
      >
        {languages.map((lang) => (
          <Option key={lang.code} value={lang.code}>
            {lang.nativeName} ({lang.code.toUpperCase()})
          </Option>
        ))}
      </Select>
    </div>
  );
};

export default LanguageSwitcher;

