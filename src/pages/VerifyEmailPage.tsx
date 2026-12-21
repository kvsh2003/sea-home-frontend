import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { message } from 'antd';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import OtpPanel from '../components/OtpPanel';
import { useAuth } from '../contexts/AuthContext';
import { getUserDashboardUrl } from '../utils/userUtils';
import { API_BASE_URL } from '../config/api';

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
	const [email] = useState(query.get('email') || '');
	const [panelOpen, setPanelOpen] = useState(true);

	const translate = (key: string, fallback: string): string => {
		const result = t(key);
		if (!result || result === key) return fallback;
		if (typeof result !== 'string') return fallback;
		return result;
	};

	const verificationSteps = [
		{ num: '01', title: 'Create Your Account', desc: 'Register with your email address.', active: false },
		{ num: '02', title: 'Verify Your Identity', desc: 'Enter the 6-digit code sent to your email.', active: true },
		{ num: '03', title: 'Explore Residences', desc: 'Access verified homes worldwide.', active: false },
	];

	return (
		<div
			style={{
				minHeight: '100vh',
				overflowY: 'auto',
				background: '#eef0f3',
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'center',
				padding: '80px 16px 28px',
				boxSizing: 'border-box',
				fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
			}}
		>
			{/* Single-Screen No-Scroll Editorial Verification Card */}
			<div
				style={{
					maxWidth: 1040,
					width: '100%',
					background: '#ffffff',
					borderRadius: 24,
					padding: '24px 32px',
					boxShadow: '0 20px 60px rgba(0, 0, 0, 0.06)',
					border: '1px solid #e8e9ec',
				}}
			>
				{/* Compact Header Row */}
				<div
					style={{
						display: 'flex',
						flexWrap: 'wrap',
						justifyContent: 'space-between',
						alignItems: 'center',
						gap: 12,
						marginBottom: 20,
					}}
				>
					<div>
						<span
							style={{
								display: 'inline-flex',
								alignItems: 'center',
								gap: 6,
								border: '1px solid #eaeaea',
								borderRadius: 9999,
								padding: '3px 10px',
								fontSize: 11,
								fontWeight: 600,
								color: '#0b0b0b',
								marginBottom: 8,
							}}
						>
							✦ Account Security
						</span>
						<h1 style={{ fontSize: 'clamp(22px, 2.6vw, 32px)', fontWeight: 600, lineHeight: 1.15, letterSpacing: '-0.03em', color: '#0b0b0b', margin: 0 }}>
							Identity Verification
						</h1>
					</div>
					<Link to="/" style={{ color: '#0b0b0b', fontSize: 13, fontWeight: 600, textDecoration: 'none' }}>
						← Back to Home
					</Link>
				</div>

				{/* Compact 2-Column Split (Fits 100vh with ZERO scroll) */}
				<div
					style={{
						background: '#f7f7f8',
						borderRadius: 20,
						padding: 18,
						display: 'grid',
						gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 290px), 1fr))',
						gap: 18,
						alignItems: 'center',
					}}
				>
					{/* Left: 3 Compact Steps */}
					<div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
						{verificationSteps.map((step) => (
							<div
								key={step.num}
								style={{
									display: 'flex',
									alignItems: 'center',
									gap: 14,
									padding: '13px 16px',
									borderRadius: 16,
									background: step.active ? '#0b0b0b' : 'transparent',
									color: step.active ? '#ffffff' : '#0b0b0b',
								}}
							>
								<div
									style={{
										width: 34,
										height: 34,
										borderRadius: 10,
										background: '#ffffff',
										color: '#0b0b0b',
										display: 'flex',
										alignItems: 'center',
										justifyContent: 'center',
										fontSize: 12,
										fontWeight: 700,
										flexShrink: 0,
									}}
								>
									{step.num}
								</div>
								<div>
									<div style={{ fontSize: 14, fontWeight: 600, color: step.active ? '#ffffff' : '#0b0b0b' }}>
										{step.title}
									</div>
									<div style={{ fontSize: 12, color: step.active ? 'rgba(255,255,255,0.72)' : '#7a7a7a' }}>
										{step.desc}
									</div>
								</div>
							</div>
						))}
					</div>

					{/* Right: Compact OTP Panel (Read-Only Email + 6-Digit Input + Confirm) */}
					<div
						style={{
							background: '#ffffff',
							borderRadius: 18,
							padding: '18px 20px',
							border: '1px solid #ececee',
						}}
					>
						<OtpPanel
							open={panelOpen && !!email}
							email={email}
							initialDevOtp={locationState?.devOtp}
							initialEmailSent={locationState?.emailSent}
							style={{ border: 'none', boxShadow: 'none', padding: 0, marginTop: 0 }}
							onVerified={async (verificationResult?: any) => {
								message.success(translate('verifyEmail.verified', 'Email verified successfully!'));

								const verifiedUser = verificationResult?.data || user || JSON.parse(localStorage.getItem('seahome_user') || 'null');
								const token = localStorage.getItem('seahome_token');

								if (verifiedUser?.name) {
									const dashboardUrl = getUserDashboardUrl(verifiedUser.name);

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
													setTimeout(() => {
														navigate(getUserDashboardUrl(profileData.data.name));
													}, 500);
													return;
												}
											}
										} catch (error) {
											console.warn('Failed to fetch user profile:', error);
										}
									}

									setTimeout(() => {
										navigate(dashboardUrl);
									}, 500);
								} else {
									setTimeout(() => {
										navigate('/', { state: { openAuth: true, mode: 'login', email: email } });
									}, 1000);
								}
							}}
							onCancel={() => setPanelOpen(false)}
						/>
					</div>
				</div>
			</div>
		</div>
	);
};

export default VerifyEmailPage;
