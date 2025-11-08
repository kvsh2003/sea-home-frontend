import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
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
	const { t } = useTranslation();
	const query = useQuery();
	const navigate = useNavigate();
	const [email, setEmail] = useState(query.get('email') || '');
	const [panelOpen, setPanelOpen] = useState(true);

	// Helper function to handle translations with fallbacks
	const translate = (key: string, fallback: string): string => {
		const result = t(key);
		// If result is null, undefined, empty, or equals the key itself, use fallback
		if (!result || result === key) return fallback;
		// Ensure result is a string
		if (typeof result !== 'string') return fallback;
		return result;
	};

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
					<Title level={3} style={{ color: '#1890ff', margin: 0 }}>
						{translate('verifyEmail.title', 'Verify Your Email')}
					</Title>
					<Text type="secondary">
						{translate('verifyEmail.subtitle', 'Please verify your email address to complete your registration')}
					</Text>
					<Form layout="vertical">
						<Form.Item label={translate('verifyEmail.emailLabel', 'Email Address')} required>
							<Input
								prefix={<MailOutlined style={{ color: '#bfbfbf' }} />}
								placeholder={translate('verifyEmail.emailPlaceholder', 'Enter your email address')}
								value={email}
								onChange={e => setEmail(e.target.value)}
							/>
						</Form.Item>
					</Form>
					<OtpPanel
						open={panelOpen && !!email}
						email={email}
						onVerified={() => { 
							message.success(translate('verifyEmail.verified', 'Email verified successfully!'));     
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















