import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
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
import { normalizeImageUrl } from '../utils/imageUrl';
import './TrackAppliedApartmentsPage.css';

const { Header, Content } = Layout;
const { Title, Text } = Typography;

const TrackAppliedApartmentsPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedApplication, setSelectedApplication] = useState<any>(null);

  useEffect(() => {
    loadApplications();
  }, []);

  const loadApplications = async () => {
    try {
      setLoading(true);
      const response = await apartmentApplicationService.getMyApplications();
      if (response.success && response.data) {
        setApplications(Array.isArray(response.data) ? response.data : [response.data]);
        if (response.data.length > 0) {
          setSelectedApplication(response.data[0]);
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
              Application ID: #{currentApplication._id?.substring(0, 12).toUpperCase() || 'N/A'}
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
                    {app.apartment?.title || 'Application'} · {app.status}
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
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, position: 'relative', zIndex: 2 }}>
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
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, position: 'relative', zIndex: 2 }}>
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
          const emp: any = currentApplication.employmentInfo || {};
          const emg: any = currentApplication.emergencyContact || {};
          const u: any = currentApplication.user || {};
          const cur = apt.currency || 'JPY';
          const curPrefix = cur === 'JPY' ? '¥' : `${cur} `;
          const allImages: string[] = Array.isArray(apt.images) ? apt.images.filter(Boolean) : [];
          const fmt = (val: any): string => {
            if (val === undefined || val === null || val === '') return 'Not provided';
            if (typeof val === 'boolean') return val ? 'Yes' : 'No';
            if (Array.isArray(val)) return val.length ? val.join(', ') : 'Not provided';
            if (typeof val === 'object') return JSON.stringify(val);
            return String(val);
          };
          const renderGrid = (items: { label: string; value: any }[]) => (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 10 }}>
              {items.map((item) => {
                const text = fmt(item.value);
                const isEmpty = text === 'Not provided';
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
                    <div style={{ fontSize: 13.5, fontWeight: isEmpty ? 400 : 600, color: isEmpty ? '#a1a1aa' : '#0b0b0b', wordBreak: 'break-word' }}>
                      {text}
                    </div>
                  </div>
                );
              })}
            </div>
          );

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
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 12 }}>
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
                  { label: 'Location / Address', value: apt.location || apt.propertyAddress },
                  { label: 'Listing Purpose', value: apt.listingPurpose },
                  { label: 'Property Type', value: apt.propertyType },
                  { label: 'Layout', value: (currentApplication as any).unitLayout || apt.layout },
                  { label: 'Room / Unit Number', value: currentApplication.unitNumber || apt.unitNumber },
                  { label: apt.listingPurpose === 'sale' ? 'Selling Price' : 'Monthly Rent', value: ((currentApplication as any).unitRent ?? apt.rent) ? `${curPrefix}${Number((currentApplication as any).unitRent ?? apt.rent).toLocaleString()}` : '' },
                  { label: 'Management Fee', value: apt.managementFee ? `${curPrefix}${Number(apt.managementFee).toLocaleString()}` : '' },
                  { label: 'Deposit', value: apt.deposit ? `${curPrefix}${Number(apt.deposit).toLocaleString()}` : '' },
                  { label: 'Key Money', value: apt.keyMoney ? `${curPrefix}${Number(apt.keyMoney).toLocaleString()}` : '' },
                  { label: 'Area / Size', value: apt.area ? `${apt.area} sqm` : apt.size },
                  { label: 'Floor', value: apt.floor },
                  { label: 'Nearest Station', value: apt.nearestStation || (Array.isArray(apt.stations) ? apt.stations.map((s: any) => s?.name || s).join(', ') : '') },
                  { label: 'Country', value: apt.country },
                ])}

                {apt.description && (
                  <div style={{ marginTop: 14, background: '#fafafa', border: '1px solid #ececec', borderRadius: 14, padding: '12px 16px' }}>
                    <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#71717a', marginBottom: 4 }}>
                      Description
                    </div>
                    <div style={{ fontSize: 13.5, color: '#27272a', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                      {apt.description}
                    </div>
                  </div>
                )}
              </Card>

              {/* Company & Agent Details Card */}
              <Card className="tracking-card" style={{ marginBottom: 20, borderRadius: 24, border: '1px solid #ececec', boxShadow: '0 4px 18px rgba(0,0,0,0.03)' }}>
                <Title level={4} style={{ marginBottom: 16, color: '#0b0b0b' }}>Company &amp; Agent Details</Title>
                {renderGrid([
                  { label: 'Company Name', value: apt.company?.name || apt.propertyOwnerCompany || apt.agentName },
                  { label: 'Contact Email', value: apt.contactEmail || apt.company?.email },
                  { label: 'Contact Phone', value: apt.contactPhone || apt.company?.phone },
                  { label: 'Agent Name', value: apt.agentName },
                  { label: 'Company Address', value: apt.company?.address },
                  { label: 'Application ID', value: currentApplication._id },
                ])}
              </Card>

              {/* Applicant / User Submitted Details Card */}
              <Card className="tracking-card" style={{ borderRadius: 24, border: '1px solid #ececec', boxShadow: '0 4px 18px rgba(0,0,0,0.03)' }}>
                <Title level={4} style={{ marginBottom: 16, color: '#0b0b0b' }}>Applicant &amp; Application Details</Title>

                <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: '#52525b', marginBottom: 10 }}>
                  Personal Information
                </div>
                {renderGrid([
                  { label: 'Full Name', value: `${p.firstName || ''} ${p.lastName || ''}`.trim() || u.name },
                  { label: 'Email', value: p.email || u.email },
                  { label: 'Phone', value: p.phone || u.phone },
                  { label: 'Country / Nationality', value: p.country },
                  { label: 'Visa / Applicant Status', value: currentApplication.visaCategory || p.visaCategory },
                  { label: 'Date of Birth', value: p.dateOfBirth ? dayjs(p.dateOfBirth).format('YYYY-MM-DD') : '' },
                  { label: 'Age', value: p.age },
                  { label: 'Marital Status', value: p.maritalStatus },
                  { label: 'Current Address', value: p.currentAddress },
                  { label: 'Current Home Type', value: p.currentHomeType },
                  { label: 'Current Monthly Rent (USD)', value: p.currentRent !== undefined && p.currentRent !== null && p.currentRent !== '' ? `$${Number(p.currentRent).toLocaleString()}` : '' },
                  { label: 'Years in Current Country', value: p.yearsInCountry ?? p.yearsInJapan },
                  { label: 'Insurance Type', value: p.insuranceType },
                  { label: 'Desired Move-In Date', value: p.desiredMoveInDate ? dayjs(p.desiredMoveInDate).format('YYYY-MM-DD') : '' },
                ])}

                <Divider style={{ margin: '18px 0' }} />

                <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: '#52525b', marginBottom: 10 }}>
                  Employment / Visa Details
                </div>
                {renderGrid([
                  { label: 'Occupation', value: emp.occupation },
                  { label: 'Company / School Name', value: emp.companyName || currentApplication.studentInfo?.schoolName },
                  { label: 'Department / Course', value: emp.department || currentApplication.studentInfo?.course },
                  { label: 'Industry Category', value: emp.industryCategory },
                  { label: 'Company Phone', value: emp.companyPhone },
                  { label: 'Company Address', value: emp.companyAddress },
                  { label: 'Monthly Salary', value: emp.monthlySalary },
                  { label: 'Yearly Salary', value: emp.yearlySalary },
                  { label: 'Years Worked', value: emp.yearsWorked },
                ])}

                <Divider style={{ margin: '18px 0' }} />

                <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: '#52525b', marginBottom: 10 }}>
                  Emergency Contact &amp; Timeline
                </div>
                {renderGrid([
                  { label: 'Emergency Contact Name', value: emg.name },
                  { label: 'Relationship', value: emg.relationship },
                  { label: 'Emergency Phone', value: emg.phone },
                  { label: 'Emergency Address', value: emg.address },
                  { label: 'Application Date', value: currentApplication.createdAt ? dayjs(currentApplication.createdAt).format('MMMM DD, YYYY') : '' },
                  { label: 'Moving Date', value: currentApplication.movingDate ? dayjs(currentApplication.movingDate).format('MMMM DD, YYYY') : '' },
                  { label: 'Contract Start Date', value: currentApplication.contractStartDate ? dayjs(currentApplication.contractStartDate).format('MMMM DD, YYYY') : '' },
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

