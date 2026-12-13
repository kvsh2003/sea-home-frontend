import React, { useState, useEffect } from 'react';
import { Modal, Form, Select, Button, Typography, Space, message } from 'antd';
import { useTranslation } from 'react-i18next';

const { Title, Text } = Typography;
const { Option } = Select;

const WELCOME_MODAL_KEY = 'seahome_welcome_modal_shown';

// Language mapping for Google Translate
const languageMap: Record<string, string> = {
  'en': 'en',
  'ja': 'ja',
  'zh': 'zh-CN',
  'ko': 'ko',
  'ne': 'ne',
  'my': 'my',
  'tl': 'tl',
  'vi': 'vi'
};

// Nationality options
const nationalities = [
  'Nepal', 'Myanmar', 'Philippines', 'Vietnam', 'China', 'South Korea',
  'Japan', 'United States', 'United Kingdom', 'Australia', 'Canada',
  'India', 'Bangladesh', 'Sri Lanka', 'Thailand', 'Indonesia', 'Malaysia',
  'Singapore', 'Other'
];

// Language options
const languages = [
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語' },
  { code: 'zh', name: 'Mandarin', nativeName: '中文' },
  { code: 'ko', name: 'Korean', nativeName: '한국어' },
  { code: 'ne', name: 'Nepali', nativeName: 'नेपाली' },
  { code: 'my', name: 'Burmese', nativeName: 'မြန်မာ' },
  { code: 'tl', name: 'Tagalog', nativeName: 'Tagalog' },
  { code: 'vi', name: 'Vietnamese', nativeName: 'Tiếng Việt' }
];

