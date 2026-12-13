import React, { useState, useEffect } from 'react';
import { Button, Typography, Space } from 'antd';
import { useTranslation } from 'react-i18next';
import { useNavigate, useLocation } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';

const { Text } = Typography;

const TERMS_ACCEPTANCE_KEY = 'seahome_terms_accepted';

const TermsAcceptanceModal: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const [visible, setVisible] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    // Check if user has already accepted
    const hasAccepted = localStorage.getItem(TERMS_ACCEPTANCE_KEY);
    
    // Don't show modal on terms or privacy pages
    const isOnTermsOrPrivacyPage = location.pathname === '/terms' || location.pathname === '/privacy';
    
    // Check screen size
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);

    // Show modal if not accepted and not on terms/privacy pages
    if (!hasAccepted && !isOnTermsOrPrivacyPage) {
      setVisible(true);
    } else {
      setVisible(false);
    }

    return () => window.removeEventListener('resize', checkMobile);
  }, [location.pathname]);

  const handleAccept = () => {
    localStorage.setItem(TERMS_ACCEPTANCE_KEY, 'true');
    localStorage.setItem(`${TERMS_ACCEPTANCE_KEY}_date`, new Date().toISOString());
    setVisible(false);
  };

  const handleDecline = () => {
    // Show warning but keep banner visible
    // User can still accept later
  };

  const handleViewTerms = () => {
    navigate('/terms');
    setVisible(false);
  };

  const handleViewPrivacy = () => {
    navigate('/privacy');
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 10000,
        background: 'linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%)',
        borderTop: '2px solid #1890ff',
        boxShadow: '0 -4px 20px rgba(0, 0, 0, 0.15)',
        padding: isMobile ? '12px 16px' : '16px 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: isMobile ? '12px' : '16px',
      }}
    >
      <div style={{ flex: 1, minWidth: isMobile ? '100%' : '300px' }}>
        <Text style={{ fontSize: isMobile ? '13px' : '14px', color: '#333', lineHeight: 1.5 }}>
          {t('terms.banner.message', 'We use cookies and similar technologies to provide, protect and improve our services. By continuing, you agree to our')}{' '}
          <Button 
            type="link" 
            onClick={handleViewTerms}
            style={{ 
              padding: 0, 
              height: 'auto', 
              fontSize: isMobile ? '13px' : '14px',
              fontWeight: 600,
              color: '#1890ff'
            }}
          >
            {t('terms.banner.terms', 'Terms and Conditions')}
          </Button>
          {' '}{t('terms.banner.and', 'and')}{' '}
          <Button 
            type="link" 
            onClick={handleViewPrivacy}
            style={{ 
              padding: 0, 
              height: 'auto', 
              fontSize: isMobile ? '13px' : '14px',
              fontWeight: 600,
              color: '#1890ff'
            }}
          >
            {t('terms.banner.privacy', 'Privacy Policy')}
          </Button>
          .
        </Text>
      </div>
      
      <Space size="small" style={{ flexShrink: 0 }}>
        <Button
          type="default"
          size={isMobile ? 'small' : 'middle'}
          onClick={handleDecline}
          style={{
            borderColor: '#d9d9d9',
            color: '#666'
          }}
        >
          {t('terms.banner.decline', 'Decline')}
        </Button>
        <Button
          type="primary"
          size={isMobile ? 'small' : 'middle'}
          icon={<CheckCircle size={16} />}
          onClick={handleAccept}
          style={{
            background: 'linear-gradient(135deg, #1890ff 0%, #722ed1 100%)',
            border: 'none',
            fontWeight: 600
          }}
        >
          {t('terms.banner.accept', 'Accept')}
        </Button>
      </Space>
    </div>
  );
};

export default TermsAcceptanceModal;

