import React from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Typography, 
  Row, 
  Col, 
  Card, 
  Statistic
} from 'antd';
import { 
  TeamOutlined, 
  TrophyOutlined, 
  SafetyOutlined,
  GlobalOutlined,
  HeartOutlined,
  StarOutlined,
  HomeOutlined
} from '@ant-design/icons';
import Footer from '../components/Footer';

const { Title, Paragraph, Text } = Typography;

const AboutPage: React.FC = () => {
  const { t } = useTranslation();

  return (
    <React.Fragment>
      <div style={{ padding: '40px 0' }}>
      <div className="page-container">
        {/* Hero Section */}
        <div style={{ textAlign: 'center', marginBottom: 60 }}>
          <Title level={1} className="section-title">
            {t('about.title')}
          </Title>
          <Paragraph className="section-subtitle">
            {t('about.subtitle')}
          </Paragraph>
        </div>

        {/* Mission & Vision */}
        <Row gutter={[32, 32]} style={{ marginBottom: 60 }}>
          <Col xs={24} md={12}>
            <Card>
              <Title level={3}>{t('about.mission.title')}</Title>
              <Paragraph>
                {t('about.mission.content')}
              </Paragraph>
            </Card>
          </Col>
          <Col xs={24} md={12}>
            <Card>
              <Title level={3}>{t('about.vision.title')}</Title>
              <Paragraph>
                {t('about.vision.content')}
              </Paragraph>
            </Card>
          </Col>
        </Row>

        {/* Stats */}
        {/* TODO: Fetch real statistics from backend API endpoint */}
        <div style={{ background: '#f5f5f5', padding: '40px 0', marginBottom: 60, borderRadius: 12 }}>
          <Row gutter={[32, 32]} justify="center">
            <Col xs={12} sm={6}>
              <Statistic
                title={t('about.stats.propertiesListed')}
                value={0}
                prefix={<HomeOutlined />}
                valueStyle={{ color: '#1890ff' }}
              />
            </Col>
            <Col xs={12} sm={6}>
              <Statistic
                title={t('about.stats.happyClients')}
                value={0}
                prefix={<HeartOutlined />}
                valueStyle={{ color: '#52c41a' }}
              />
            </Col>
            <Col xs={12} sm={6}>
              <Statistic
                title={t('about.stats.citiesCovered')}
                value={0}
                prefix={<GlobalOutlined />}
                valueStyle={{ color: '#722ed1' }}
              />
            </Col>
            <Col xs={12} sm={6}>
              <Statistic
                title={t('about.stats.yearsExperience')}
                value={0}
                prefix={<TrophyOutlined />}
                valueStyle={{ color: '#fa8c16' }}
              />
            </Col>
          </Row>
        </div>

        {/* Why Choose Us */}
        <div style={{ marginBottom: 60 }}>
          <Title level={2} className="section-title">
            {t('about.whyChoose.title')}
          </Title>
          
          <Row gutter={[32, 32]}>
            <Col xs={24} sm={12} md={8}>
              <Card hoverable style={{ textAlign: 'center', height: '100%' }}>
                <GlobalOutlined style={{ fontSize: '48px', color: '#1890ff', marginBottom: 16 }} />
                <Title level={4}>{t('about.whyChoose.foreignerFriendly.title')}</Title>
                <Paragraph>
                  {t('about.whyChoose.foreignerFriendly.content')}
                </Paragraph>
              </Card>
            </Col>
            <Col xs={24} sm={12} md={8}>
              <Card hoverable style={{ textAlign: 'center', height: '100%' }}>
                <SafetyOutlined style={{ fontSize: '48px', color: '#52c41a', marginBottom: 16 }} />
                <Title level={4}>{t('about.whyChoose.verifiedProperties.title')}</Title>
                <Paragraph>
                  {t('about.whyChoose.verifiedProperties.content')}
                </Paragraph>
              </Card>
            </Col>
            <Col xs={24} sm={12} md={8}>
              <Card hoverable style={{ textAlign: 'center', height: '100%' }}>
                <TeamOutlined style={{ fontSize: '48px', color: '#722ed1', marginBottom: 16 }} />
                <Title level={4}>{t('about.whyChoose.professionalSupport.title')}</Title>
                <Paragraph>
                  {t('about.whyChoose.professionalSupport.content')}
                </Paragraph>
              </Card>
            </Col>
            <Col xs={24} sm={12} md={8}>
              <Card hoverable style={{ textAlign: 'center', height: '100%' }}>
                <StarOutlined style={{ fontSize: '48px', color: '#fa8c16', marginBottom: 16 }} />
                <Title level={4}>{t('about.whyChoose.transparentPricing.title')}</Title>
                <Paragraph>
                  {t('about.whyChoose.transparentPricing.content')}
                </Paragraph>
              </Card>
            </Col>
            <Col xs={24} sm={12} md={8}>
              <Card hoverable style={{ textAlign: 'center', height: '100%' }}>
                <TrophyOutlined style={{ fontSize: '48px', color: '#eb2f96', marginBottom: 16 }} />
                <Title level={4}>{t('about.whyChoose.awardWinning.title')}</Title>
                <Paragraph>
                  {t('about.whyChoose.awardWinning.content')}
                </Paragraph>
              </Card>
            </Col>
            <Col xs={24} sm={12} md={8}>
              <Card hoverable style={{ textAlign: 'center', height: '100%' }}>
                <HeartOutlined style={{ fontSize: '48px', color: '#13c2c2', marginBottom: 16 }} />
                <Title level={4}>{t('about.whyChoose.communityFocus.title')}</Title>
                <Paragraph>
                  {t('about.whyChoose.communityFocus.content')}
                </Paragraph>
              </Card>
            </Col>
          </Row>
        </div>

        {/* Our Story */}
        <div style={{ marginBottom: 60 }}>
          <Title level={2} className="section-title">
            {t('about.story.title')}
          </Title>
          <Row gutter={[32, 32]} align="middle">
            <Col xs={24} md={12}>
              <Paragraph style={{ fontSize: '1.1rem', lineHeight: 1.8 }}>
                {t('about.story.paragraph1')}
              </Paragraph>
              <Paragraph style={{ fontSize: '1.1rem', lineHeight: 1.8 }}>
                {t('about.story.paragraph2')}
              </Paragraph>
              <Paragraph style={{ fontSize: '1.1rem', lineHeight: 1.8 }}>
                {t('about.story.paragraph3')}
              </Paragraph>
            </Col>
            <Col xs={24} md={12}>
              <img
                src="/imgi_3_3El.jpg"
                alt={t('about.story.imageAlt')}
                style={{ width: '100%', borderRadius: 12 }}
              />
            </Col>
          </Row>
        </div>
      </div>
      </div>
      
      <Footer />
    </React.Fragment>
  );
};

export default AboutPage; 