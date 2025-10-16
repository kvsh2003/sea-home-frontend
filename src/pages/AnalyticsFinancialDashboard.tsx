import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import dayjs from 'dayjs';
import {
  Layout,
  Row,
  Col,
  Card,
  Statistic,
  Typography,
  Button,
  Space,
  Table,
  Tag,
  Progress,
  Avatar,
  List,
  Divider,
  Badge,
  Tooltip,
  Alert,
  Tabs,
  DatePicker,
  Select,
  Input,
  Modal,
  Drawer,
  Timeline,
  Rate,
  Switch,
  Upload,
  message,
  Checkbox
} from 'antd';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts';
import type { ColumnsType } from 'antd/es/table';
import {
  DollarOutlined,
  BarChartOutlined,
  PieChartOutlined,
  LineChartOutlined,
  DownloadOutlined,
  UploadOutlined,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  PlusOutlined,
  FilterOutlined,
  ReloadOutlined,
  ExportOutlined,
  ImportOutlined,
  SettingOutlined,
  UserOutlined,
  HomeOutlined,
  MessageOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  ClockCircleOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  FileExcelOutlined,
  FilePdfOutlined,
  PrinterOutlined,
  ShareAltOutlined
} from '@ant-design/icons';

const { Title, Text, Paragraph } = Typography;
const { Header, Content, Sider } = Layout;
const { RangePicker } = DatePicker;
const { Option } = Select;
const { Search } = Input;

interface FinancialMetric {
  title: string;
  value: number;
  prefix: React.ReactNode;
  suffix?: string;
  color: string;
  trend?: 'up' | 'down';
  trendValue?: number;
  percentage?: number;
}

interface RevenueData {
  month: string;
  revenue: number;
  expenses: number;
  profit: number;
  commission: number;
}

interface CommissionData {
  id: string;
  agent: string;
  property: string;
  amount: number;
  percentage: number;
  status: 'pending' | 'paid' | 'cancelled';
  date: string;
  propertyType: string;
}

interface MarketAnalysis {
  area: string;
  avgPrice: number;
  demand: number;
  supply: number;
  growth: number;
  trend: 'up' | 'down' | 'stable';
}

interface PerformanceMetric {
  metric: string;
  current: number;
  previous: number;
  change: number;
  target: number;
  status: 'excellent' | 'good' | 'warning' | 'critical';
}

