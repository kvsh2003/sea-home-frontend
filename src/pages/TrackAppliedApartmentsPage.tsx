import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { apartmentApplicationService } from '../services/apartmentApplicationService';
import ApplicationTracking from '../components/ApplicationTracking';
import {
  Layout,
  Card,
  Typography,
  Breadcrumb,
  Row,
  Col,
  Steps,
  Tag,
  Image,
  Space,
  Button,
  Spin,
  Empty,
  Divider
} from 'antd';
import {
  HomeOutlined,
  FileTextOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  CalendarOutlined,
  KeyOutlined,
  CheckOutlined,
  ArrowLeftOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { normalizeImageUrl, getUserAvatarUrl } from '../utils/imageUrl';
import './TrackAppliedApartmentsPage.css';

const { Header, Content } = Layout;
const { Title, Text } = Typography;

const TrackAppliedApartmentsPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedApplication, setSelectedApplication] = useState<any>(null);

  useEffect(() => {
    loadApplications();
  }, [location.search]);

  const loadApplications = async () => {
    try {
      setLoading(true);
      const response = await apartmentApplicationService.getMyApplications();
      if (response.success && response.data) {
        const list = Array.isArray(response.data) ? response.data : [response.data];
        setApplications(list);
        if (list.length > 0) {
          const targetAppId = new URLSearchParams(location.search).get('applicationId');
          const matched = targetAppId
            ? list.find((a: any) => String(a._id) === String(targetAppId) || String(a.applicationId) === String(targetAppId))
            : null;
          setSelectedApplication(matched || list[0]);
        }
      }
    } catch (error) {
      console.error('Error loading applications:', error);
      setApplications([]);
    } finally {
      setLoading(false);
    }
  };

  const getStageStatus = (currentStage: string, stageKey: string, stages: any[]) => {
    const currentIndex = stages.findIndex(s => s.key === currentStage);
    const stageIndex = stages.findIndex(s => s.key === stageKey);
    
    if (stageIndex < currentIndex) {
      return 'finish'; // Completed
    } else if (stageIndex === currentIndex) {
      return 'process'; // Current
    } else {
      return 'wait'; // Pending
    }
  };

  const getStageIcon = (status: string, stageKey: string) => {
    if (status === 'finish') {
      return <CheckCircleOutlined style={{ color: '#52c41a' }} />;
    } else if (status === 'process') {
      return <ClockCircleOutlined style={{ color: '#1890ff' }} />;
    } else {
      return null;
    }
  };

  const getStageDate = (application: any, stageKey: string) => {
    switch (stageKey) {
      case 'application_taken':
        return application.createdAt ? dayjs(application.createdAt).format('DD MMM YYYY, hh:mm A') : null;
      case 'management_company_pass':
        return application.managementCompanyPassedAt ? dayjs(application.managementCompanyPassedAt).format('DD MMM YYYY, hh:mm A') : null;
      case 'guarantee_company_pass':
        return application.guaranteeCompanyPassedAt ? dayjs(application.guaranteeCompanyPassedAt).format('DD MMM YYYY, hh:mm A') : null;
      case 'moving_date_set':
        return application.movingDate ? dayjs(application.movingDate).format('DD MMM YYYY') : null;
      case 'contract_started':
        return application.contractStartDate ? dayjs(application.contractStartDate).format('DD MMM YYYY') : null;
      case 'completed':
        return application.contractStartDate ? dayjs(application.contractStartDate).format('DD MMM YYYY') : null;
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <Layout style={{ minHeight: '100vh', background: '#f5f5f5' }}>
        <Content style={{ padding: '50px', textAlign: 'center' }}>
          <Spin size="large" />
        </Content>
      </Layout>
    );
  }

  if (applications.length === 0) {
    return (
      <Layout style={{ minHeight: '100vh', background: '#f5f5f5' }}>
        <Content style={{ padding: '50px' }}>
          <Button 
            icon={<ArrowLeftOutlined />} 
            onClick={() => navigate('/user-dashboard')}
            style={{ marginBottom: 24 }}
          >
            Back to Dashboard
          </Button>
          <Card>
            <Empty 
              description="No apartment applications found"
              image={Empty.PRESENTED_IMAGE_SIMPLE}
            />
          </Card>
        </Content>
      </Layout>
    );
  }

  const stages = [
    { 
      key: 'application_taken', 
      title: 'Application Submitted',
      icon: <FileTextOutlined />
    },
    { 
      key: 'management_company_examination', 
      title: 'Management Company',
      icon: <ClockCircleOutlined />
    },
    { 
      key: 'management_company_pass', 
      title: 'Management Passed',
      icon: <CheckCircleOutlined />
    },
    { 
      key: 'guarantee_company_examination', 
      title: 'Guarantee Company',
      icon: <ClockCircleOutlined />
    },
    { 
      key: 'guarantee_company_pass', 
      title: 'Guarantee Passed',
      icon: <CheckCircleOutlined />
    },
    { 
      key: 'moving_date_set', 
      title: 'Moving Date Set',
      icon: <CalendarOutlined />
    },
    { 
      key: 'contract_started', 
      title: 'Contract Started',
      icon: <KeyOutlined />
    },
    { 
      key: 'completed', 
      title: 'Completed',
      icon: <CheckOutlined />
    }
  ];

  const currentApplication = selectedApplication || applications[0];
  const trackingStage = currentApplication.trackingStage || 'application_taken';

  return (
    <div style={{ minHeight: '100vh', width: '100%', background: '#ffffff', overflowX: 'hidden', boxSizing: 'border-box' }}>
      <Content style={{ padding: '92px 24px 56px', width: '100%', maxWidth: '100%', margin: 0, background: '#ffffff', boxSizing: 'border-box' }}>
        {/* SOLTERA Monochrome Header Banner */}
        <div
          style={{
            background: '#0b0b0b',
            color: '#ffffff',
            borderRadius: 24,
            padding: '28px 32px',
            marginBottom: 24,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 16,
          }}
        >
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', color: 'rgba(255,255,255,0.62)', textTransform: 'uppercase', marginBottom: 8 }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#ffffff', display: 'inline-block' }} />
              <span>APPLICATION TRACKER</span>
            </div>
            <Title level={2} style={{ margin: 0, color: '#ffffff', letterSpacing: '-0.025em' }}>
              Track Your Apartment Application.
            </Title>
            <Text style={{ color: 'rgba(255,255,255,0.68)', fontSize: 13.5, display: 'block', marginTop: 4 }}>
              App ID: {currentApplication.applicationId || `APP-${String(currentApplication._id || '').slice(-8).toUpperCase()}`}
              {' · '}
              Tracking ID: {currentApplication.trackingId || `TRK-${String(currentApplication._id || '').slice(-8).toUpperCase()}`}
              {' · '}
              Order ID: {currentApplication.orderId || `ORD-${String(currentApplication._id || '').slice(-8).toUpperCase()}`}
            </Text>
          </div>
          <button
            type="button"
            onClick={() => navigate('/user-dashboard')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              height: 40,
              padding: '0 20px',
              borderRadius: 999,
              background: '#ffffff',
              color: '#0b0b0b',
              border: 'none',
              fontSize: 13.5,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <ArrowLeftOutlined />
            <span>Back to Dashboard</span>
          </button>
        </div>

        {/* Application Selection */}
        {applications.length > 1 && (
          <Card style={{ marginBottom: 20, borderRadius: 20, border: '1px solid #ececec' }}>
            <Text strong style={{ marginRight: 16, color: '#0b0b0b' }}>Select Application:</Text>
            <Space wrap>
              {applications.map((app: any) => {
                const isSelected = selectedApplication?._id === app._id;
                return (
                  <button
                    key={app._id}
                    type="button"
                    onClick={() => setSelectedApplication(app)}
                    style={{
                      height: 36,
                      padding: '0 16px',
                      borderRadius: 999,
                      border: isSelected ? '1px solid #0b0b0b' : '1px solid #d4d4d4',
                      background: isSelected ? '#0b0b0b' : '#ffffff',
                      color: isSelected ? '#ffffff' : '#0b0b0b',
                      fontSize: 13,
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    {app.apartment?.title || 'Application'}{app.unitNumber ? ` · Room ${app.unitNumber}` : ''} · {app.status}
                  </button>
                );
              })}
            </Space>
          </Card>
        )}

        {/* Order Status Card */}
        <Card 
          className="tracking-card"
          style={{ marginBottom: 20, borderRadius: 24, border: '1px solid #ececec', boxShadow: '0 4px 18px rgba(0,0,0,0.03)' }}
        >
          <div style={{ marginBottom: 20 }}>
            <Title level={4} style={{ marginBottom: 4, color: '#0b0b0b' }}>
              Application Status
            </Title>
            <Text style={{ color: '#6b7280', fontSize: 13 }}>
              Real-time progress of your property application
            </Text>
          </div>

          {/* Creative Winding Route Journey Map */}
          {(() => {
            const activeIdx = Math.max(0, stages.findIndex(s => s.key === trackingStage));
            const progressPct = Math.round(((activeIdx + 1) / stages.length) * 100);
            const topRow = stages.slice(0, 4);
            const bottomRow = stages.slice(4, 8).reverse(); // 8 <- 7 <- 6 <- 5 for true winding S-route

            const renderPinNode = (stage: typeof stages[number], origIdx: number) => {
              const date = getStageDate(currentApplication, stage.key);
              const isCompleted = origIdx < activeIdx;
              const isCurrent = origIdx === activeIdx;
              const isRejected = currentApplication.status === 'rejected' && isCurrent;

              return (
                <div
                  key={stage.key}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    textAlign: 'center',
                    position: 'relative',
                    zIndex: 2,
                    padding: '4px 8px',
                  }}
                >
                  {/* Map Pin */}
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 16,
                      fontWeight: 800,
                      background: isRejected
                        ? '#dc2626'
                        : isCompleted
                        ? '#16a34a'
                        : isCurrent
                        ? '#0b0b0b'
                        : '#ffffff',
                      color: isRejected || isCompleted || isCurrent ? '#ffffff' : '#71717a',
                      border: isCurrent
                        ? '4px solid rgba(11,11,11,0.18)'
                        : isCompleted
                        ? '3px solid #bbf7d0'
                        : '2px solid #d4d4d8',
                      boxShadow: isCurrent
                        ? '0 0 0 6px rgba(11,11,11,0.08), 0 8px 20px rgba(0,0,0,0.18)'
                        : '0 4px 12px rgba(0,0,0,0.06)',
                      marginBottom: 12,
                      transition: 'all 0.25s ease',
                    }}
                  >
                    {isCompleted ? <CheckOutlined /> : origIdx + 1}
                  </div>

                  {/* Floating Stop Card */}
                  <div
                    style={{
                      width: '100%',
                      borderRadius: 16,
                      padding: '12px 14px',
                      background: isCurrent ? '#0b0b0b' : '#ffffff',
                      border: isCurrent
                        ? '1px solid #0b0b0b'
                        : isCompleted
                        ? '1px solid #bbf7d0'
                        : '1px solid #e5e7eb',
                      boxShadow: isCurrent ? '0 10px 26px rgba(0,0,0,0.14)' : '0 2px 10px rgba(0,0,0,0.03)',
                    }}
                  >
                    <div
                      style={{
                        display: 'inline-block',
                        fontSize: 9.5,
                        fontWeight: 700,
                        letterSpacing: '0.08em',
                        textTransform: 'uppercase',
                        padding: '2px 8px',
                        borderRadius: 999,
                        marginBottom: 6,
                        background: isCurrent
                          ? 'rgba(255,255,255,0.18)'
                          : isCompleted
                          ? '#dcfce7'
                          : '#f4f4f5',
                        color: isCurrent ? '#ffffff' : isCompleted ? '#166534' : '#71717a',
                      }}
                    >
                      {isRejected ? 'Rejected' : isCompleted ? 'Completed' : isCurrent ? 'You Are Here' : `Stop 0${origIdx + 1}`}
                    </div>
                    <div
                      style={{
                        fontSize: 13.5,
                        fontWeight: 700,
                        lineHeight: 1.3,
                        color: isCurrent ? '#ffffff' : '#0b0b0b',
                        marginBottom: 4,
                      }}
                    >
                      {stage.title}
                    </div>
                    <div style={{ fontSize: 11.5, color: isCurrent ? 'rgba(255,255,255,0.72)' : '#6b7280' }}>
                      {date || (isCurrent ? 'In Progress' : isCompleted ? 'Done' : 'Expected')}
                    </div>
                  </div>
                </div>
              );
            };

            return (
              <div
                style={{
                  backgroundColor: '#fafafa',
                  backgroundImage: 'radial-gradient(#d4d4d8 1px, transparent 1px)',
                  backgroundSize: '20px 20px',
                  borderRadius: 22,
                  border: '1px solid #ececec',
                  padding: '24px 24px 28px',
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                {/* Map Header Bar */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 18 }}>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: '#ffffff', border: '1px solid #e5e7eb', padding: '6px 14px', borderRadius: 999 }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#0b0b0b', display: 'inline-block' }} />
                    <Text style={{ fontSize: 12.5, fontWeight: 700, color: '#0b0b0b' }}>
                      Stop {activeIdx + 1} of {stages.length}: {stages[activeIdx]?.title}
                    </Text>
                  </div>
                  <div style={{ background: '#0b0b0b', color: '#ffffff', fontSize: 12, fontWeight: 700, padding: '6px 14px', borderRadius: 999 }}>
                    {progressPct}% Journey Complete
                  </div>
                </div>

                {/* Winding Route Container */}
                <div style={{ position: 'relative' }}>
                  {/* Top Row: Stops 1 -> 2 -> 3 -> 4 */}
                  <div style={{ position: 'relative', marginBottom: 34 }}>
                    <div
                      style={{
                        position: 'absolute',
                        top: 28,
                        left: '12.5%',
                        right: '12.5%',
                        height: 4,
                        backgroundImage: 'repeating-linear-gradient(90deg, #d4d4d8 0 10px, transparent 10px 18px)',
                        zIndex: 1,
                      }}
                    />
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 180px), 1fr))', gap: 16, position: 'relative', zIndex: 2 }}>
                      {topRow.map((stage, idx) => renderPinNode(stage, idx))}
                    </div>
                  </div>

                  {/* Right-Side U-Turn Connector Indicator (4 -> 5) */}
                  <div style={{ display: 'flex', justifyContent: 'flex-end', paddingRight: '11%', marginTop: -22, marginBottom: 10 }}>
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        background: '#ffffff',
                        border: '1px dashed #a1a1aa',
                        borderRadius: 999,
                        padding: '4px 12px',
                        fontSize: 11,
                        fontWeight: 700,
                        color: '#52525b',
                      }}
                    >
                      <span>↓ Next Stage</span>
                    </div>
                  </div>

                  {/* Bottom Row: Stops 8 <- 7 <- 6 <- 5 */}
                  <div style={{ position: 'relative' }}>
                    <div
                      style={{
                        position: 'absolute',
                        top: 28,
                        left: '12.5%',
                        right: '12.5%',
                        height: 4,
                        backgroundImage: 'repeating-linear-gradient(90deg, #d4d4d8 0 10px, transparent 10px 18px)',
                        zIndex: 1,
                      }}
                    />
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 180px), 1fr))', gap: 16, position: 'relative', zIndex: 2 }}>
                      {bottomRow.map((stage) => {
                        const origIdx = stages.findIndex((s) => s.key === stage.key);
                        return renderPinNode(stage, origIdx);
                      })}
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}
        </Card>

        {/* Property Details & Full Image Gallery Card */}
        {(() => {
          const apt: any = currentApplication.apartment || {};
          const p: any = currentApplication.personalInfo || {};
          const statusData: any = currentApplication.statusDetails || currentApplication.employmentInfo || {};
          const ecLocal: any = currentApplication.emergencyContactJapan || {};
          const ecHome: any = currentApplication.emergencyContactHomeCountry || {};
          const u: any = currentApplication.user || {};
          const cur = apt.currency || 'JPY';
          const curPrefix = cur === 'JPY' ? '¥' : `${cur} `;
          const allImages: string[] = Array.isArray(apt.images) ? apt.images.filter(Boolean) : [];
          const formatKeyLabel = (key: string): string =>
            key
              .replace(/([A-Z])/g, ' $1')
              .replace(/_/g, ' ')
              .replace(/^./, (s) => s.toUpperCase())
              .trim();
          const fmt = (val: any): string => {
            if (val === undefined || val === null || val === '') return 'Not provided';
            if (typeof val === 'boolean') return val ? 'Yes' : 'No';
            if (Array.isArray(val)) return val.length ? val.join(', ') : 'Not provided';
            if (typeof val === 'object') return JSON.stringify(val);
            return String(val);
          };
          const parseTagList = (val: any): string[] | null => {
            if (Array.isArray(val)) return val.map((x) => String(x || '').trim()).filter(Boolean);
            if (typeof val === 'string' && val.trim().startsWith('[') && val.trim().endsWith(']')) {
              try {
                const parsed = JSON.parse(val.trim());
                if (Array.isArray(parsed)) return parsed.map((x) => String(x || '').trim()).filter(Boolean);
              } catch {
                return null;
              }
            }
            return null;
          };
          const renderGrid = (items: { label: string; value: any }[]) => {
            const visibleItems = items.filter((item) => {
              const tagItems = parseTagList(item.value);
              if (tagItems) return tagItems.length > 0;
              const text = fmt(item.value);
              return text !== 'Not provided' && text.trim() !== '';
            });
            if (visibleItems.length === 0) return null;
            return (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 220px), 1fr))', gap: 10 }}>
                {visibleItems.map((item) => {
                  const tagItems = parseTagList(item.value);
                  const text = tagItems ? tagItems.join(', ') : fmt(item.value);
                  return (
                    <div
                      key={item.label}
                      style={{
                        background: '#fafafa',
                        border: '1px solid #ececec',
                        borderRadius: 14,
                        padding: '11px 14px',
                      }}
                    >
                      <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#71717a', marginBottom: 4 }}>
                        {item.label}
                      </div>
                      {tagItems && tagItems.length > 0 ? (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 2 }}>
                          {tagItems.map((tag, i) => (
                            <span
                              key={`${tag}-${i}`}
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                fontSize: 11.5,
                                fontWeight: 600,
                                padding: '3px 10px',
                                borderRadius: 999,
                                background: '#ffffff',
                                border: '1px solid #d4d4d8',
                                color: '#0b0b0b',
                              }}
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <div style={{ fontSize: 13.5, fontWeight: 600, color: '#0b0b0b', wordBreak: 'break-word' }}>
                          {text}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            );
          };

          return (
            <>
              <Card className="tracking-card" style={{ marginBottom: 20, borderRadius: 24, border: '1px solid #ececec', boxShadow: '0 4px 18px rgba(0,0,0,0.03)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
                  <div>
                    <Title level={4} style={{ margin: 0, color: '#0b0b0b' }}>
                      {apt.title || 'Property Details'}
                    </Title>
                    <Text style={{ fontSize: 13, color: '#6b7280' }}>
                      {apt.location || apt.propertyAddress || 'Location not specified'}
                    </Text>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Tag
                      style={{
                        margin: 0,
                        borderRadius: 999,
                        padding: '4px 14px',
                        fontWeight: 700,
                        fontSize: 11.5,
                        background: currentApplication.status === 'approved' ? '#ecfdf5' : currentApplication.status === 'rejected' ? '#fef2f2' : '#0b0b0b',
                        color: currentApplication.status === 'approved' ? '#047857' : currentApplication.status === 'rejected' ? '#b91c1c' : '#ffffff',
                        border: 'none',
                      }}
                    >
                      {currentApplication.status?.replace('_', ' ').toUpperCase() || 'PENDING'}
                    </Tag>
                    <div style={{ background: '#0b0b0b', color: '#ffffff', borderRadius: 12, padding: '6px 14px', fontWeight: 700, fontSize: 14 }}>
                      {curPrefix}{Number((currentApplication as any).unitRent ?? apt.rent ?? 0).toLocaleString()}
                      {apt.listingPurpose !== 'sale' && <span style={{ fontSize: 11, fontWeight: 400, opacity: 0.75 }}> /mo</span>}
                    </div>
                  </div>
                </div>

                {/* All Property Images Gallery */}
                <div style={{ marginBottom: 22 }}>
                  <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: '#52525b', marginBottom: 10 }}>
                    Property Images ({allImages.length})
                  </div>
                  {allImages.length > 0 ? (
                    <Image.PreviewGroup>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 180px), 1fr))', gap: 12 }}>
                        {allImages.map((imgUrl, idx) => (
                          <div
                            key={`${imgUrl}-${idx}`}
                            style={{
                              borderRadius: 14,
                              overflow: 'hidden',
                              border: '1px solid #e5e7eb',
                              background: '#f4f4f5',
                              aspectRatio: '4 / 3',
                            }}
                          >
                            <Image
                              src={normalizeImageUrl(imgUrl)}
                              alt={`${apt.title || 'Property'} - ${idx + 1}`}
                              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                              width="100%"
                              height="100%"
                            />
                          </div>
                        ))}
                      </div>
                    </Image.PreviewGroup>
                  ) : (
                    <div style={{ padding: '28px', background: '#fafafa', border: '1px dashed #d4d4d8', borderRadius: 14, textAlign: 'center', color: '#71717a' }}>
                      No property images available
                    </div>
                  )}
                </div>

                {/* All Property Specifications */}
                <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: '#52525b', marginBottom: 10 }}>
                  Property Specifications
                </div>
                {renderGrid([
                  { label: 'Property Title', value: apt.title },
                  { label: 'Property Address', value: apt.propertyAddress || apt.location },
                  { label: 'Location', value: apt.location && apt.location !== apt.propertyAddress ? apt.location : '' },
                  { label: 'City / Region', value: [apt.city, apt.prefecture || apt.region, apt.postalCode].filter(Boolean).join(', ') },
                  { label: 'Country', value: apt.country || apt.countryCode },
                  { label: 'Listing Purpose', value: apt.listingPurpose },
                  { label: 'Property Type', value: apt.type || apt.propertyType },
                  { label: 'Layout', value: (currentApplication as any).unitLayout || apt.layout },
                  { label: 'Room / Unit Number', value: currentApplication.unitNumber || (Array.isArray(apt.roomNumbers) && apt.roomNumbers.length ? apt.roomNumbers.join(', ') : apt.unitNumber) },
                  { label: apt.listingPurpose === 'sale' ? 'Selling Price' : 'Monthly Rent', value: ((currentApplication as any).unitRent ?? apt.rent) ? `${curPrefix}${Number((currentApplication as any).unitRent ?? apt.rent).toLocaleString()}` : '' },
                  { label: 'Maintenance Fee', value: (apt.maintenanceFee ?? apt.managementFee) ? `${curPrefix}${Number(apt.maintenanceFee ?? apt.managementFee).toLocaleString()}` : '' },
                  { label: 'Deposit', value: apt.deposit ? `${curPrefix}${Number(apt.deposit).toLocaleString()}` : '' },
                  { label: 'Key Money', value: apt.keyMoney ? `${curPrefix}${Number(apt.keyMoney).toLocaleString()}` : '' },
                  { label: 'Area / Size', value: (currentApplication.unitSize ?? apt.area ?? apt.size) ? `${currentApplication.unitSize ?? apt.area ?? apt.size} ${apt.areaUnit || 'sqm'}` : '' },
                  { label: 'Bedrooms / Bathrooms', value: (apt.bedrooms !== undefined || apt.bathrooms !== undefined) ? `${apt.bedrooms ?? 0} Bed · ${apt.bathrooms ?? 0} Bath` : '' },
                  { label: 'Floor', value: currentApplication.unitFloor ?? apt.floor },
                  {
                    label: 'Nearby Stations',
                    value:
                      Array.isArray(apt.nearbyStations) && apt.nearbyStations.length > 0
                        ? apt.nearbyStations
                            .map((s: any) => {
                              if (typeof s === 'string') return s;
                              const parts = [s?.name, s?.line ? `(${s.line})` : '', s?.walkingMinutes ? `${s.walkingMinutes} min walk` : s?.distanceKm ? `${s.distanceKm} km` : ''].filter(Boolean);
                              return parts.join(' ');
                            })
                            .filter(Boolean)
                            .join(', ')
                        : (apt.nearestStation || (Array.isArray(apt.stations) ? apt.stations.map((s: any) => s?.name || s).join(', ') : '')),
                  },
                  { label: 'Available From', value: apt.availableFrom ? dayjs(apt.availableFrom).format('YYYY-MM-DD') : '' },
                  { label: 'Accepted Visa Type', value: apt.visaType },
                  { label: 'Features', value: [apt.furnished && 'Furnished', apt.petFriendly && 'Pet Friendly', apt.visaFriendly && 'Visa Friendly', apt.noGuarantor && 'No Guarantor'].filter(Boolean) },
                  { label: 'Amenities', value: Array.isArray(apt.amenities) && apt.amenities.length ? apt.amenities : '' },
                  { label: 'Road Access', value: apt.roadAccess },
                  {
                    label: 'Monthly Cost Breakdown',
                    value: Array.isArray(apt.rentItems) && apt.rentItems.length
                      ? apt.rentItems.map((i: any) => `${i.information}: ${curPrefix}${Number(i.price || 0).toLocaleString()}`).join(' · ')
                      : '',
                  },
                  {
                    label: 'Initial Cost Breakdown',
                    value: Array.isArray(apt.initialCostItems) && apt.initialCostItems.length
                      ? apt.initialCostItems.map((i: any) => `${i.information}: ${curPrefix}${Number(i.price || 0).toLocaleString()}`).join(' · ')
                      : '',
                  },
                ])}

                {(apt.description || apt.additionalDetails) && (
                  <div style={{ marginTop: 14, background: '#fafafa', border: '1px solid #ececec', borderRadius: 14, padding: '12px 16px' }}>
                    <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#71717a', marginBottom: 4 }}>
                      Description
                    </div>
                    <div style={{ fontSize: 13.5, color: '#27272a', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                      {[apt.description, apt.additionalDetails].filter(Boolean).join('\n\n')}
                    </div>
                  </div>
                )}
              </Card>

              {/* Company & Agent Details Card */}
              <Card className="tracking-card" style={{ marginBottom: 20, borderRadius: 24, border: '1px solid #ececec', boxShadow: '0 4px 18px rgba(0,0,0,0.03)' }}>
                {(() => {
                  const cUser: any = apt.company || {};
                  const cDoc: any = currentApplication.companyProfile || {};
                  const companyName = cDoc.name || cUser.name || apt.propertyOwnerCompany || apt.agentName || 'Property Company';
                  const companyEmail = apt.contactEmail || cDoc.email || cUser.email || '';
                  const companyPhone = apt.contactPhone || cDoc.phone || cUser.phone || '';
                  const companyAddress = cDoc.address || cUser.address || '';
                  const companyAvatarRaw = cDoc.logo || cUser.avatar || cUser.profilePicture || cUser.photo || '';
                  const companyAvatar = companyAvatarRaw ? normalizeImageUrl(companyAvatarRaw) : getUserAvatarUrl(cUser);

                  return (
                    <>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 14, marginBottom: 18, paddingBottom: 16, borderBottom: '1px solid #f0f0f0' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                          <img
                            src={companyAvatar}
                            alt={companyName}
                            style={{
                              width: 60,
                              height: 60,
                              borderRadius: 16,
                              objectFit: 'cover',
                              border: '1px solid #e5e7eb',
                              background: '#f4f4f5',
                              flexShrink: 0,
                            }}
                          />
                          <div>
                            <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#71717a', marginBottom: 2 }}>
                              COMPANY &amp; AGENT DETAILS
                            </div>
                            <Title level={4} style={{ margin: 0, color: '#0b0b0b' }}>
                              {companyName}
                            </Title>
                            <div style={{ fontSize: 12.5, color: '#6b7280', marginTop: 2 }}>
                              {[companyEmail, companyPhone].filter(Boolean).join(' · ') || 'Verified Partner Company'}
                            </div>
                          </div>
                        </div>
                        <span
                          style={{
                            fontSize: 11,
                            fontWeight: 700,
                            letterSpacing: '0.06em',
                            textTransform: 'uppercase',
                            padding: '5px 12px',
                            borderRadius: 999,
                            background: '#0b0b0b',
                            color: '#ffffff',
                          }}
                        >
                          Partner Company
                        </span>
                      </div>

                      {renderGrid([
                        { label: 'Company Name', value: companyName },
                        { label: 'Contact Email', value: companyEmail },
                        { label: 'Contact Phone', value: companyPhone },
                        { label: 'Agent Name', value: apt.agentName || cUser.name },
                        { label: 'Company Address', value: companyAddress },
                        { label: 'Country', value: cDoc.country || cUser.country || apt.countryCode },
                        { label: 'Website', value: cDoc.website },
                        { label: 'License Number', value: cDoc.licenseNumber },
                        { label: 'Application ID', value: currentApplication.applicationId || `APP-${String(currentApplication._id || '').slice(-8).toUpperCase()}` },
                        { label: 'Tracking ID', value: currentApplication.trackingId || `TRK-${String(currentApplication._id || '').slice(-8).toUpperCase()}` },
                        { label: 'Order ID', value: currentApplication.orderId || `ORD-${String(currentApplication._id || '').slice(-8).toUpperCase()}` },
                      ])}

                      {cDoc.description && (
                        <div style={{ marginTop: 14, background: '#fafafa', border: '1px solid #ececec', borderRadius: 14, padding: '12px 16px' }}>
                          <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#71717a', marginBottom: 4 }}>
                            About Company
                          </div>
                          <div style={{ fontSize: 13.5, color: '#27272a', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                            {cDoc.description}
                          </div>
                        </div>
                      )}
                    </>
                  );
                })()}
              </Card>

              {/* Applicant / User Submitted Details Card (Matches Company & User Full Details 1-to-1) */}
              <Card className="tracking-card" style={{ borderRadius: 24, border: '1px solid #ececec', boxShadow: '0 4px 18px rgba(0,0,0,0.03)' }}>
                <Title level={4} style={{ marginBottom: 16, color: '#0b0b0b' }}>Applicant &amp; Application Details</Title>

                <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: '#52525b', marginBottom: 10 }}>
                  Personal Information
                </div>
                {renderGrid([
                  { label: 'Full Name', value: `${p.firstName || ''} ${p.lastName || ''}`.trim() || u.name },
                  { label: 'Email', value: p.email || u.email },
                  { label: 'Phone', value: p.phone || u.phone },
                  { label: 'Country / Nationality', value: p.country || currentApplication.country },
                  { label: 'Visa / Applicant Status', value: currentApplication.visaCategory || p.visaCategory },
                  { label: 'Date of Birth', value: p.dateOfBirth ? dayjs(p.dateOfBirth).format('YYYY-MM-DD') : '' },
                  { label: 'Age', value: p.age },
                  { label: 'Marital Status', value: p.maritalStatus },
                  { label: 'Current Address', value: p.currentAddress },
                  { label: 'Current Home Type', value: p.currentHomeType },
                  { label: 'Current Monthly Rent (USD)', value: p.currentRent !== undefined && p.currentRent !== null && p.currentRent !== '' ? `$${Number(p.currentRent).toLocaleString()}` : '' },
                  { label: 'How Long At Current Address', value: p.howLongAtCurrentAddress },
                  { label: 'Years in Current Country', value: p.yearsInCurrentCountry ?? p.yearsInCountry ?? p.yearsInJapan },
                  { label: 'Reason For Moving', value: p.reasonForMoving },
                  { label: 'Insurance Type', value: p.insuranceType },
                  { label: 'Desired Move-In Date', value: p.desiredMoveInDate ? dayjs(p.desiredMoveInDate).format('YYYY-MM-DD') : '' },
                ])}

                <Divider style={{ margin: '18px 0' }} />

                {(() => {
                  const cat = String(currentApplication.visaCategory || p.visaCategory || '').toLowerCase();
                  const sectionTitle =
                    cat.includes('student')
                      ? 'Student & School Details'
                      : cat.includes('family')
                      ? 'Family & Sponsor Details'
                      : cat.includes('visit')
                      ? 'Visit & Stay Details'
                      : cat.includes('self') || cat.includes('business')
                      ? 'Business & Self-Employment Details'
                      : 'Employment / Status Details';
                  const entries = Object.entries(statusData || {});
                  return (
                    <>
                      <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: '#52525b', marginBottom: 10 }}>
                        {sectionTitle}
                      </div>
                      {renderGrid(
                        entries.length > 0
                          ? entries.map(([k, v]) => ({
                              label: formatKeyLabel(k),
                              value:
                                ['monthlySalary', 'yearlySalary', 'monthlyIncome', 'monthlyAllowanceOrIncome', 'householdMonthlyIncome', 'monthlyBudget', 'monthlyNetIncome', 'annualRevenue'].includes(k) &&
                                v !== undefined &&
                                v !== null &&
                                v !== ''
                                  ? `$${Number(v).toLocaleString()} USD`
                                  : v,
                            }))
                          : [{ label: 'Details', value: '' }]
                      )}
                    </>
                  );
                })()}

                <Divider style={{ margin: '18px 0' }} />

                <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: '#52525b', marginBottom: 10 }}>
                  Emergency Contact (Local)
                </div>
                {renderGrid([
                  { label: 'Name', value: ecLocal.name },
                  { label: 'Gender', value: ecLocal.gender },
                  { label: 'Date of Birth', value: ecLocal.dateOfBirth ? dayjs(ecLocal.dateOfBirth).format('YYYY-MM-DD') : '' },
                  { label: 'Relationship', value: ecLocal.relationship },
                  { label: 'Phone', value: ecLocal.phone },
                  { label: 'Address', value: ecLocal.address },
                ])}

                <Divider style={{ margin: '18px 0' }} />

                <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: '#52525b', marginBottom: 10 }}>
                  Emergency Contact (Home Country)
                </div>
                {renderGrid([
                  { label: 'Name', value: ecHome.name },
                  { label: 'Gender', value: ecHome.gender },
                  { label: 'Date of Birth', value: ecHome.dateOfBirth ? dayjs(ecHome.dateOfBirth).format('YYYY-MM-DD') : '' },
                  { label: 'Relationship', value: ecHome.relationship },
                  { label: 'Phone', value: ecHome.phone },
                  { label: 'Address', value: ecHome.address },
                ])}

                <Divider style={{ margin: '18px 0' }} />

                <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: '#52525b', marginBottom: 10 }}>
                  Application Timeline &amp; Notes
                </div>
                {renderGrid([
                  { label: 'Application Date', value: currentApplication.createdAt ? dayjs(currentApplication.createdAt).format('MMMM DD, YYYY') : '' },
                  { label: 'Current Tracking Stage', value: stages.find((s) => s.key === trackingStage)?.title || trackingStage },
                  { label: 'Moving Date', value: currentApplication.movingDate ? dayjs(currentApplication.movingDate).format('YYYY-MM-DD') : '' },
                  { label: 'Contract Start Date', value: currentApplication.contractStartDate ? dayjs(currentApplication.contractStartDate).format('YYYY-MM-DD') : '' },
                  { label: 'Review Notes', value: currentApplication.reviewNotes },
                ])}
              </Card>
            </>
          );
        })()}
      </Content>
    </div>
  );
};

export default TrackAppliedApartmentsPage;