const WelcomeLanguageModal: React.FC = () => {
  const { t } = useTranslation();
  const [form] = Form.useForm();
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Check if modal has been shown before
    const hasShown = localStorage.getItem(WELCOME_MODAL_KEY);
    
    if (!hasShown) {
      // Small delay to ensure page is loaded
      setTimeout(() => {
        setVisible(true);
      }, 1000);
    }
  }, []);

  const initializeGoogleTranslate = (targetLang: string) => {
    try {
      // Keep localhost dev console clean: don't attempt to load Google Translate in local dev.
      if (typeof window !== 'undefined' && window.location.hostname === 'localhost') {
        return;
      }

      // Remove existing Google Translate elements
      const existingScript = document.getElementById('google-translate-script');
      const existingWidget = document.getElementById('google_translate_element');
      const existingFrame = document.querySelector('.goog-te-banner-frame');
      
      if (existingScript) existingScript.remove();
      if (existingWidget) existingWidget.remove();
      if (existingFrame) existingFrame.remove();

      // Create script element for Google Translate
      const script = document.createElement('script');
      script.id = 'google-translate-script';
      script.type = 'text/javascript';
      script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
      script.async = true;
      // Do NOT set crossOrigin here — it forces a CORS fetch and can get blocked.
      // If the script fails, silently ignore (translation is an optional enhancement).
      script.onerror = () => {};

      // Initialize Google Translate
      (window as any).googleTranslateElementInit = () => {
        try {
          if ((window as any).google && (window as any).google.translate) {
            const translateDiv = document.createElement('div');
            translateDiv.id = 'google_translate_element';
            translateDiv.style.position = 'absolute';
            translateDiv.style.left = '-9999px';
            translateDiv.style.top = '-9999px';
            document.body.appendChild(translateDiv);

            new (window as any).google.translate.TranslateElement(
              {
                pageLanguage: 'en',
                includedLanguages: targetLang,
                layout: (window as any).google.translate.TranslateElement.InlineLayout.SIMPLE,
                autoDisplay: false,
                multilanguagePage: false
              },
              'google_translate_element'
            );

            // Trigger translation after widget is created
            setTimeout(() => {
              try {
                const select = document.querySelector('.goog-te-combo') as HTMLSelectElement;
                if (select) {
                  select.value = targetLang;
                  select.dispatchEvent(new Event('change'));
                  
                  // Also trigger click on translate button if available
                  const translateButton = document.querySelector('.goog-te-menu-value span') as HTMLElement;
                  if (translateButton) {
                    translateButton.click();
                  }
                }
              } catch (err) {
                // Silently ignore translation trigger errors
              }
            }, 1000);
          }
        } catch (err) {
          // Silently ignore init errors
        }
      };

      document.body.appendChild(script);
    } catch (err) {
      // Silently ignore setup errors
    }
  };

  const handleSubmit = async (values: any) => {
    setLoading(true);
    
    try {
      // Save user preferences
      localStorage.setItem(WELCOME_MODAL_KEY, 'true');
      localStorage.setItem('seahome_user_nationality', values.nationality);
      localStorage.setItem('seahome_user_language', values.language);
      const targetLang = languageMap[values.language] || values.language;
      localStorage.setItem('seahome_user_language_code', targetLang);

      // Initialize Google Translate (with delay to avoid conflicts)
      setTimeout(() => {
        try {
          initializeGoogleTranslate(targetLang);
        } catch (err) {
          console.warn('Error initializing translation:', err);
        }
      }, 300);

      setVisible(false);
      
      // Show success message
      setTimeout(() => {
        try {
          message.success(t('welcome.translationStarted', 'Website translation has been activated. The page will be translated automatically.'));
        } catch (err) {
          // Fallback if message service not available
          console.log('Translation activated');
        }
      }, 500);
    } catch (error) {
      console.error('Error saving preferences:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSkip = () => {
    localStorage.setItem(WELCOME_MODAL_KEY, 'true');
    setVisible(false);
  };

  return (
    <Modal
      open={visible}
      onCancel={handleSkip}
      footer={null}
      closable={false}
      maskClosable={false}
      width={500}
      style={{ top: 50 }}
    >
      <div style={{ textAlign: 'center', padding: '20px 0' }}>
        <img 
          src="/logo-image.png" 
          alt="SeaHome Net Logo" 
          style={{ 
            height: '60px', 
            width: 'auto', 
            marginBottom: 16,
            objectFit: 'contain'
          }} 
        />
        <Title level={3} style={{ marginBottom: 8 }}>
          {t('welcome.title', 'Welcome to SeaHome Net!')}
        </Title>
        <Text type="secondary" style={{ display: 'block', marginBottom: 24 }}>
          {t('welcome.subtitle', 'Help us personalize your experience by telling us a bit about yourself.')}
        </Text>

        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          style={{ textAlign: 'left' }}
        >
          <Form.Item
            name="nationality"
            label={t('welcome.nationality', 'Your Nationality')}
            rules={[{ required: true, message: t('welcome.nationalityRequired', 'Please select your nationality') }]}
          >
            <Select
              placeholder={t('welcome.selectNationality', 'Select your nationality')}
              size="large"
            >
              {nationalities.map((nationality) => (
                <Option key={nationality} value={nationality}>
                  {nationality}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="language"
            label={t('welcome.fluentLanguage', 'Your Fluent Language')}
            rules={[{ required: true, message: t('welcome.languageRequired', 'Please select your fluent language') }]}
          >
            <Select
              placeholder={t('welcome.selectLanguage', 'Select your fluent language')}
              size="large"
            >
              {languages.map((lang) => (
                <Option key={lang.code} value={lang.code}>
                  {lang.nativeName} ({lang.name})
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item style={{ marginBottom: 0, marginTop: 24 }}>
            <Space style={{ width: '100%', justifyContent: 'space-between' }}>
              <Button onClick={handleSkip} size="large">
                {t('welcome.skip', 'Skip')}
              </Button>
              <Button type="primary" htmlType="submit" size="large" loading={loading}>
                {t('welcome.continue', 'Continue')}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </div>
    </Modal>
  );
};

export default WelcomeLanguageModal;

