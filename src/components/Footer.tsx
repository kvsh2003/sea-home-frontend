import React from 'react';
import { useTranslation } from 'react-i18next';
import { Row, Col, Typography, Space, Divider, Button, Input } from 'antd';
import { 
  HomeOutlined, 
  PhoneOutlined, 
  MailOutlined, 
  EnvironmentOutlined,
  FacebookOutlined,
  TwitterOutlined,
  InstagramOutlined,
  LinkedinOutlined,
  RightOutlined,
  FlagOutlined
} from '@ant-design/icons';
import { Link } from 'react-router-dom';

const { Title, Text, Paragraph } = Typography;

const Footer: React.FC = () => {
  const { t } = useTranslation();
  
  // Helper function to handle missing translations
  const translate = (key: string, fallback: string): string => {
    const result = t(key);
    // If result is null, undefined, empty, or equals the key itself, use fallback
    if (!result || result === key) return fallback;
    return result;
  };
  
  // Generate stars for animation
  const stars = Array.from({ length: 20 }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    top: Math.random() * 100,
    size: Math.random() * 4 + 2,
    delay: Math.random() * 3,
    duration: Math.random() * 2 + 2
  }));

  return (
    <footer style={{ 
      background: 'linear-gradient(135deg, #0d1b0d 0%, #1a0d0d 50%, #0d0d1b 100%)', 
      color: 'white',
      padding: '80px 0 120px',
      marginTop: 'auto',
      position: 'relative',
      overflow: 'hidden',
      borderTop: '3px solid #dc2626'
    }}>
      {/* Christmas Background Pattern */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'radial-gradient(circle at 20% 80%, rgba(220, 38, 38, 0.15) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(34, 197, 94, 0.15) 0%, transparent 50%)',
        pointerEvents: 'none'
      }} />
      
      {/* Animated Stars */}
      {stars.map((star) => (
        <div
          key={star.id}
          style={{
            position: 'absolute',
            left: `${star.left}%`,
            top: `${star.top}%`,
            width: `${star.size}px`,
            height: `${star.size}px`,
            background: '#ffd700',
            borderRadius: '50%',
            boxShadow: `0 0 ${star.size * 2}px #ffd700, 0 0 ${star.size * 3}px rgba(255, 215, 0, 0.5)`,
            animation: `starTwinkle ${star.duration}s ease-in-out infinite`,
            animationDelay: `${star.delay}s`,
            pointerEvents: 'none',
            zIndex: 1
          }}
        />
      ))}
      
      <div className="container" style={{ 
        maxWidth: '1200px', 
        margin: '0 auto', 
        padding: '0 16px', 
        position: 'relative', 
        zIndex: 1 
      }}>
        {/* Main Footer Content */}
        <Row gutter={[48, 48]}>
          {/* Company Info */}
          <Col xs={24} lg={8}>
            <div style={{ marginBottom: '32px' }}>
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: '20px' }}>
                <div style={{
                  width: '50px',
                  height: '50px',
                  background: 'linear-gradient(135deg, #dc2626 0%, #ef4444 100%)',
                  borderRadius: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: '16px',
                  boxShadow: '0 4px 15px rgba(220, 38, 38, 0.5)',
                  border: '2px solid rgba(255, 255, 255, 0.2)'
                }}>
                  <HomeOutlined style={{ fontSize: '24px', color: 'white' }} />
                </div>
                <Title level={3} style={{ color: 'white', margin: 0, fontWeight: 'bold' }}>
                  {translate('footer.companyName', 'Seahome.com')}
                </Title>
              </div>
              <Paragraph style={{ 
                color: '#b0b0b0', 
                fontSize: '16px', 
                lineHeight: '1.7',
                marginBottom: '24px'
              }}>
                {translate('footer.companyDescription', 'Your trusted partner in finding your dream home in Japan. We provide comprehensive real estate services with multilingual support.')}
              </Paragraph>
              
              {/* Social Media */}
              <div style={{ marginBottom: '24px' }}>
                <Text style={{ color: '#ccc', fontSize: '14px', fontWeight: '500', marginBottom: '12px', display: 'block' }}>
                  {translate('footer.followUs', 'Follow us on social media')}
                </Text>
                <Space size="middle">
                  <Button 
                    type="text" 
                    icon={<FacebookOutlined />} 
                    style={{ 
                      color: '#ccc', 
                      fontSize: '18px',
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      border: '1px solid #333',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'all 0.3s ease'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = '#1877f2';
                      e.currentTarget.style.color = 'white';
                      e.currentTarget.style.borderColor = '#1877f2';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'transparent';
                      e.currentTarget.style.color = '#ccc';
                      e.currentTarget.style.borderColor = '#333';
                    }}
                  />
                  <Button 
                    type="text" 
                    icon={<TwitterOutlined />} 
                    style={{ 
                      color: '#ccc', 
                      fontSize: '18px',
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      border: '1px solid #333',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'all 0.3s ease'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = '#1da1f2';
                      e.currentTarget.style.color = 'white';
                      e.currentTarget.style.borderColor = '#1da1f2';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'transparent';
                      e.currentTarget.style.color = '#ccc';
                      e.currentTarget.style.borderColor = '#333';
                    }}
                  />
                  <Button 
                    type="text" 
                    icon={<InstagramOutlined />} 
                    style={{ 
                      color: '#ccc', 
                      fontSize: '18px',
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      border: '1px solid #333',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'all 0.3s ease'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = 'linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)';
                      e.currentTarget.style.color = 'white';
                      e.currentTarget.style.borderColor = '#dc2743';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'transparent';
                      e.currentTarget.style.color = '#ccc';
                      e.currentTarget.style.borderColor = '#333';
                    }}
                  />
                  <Button 
                    type="text" 
                    icon={<LinkedinOutlined />} 
                    style={{ 
                      color: '#ccc', 
                      fontSize: '18px',
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      border: '1px solid #333',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'all 0.3s ease'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = '#0077b5';
                      e.currentTarget.style.color = 'white';
                      e.currentTarget.style.borderColor = '#0077b5';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'transparent';
                      e.currentTarget.style.color = '#ccc';
                      e.currentTarget.style.borderColor = '#333';
                    }}
                  />
                </Space>
              </div>
            </div>
          </Col>

          {/* Quick Links */}
          <Col xs={24} lg={8}>
            <div style={{ marginBottom: '32px' }}>
              <Title level={4} style={{ color: 'white', marginBottom: '24px', fontWeight: '600' }}>
                {translate('footer.quickLinks', 'Quick Links')}
              </Title>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <Link 
                  to="/properties" 
                  style={{ 
                    color: '#b0b0b0', 
                    display: 'flex', 
                    alignItems: 'center',
                    fontSize: '15px',
                    transition: 'all 0.3s ease',
                    padding: '8px 0'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = '#dc2626';
                    e.currentTarget.style.transform = 'translateX(8px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = '#b0b0b0';
                    e.currentTarget.style.transform = 'translateX(0)';
                  }}
                >
                  <RightOutlined style={{ marginRight: '8px', fontSize: '12px' }} />
                  {translate('footer.properties', 'Properties')}
                </Link>
                <Link 
                  to="/about" 
                  style={{ 
                    color: '#b0b0b0', 
                    display: 'flex', 
                    alignItems: 'center',
                    fontSize: '15px',
                    transition: 'all 0.3s ease',
                    padding: '8px 0'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = '#dc2626';
                    e.currentTarget.style.transform = 'translateX(8px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = '#b0b0b0';
                    e.currentTarget.style.transform = 'translateX(0)';
                  }}
                >
                  <RightOutlined style={{ marginRight: '8px', fontSize: '12px' }} />
                  {translate('footer.home', 'Home')}
                </Link>
                <Link 
                  to="/contact" 
                  style={{ 
                    color: '#b0b0b0', 
                    display: 'flex', 
                    alignItems: 'center',
                    fontSize: '15px',
                    transition: 'all 0.3s ease',
                    padding: '8px 0'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = '#dc2626';
                    e.currentTarget.style.transform = 'translateX(8px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = '#b0b0b0';
                    e.currentTarget.style.transform = 'translateX(0)';
                  }}
                >
                  <RightOutlined style={{ marginRight: '8px', fontSize: '12px' }} />
                  {translate('footer.contactUs', 'Contact Us')}
                </Link>
                <Link 
                  to="/blog" 
                  style={{ 
                    color: '#b0b0b0', 
                    display: 'flex', 
                    alignItems: 'center',
                    fontSize: '15px',
                    transition: 'all 0.3s ease',
                    padding: '8px 0'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = '#dc2626';
                    e.currentTarget.style.transform = 'translateX(8px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = '#b0b0b0';
                    e.currentTarget.style.transform = 'translateX(0)';
                  }}
                >
                  <RightOutlined style={{ marginRight: '8px', fontSize: '12px' }} />
                  {translate('footer.blog', 'Blog')}
                </Link>
                <Link 
                  to="/find-agent" 
                  style={{ 
                    color: '#b0b0b0', 
                    display: 'flex', 
                    alignItems: 'center',
                    fontSize: '15px',
                    transition: 'all 0.3s ease',
                    padding: '8px 0'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = '#dc2626';
                    e.currentTarget.style.transform = 'translateX(8px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = '#b0b0b0';
                    e.currentTarget.style.transform = 'translateX(0)';
                  }}
                >
                  <RightOutlined style={{ marginRight: '8px', fontSize: '12px' }} />
                  {translate('footer.findAgent', 'Find Agent')}
                </Link>
                <Link 
                  to="/furniture" 
                  style={{ 
                    color: '#b0b0b0', 
                    display: 'flex', 
                    alignItems: 'center',
                    fontSize: '15px',
                    transition: 'all 0.3s ease',
                    padding: '8px 0'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = '#dc2626';
                    e.currentTarget.style.transform = 'translateX(8px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = '#b0b0b0';
                    e.currentTarget.style.transform = 'translateX(0)';
                  }}
                >
                  <RightOutlined style={{ marginRight: '8px', fontSize: '12px' }} />
                  {translate('footer.furniture', 'Furniture')}
                </Link>
              </div>
            </div>
          </Col>

          {/* Contact Info */}
          <Col xs={24} lg={8}>
            <div style={{ marginBottom: '32px' }}>
              <Title level={4} style={{ color: 'white', marginBottom: '24px', fontWeight: '600' }}>
                {translate('footer.contactInfo', 'Contact Info')}
              </Title>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <div style={{
                    width: '40px',
                    height: '40px',
                    background: 'linear-gradient(135deg, #dc2626 0%, #ef4444 100%)',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: '12px',
                    boxShadow: '0 2px 8px rgba(220, 38, 38, 0.5)',
                    border: '1px solid rgba(255, 255, 255, 0.2)'
                  }}>
                    <PhoneOutlined style={{ color: 'white', fontSize: '16px' }} />
                  </div>
                  <div>
                    <Text style={{ color: '#ccc', fontSize: '12px', display: 'block', marginBottom: '2px' }}>
                      {translate('footer.phoneNumber', 'Phone Number')}
                    </Text>
                    <Text style={{ color: 'white', fontSize: '15px', fontWeight: '500' }}>
                      +81 46-876-6363
                    </Text>
                  </div>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <div style={{
                    width: '40px',
                    height: '40px',
                    background: 'linear-gradient(135deg, #dc2626 0%, #ef4444 100%)',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: '12px',
                    boxShadow: '0 2px 8px rgba(220, 38, 38, 0.5)',
                    border: '1px solid rgba(255, 255, 255, 0.2)'
                  }}>
                    <MailOutlined style={{ color: 'white', fontSize: '16px' }} />
                  </div>
                  <div>
                    <Text style={{ color: '#ccc', fontSize: '12px', display: 'block', marginBottom: '2px' }}>
                      {translate('footer.emailAddress', 'Email Address')}
                    </Text>
                    <Text style={{ color: 'white', fontSize: '15px', fontWeight: '500' }}>
                      info@seahomenet.com
                    </Text>
                  </div>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <div style={{
                    width: '40px',
                    height: '40px',
                    background: 'linear-gradient(135deg, #dc2626 0%, #ef4444 100%)',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: '12px',
                    boxShadow: '0 2px 8px rgba(220, 38, 38, 0.5)',
                    border: '1px solid rgba(255, 255, 255, 0.2)'
                  }}>
                    <EnvironmentOutlined style={{ color: 'white', fontSize: '16px' }} />
                  </div>
                  <div>
                    <Text style={{ color: '#ccc', fontSize: '12px', display: 'block', marginBottom: '2px' }}>
                      {translate('footer.officeAddress', 'Office Address')}
                    </Text>
                    <Text style={{ color: 'white', fontSize: '15px', fontWeight: '500' }}>
                      {translate('footer.officeAddressText', 'Tokyo, Japan')}
                    </Text>
                  </div>
                </div>
              </div>
              
              {/* Newsletter Signup */}
              <div style={{ marginTop: '32px' }}>
                <Title level={5} style={{ color: 'white', marginBottom: '16px', fontWeight: '500' }}>
                  {translate('footer.newsletterTitle', 'Subscribe to Our Newsletter')}
                </Title>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <Input 
                    placeholder={translate('footer.emailPlaceholder', 'Enter your email')} 
                    style={{ 
                      background: '#333',
                      border: '1px solid #444',
                      color: 'white',
                      borderRadius: '8px'
                    }}
                  />
                  <Button 
                    type="primary"
                    style={{
                      background: 'linear-gradient(135deg, #dc2626 0%, #ef4444 100%)',
                      border: 'none',
                      borderRadius: '8px',
                      fontWeight: '500'
                    }}
                  >
                    {translate('footer.subscribeButton', 'Subscribe')}
                  </Button>
                </div>
              </div>
            </div>
          </Col>
        </Row>

        {/* Bottom Section */}
        <Divider style={{ borderColor: 'rgba(220, 38, 38, 0.3)', margin: '40px 0 20px', borderWidth: '2px' }} />
        <Row justify="space-between" align="middle">
          <Col xs={24} sm={12}>
            <Text style={{ color: '#999', fontSize: '14px' }}>
              {t('footer.copyright', { year: new Date().getFullYear() })} | {translate('footer.privacyPolicy', 'Privacy Policy')} | {translate('footer.termsOfService', 'Terms of Service')}
            </Text>
          </Col>
          <Col xs={24} sm={12}>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '16px', alignItems: 'center' }}>
              <Text style={{ color: '#999', fontSize: '14px' }}>
                {translate('footer.madeWithLove', 'Made with ❤️')}
              </Text>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <FlagOutlined style={{ color: '#667eea', fontSize: '14px' }} />
                <Text style={{ color: '#999', fontSize: '14px' }}>
                  🇯🇵
                </Text>
              </div>
            </div>
          </Col>
        </Row>
        
        {/* Powered by Section */}
        <Row justify="center" style={{ marginTop: '20px' }}>
          <Col>
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              gap: '8px',
              padding: '12px 24px',
              background: 'rgba(220, 38, 38, 0.15)',
              borderRadius: '20px',
              border: '2px solid rgba(220, 38, 38, 0.3)',
              boxShadow: '0 4px 12px rgba(220, 38, 38, 0.2)'
            }}>
              <Text style={{ color: '#999', fontSize: '13px' }}>
                {translate('footer.poweredBy', 'Powered by')}
              </Text>
              <Text style={{ 
                color: '#667eea', 
                fontSize: '14px', 
                fontWeight: '600',
                textDecoration: 'none',
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = '#764ba2';
                e.currentTarget.style.transform = 'scale(1.05)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = '#667eea';
                e.currentTarget.style.transform = 'scale(1)';
              }}
              >
                {translate('footer.poweredByCompany', 'Kaishi Innovations.com')}
              </Text>
            </div>
          </Col>
        </Row>
      </div>
      
      {/* Santa Animation */}
      <div style={{
        position: 'absolute',
        bottom: '0',
        left: '0',
        right: '0',
        height: '150px',
        overflow: 'hidden',
        pointerEvents: 'none',
        zIndex: 2
      }}>
        <img
          src="/christmas-9977299_1280-removebg-preview.png"
          alt="Santa riding scooter"
          style={{
            position: 'absolute',
            bottom: '0',
            height: '150px',
            width: 'auto',
            objectFit: 'contain',
            filter: 'drop-shadow(0 4px 8px rgba(0, 0, 0, 0.5))',
            animation: 'santaRide 20s linear infinite'
          }}
        />
      </div>
      
      {/* Snowflakes */}
      {Array.from({ length: 15 }, (_, i) => (
        <div
          key={`snowflake-${i}`}
          style={{
            position: 'absolute',
            left: `${(i * 7) % 100}%`,
            top: '-20px',
            color: '#ffffff',
            fontSize: `${Math.random() * 10 + 10}px`,
            animation: `snowfall ${Math.random() * 3 + 5}s linear infinite`,
            animationDelay: `${Math.random() * 2}s`,
            pointerEvents: 'none',
            zIndex: 1
          }}
        >
          ❄
        </div>
      ))}
      
      <style>{`
        @keyframes santaRide {
          0% {
            right: -300px;
            opacity: 1;
          }
          2% {
            opacity: 1;
          }
          98% {
            opacity: 1;
          }
          100% {
            right: calc(100% + 300px);
            opacity: 0;
          }
        }
        
        @keyframes starTwinkle {
          0%, 100% {
            opacity: 0.3;
            transform: scale(1);
          }
          50% {
            opacity: 1;
            transform: scale(1.2);
          }
        }
        
        @keyframes snowfall {
          0% {
            transform: translateY(0) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translateY(calc(100vh + 100px)) rotate(360deg);
            opacity: 0;
          }
        }
      `}</style>
    </footer>
  );
};

export default Footer;