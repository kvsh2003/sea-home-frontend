import React from 'react';
import { useTranslation } from 'react-i18next';
import { Globe } from 'lucide-react';
import { switchSiteLanguage } from '../../utils/googleTranslate';

interface LanguageSwitcherProps {
  style?: React.CSSProperties;
}

const languages: Array<{ code: 'en' | 'ja'; label: string }> = [
  { code: 'en', label: 'EN' },
  { code: 'ja', label: '日本語' },
];

const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({ style }) => {
  const { i18n } = useTranslation();
  const currentLang = i18n.language?.startsWith('ja') ? 'ja' : 'en';

  return (
    <div
      className="lang-switcher-pill notranslate"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        height: 40,
        padding: '0 6px 0 12px',
        background: '#ffffff',
        border: '1px solid #e5e7eb',
        borderRadius: 999,
        boxSizing: 'border-box',
        ...style,
      }}
    >
      <Globe size={14} strokeWidth={2.2} color="#111827" style={{ marginRight: 2, flexShrink: 0 }} />
      {languages.map((lang) => {
        const isActive = currentLang === lang.code;
        return (
          <span
            key={lang.code}
            role="button"
            tabIndex={0}
            className={`lang-switcher-item notranslate ${isActive ? 'active' : ''}`}
            onClick={() => switchSiteLanguage(lang.code)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                switchSiteLanguage(lang.code);
              }
            }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              height: 28,
              padding: '0 11px',
              borderRadius: 999,
              fontSize: 12,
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
