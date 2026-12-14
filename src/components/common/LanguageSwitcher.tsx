import React from 'react';
import { useTranslation } from 'react-i18next';
import { Globe } from 'lucide-react';

interface LanguageSwitcherProps {
  style?: React.CSSProperties;
}

const languages = [
  { code: 'en', label: 'EN' },
  { code: 'ja', label: '日本語' },
];

const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({ style }) => {
  const { i18n } = useTranslation();
  const currentLang = i18n.language?.startsWith('ja') ? 'ja' : 'en';

  const handleLanguageChange = (value: string) => {
    i18n.changeLanguage(value);
    localStorage.setItem('i18nextLng', value);
    localStorage.setItem('language', value);
  };

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        padding: '3px 4px 3px 8px',
        background: '#f4f5f7',
        border: '1px solid #e5e7eb',
        borderRadius: 999,
        ...style,
      }}
    >
      <Globe size={13} strokeWidth={2.2} color="#111827" style={{ marginRight: 2, flexShrink: 0 }} />
      {languages.map((lang) => {
        const isActive = currentLang === lang.code;
        return (
          <span
            key={lang.code}
            role="button"
            tabIndex={0}
            onClick={() => handleLanguageChange(lang.code)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleLanguageChange(lang.code);
              }
            }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              height: 24,
              padding: '0 9px',
              borderRadius: 999,
              background: isActive ? '#111827' : 'transparent',
              color: isActive ? '#ffffff' : '#374151',
              fontSize: 11.5,
              fontWeight: 600,
              cursor: 'pointer',
              lineHeight: 1,
              whiteSpace: 'nowrap',
              userSelect: 'none',
            }}
          >
            {lang.label}
          </span>
        );
      })}
    </div>
  );
};

export default LanguageSwitcher;
