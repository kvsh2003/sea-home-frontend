import React, { useEffect, useMemo, useState } from 'react';
import {
  Layout,
  Row,
  Col,
  Card,
  Space,
  Typography,
  Statistic,
  Menu,
  Button,
  Tag,
  Table,
  Form,
  Input,
  Select,
  Modal,
  message,
  Divider,
  Alert,
  List,
  Tooltip,
  Checkbox,
} from 'antd';
import {
  BarChartOutlined,
  GlobalOutlined,
  LinkOutlined,
  MailOutlined,
  MessageOutlined,
  PlusOutlined,
  QrcodeOutlined,
  ReloadOutlined,
  RocketOutlined,
  SendOutlined,
} from '@ant-design/icons';
import { QRCodeSVG } from 'qrcode.react';
import dayjs from 'dayjs';
import { useAuth } from '../contexts/AuthContext';
import inquiryService, { Inquiry } from '../services/inquiryService';
import propertyRequestService from '../services/propertyRequestService';
import housingRequestService from '../services/housingRequestService';
import marketingEmailService, { MarketingEmailRow } from '../services/marketingEmailService';

const { Header, Content, Sider } = Layout;
const { Title, Text, Paragraph } = Typography;
const { Option } = Select;

type ActivePanel = 'overview' | 'growth-tools' | 'inquiries' | 'templates' | 'campaigns' | 'content-seo' | 'email-marketing';

type InquiryAnalytics = {
  totalInquiries: number;
  pendingInquiries: number;
  repliedInquiries: number;
  closedInquiries: number;
  recentInquiries: number;
};

type PropertyRequestStats = {
  total: number;
  pending: number;
  assigned: number;
  completed: number;
  monthlyRequests: number;
  monthlyRevenueYen: number;
  statusBreakdown?: Array<{ _id: string; count: number }>;
  priorityBreakdown?: Array<{ _id: string; count: number }>;
};

type LocalCampaignStatus = 'draft' | 'active' | 'paused';
type LocalCampaign = {
  id: string;
  name: string;
  channel: 'Meta Ads' | 'Google Search' | 'Facebook Groups' | 'Instagram' | 'YouTube' | 'Referral';
  language: 'en' | 'zh' | 'ko';
  audience: 'Expats' | 'Students' | 'Families' | 'Investors';
  landingPath: '/properties' | '/buy-properties' | '/contact';
  budgetYen: number;
  status: LocalCampaignStatus;
  createdAt: string;
  notes?: string;
};

const LS_CAMPAIGNS_KEY = 'seahome_marketing_campaigns_v1';

const safeJsonParse = <T,>(value: string | null, fallback: T): T => {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
};

const downloadTextFile = (filename: string, content: string, mime = 'text/plain;charset=utf-8') => {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
};

const copyToClipboard = async (value: string) => {
  try {
    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // ignore and fall back
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = value;
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    textarea.remove();
    return ok;
  } catch {
    return false;
  }
};

