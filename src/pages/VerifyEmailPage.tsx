import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, Typography, Input, Button, Form, Space, message } from 'antd';
import { MailOutlined, NumberOutlined } from '@ant-design/icons';
import { useLocation, useNavigate } from 'react-router-dom';
import OtpPanel from '../components/OtpPanel';
import { useAuth } from '../contexts/AuthContext';
import { getUserDashboardUrl } from '../utils/userUtils';
import { API_BASE_URL } from '../config/api';

const { Title, Text } = Typography;

function useQuery() {
	const { search } = useLocation();
	return useMemo(() => new URLSearchParams(search), [search]);
}

const VerifyEmailPage: React.FC = () => {
	const { t } = useTranslation();
	const location = useLocation();
	const query = useQuery();
	const navigate = useNavigate();
	const { user } = useAuth();
	const locationState = (location.state as { devOtp?: string; emailSent?: boolean } | null) || null;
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
						initialDevOtp={locationState?.devOtp}
						initialEmailSent={locationState?.emailSent}
						onVerified={async (verificationResult?: any) => { 
							message.success(translate('verifyEmail.verified', 'Email verified successfully!'));     
							
							// Get user data from verification response or current auth state
							const verifiedUser = verificationResult?.data || user || JSON.parse(localStorage.getItem('seahome_user') || 'null');
							const token = localStorage.getItem('seahome_token');
							
							// If we have user data from verification response, use it
							if (verifiedUser?.name) {
								const dashboardUrl = getUserDashboardUrl(verifiedUser.name);
								console.log('✅ Email verified! Redirecting to user dashboard:', dashboardUrl);
								
								// If user has token, fetch updated profile first
								if (token) {
									try {
										const profileResponse = await fetch(`${API_BASE_URL}/users/profile`, {
											headers: {
												'Authorization': `Bearer ${token}`,
												'Content-Type': 'application/json',
											},
										});
										
										if (profileResponse.ok) {
											const profileData = await profileResponse.json();
											if (profileData.success && profileData.data?.name) {
												const userName = profileData.data.name;
												const dashboardUrl = getUserDashboardUrl(userName);
												setTimeout(() => {
													navigate(dashboardUrl);
												}, 500);
												return;
											}
										}
									} catch (error) {
										console.warn('Failed to fetch user profile:', error);
									}
								}
								
								// Redirect to dashboard with verified user data
								setTimeout(() => {
									navigate(dashboardUrl);
								}, 500);
							} else {
								// No user data, redirect to login
								console.log('⚠️ No user data found, redirecting to login');
								setTimeout(() => {
									navigate('/', { state: { openAuth: true, mode: 'login', email: email } });
								}, 1000);
							}
						}}
						onCancel={() => setPanelOpen(false)}
					/>
				</Space>
			</Card>
		</div>
	);
};

export default VerifyEmailPage;















