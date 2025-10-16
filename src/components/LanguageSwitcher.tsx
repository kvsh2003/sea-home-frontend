import React from 'react';
import { useTranslation } from 'react-i18next';
import { Switch } from 'antd';
import { Globe } from 'lucide-react';

interface LanguageSwitcherProps {
  style?: React.CSSProperties;
}

const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({ style }) => {
  const { i18n } = useTranslation();
  const isJapanese = i18n.language === 'ja';

  const handleLanguageChange = (checked: boolean) => {
    const newLang = checked ? 'ja' : 'en';
    i18n.changeLanguage(newLang);
    localStorage.setItem('language', newLang);
  };

  return (
    <div 
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        padding: '8px 14px',
        background: 'rgba(102, 126, 234, 0.1)',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(102, 126, 234, 0.2)',
        borderRadius: '12px',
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
      <Globe size={16} strokeWidth={2.5} color="#667eea" />
      <span style={{ 
        fontSize: '13px', 
        color: isJapanese ? 'rgba(26, 35, 126, 0.5)' : '#1a237e',
        fontWeight: isJapanese ? '600' : '700',
        transition: 'all 0.3s ease',
        letterSpacing: '0.5px'
      }}>
        EN
      </span>
      <Switch
        checked={isJapanese}
        onChange={handleLanguageChange}
        size="small"
        style={{
          backgroundColor: isJapanese ? '#667eea' : 'rgba(102, 126, 234, 0.3)',
          border: '1px solid rgba(102, 126, 234, 0.3)'
        }}
      />
      <span style={{ 
        fontSize: '13px', 
        color: isJapanese ? '#1a237e' : 'rgba(26, 35, 126, 0.5)',
        fontWeight: isJapanese ? '700' : '600',
        transition: 'all 0.3s ease',
        letterSpacing: '0.5px'
      }}>
        日本語
      </span>
    </div>
  );
};

export default LanguageSwitcher;