const MarketingDashboard: React.FC = () => {
  const { user } = useAuth();

  const [activePanel, setActivePanel] = useState<ActivePanel>('overview');
  const [loading, setLoading] = useState(false);

  const [inquiryAnalytics, setInquiryAnalytics] = useState<InquiryAnalytics | null>(null);
  const [propertyStats, setPropertyStats] = useState<PropertyRequestStats | null>(null);
  const [homepageRequestsCount, setHomepageRequestsCount] = useState<number | null>(null);

  const [recentInquiries, setRecentInquiries] = useState<Inquiry[]>([]);

  const [campaigns, setCampaigns] = useState<LocalCampaign[]>(() =>
    safeJsonParse<LocalCampaign[]>(localStorage.getItem(LS_CAMPAIGNS_KEY), [])
  );
  const [campaignModalOpen, setCampaignModalOpen] = useState(false);
  const [campaignForm] = Form.useForm();

  // Email Marketing
  const [emailsLoading, setEmailsLoading] = useState(false);
  const [emails, setEmails] = useState<MarketingEmailRow[]>([]);
  const [emailSearch, setEmailSearch] = useState('');
  const [sendModalOpen, setSendModalOpen] = useState(false);
  const [sendForm] = Form.useForm();
  const [bulkSending, setBulkSending] = useState(false);

  // Growth tools (UTM + QR)
  const [landingPath, setLandingPath] = useState<LocalCampaign['landingPath']>('/properties');
  const [utmSource, setUtmSource] = useState('facebook');
  const [utmMedium, setUtmMedium] = useState('social');
  const [utmCampaign, setUtmCampaign] = useState('foreigners-japan');
  const [utmContent, setUtmContent] = useState('post');
  const [utmLang, setUtmLang] = useState<LocalCampaign['language']>('en');

  const shareUrl = useMemo(() => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const url = new URL(`${origin}${landingPath}`);
    url.searchParams.set('utm_source', utmSource.trim());
    url.searchParams.set('utm_medium', utmMedium.trim());
    url.searchParams.set('utm_campaign', utmCampaign.trim());
    if (utmContent.trim()) url.searchParams.set('utm_content', utmContent.trim());
    url.searchParams.set('lang', utmLang);
    return url.toString();
  }, [landingPath, utmSource, utmMedium, utmCampaign, utmContent, utmLang]);

  const templateLibrary = useMemo(() => {
    const cta = shareUrl;
    return [
      {
        id: 'en-fb-1',
        language: 'en' as const,
        channel: 'Facebook Groups',
        title: 'Expats in Japan – rental help (English support)',
        text:
          `Moving to Japan and need an apartment?\n\n` +
          `- English support\n- Visa-friendly options\n- Clear initial costs\n- Station/area recommendations\n\n` +
          `Tell us your budget + move-in date (30 seconds):\n${cta}`,
      },
      {
        id: 'zh-fb-1',
        language: 'zh' as const,
        channel: 'Facebook Groups / WeChat',
        title: '在日本找房（英文/中文支持）',
        text:
          `在日本找房需要帮助吗？\n\n` +
          `- 可英文沟通\n- 适合外国人/签证\n- 费用透明\n- 可推荐车站/区域\n\n` +
          `30秒填写需求，我们来推荐房源：\n${cta}`,
      },
      {
        id: 'ko-fb-1',
        language: 'ko' as const,
        channel: 'Facebook / Kakao',
        title: '일본 집 구하기 (외국인/비자 상담)',
        text:
          `일본에서 집 구하기 어렵다면 도와드릴게요.\n\n` +
          `- 영어 상담 가능\n- 외국인/비자 케이스 상담\n- 초기비용 안내\n- 역/지역 추천\n\n` +
          `30초 설문 작성 → 추천 매물 안내:\n${cta}`,
      },
    ];
  }, [shareUrl]);

  const seoPlan = useMemo(() => {
    return [
      { cluster: 'Renting', keyword: 'rent apartment in Japan for foreigners', intent: 'lead', article: 'Renting an Apartment in Japan as a Foreigner (Checklist + Costs)' },
      { cluster: 'Initial cost', keyword: 'initial cost Japan apartment', intent: 'lead', article: 'How Much Is the Initial Cost in Japan? (Real Examples + Tips)' },
      { cluster: 'Visa', keyword: 'visa apartment Japan', intent: 'lead', article: 'Which Visas Make Renting Easier in Japan? What Landlords Ask' },
      { cluster: 'Area', keyword: 'best areas to live Tokyo foreigners', intent: 'lead', article: 'Best Tokyo Neighborhoods for Expats (By Budget + Commute)' },
      { cluster: 'Buying', keyword: 'buy property in Japan foreigner', intent: 'lead', article: 'Buying Property in Japan as a Foreigner (Financing + Process)' },
      { cluster: 'Guarantor', keyword: 'no guarantor apartment Japan', intent: 'lead', article: 'No Guarantor? Options for Foreigners Renting in Japan' },
    ];
  }, []);

  const persistCampaigns = (next: LocalCampaign[]) => {
    setCampaigns(next);
    localStorage.setItem(LS_CAMPAIGNS_KEY, JSON.stringify(next));
  };

  const fetchMarketingData = async () => {
    setLoading(true);
    try {
      const [analyticsRes, inquiriesRes, propertyStatsRes, homepageRes] = await Promise.allSettled([
        inquiryService.getInquiryAnalytics(),
        inquiryService.getAllInquiries({ page: 1, limit: 8 }),
        propertyRequestService.getPropertyRequestStats(),
        housingRequestService.getAllHousingRequests(),
      ]);

      if (analyticsRes.status === 'fulfilled' && analyticsRes.value?.success) {
        setInquiryAnalytics(analyticsRes.value.data);
      }

      if (inquiriesRes.status === 'fulfilled' && inquiriesRes.value?.success && Array.isArray(inquiriesRes.value.data)) {
        setRecentInquiries(inquiriesRes.value.data as Inquiry[]);
      }

      if (propertyStatsRes.status === 'fulfilled' && propertyStatsRes.value?.success) {
        setPropertyStats(propertyStatsRes.value.data as PropertyRequestStats);
      }

      if (homepageRes.status === 'fulfilled' && homepageRes.value?.success) {
        const data = homepageRes.value.data;
        const count = Array.isArray(data) ? data.length : Array.isArray((data as any)?.data) ? (data as any).data.length : null;
        setHomepageRequestsCount(typeof count === 'number' ? count : null);
      }
    } catch (e) {
      // handled via settled blocks
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMarketingData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchEmails = async () => {
    setEmailsLoading(true);
    try {
      const res = await marketingEmailService.listEmails({
        search: emailSearch || undefined,
        roles: ['user', 'company', 'agent'],
        includeUsers: true,
        includeCompanies: true,
        includeCompanyEmails: false,
        onlyVerified: true,
      });
      if (res?.success) {
        setEmails(Array.isArray(res.data) ? res.data : []);
      } else {
        setEmails([]);
      }
    } catch (e: any) {
      setEmails([]);
      message.error(e?.response?.data?.message || 'Failed to load emails');
    } finally {
      setEmailsLoading(false);
    }
  };

  useEffect(() => {
    if (activePanel === 'email-marketing') {
      fetchEmails();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activePanel]);

  const handleCreateCampaign = (values: any) => {
    const newCampaign: LocalCampaign = {
      id: String(Date.now()),
      name: String(values.name || '').trim(),
      channel: values.channel,
      language: values.language,
      audience: values.audience,
      landingPath: values.landingPath,
      budgetYen: Number(values.budgetYen || 0),
      status: 'draft',
      createdAt: new Date().toISOString(),
      notes: values.notes?.trim() || undefined,
    };
    persistCampaigns([newCampaign, ...campaigns]);
    setCampaignModalOpen(false);
    campaignForm.resetFields();
    message.success('Campaign created (saved locally)');
  };

  const toggleCampaignStatus = (id: string, next: LocalCampaignStatus) => {
    persistCampaigns(campaigns.map((c) => (c.id === id ? { ...c, status: next } : c)));
  };

  const exportSeoCsv = () => {
    const header = ['cluster', 'keyword', 'intent', 'article'].join(',');
    const rows = seoPlan.map((r) =>
      [r.cluster, r.keyword, r.intent, r.article]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(',')
    );
    downloadTextFile(`seo-plan-${dayjs().format('YYYY-MM-DD')}.csv`, [header, ...rows].join('\n'), 'text/csv;charset=utf-8');
  };

  const inquiriesColumns = [
    {
      title: 'Apartment',
      dataIndex: 'apartmentTitle',
      key: 'apartmentTitle',
      render: (value: string) => <Text strong>{value || '-'}</Text>,
    },
    {
      title: 'Customer',
      key: 'customer',
      render: (_: any, record: Inquiry) => (
        <div>
          <div style={{ fontWeight: 600 }}>{record.userName || '-'}</div>
          <div style={{ fontSize: 12, color: '#666' }}>{record.userEmail || '-'}</div>
        </div>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: Inquiry['status']) => (
        <Tag color={status === 'pending' ? 'orange' : status === 'replied' ? 'green' : 'blue'}>
          {String(status).toUpperCase()}
        </Tag>
      ),
    },
    {
      title: 'Created',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (v: string) => (v ? dayjs(v).format('MMM DD, YYYY HH:mm') : '-'),
    },
    {
      title: 'Message',
      dataIndex: 'message',
      key: 'message',
      render: (v: string) => (
        <Tooltip title={v}>
          <span>{(v || '').length > 60 ? `${v.slice(0, 60)}…` : v || '-'}</span>
        </Tooltip>
      ),
    },
  ];

  const campaignColumns = [
    { title: 'Name', dataIndex: 'name', key: 'name', render: (v: string) => <Text strong>{v}</Text> },
    { title: 'Channel', dataIndex: 'channel', key: 'channel' },
    {
      title: 'Audience',
      key: 'aud',
      render: (_: any, r: LocalCampaign) => (
        <Space size={6}>
          <Tag color="geekblue">{r.audience}</Tag>
          <Tag color="purple">{r.language.toUpperCase()}</Tag>
        </Space>
      ),
    },
    {
      title: 'Budget',
      dataIndex: 'budgetYen',
      key: 'budgetYen',
      render: (v: number) => `¥${Number(v || 0).toLocaleString()}`,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (v: LocalCampaignStatus) => (
        <Tag color={v === 'active' ? 'green' : v === 'paused' ? 'orange' : 'default'}>{v.toUpperCase()}</Tag>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: any, r: LocalCampaign) => (
        <Space>
          <Button size="small" onClick={() => toggleCampaignStatus(r.id, 'active')} disabled={r.status === 'active'}>
            Activate
          </Button>
          <Button size="small" onClick={() => toggleCampaignStatus(r.id, 'paused')} disabled={r.status === 'paused'}>
            Pause
          </Button>
        </Space>
      ),
    },
  ];

  const renderOverview = () => (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      <Alert
        type="info"
        showIcon
        message="Goal: More property inquiries from foreigners in Japan"
        description="Use Growth Tools to create trackable links + QR codes, then post templates (EN/ZH/KO). Monitor inquiry volume here."
      />

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card loading={loading}>
            <Statistic title="Total Inquiries" value={inquiryAnalytics?.totalInquiries ?? '-'} prefix={<MessageOutlined />} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card loading={loading}>
            <Statistic title="Inquiries (Last 30d)" value={inquiryAnalytics?.recentInquiries ?? '-'} prefix={<RocketOutlined />} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card loading={loading}>
            <Statistic title="Pending Inquiries" value={inquiryAnalytics?.pendingInquiries ?? '-'} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card loading={loading}>
            <Statistic title="Replied Inquiries" value={inquiryAnalytics?.repliedInquiries ?? '-'} />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card
            title="Foreigner-first Offer (what converts)"
            extra={
              <Button icon={<LinkOutlined />} onClick={() => setActivePanel('growth-tools')}>
                Create Share Link
              </Button>
            }
          >
            <List
              size="small"
              dataSource={[
                'English support + clear “initial cost” explanation',
                'Visa-friendly screening (student / work / dependent)',
                'Remote viewing + video walkthroughs',
                'Transparent fees + timeline to move-in',
                'WhatsApp-friendly communication for overseas clients',
              ]}
              renderItem={(item) => <List.Item>• {item}</List.Item>}
            />
            <Divider style={{ margin: '12px 0' }} />
            <Paragraph style={{ marginBottom: 0 }}>
              Recommended CTA for foreigners: <Text strong>“Tell us your budget + move-in date — we’ll suggest apartments.”</Text>
            </Paragraph>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="Property Request Funnel (admin/marketing only)" loading={loading}>
            <Row gutter={[16, 16]}>
              <Col span={12}>
                <Statistic title="Property Requests (Total)" value={propertyStats?.total ?? '-'} />
              </Col>
              <Col span={12}>
                <Statistic title="Property Requests (30d)" value={propertyStats?.monthlyRequests ?? '-'} />
              </Col>
              <Col span={12}>
                <Statistic title="Assigned" value={propertyStats?.assigned ?? '-'} />
              </Col>
              <Col span={12}>
                <Statistic title="Homepage Requests (Total)" value={homepageRequestsCount ?? '-'} />
              </Col>
            </Row>
            {!propertyStats && (
              <Paragraph type="secondary" style={{ marginTop: 12, marginBottom: 0 }}>
                If you see “-”, the backend may still be restarting or your account lacks permissions.
              </Paragraph>
            )}
          </Card>
        </Col>
      </Row>
    </Space>
  );

  const renderGrowthTools = () => (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      <Card
        title={
          <Space>
            <LinkOutlined />
            <span>UTM Share Link + QR Code (track every post)</span>
          </Space>
        }
        extra={
          <Button icon={<ReloadOutlined />} loading={loading} onClick={fetchMarketingData}>
            Refresh Data
          </Button>
        }
      >
        <Row gutter={[16, 16]}>
          <Col xs={24} lg={14}>
            <Row gutter={[12, 12]}>
              <Col xs={24} md={12}>
                <Text type="secondary">Landing Page</Text>
                <Select value={landingPath} style={{ width: '100%' }} onChange={setLandingPath}>
                  <Option value="/properties">Properties (rent)</Option>
                  <Option value="/buy-properties">Buy properties</Option>
                  <Option value="/contact">Contact</Option>
                </Select>
              </Col>
              <Col xs={24} md={12}>
                <Text type="secondary">Language</Text>
                <Select value={utmLang} style={{ width: '100%' }} onChange={setUtmLang}>
                  <Option value="en">EN</Option>
                  <Option value="zh">ZH</Option>
                  <Option value="ko">KO</Option>
                </Select>
              </Col>

              <Col xs={24} md={12}>
                <Text type="secondary">utm_source</Text>
                <Input value={utmSource} onChange={(e) => setUtmSource(e.target.value)} placeholder="facebook / google / reddit" />
              </Col>
              <Col xs={24} md={12}>
                <Text type="secondary">utm_medium</Text>
                <Input value={utmMedium} onChange={(e) => setUtmMedium(e.target.value)} placeholder="social / search / referral" />
              </Col>
              <Col xs={24} md={12}>
                <Text type="secondary">utm_campaign</Text>
                <Input value={utmCampaign} onChange={(e) => setUtmCampaign(e.target.value)} placeholder="foreigners-japan" />
              </Col>
              <Col xs={24} md={12}>
                <Text type="secondary">utm_content</Text>
                <Input value={utmContent} onChange={(e) => setUtmContent(e.target.value)} placeholder="post / reel / ad1" />
              </Col>

              <Col span={24}>
                <Text type="secondary">Share URL</Text>
                <Input value={shareUrl} readOnly />
                <Space style={{ marginTop: 12 }}>
                  <Button
                    type="primary"
                    icon={<LinkOutlined />}
                    onClick={async () => {
                      const ok = await copyToClipboard(shareUrl);
                      ok ? message.success('Copied link') : message.error('Copy failed');
                    }}
                  >
                    Copy Link
                  </Button>
                  <Button
                    icon={<MessageOutlined />}
                    onClick={async () => {
                      const selected = templateLibrary[0];
                      const ok = await copyToClipboard(selected.text);
                      ok ? message.success('Copied template text') : message.error('Copy failed');
                    }}
                  >
                    Copy EN Template
                  </Button>
                </Space>
              </Col>
            </Row>
          </Col>

          <Col xs={24} lg={10}>
            <Card
              size="small"
              title={
                <Space>
                  <QrcodeOutlined />
                  <span>QR</span>
                </Space>
              }
            >
              <div style={{ display: 'flex', justifyContent: 'center', padding: 12, background: '#fafafa', borderRadius: 8 }}>
                <QRCodeSVG value={shareUrl} size={220} level="H" includeMargin />
              </div>
              <Paragraph type="secondary" style={{ marginTop: 12, marginBottom: 0 }}>
                Use this on flyers, business cards, and offline events. QR opens the trackable URL.
              </Paragraph>
            </Card>
          </Col>
        </Row>
      </Card>

      <Card
        title={
          <Space>
            <GlobalOutlined />
            <span>Targeting Foreigners in Japan (fast checklist)</span>
          </Space>
        }
      >
        <Row gutter={[16, 16]}>
          <Col xs={24} lg={12}>
            <List
              header={<Text strong>High-converting angles</Text>}
              size="small"
              dataSource={[
                '“No stress in Japanese” → English support & translations',
                '“Know the real costs” → deposit/key money/agency fee explained',
                '“Move-in fast” → timeline + required documents checklist',
                '“Remote first” → online viewing + shortlisting',
                '“Trust” → show real reviews + company profile',
              ]}
              renderItem={(item) => <List.Item>• {item}</List.Item>}
            />
          </Col>
          <Col xs={24} lg={12}>
            <List
              header={<Text strong>Best channels to start “mega marketing”</Text>}
              size="small"
              dataSource={[
                'Facebook expat groups (Tokyo/Yokohama/Osaka) → template + UTM',
                'Google Search (EN) for “rent apartment Japan foreigners” → /properties + UTM',
                'Instagram Reels / YouTube Shorts → QR + “budget + move-in” CTA',
                'Referrals: universities / language schools (QR posters)',
              ]}
              renderItem={(item) => <List.Item>• {item}</List.Item>}
            />
          </Col>
        </Row>
      </Card>
    </Space>
  );

  const renderInquiries = () => (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      <Card
        title="Recent Property Inquiries"
        extra={
          <Space>
            <Button icon={<ReloadOutlined />} loading={loading} onClick={fetchMarketingData}>
              Refresh
            </Button>
            {user?.role === 'admin' ? (
              <Button onClick={() => (window.location.href = '/admin/apartments-inquiries')}>Open Admin Inquiries</Button>
            ) : null}
          </Space>
        }
      >
        <Table
          dataSource={recentInquiries}
          columns={inquiriesColumns as any}
          rowKey="_id"
          size="small"
          pagination={false}
        />
        {!recentInquiries.length ? (
          <Paragraph type="secondary" style={{ marginTop: 12, marginBottom: 0 }}>
            No inquiries found (or you don’t have permission). Try refreshing after backend restart.
          </Paragraph>
        ) : null}
      </Card>
    </Space>
  );

  const renderTemplates = () => (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      <Card title="Multilingual Posting Templates (copy/paste)">
        <Row gutter={[16, 16]}>
          {templateLibrary.map((t) => (
            <Col xs={24} lg={8} key={t.id}>
              <Card size="small" title={<Space><Tag color="purple">{t.language.toUpperCase()}</Tag><span>{t.channel}</span></Space>}>
                <Paragraph style={{ whiteSpace: 'pre-wrap' }}>{t.text}</Paragraph>
                <Space>
                  <Button
                    type="primary"
                    onClick={async () => {
                      const ok = await copyToClipboard(t.text);
                      ok ? message.success('Copied') : message.error('Copy failed');
                    }}
                  >
                    Copy
                  </Button>
                  <Button
                    onClick={() => {
                      downloadTextFile(`template-${t.language}-${dayjs().format('YYYY-MM-DD')}.txt`, t.text);
                    }}
                  >
                    Download
                  </Button>
                </Space>
              </Card>
            </Col>
          ))}
        </Row>
      </Card>

      <Alert
        type="success"
        showIcon
        message="Tip for higher inquiry rate"
        description="Always ask for: (1) budget, (2) move-in date, (3) preferred city/station, (4) visa type, (5) number of residents. That’s the minimum to match properties fast."
      />
    </Space>
  );

  const renderCampaigns = () => (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      <Card
        title="Campaign Planner (saved locally)"
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setCampaignModalOpen(true)}>
            New Campaign
          </Button>
        }
      >
        <Table
          dataSource={campaigns}
          columns={campaignColumns as any}
          rowKey="id"
          size="small"
          pagination={{ pageSize: 8 }}
        />
        {!campaigns.length ? (
          <Paragraph type="secondary" style={{ marginTop: 12, marginBottom: 0 }}>
            Create your first campaign (e.g., “FB Groups – EN – Expats – Tokyo”).
          </Paragraph>
        ) : null}
      </Card>

      <Modal
        title="Create Campaign"
        open={campaignModalOpen}
        onCancel={() => setCampaignModalOpen(false)}
        footer={null}
      >
        <Form form={campaignForm} layout="vertical" onFinish={handleCreateCampaign}>
          <Form.Item name="name" label="Campaign name" rules={[{ required: true, message: 'Enter campaign name' }]}>
            <Input placeholder="Example: FB Groups – EN – Global Expats" />
          </Form.Item>

          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="channel" label="Channel" rules={[{ required: true }]}>
                <Select placeholder="Select">
                  <Option value="Meta Ads">Meta Ads</Option>
                  <Option value="Google Search">Google Search</Option>
                  <Option value="Facebook Groups">Facebook Groups</Option>
                  <Option value="Instagram">Instagram</Option>
                  <Option value="YouTube">YouTube</Option>
                  <Option value="Referral">Referral</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="landingPath" label="Landing page" rules={[{ required: true }]}>
                <Select placeholder="Select">
                  <Option value="/properties">/properties</Option>
                  <Option value="/buy-properties">/buy-properties</Option>
                  <Option value="/contact">/contact</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="language" label="Language" rules={[{ required: true }]}>
                <Select placeholder="Select">
                  <Option value="en">EN</Option>
                  <Option value="zh">ZH</Option>
                  <Option value="ko">KO</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="audience" label="Audience" rules={[{ required: true }]}>
                <Select placeholder="Select">
                  <Option value="Expats">Expats</Option>
                  <Option value="Students">Students</Option>
                  <Option value="Families">Families</Option>
                  <Option value="Investors">Investors</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="budgetYen" label="Budget (JPY)" rules={[{ required: true, message: 'Enter budget' }]}>
            <Input type="number" placeholder="50000" />
          </Form.Item>

          <Form.Item name="notes" label="Notes (optional)">
            <Input.TextArea rows={4} placeholder="Copy the UTM link from Growth Tools and paste it here." />
          </Form.Item>

          <Space>
            <Button onClick={() => setCampaignModalOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit">
              Create
            </Button>
          </Space>
        </Form>
      </Modal>
    </Space>
  );

  const renderContentSeo = () => (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      <Card
        title="Content + SEO Plan (foreigners in Japan)"
        extra={
          <Button onClick={exportSeoCsv}>
            Export CSV
          </Button>
        }
      >
        <Table
          size="small"
          rowKey={(r: any) => `${r.cluster}-${r.keyword}`}
          dataSource={seoPlan}
          pagination={false}
          columns={[
            { title: 'Cluster', dataIndex: 'cluster', key: 'cluster' },
            { title: 'Keyword', dataIndex: 'keyword', key: 'keyword' },
            { title: 'Intent', dataIndex: 'intent', key: 'intent', render: (v: string) => <Tag color="green">{v}</Tag> },
            { title: 'Suggested Article', dataIndex: 'article', key: 'article' },
          ]}
        />
        <Divider />
        <Paragraph type="secondary" style={{ marginBottom: 0 }}>
          Posting cadence for “mega marketing”: <Text strong>3 short videos/week + 2 group posts/week + 1 blog/week</Text>. Use Growth Tools to attach UTM to every link.
        </Paragraph>
      </Card>
    </Space>
  );

  const exportEmailsCsv = () => {
    const header = ['email', 'name', 'role', 'source'].join(',');
    const rows = (emails || []).map((r) =>
      [r.email, r.name || '', r.role || '', (r as any).source || '']
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(',')
    );
    downloadTextFile(`emails-${dayjs().format('YYYY-MM-DD')}.csv`, [header, ...rows].join('\n'), 'text/csv;charset=utf-8');
  };

  const renderEmailMarketing = () => {
    const emailColumns = [
      { title: 'Email', dataIndex: 'email', key: 'email', render: (v: string) => <Text strong>{v}</Text> },
      { title: 'Name', dataIndex: 'name', key: 'name', render: (v: string) => v || '-' },
      { title: 'Role', dataIndex: 'role', key: 'role', render: (v: string) => (v ? <Tag color="blue">{String(v).toUpperCase()}</Tag> : '-') },
      { title: 'Source', dataIndex: 'source', key: 'source', render: (v: string) => (v ? <Tag>{v}</Tag> : '-') },
    ];

    return (
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <Card
          title="Email Marketing (bulk send)"
          extra={
            <Space>
              <Input.Search
                placeholder="Search email/name"
                allowClear
                value={emailSearch}
                onChange={(e) => setEmailSearch(e.target.value)}
                onSearch={() => fetchEmails()}
                style={{ width: 260 }}
              />
              <Button onClick={fetchEmails} loading={emailsLoading} icon={<ReloadOutlined />}>
                Refresh
              </Button>
              <Button onClick={exportEmailsCsv} disabled={!emails.length}>
                Export CSV
              </Button>
              <Button type="primary" icon={<SendOutlined />} onClick={() => setSendModalOpen(true)}>
                Send Email
              </Button>
            </Space>
          }
        >
          <Alert
            type="warning"
            showIcon
            message="One-click bulk email is powerful — use “Send Test” first."
            description="This sends via your backend SMTP settings (SMTP_USER/SMTP_PASS). Audience defaults to verified users + companies + agents."
          />
          <Divider />
          <Table
            dataSource={emails}
            columns={emailColumns as any}
            rowKey="email"
            loading={emailsLoading}
            size="small"
            pagination={{ pageSize: 12, showSizeChanger: true }}
          />
          <Paragraph type="secondary" style={{ marginBottom: 0 }}>
            Loaded emails: <Text strong>{emails.length}</Text>
          </Paragraph>
        </Card>

        <Modal
          title="Send Marketing Email"
          open={sendModalOpen}
          onCancel={() => setSendModalOpen(false)}
          footer={null}
          width={900}
          destroyOnClose
        >
          <Form
            form={sendForm}
            layout="vertical"
            initialValues={{
              subject: 'SeaHomeNet — New Properties for Foreigners in Japan',
              testTo: '',
              audienceRoles: ['user', 'company', 'agent'],
              onlyVerified: true,
              includeUsers: true,
              includeCompanies: true,
              includeCompanyEmails: false,
              html:
                `<div style="font-family:Arial,Helvetica,sans-serif;line-height:1.6;color:#111827;">` +
                `<h2 style="margin:0 0 8px 0;">Find a home in Japan (Foreigner-friendly)</h2>` +
                `<p style="margin:0 0 12px 0;">Tell us your budget + move-in date and we’ll recommend properties.</p>` +
                `<p style="margin:0 0 12px 0;"><a href="${shareUrl}" style="color:#dc2626;font-weight:700;">Submit your request here</a></p>` +
                `<p style="margin:0;color:#6b7280;font-size:12px;">SeaHomeNet</p>` +
                `</div>`,
            }}
            onFinish={async (values) => {
              const subject = String(values.subject || '').trim();
              const html = String(values.html || '').trim();
              const testTo = String(values.testTo || '').trim();

              if (!subject || !html) {
                message.error('Subject and HTML are required');
                return;
              }

              const doSend = async () => {
                setBulkSending(true);
                try {
                  const res = await marketingEmailService.sendBulkEmail({
                    subject,
                    html,
                    audience: {
                      roles: values.audienceRoles,
                      onlyVerified: Boolean(values.onlyVerified),
                      includeUsers: Boolean(values.includeUsers),
                      includeCompanies: Boolean(values.includeCompanies),
                      includeCompanyEmails: Boolean(values.includeCompanyEmails),
                    },
                    ...(testTo ? { testTo } : {}),
                  });

                  if (res?.success) {
                    const summary = res?.data;
                    message.success(
                      `Done. Recipients=${summary?.recipients ?? '-'} Sent=${summary?.sent ?? '-'} Failed=${summary?.failed ?? '-'}`
                    );
                    if (!testTo) {
                      setSendModalOpen(false);
                      sendForm.resetFields();
                    }
                  } else {
                    message.error(res?.message || 'Send failed');
                  }
                } catch (e: any) {
                  message.error(e?.response?.data?.message || 'Send failed');
                } finally {
                  setBulkSending(false);
                }
              };

              if (testTo) {
                await doSend();
                return;
              }

              Modal.confirm({
                title: 'Send to ALL emails?',
                content: `This will send to ~${emails.length} loaded emails. Use Send Test first if you’re unsure.`,
                okText: 'Yes, send to ALL',
                okButtonProps: { danger: true },
                cancelText: 'Cancel',
                onOk: doSend,
              });
            }}
          >
            <Row gutter={12}>
              <Col span={16}>
                <Form.Item name="subject" label="Subject" rules={[{ required: true }]}>
                  <Input placeholder="Email subject" />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  name="testTo"
                  label="Send TEST to (optional)"
                  tooltip="If you enter an email here, it will send only to this address."
                >
                  <Input placeholder="your@email.com" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={12}>
              <Col span={12}>
                <Form.Item name="audienceRoles" label="Audience roles">
                  <Select mode="multiple" placeholder="Select roles">
                    <Option value="user">Users</Option>
                    <Option value="company">Companies</Option>
                    <Option value="agent">Agents</Option>
                    <Option value="marketing">Marketing</Option>
                    <Option value="admin">Admins</Option>
                  </Select>
                </Form.Item>
              </Col>
              <Col span={12}>
                <Space direction="vertical" size={10} style={{ width: '100%' }}>
                  <Form.Item name="onlyVerified" valuePropName="checked" style={{ marginBottom: 0 }}>
                    <Checkbox>Only verified</Checkbox>
                  </Form.Item>
                  <Form.Item name="includeUsers" valuePropName="checked" style={{ marginBottom: 0 }}>
                    <Checkbox>Include users</Checkbox>
                  </Form.Item>
                  <Form.Item name="includeCompanies" valuePropName="checked" style={{ marginBottom: 0 }}>
                    <Checkbox>Include companies</Checkbox>
                  </Form.Item>
                  <Form.Item name="includeCompanyEmails" valuePropName="checked" style={{ marginBottom: 0 }}>
                    <Checkbox>Include extra company emails</Checkbox>
                  </Form.Item>
                </Space>
              </Col>
            </Row>

            <Form.Item
              name="html"
              label="Email HTML"
              rules={[{ required: true, message: 'HTML content is required' }]}
              extra="Tip: keep it short, clear CTA, and include your UTM link."
            >
              <Input.TextArea rows={12} placeholder="<h1>Hello</h1><p>...</p>" />
            </Form.Item>

            <Space>
              <Button onClick={() => setSendModalOpen(false)}>Cancel</Button>
              <Button type="primary" htmlType="submit" loading={bulkSending} icon={<SendOutlined />}>
                Send
              </Button>
            </Space>
          </Form>
        </Modal>
      </Space>
    );
  };

  const renderPanel = () => {
    switch (activePanel) {
      case 'overview':
        return renderOverview();
      case 'growth-tools':
        return renderGrowthTools();
      case 'inquiries':
        return renderInquiries();
      case 'templates':
        return renderTemplates();
      case 'campaigns':
        return renderCampaigns();
      case 'content-seo':
        return renderContentSeo();
      case 'email-marketing':
        return renderEmailMarketing();
      default:
        return renderOverview();
    }
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header
        style={{
          background: '#fff',
          padding: '14px 20px',
          borderBottom: '1px solid #f0f0f0',
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          height: 'auto',
          lineHeight: 'normal',
        }}
      >
        <Space direction="vertical" size={0}>
          <Title level={4} style={{ margin: 0 }}>
            Mega Marketing Dashboard
          </Title>
          <Text type="secondary" style={{ fontSize: 12 }}>
            Focus: Foreigners in Japan → More property inquiries
          </Text>
        </Space>

        <Space>
          <Button icon={<ReloadOutlined />} loading={loading} onClick={fetchMarketingData}>
            Refresh
          </Button>
          <Tag color="blue">{String(user?.role || 'user').toUpperCase()}</Tag>
        </Space>
      </Header>

      <Layout>
        <Sider width={260} theme="light" style={{ overflow: 'auto' }}>
          <div style={{ padding: 16, minHeight: '100%', overflow: 'auto' }}>
            <Menu
              mode="inline"
              selectedKeys={[activePanel]}
              onClick={({ key }) => setActivePanel(key as ActivePanel)}
              items={[
                { key: 'overview', icon: <BarChartOutlined />, label: 'Overview' },
                { key: 'growth-tools', icon: <LinkOutlined />, label: 'Growth Tools (UTM + QR)' },
                { key: 'templates', icon: <GlobalOutlined />, label: 'Templates (EN/ZH/KO)' },
                { key: 'email-marketing', icon: <MailOutlined />, label: 'Email Marketing' },
                { key: 'campaigns', icon: <RocketOutlined />, label: 'Campaign Planner' },
                { key: 'inquiries', icon: <MessageOutlined />, label: 'Recent Inquiries' },
                { key: 'content-seo', icon: <BarChartOutlined />, label: 'Content + SEO' },
              ]}
            />
            <Divider style={{ margin: '16px 0' }} />
            <Alert
              type="warning"
              showIcon
              message="Conversion rule"
              description="Always use a short form CTA: budget + move-in date + area + visa."
            />
          </div>
        </Sider>

        <Content style={{ margin: 20 }}>
          {renderPanel()}
        </Content>
      </Layout>
    </Layout>
  );
};

export default MarketingDashboard;