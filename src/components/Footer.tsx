import React from 'react';
import { useTranslation } from 'react-i18next';
import { Row, Col, Typography, Space, Divider } from 'antd';
import { 
  HomeOutlined, 
  PhoneOutlined, 
  MailOutlined, 
  GlobalOutlined,
  FacebookOutlined,
  TwitterOutlined,
  InstagramOutlined,
  LinkedinOutlined
} from '@ant-design/icons';
import { Link } from 'react-router-dom';

const { Title, Text } = Typography;

const Footer: React.FC = () => {
  const { t } = useTranslation();
  
  return (
    <footer style={{ 
      background: 'linear-gradient(135deg, #2c3e50 0%, #34495e 100%)',
      color: 'white',
      padding: '60px 0 20px 0'
    }}>
      <div className="page-container">
        <Row gutter={[48, 32]}>
          {/* Company Info */}
          <Col xs={24} sm={12} lg={6}>
            <div style={{ marginBottom: 24 }}>
              <Title level={4} style={{ color: 'white', marginBottom: 16 }}>
                {t('footer.companyName')}
              </Title>
              <Text style={{ color: 'rgba(255,255,255,0.8)', lineHeight: 1.6 }}>
                {t('footer.companyDescription')}
              </Text>
            </div>
            
            <Space size="large">
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" style={{ color: 'white' }}>
                <FacebookOutlined style={{ fontSize: '20px' }} />
              </a>
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" style={{ color: 'white' }}>
                <TwitterOutlined style={{ fontSize: '20px' }} />
              </a>
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" style={{ color: 'white' }}>
                <InstagramOutlined style={{ fontSize: '20px' }} />
              </a>
              <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" style={{ color: 'white' }}>
                <LinkedinOutlined style={{ fontSize: '20px' }} />
              </a>
            </Space>
          </Col>

          {/* Quick Links */}
          <Col xs={24} sm={12} lg={6}>
            <Title level={4} style={{ color: 'white', marginBottom: 16 }}>
              {t('footer.quickLinks')}
            </Title>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <Link to="/" style={{ color: 'rgba(255,255,255,0.8)', textDecoration: 'none' }}>
                <HomeOutlined style={{ marginRight: 8 }} />
                {t('footer.home')}
              </Link>
              <Link to="/properties" style={{ color: 'rgba(255,255,255,0.8)', textDecoration: 'none' }}>
                {t('footer.properties')}
              </Link>
              <Link to="/find-agent" style={{ color: 'rgba(255,255,255,0.8)', textDecoration: 'none' }}>
                {t('footer.findAgent')}
              </Link>
              <Link to="/furniture" style={{ color: 'rgba(255,255,255,0.8)', textDecoration: 'none' }}>
                {t('footer.furniture')}
              </Link>
              <Link to="/blog" style={{ color: 'rgba(255,255,255,0.8)', textDecoration: 'none' }}>
                {t('footer.blog')}
              </Link>
            </div>
          </Col>

          {/* Services */}
          <Col xs={24} sm={12} lg={6}>
            <Title level={4} style={{ color: 'white', marginBottom: 16 }}>
              {t('footer.services')}
            </Title>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <Text style={{ color: 'rgba(255,255,255,0.8)' }}>
                {t('footer.apartmentRentals')}
              </Text>
              <Text style={{ color: 'rgba(255,255,255,0.8)' }}>
                {t('footer.studentHousing')}
              </Text>
              <Text style={{ color: 'rgba(255,255,255,0.8)' }}>
                {t('footer.furnitureRental')}
              </Text>
              <Text style={{ color: 'rgba(255,255,255,0.8)' }}>
                {t('footer.realEstateConsultation')}
              </Text>
              <Text style={{ color: 'rgba(255,255,255,0.8)' }}>
                {t('footer.legalSupport')}
              </Text>
            </div>
          </Col>

          {/* Contact Info */}
          <Col xs={24} sm={12} lg={6}>
            <Title level={4} style={{ color: 'white', marginBottom: 16 }}>
              {t('footer.contactUs')}
            </Title>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <PhoneOutlined style={{ marginRight: 8, color: '#ff6b35' }} />
                <Text style={{ color: 'rgba(255,255,255,0.8)' }}>
                  +81-3-1234-5678
                </Text>
              </div>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <MailOutlined style={{ marginRight: 8, color: '#ff6b35' }} />
                <Text style={{ color: 'rgba(255,255,255,0.8)' }}>
                  info@seahome.net
                </Text>
              </div>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <GlobalOutlined style={{ marginRight: 8, color: '#ff6b35' }} />
                <Text style={{ color: 'rgba(255,255,255,0.8)' }}>
                  www.seahome.net
                </Text>
              </div>
            </div>
          </Col>
        </Row>

        <Divider style={{ borderColor: 'rgba(255,255,255,0.2)', margin: '40px 0 20px 0' }} />

        {/* Bottom Footer */}
        <Row justify="space-between" align="middle">
          <Col xs={24} sm={12}>
            <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.9rem' }}>
              {t('footer.copyright')}
            </Text>
          </Col>
          <Col xs={24} sm={12}>
            <div style={{ display: 'flex', gap: 16, justifyContent: 'flex-end' }}>
              <Link to="/privacy" style={{ color: 'rgba(255,255,255,0.6)', textDecoration: 'none', fontSize: '0.9rem' }}>
                {t('footer.privacyPolicy')}
              </Link>
              <Link to="/terms" style={{ color: 'rgba(255,255,255,0.6)', textDecoration: 'none', fontSize: '0.9rem' }}>
                {t('footer.termsOfService')}
              </Link>
              <Link to="/contact" style={{ color: 'rgba(255,255,255,0.6)', textDecoration: 'none', fontSize: '0.9rem' }}>
                {t('footer.contact')}
              </Link>
            </div>
          </Col>
        </Row>
      </div>
    </footer>
  );
};

export default Footer; 