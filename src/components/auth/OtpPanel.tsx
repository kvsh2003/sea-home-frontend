import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Form, Input, Button, Alert, message } from 'antd';
import { CheckOutlined, ArrowLeftOutlined, MailOutlined, EnvironmentOutlined } from '@ant-design/icons';
import otpService from '../../services/otpService';

interface OtpPanelProps {
	open: boolean;
	email: string;
	initialDevOtp?: string;
	initialEmailSent?: boolean;
	onVerified: (result?: any) => Promise<void> | void;
	onCancel?: () => void;
	style?: React.CSSProperties;
}

const OtpPanel: React.FC<OtpPanelProps> = ({
	open,
	email,
	initialDevOtp,
	initialEmailSent,
	onVerified,
	onCancel,
	style,
}) => {
	const { t } = useTranslation();
	const [form] = Form.useForm();
	const [submitting, setSubmitting] = useState(false);
	const [resending, setResending] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [devOtp, setDevOtp] = useState<string | undefined>(initialDevOtp);
	const [emailSent, setEmailSent] = useState<boolean | undefined>(initialEmailSent);

	useEffect(() => {
		setDevOtp(initialDevOtp);
		setEmailSent(initialEmailSent);
	}, [initialDevOtp, initialEmailSent, email]);

	const translate = (key: string, fallback: string, options?: any): string => {
		const rawResult = options ? t(key, options) : t(key);
		if (!rawResult || rawResult === key) return fallback;
		if (typeof rawResult !== 'string') return fallback;
		return rawResult;
	};

	if (!open) return null;

	const handleVerify = async () => {
		setError(null);
		try {
			const { code } = await form.validateFields();
			setSubmitting(true);
			const result = await otpService.verifyOtp(email, code);
			if (result?.success) {
				await onVerified(result);
			} else {
				if (result?.otp) setDevOtp(result.otp);
				if (typeof result?.emailSent === 'boolean') setEmailSent(result.emailSent);
				setError(result?.message || translate('otpPanel.invalidOrExpired', 'Invalid or expired verification code'));
			}
		} catch (e: any) {
			const errData = e?.response?.data;
			if (errData?.otp) setDevOtp(errData.otp);
			if (typeof errData?.emailSent === 'boolean') setEmailSent(errData.emailSent);
			setError(errData?.message || translate('otpPanel.failedToVerify', 'Failed to verify code. Please try again'));
		} finally {
			setSubmitting(false);
		}
	};

	const handleResend = async () => {
		setError(null);
		setResending(true);
		try {
			const resp = await otpService.sendOtp(email);
			if (resp?.success) {
				if (resp?.otp) setDevOtp(resp.otp);
				if (typeof resp?.emailSent === 'boolean') setEmailSent(resp.emailSent);
				if (resp?.emailSent === false) {
					message.warning(resp?.message || 'New code generated, but SMTP is not configured locally.');
				} else {
					message.success(translate('otpPanel.codeResent', 'Verification code has been resent to your email'));
				}
			} else {
				setError(resp?.message || translate('otpPanel.failedToResend', 'Failed to resend code. Please try again'));
			}
		} catch (e: any) {
			setError(e?.response?.data?.message || translate('otpPanel.failedToResendLater', 'Failed to resend code. Please try again later'));
		} finally {
			setResending(false);
		}
	};

	return (
		<div
			style={{
				background: '#ffffff',
				borderRadius: 24,
				padding: '24px 22px 20px',
				border: '1px solid #ececec',
				boxShadow: '0 16px 48px rgba(0,0,0,0.06)',
				marginTop: 12,
				...style,
			}}
		>
			{/* Soft Green Check Badge (Blank. Reference Style) */}
			<div
				style={{
					width: 34,
					height: 34,
					borderRadius: '50%',
					background: '#ecfdf3',
					color: '#16a34a',
					display: 'inline-flex',
					alignItems: 'center',
					justifyContent: 'center',
					fontSize: 15,
					marginBottom: 16,
				}}
			>
				<CheckOutlined />
			</div>

			{/* Heading */}
			<h3
				style={{
					margin: '0 0 6px',
					fontSize: 24,
					fontWeight: 600,
					letterSpacing: '-0.03em',
					color: '#0b0b0b',
				}}
			>
				{translate('otpPanel.verifyEmail', 'Identity verification')}
			</h3>
			<p style={{ margin: '0 0 18px', fontSize: 13, color: '#8f8f8f', lineHeight: 1.5 }}>
				{emailSent === false
					? `Verification email could not be sent to ${email} (SMTP is not configured locally).`
					: translate('otpPanel.enterCode', `Make sure your information is correct and enter the 6-digit code sent to ${email}`, { email })}
			</p>

			{/* Structured Identity Summary Card (Blank. Reference Style) */}
			<div
				style={{
					background: '#fafafa',
					border: '1px solid #efefef',
					borderRadius: 16,
					padding: 14,
					marginBottom: 18,
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'space-between',
					gap: 12,
					flexWrap: 'wrap',
				}}
			>
				<div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
					<div
						style={{
							width: 40,
							height: 40,
							borderRadius: '50%',
							background: '#0b0b0b',
							color: '#ffffff',
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'center',
							fontSize: 15,
							fontWeight: 600,
							flexShrink: 0,
						}}
					>
						<MailOutlined />
					</div>
					<div>
						<div style={{ fontSize: 13, fontWeight: 600, color: '#0b0b0b' }}>{email}</div>
						<div style={{ fontSize: 11.5, color: '#8f8f8f', display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 }}>
							<EnvironmentOutlined /> Japan &amp; Sri Lanka Portal
						</div>
					</div>
				</div>
				<span
					style={{
						fontSize: 11,
						fontWeight: 600,
						color: '#0b0b0b',
						background: '#ffffff',
						border: '1px solid #e5e5e5',
						borderRadius: 9999,
						padding: '4px 10px',
					}}
				>
					OTP Pending
				</span>
			</div>

			{emailSent === false && devOtp && (
				<Alert
					type="warning"
					showIcon
					style={{ borderRadius: 14, marginBottom: 14 }}
					message={`Local dev verification code: ${devOtp}`}
					description="Ensure GOOGLE_EMAIL and GOOGLE_APP_PASSWORD are set in frontend/.env and restart the frontend server (npm start) to deliver real verification emails."
				/>
			)}
			{error && <Alert type="error" showIcon style={{ borderRadius: 14, marginBottom: 14 }} message={error} />}

			<Form form={form} layout="vertical" onFinish={handleVerify}>
				<Form.Item
					name="code"
					label={<span style={{ fontSize: 12, fontWeight: 600, color: '#5c5c5c' }}>Verification Code</span>}
					rules={[{ required: true, message: translate('otpPanel.pleaseEnterCode', 'Please enter the verification code') }]}
					style={{ marginBottom: 18 }}
				>
					<Input
						placeholder="Enter 6-digit code"
						maxLength={6}
						size="large"
						style={{
							borderRadius: 14,
							height: 46,
							background: '#f7f7f7',
							border: '1px solid #e5e5e5',
							fontSize: 16,
							letterSpacing: '0.24em',
							fontWeight: 600,
							textAlign: 'center',
						}}
					/>
				</Form.Item>

				{/* Bottom Action Bar: ← Edit info / Resend on left, Black Pill Confirm on right */}
				<div
					style={{
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'space-between',
						gap: 12,
						paddingTop: 8,
						borderTop: '1px solid #f0f0f0',
					}}
				>
					<div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
						{onCancel && (
							<button
								type="button"
								onClick={onCancel}
								style={{
									background: 'none',
									border: 'none',
									padding: 0,
									color: '#0b0b0b',
									fontSize: 12.5,
									fontWeight: 500,
									cursor: 'pointer',
									display: 'inline-flex',
									alignItems: 'center',
									gap: 6,
								}}
							>
								<ArrowLeftOutlined style={{ fontSize: 11 }} /> Edit info
							</button>
						)}
						<button
							type="button"
							onClick={handleResend}
							disabled={resending}
							style={{
								background: 'none',
								border: 'none',
								padding: 0,
								color: '#6e6e6e',
								fontSize: 12.5,
								fontWeight: 500,
								cursor: 'pointer',
								textDecoration: 'underline',
							}}
						>
							{resending ? 'Resending...' : translate('otpPanel.resendCode', 'Resend code')}
						</button>
					</div>

					<Button
						type="primary"
						htmlType="submit"
						loading={submitting}
						style={{
							background: '#0b0b0b',
							borderColor: '#0b0b0b',
							color: '#ffffff',
							borderRadius: 9999,
							height: 42,
							padding: '0 28px',
							fontWeight: 600,
							fontSize: 13.5,
							boxShadow: 'none',
						}}
					>
						{translate('otpPanel.verify', 'Confirm')}
					</Button>
				</div>
			</Form>
		</div>
	);
};

export default OtpPanel;
