import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, Form, Input, Button, Typography, Space, Alert, message } from 'antd';
import otpService from '../services/otpService';

const { Text } = Typography;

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

	// Helper function to handle translations with fallbacks
	const translate = (key: string, fallback: string, options?: any): string => {
		const rawResult = options ? t(key, options) : t(key);
		// If result is null, undefined, empty, or equals the key itself, use fallback
		if (!rawResult || rawResult === key) return fallback;
		// Ensure result is a string
		if (typeof rawResult !== 'string') return fallback;
		// TypeScript now knows result is string
		const result: string = rawResult;
		return result;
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
		<Card bordered style={{ marginTop: 12, ...style }}>
			<Space direction="vertical" style={{ width: '100%' }} size="small">
				<Text strong>{translate('otpPanel.verifyEmail', 'Verify Email')}</Text>
				<Text type="secondary">
					{emailSent === false
						? `Verification email could not be sent to ${email} (SMTP is not configured in backend/.env).`
						: translate('otpPanel.enterCode', `Enter the verification code sent to ${email}`, { email })}
				</Text>
				{emailSent === false && devOtp && (
					<Alert
						type="warning"
						showIcon
						message={`Local dev verification code: ${devOtp}`}
						description="Configure SMTP_USER and SMTP_PASS in backend/.env to deliver real verification emails."
					/>
				)}
				{error && <Alert type="error" showIcon message={error} />}
				<Form form={form} layout="vertical" onFinish={handleVerify}>
					<Form.Item 
						name="code" 
						label={translate('otpPanel.verificationCode', 'Verification Code')} 
						rules={[
							{ required: true, message: translate('otpPanel.enterCodeRule', 'Please enter the verification code') }, 
							{ len: 6, message: translate('otpPanel.sixDigitsRule', 'Code must be 6 digits') }
						]}
					>
						<Input inputMode="numeric" maxLength={6} placeholder={translate('otpPanel.placeholder', 'Enter 6-digit code')} />
					</Form.Item>
					<Space style={{ display: 'flex', justifyContent: 'space-between' }}>
						{onCancel && (
							<Button onClick={onCancel} type="default">{translate('otpPanel.cancel', 'Cancel')}</Button>
						)}
						<Button onClick={handleResend} loading={resending} type="default">{translate('otpPanel.resendCode', 'Resend Code')}</Button>
						<Button htmlType="submit" loading={submitting} type="primary">{translate('otpPanel.verify', 'Verify')}</Button>
					</Space>
				</Form>
			</Space>
		</Card>
	);
};

export default OtpPanel;



