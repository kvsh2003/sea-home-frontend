import React, { useMemo, useState } from 'react';
import { Card, Typography, Input, Button, Form, Space, message } from 'antd';
import { MailOutlined, NumberOutlined } from '@ant-design/icons';
import { useLocation, useNavigate } from 'react-router-dom';
import OtpPanel from '../components/OtpPanel';

const { Title, Text } = Typography;

function useQuery() {
	const { search } = useLocation();
	return useMemo(() => new URLSearchParams(search), [search]);
}

const VerifyEmailPage: React.FC = () => {
	const query = useQuery();
	const navigate = useNavigate();
	const [email, setEmail] = useState(query.get('email') || '');
	const [panelOpen, setPanelOpen] = useState(true);

	return (
		<div style={{
			minHeight: '100vh',
			background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
			display: 'flex',
			alignItems: 'center',
			justifyContent: 'center',
			padding: '20px'
		}}>
			<Card style={{ width: '100%', maxWidth: 480, border: 'none', borderRadius: 12, boxShadow: '0 8px 32px rgba(0,0,0,0.1)' }}>
				<Space direction="vertical" style={{ width: '100%' }}>
					<Title level={3} style={{ color: '#1890ff', margin: 0 }}>Verify your email</Title>
					<Text type="secondary">We sent a 6-digit code to your email. Enter it below to verify.</Text>
					<Form layout="vertical">
						<Form.Item label="Email" required>
							<Input
								prefix={<MailOutlined style={{ color: '#bfbfbf' }} />}
								placeholder="you@example.com"
								value={email}
								onChange={e => setEmail(e.target.value)}
							/>
						</Form.Item>
					</Form>
					<OtpPanel
						open={panelOpen && !!email}
						email={email}
						onVerified={() => { message.success('Email verified');     
						navigate('/', { state: { openAuth: true, mode: 'login' } }); 
 }}
						onCancel={() => setPanelOpen(false)}
					/>
				</Space>
			</Card>
		</div>
	);
};

export default VerifyEmailPage;



