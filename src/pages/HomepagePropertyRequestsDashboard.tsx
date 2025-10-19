import React from 'react';
import { Layout, Typography } from 'antd';
import HousingRequests from '../components/HousingRequests';

const { Content } = Layout;
const { Title } = Typography;

const HomepagePropertyRequestsDashboard: React.FC = () => {
  return (
    <Layout style={{ minHeight: '100vh', background: '#f0f2f5' }}>
      <Content style={{ padding: '24px' }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
          <Title level={2} style={{ marginBottom: 24 }}>
            Homepage Property Requests
          </Title>
          <HousingRequests />
        </div>
      </Content>
    </Layout>
  );
};

export default HomepagePropertyRequestsDashboard;