const AnalyticsFinancialDashboard: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [selectedDateRange, setSelectedDateRange] = useState<[string, string]>(['2024-01-01', '2024-12-31']);
  const [selectedPeriod, setSelectedPeriod] = useState('monthly');
  const [commissionData, setCommissionData] = useState<CommissionData[]>([]);
  const [marketData, setMarketData] = useState<MarketAnalysis[]>([]);
  const [performanceData, setPerformanceData] = useState<PerformanceMetric[]>([]);
  const [exportModalVisible, setExportModalVisible] = useState(false);
  const [reportDrawerVisible, setReportDrawerVisible] = useState(false);
  const [selectedReport, setSelectedReport] = useState<any>(null);
  const [chartType, setChartType] = useState('revenue');

  // TODO: Load real financial metrics and revenue data from API when endpoints are available
  const [financialMetrics, setFinancialMetrics] = useState<FinancialMetric[]>([]);
  const [revenueData, setRevenueData] = useState<RevenueData[]>([]);



  // TODO: Load real performance data from API when endpoints are available

  useEffect(() => {
    // TODO: Load real data from API when endpoints are available
    // setFinancialMetrics(await loadFinancialMetricsFromAPI());
    // setRevenueData(await loadRevenueDataFromAPI());
    // setCommissionData(await loadCommissionDataFromAPI());
    // setMarketData(await loadMarketDataFromAPI());
    // setPerformanceData(await loadPerformanceDataFromAPI());
  }, []);

  const getStatusTag = (status: string) => {
    switch (status) {
      case 'paid':
        return <Tag color="green" icon={<CheckCircleOutlined />}>Paid</Tag>;
      case 'pending':
        return <Tag color="orange" icon={<ClockCircleOutlined />}>Pending</Tag>;
      case 'cancelled':
        return <Tag color="red" icon={<ExclamationCircleOutlined />}>Cancelled</Tag>;
      default:
        return <Tag>Unknown</Tag>;
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up':
        return <ArrowUpOutlined style={{ color: '#52c41a' }} />;
      case 'down':
        return <ArrowDownOutlined style={{ color: '#ff4d4f' }} />;
      default:
        return <ArrowUpOutlined style={{ color: '#faad14' }} />;
    }
  };

  const getPerformanceStatus = (status: string) => {
    switch (status) {
      case 'excellent':
        return <Badge status="success" text="Excellent" />;
      case 'good':
        return <Badge status="processing" text="Good" />;
      case 'warning':
        return <Badge status="warning" text="Warning" />;
      case 'critical':
        return <Badge status="error" text="Critical" />;
      default:
        return <Badge status="default" text="Unknown" />;
    }
  };

  const commissionColumns: ColumnsType<CommissionData> = [
    {
      title: 'Agent',
      dataIndex: 'agent',
      key: 'agent',
      render: (text: string) => (
        <Space>
          <Avatar size="small" icon={<UserOutlined />} />
          <Text strong>{text}</Text>
        </Space>
      )
    },
    {
      title: 'Property',
      dataIndex: 'property',
      key: 'property',
      render: (text: string) => (
        <Space>
          <HomeOutlined style={{ color: '#1890ff' }} />
          <Text>{text}</Text>
        </Space>
      )
    },
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount',
      render: (amount: number) => (
        <Text strong style={{ color: '#52c41a' }}>
          ¥{amount.toLocaleString()}
        </Text>
      ),
      sorter: (a: CommissionData, b: CommissionData) => a.amount - b.amount
    },
    {
      title: 'Percentage',
      dataIndex: 'percentage',
      key: 'percentage',
      render: (percentage: number) => (
        <Text>{percentage}%</Text>
      )
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => getStatusTag(status),
      filters: [
        { text: 'Paid', value: 'paid' },
        { text: 'Pending', value: 'pending' },
        { text: 'Cancelled', value: 'cancelled' }
      ],
      onFilter: (value: any, record: CommissionData) => record.status === value.toString()
    },
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
      render: (date: string) => (
        <Text type="secondary">{date}</Text>
      ),
      sorter: (a: CommissionData, b: CommissionData) => new Date(a.date).getTime() - new Date(b.date).getTime()
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (record: CommissionData) => (
        <Space>
          <Button type="text" icon={<EyeOutlined />} size="small" />
          <Button type="text" icon={<EditOutlined />} size="small" />
          <Button type="text" icon={<DeleteOutlined />} size="small" danger />
        </Space>
      )
    }
  ];

  const marketColumns = [
    {
      title: 'Area',
      dataIndex: 'area',
      key: 'area',
      render: (text: string) => <Text strong>{text}</Text>
    },
    {
      title: 'Avg Price',
      dataIndex: 'avgPrice',
      key: 'avgPrice',
      render: (price: number) => (
        <Text strong style={{ color: '#1890ff' }}>
          ¥{price.toLocaleString()}
        </Text>
      ),
      sorter: (a: MarketAnalysis, b: MarketAnalysis) => a.avgPrice - b.avgPrice
    },
    {
      title: 'Demand',
      dataIndex: 'demand',
      key: 'demand',
      render: (demand: number) => (
        <Progress percent={demand} size="small" strokeColor="#52c41a" />
      )
    },
    {
      title: 'Supply',
      dataIndex: 'supply',
      key: 'supply',
      render: (supply: number) => (
        <Progress percent={supply} size="small" strokeColor="#faad14" />
      )
    },
    {
      title: 'Growth',
      dataIndex: 'growth',
      key: 'growth',
      render: (growth: number, record: MarketAnalysis) => (
        <Space>
          {getTrendIcon(record.trend)}
          <Text style={{ color: record.trend === 'up' ? '#52c41a' : record.trend === 'down' ? '#ff4d4f' : '#faad14' }}>
            {growth}%
          </Text>
        </Space>
      ),
      sorter: (a: MarketAnalysis, b: MarketAnalysis) => a.growth - b.growth
    }
  ];

  const handleExport = (type: string) => {
    message.success(`${type} export started`);
    setExportModalVisible(false);
  };

  const handleGenerateReport = (reportType: string) => {
    setSelectedReport({
      type: reportType,
      data: reportType === 'financial' ? financialMetrics : 
            reportType === 'commission' ? commissionData :
            reportType === 'market' ? marketData : performanceData
    });
    setReportDrawerVisible(true);
  };

  const quickActions = [
    {
      title: 'Export Financial Report',
      icon: <FileExcelOutlined />,
      color: '#52c41a',
      action: () => setExportModalVisible(true)
    },
    {
      title: 'Generate Commission Report',
      icon: <BarChartOutlined />,
      color: '#1890ff',
      action: () => handleGenerateReport('commission')
    },
    {
      title: 'Market Analysis',
      icon: <PieChartOutlined />,
      color: '#722ed1',
      action: () => handleGenerateReport('market')
    },
    {
      title: 'Performance Review',
      icon: <LineChartOutlined />,
      color: '#faad14',
      action: () => handleGenerateReport('performance')
    }
  ];

  return (
    <Layout className="analytics-financial-dashboard" style={{ minHeight: '100vh', background: '#f0f2f5' }}>
      <Header style={{
        background: '#fff',
        padding: '0 24px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: '64px'
      }}>
        <Title level={3} style={{ margin: 0, color: '#1890ff', fontWeight: '600' }}>
          Analytics & Financial Dashboard
        </Title>
        <Space size="middle">
          <RangePicker
            value={[selectedDateRange[0] ? dayjs(selectedDateRange[0]) : null, selectedDateRange[1] ? dayjs(selectedDateRange[1]) : null]}
            onChange={(dates) => {
              if (dates) {
                setSelectedDateRange([dates[0]?.toISOString().split('T')[0] || '', dates[1]?.toISOString().split('T')[0] || '']);
              }
            }}
            style={{ borderRadius: 6 }}
          />
          <Select
            value={selectedPeriod}
            onChange={setSelectedPeriod}
            style={{ width: 120, borderRadius: 6 }}
          >
            <Option value="daily">Daily</Option>
            <Option value="weekly">Weekly</Option>
            <Option value="monthly">Monthly</Option>
            <Option value="quarterly">Quarterly</Option>
            <Option value="yearly">Yearly</Option>
          </Select>
          <Button 
            icon={<ReloadOutlined />} 
            onClick={() => setLoading(true)}
            style={{ borderRadius: 6, fontWeight: '500' }}
          >
            Refresh
          </Button>
        </Space>
      </Header>

      <Layout>
        <Sider width={280} style={{ background: '#fff', margin: '24px 0 24px 24px', borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
          <div style={{ padding: '24px 20px' }}>
            <Title level={4} style={{ marginBottom: 24, color: '#1890ff' }}>Quick Actions</Title>
            <Space direction="vertical" style={{ width: '100%' }} size="middle">
              {quickActions.map((action, index) => (
                <Button
                  key={index}
                  type="default"
                  icon={action.icon}
                  size="large"
                  style={{
                    width: '100%',
                    height: 52,
                    borderColor: action.color,
                    color: action.color,
                    borderRadius: 8,
                    fontWeight: '500',
                    transition: 'all 0.3s ease',
                    borderWidth: 2
                  }}
                  onClick={action.action}
                >
                  {action.title}
                </Button>
              ))}
            </Space>

            <Divider style={{ margin: '32px 0' }} />

            <Title level={4} style={{ marginBottom: 20, color: '#1890ff' }}>Export Options</Title>
            <Space direction="vertical" style={{ width: '100%' }} size="middle">
              <Button 
                icon={<FileExcelOutlined />} 
                block 
                size="large"
                style={{ height: 44, borderRadius: 8, fontWeight: '500' }}
              >
                Excel Export
              </Button>
              <Button 
                icon={<FilePdfOutlined />} 
                block 
                size="large"
                style={{ height: 44, borderRadius: 8, fontWeight: '500' }}
              >
                PDF Report
              </Button>
              <Button 
                icon={<PrinterOutlined />} 
                block 
                size="large"
                style={{ height: 44, borderRadius: 8, fontWeight: '500' }}
              >
                Print Report
              </Button>
              <Button 
                icon={<ShareAltOutlined />} 
                block 
                size="large"
                style={{ height: 44, borderRadius: 8, fontWeight: '500' }}
              >
                Share Report
              </Button>
            </Space>
          </div>
        </Sider>

        <Content style={{ margin: '24px 24px 24px 0', padding: 0 }}>
          <Tabs 
            defaultActiveKey="overview" 
            size="large"
            style={{ background: '#fff', borderRadius: 8, padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
            items={[
              {
                key: 'overview',
                label: 'Financial Overview',
                children: (
                  <>
                                         {/* Financial Metrics */}
                     <Row gutter={[24, 24]} style={{ marginBottom: 24 }}>
                       {financialMetrics && financialMetrics.length > 0 ? financialMetrics.map((metric, index) => (
                        <Col xs={24} sm={12} lg={6} key={index}>
                          <Card style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
                            <Statistic
                              title={metric.title}
                              value={metric.value}
                              prefix={metric.prefix}
                              suffix={metric.suffix}
                              valueStyle={{ color: metric.color }}
                            />
                            {metric.trend && (
                              <div style={{ marginTop: 8 }}>
                                <Space>
                                  {metric.trend === 'up' ? (
                                    <ArrowUpOutlined style={{ color: '#52c41a' }} />
                                  ) : (
                                    <ArrowDownOutlined style={{ color: '#ff4d4f' }} />
                                  )}
                                  <Text style={{
                                    color: metric.trend === 'up' ? '#52c41a' : '#ff4d4f',
                                    fontSize: 12
                                  }}>
                                    {metric.trendValue}% from last month
                                  </Text>
                                </Space>
                              </div>
                            )}
                            {metric.percentage && (
                              <Progress
                                percent={metric.percentage}
                                strokeColor={metric.color}
                                showInfo={false}
                                size="small"
                                style={{ marginTop: 8 }}
                              />
                            )}
                          </Card>
                                                 </Col>
                       )) : (
                         <Col span={24}>
                           <Card style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)', textAlign: 'center', padding: '40px' }}>
                             <Text type="secondary">No financial data available</Text>
                           </Card>
                         </Col>
                       )}
                     </Row>

                    {/* Revenue Chart */}
                    <Row gutter={[24, 24]} style={{ marginBottom: 24 }}>
                      <Col span={24}>
                        <Card
                          title="Revenue Trends"
                          style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                          extra={
                            <Space size="middle">
                              <Select 
                                value={chartType} 
                                onChange={setChartType}
                                style={{ width: 160, borderRadius: 6 }}
                              >
                                <Option value="revenue">Revenue</Option>
                                <Option value="profit">Profit</Option>
                                <Option value="commission">Commission</Option>
                                <Option value="expenses">Expenses</Option>
                                <Option value="all">All Metrics</Option>
                              </Select>
                              <Button 
                                icon={<DownloadOutlined />}
                                style={{ borderRadius: 6, fontWeight: '500' }}
                                onClick={() => handleExport('chart')}
                              >
                                Export
                              </Button>
                            </Space>
                          }
                        >
                                                     <div style={{ height: 400 }}>
                             {revenueData && revenueData.length > 0 ? (
                               <ResponsiveContainer width="100%" height="100%">
                                 <LineChart data={revenueData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                <XAxis 
                                  dataKey="month" 
                                  stroke="#666"
                                  fontSize={12}
                                />
                                <YAxis 
                                  stroke="#666"
                                  fontSize={12}
                                  tickFormatter={(value) => `${(value / 1000000).toFixed(1)}M`}
                                />
                                <RechartsTooltip 
                                  formatter={(value: number) => [`¥${value.toLocaleString()}`, '']}
                                  labelFormatter={(label) => `Month: ${label}`}
                                  contentStyle={{
                                    backgroundColor: '#fff',
                                    border: '1px solid #d9d9d9',
                                    borderRadius: '6px',
                                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                                  }}
                                />
                                <Legend />
                                {chartType === 'revenue' && (
                                  <Line 
                                    type="monotone" 
                                    dataKey="revenue" 
                                    stroke="#52c41a" 
                                    strokeWidth={3}
                                    dot={{ fill: '#52c41a', strokeWidth: 2, r: 4 }}
                                    activeDot={{ r: 6, stroke: '#52c41a', strokeWidth: 2 }}
                                  />
                                )}
                                {chartType === 'profit' && (
                                  <Line 
                                    type="monotone" 
                                    dataKey="profit" 
                                    stroke="#1890ff" 
                                    strokeWidth={3}
                                    dot={{ fill: '#1890ff', strokeWidth: 2, r: 4 }}
                                    activeDot={{ r: 6, stroke: '#1890ff', strokeWidth: 2 }}
                                  />
                                )}
                                {chartType === 'commission' && (
                                  <Line 
                                    type="monotone" 
                                    dataKey="commission" 
                                    stroke="#722ed1" 
                                    strokeWidth={3}
                                    dot={{ fill: '#722ed1', strokeWidth: 2, r: 4 }}
                                    activeDot={{ r: 6, stroke: '#722ed1', strokeWidth: 2 }}
                                  />
                                )}
                                {chartType === 'expenses' && (
                                  <Line 
                                    type="monotone" 
                                    dataKey="expenses" 
                                    stroke="#ff4d4f" 
                                    strokeWidth={3}
                                    dot={{ fill: '#ff4d4f', strokeWidth: 2, r: 4 }}
                                    activeDot={{ r: 6, stroke: '#ff4d4f', strokeWidth: 2 }}
                                  />
                                )}
                                {chartType === 'all' && (
                                  <>
                                    <Line 
                                      type="monotone" 
                                      dataKey="revenue" 
                                      name="Revenue"
                                      stroke="#52c41a" 
                                      strokeWidth={2}
                                      dot={{ fill: '#52c41a', strokeWidth: 2, r: 3 }}
                                      activeDot={{ r: 5, stroke: '#52c41a', strokeWidth: 2 }}
                                    />
                                    <Line 
                                      type="monotone" 
                                      dataKey="profit" 
                                      name="Profit"
                                      stroke="#1890ff" 
                                      strokeWidth={2}
                                      dot={{ fill: '#1890ff', strokeWidth: 2, r: 3 }}
                                      activeDot={{ r: 5, stroke: '#1890ff', strokeWidth: 2 }}
                                    />
                                    <Line 
                                      type="monotone" 
                                      dataKey="commission" 
                                      name="Commission"
                                      stroke="#722ed1" 
                                      strokeWidth={2}
                                      dot={{ fill: '#722ed1', strokeWidth: 2, r: 3 }}
                                      activeDot={{ r: 5, stroke: '#722ed1', strokeWidth: 2 }}
                                    />
                                    <Line 
                                      type="monotone" 
                                      dataKey="expenses" 
                                      name="Expenses"
                                      stroke="#ff4d4f" 
                                      strokeWidth={2}
                                      dot={{ fill: '#ff4d4f', strokeWidth: 2, r: 3 }}
                                      activeDot={{ r: 5, stroke: '#ff4d4f', strokeWidth: 2 }}
                                    />
                                  </>
                                )}
                              </LineChart>
                            </ResponsiveContainer>
                           ) : (
                             <div style={{ height: 400, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                               <Text type="secondary">No revenue data available</Text>
                             </div>
                           )}
                          </div>
                        </Card>
                      </Col>
                    </Row>

                    {/* Performance Metrics */}
                    <Row gutter={[24, 24]}>
                      <Col xs={24} lg={12}>
                        <Card
                          title="Performance Metrics"
                          style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                        >
                          {performanceData && performanceData.length > 0 ? (
                            <List
                              dataSource={performanceData}
                              renderItem={(item) => (
                              <List.Item>
                                <List.Item.Meta
                                  title={
                                    <Space>
                                      <Text strong>{item.metric}</Text>
                                      {getPerformanceStatus(item.status)}
                                    </Space>
                                  }
                                  description={
                                    <Space direction="vertical" size={0}>
                                      <Text>
                                        Current: {item.current}% | Previous: {item.previous}% | Target: {item.target}%
                                      </Text>
                                      <Progress
                                        percent={item.current}
                                        strokeColor={item.status === 'excellent' ? '#52c41a' : 
                                                    item.status === 'good' ? '#1890ff' :
                                                    item.status === 'warning' ? '#faad14' : '#ff4d4f'}
                                        showInfo={false}
                                        size="small"
                                      />
                                    </Space>
                                  }
                                />
                              </List.Item>
                            )}
                            />
                          ) : (
                            <div style={{ textAlign: 'center', padding: '40px' }}>
                              <Text type="secondary">No performance data available</Text>
                            </div>
                          )}
                        </Card>
                      </Col>

                      <Col xs={24} lg={12}>
                        <Card
                          title="Market Analysis"
                          style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                        >
                          {marketData && marketData.length > 0 ? (
                            <Table
                              dataSource={marketData}
                              columns={marketColumns}
                              pagination={false}
                              size="small"
                            />
                          ) : (
                            <div style={{ textAlign: 'center', padding: '40px' }}>
                              <Text type="secondary">No market data available</Text>
                            </div>
                          )}
                        </Card>
                      </Col>
                    </Row>
                  </>
                )
              },
              {
                key: 'commission',
                label: 'Commission Management',
                children: (
                  <Row gutter={[24, 24]}>
                    <Col span={24}>
                      <Card
                        title="Commission Tracking"
                        style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                        extra={
                          <Space size="middle">
                            <Search 
                              placeholder="Search commissions..." 
                              style={{ width: 240, borderRadius: 6 }}
                            />
                            <Button 
                              icon={<PlusOutlined />} 
                              type="primary"
                              style={{ borderRadius: 6, fontWeight: '500' }}
                            >
                              Add Commission
                            </Button>
                          </Space>
                        }
                      >
                        {commissionData && commissionData.length > 0 ? (
                          <Table
                            dataSource={commissionData}
                            columns={commissionColumns}
                            rowKey="id"
                            loading={loading}
                          />
                        ) : (
                          <div style={{ textAlign: 'center', padding: '40px' }}>
                            <Text type="secondary">No commission data available</Text>
                          </div>
                        )}
                      </Card>
                    </Col>
                  </Row>
                )
              },
              {
                key: 'reports',
                label: 'Reports & Analytics',
                children: (
                  <Row gutter={[24, 24]}>
                    <Col xs={24} lg={12}>
                      <Card
                        title="Financial Reports"
                        style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                      >
                        <Space direction="vertical" style={{ width: '100%' }} size="middle">
                          <Button 
                            icon={<FileExcelOutlined />} 
                            block 
                            size="large"
                            style={{ height: 48, borderRadius: 8, fontWeight: '500', marginBottom: 8 }}
                            onClick={() => handleGenerateReport('financial')}
                          >
                            Generate Financial Report
                          </Button>
                          <Button 
                            icon={<BarChartOutlined />} 
                            block 
                            size="large"
                            style={{ height: 48, borderRadius: 8, fontWeight: '500', marginBottom: 8 }}
                            onClick={() => handleGenerateReport('commission')}
                          >
                            Commission Report
                          </Button>
                          <Button 
                            icon={<PieChartOutlined />} 
                            block 
                            size="large"
                            style={{ height: 48, borderRadius: 8, fontWeight: '500', marginBottom: 8 }}
                            onClick={() => handleGenerateReport('market')}
                          >
                            Market Analysis Report
                          </Button>
                          <Button 
                            icon={<LineChartOutlined />} 
                            block 
                            size="large"
                            style={{ height: 48, borderRadius: 8, fontWeight: '500' }}
                            onClick={() => handleGenerateReport('performance')}
                          >
                            Performance Report
                          </Button>
                        </Space>
                      </Card>
                    </Col>

                    <Col xs={24} lg={12}>
                      <Card
                        title="Data Export"
                        style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                      >
                        <Space direction="vertical" style={{ width: '100%' }} size="middle">
                          <Upload>
                            <Button 
                              icon={<UploadOutlined />} 
                              block 
                              size="large"
                              style={{ height: 48, borderRadius: 8, fontWeight: '500', marginBottom: 8 }}
                            >
                              Import Data
                            </Button>
                          </Upload>
                          <Button 
                            icon={<DownloadOutlined />} 
                            block 
                            size="large"
                            style={{ height: 48, borderRadius: 8, fontWeight: '500', marginBottom: 8 }}
                            onClick={() => setExportModalVisible(true)}
                          >
                            Export All Data
                          </Button>
                          <Button 
                            icon={<SettingOutlined />} 
                            block 
                            size="large"
                            style={{ height: 48, borderRadius: 8, fontWeight: '500' }}
                          >
                            Export Settings
                          </Button>
                        </Space>
                      </Card>
                    </Col>
                  </Row>
                )
              }
            ]}
          />
        </Content>
      </Layout>

      {/* Export Modal */}
      <Modal
        title="Export Data"
        visible={exportModalVisible}
        onCancel={() => setExportModalVisible(false)}
        footer={[
          <Button 
            key="cancel" 
            onClick={() => setExportModalVisible(false)}
            style={{ borderRadius: 6, fontWeight: '500' }}
          >
            Cancel
          </Button>,
          <Button 
            key="excel" 
            type="primary" 
            icon={<FileExcelOutlined />} 
            onClick={() => handleExport('Excel')}
            style={{ borderRadius: 6, fontWeight: '500' }}
          >
            Export to Excel
          </Button>,
          <Button 
            key="pdf" 
            icon={<FilePdfOutlined />} 
            onClick={() => handleExport('PDF')}
            style={{ borderRadius: 6, fontWeight: '500' }}
          >
            Export to PDF
          </Button>
        ]}
      >
        <Space direction="vertical" style={{ width: '100%' }} size="middle">
          <div>
            <Text strong>Select Data to Export:</Text>
            <br />
            <Checkbox.Group options={[
              { label: 'Financial Metrics', value: 'financial' },
              { label: 'Commission Data', value: 'commission' },
              { label: 'Market Analysis', value: 'market' },
              { label: 'Performance Metrics', value: 'performance' }
            ]} />
          </div>
          <div>
            <Text strong>Date Range:</Text>
            <br />
            <RangePicker style={{ width: '100%', marginTop: 8 }} />
          </div>
          <div>
            <Text strong>Format Options:</Text>
            <br />
            <Select defaultValue="detailed" style={{ width: '100%', marginTop: 8 }}>
              <Option value="summary">Summary Report</Option>
              <Option value="detailed">Detailed Report</Option>
              <Option value="custom">Custom Format</Option>
            </Select>
          </div>
        </Space>
      </Modal>

      {/* Report Drawer */}
      <Drawer
        title={`${selectedReport?.type} Report`}
        placement="right"
        width={600}
        visible={reportDrawerVisible}
        onClose={() => setReportDrawerVisible(false)}
        extra={
          <Space size="middle">
            <Button 
              icon={<DownloadOutlined />}
              style={{ borderRadius: 6, fontWeight: '500' }}
            >
              Export
            </Button>
            <Button 
              icon={<PrinterOutlined />}
              style={{ borderRadius: 6, fontWeight: '500' }}
            >
              Print
            </Button>
          </Space>
        }
      >
        {selectedReport && (
          <div>
            <Paragraph>
              Generated on: {new Date().toLocaleDateString()}
            </Paragraph>
            <Divider />
            <div style={{ height: 400, overflow: 'auto' }}>
              <pre>{JSON.stringify(selectedReport.data, null, 2)}</pre>
            </div>
          </div>
        )}
      </Drawer>
    </Layout>
  );
};

export default AnalyticsFinancialDashboard; 