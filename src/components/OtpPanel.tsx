import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, Form, Input, Button, Typography, Space, Alert, message } from 'antd';
import otpService from '../services/otpService';

const { Text } = Typography;

interface OtpPanelProps {
	open: boolean;
	email: string;
	onVerified: () => Promise<void> | void;
	onCancel?: () => void;
	style?: React.CSSProperties;
}

const OtpPanel: React.FC<OtpPanelProps> = ({ open, email, onVerified, onCancel, style }) => {
	const { t } = useTranslation();
	const [form] = Form.useForm();
	const [submitting, setSubmitting] = useState(false);
	const [resending, setResending] = useState(false);
	const [error, setError] = useState<string | null>(null);

	if (!open) return null;

	const handleVerify = async () => {
		setError(null);
		console.log("hi")
		try {
			const { code } = await form.validateFields();
			console.log(code)
			setSubmitting(true);
			const result = await otpService.verifyOtp(email, code);
			console.log("sss",result)
			if (result?.success) {
				await onVerified();
			} else {
				setError(result?.message || t('otpPanel.invalidOrExpired'));
			}
		} catch (e: any) {
			setError(e?.response?.data?.message || t('otpPanel.failedToVerify'));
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
				message.success(t('otpPanel.codeResent'));
			} else {
				setError(resp?.message || t('otpPanel.failedToResend'));
			}
		} catch (e: any) {
			setError(e?.response?.data?.message || t('otpPanel.failedToResendLater'));
		} finally {
			setResending(false);
		}
	};

	return (
		<Card bordered style={{ marginTop: 12, ...style }}>
			<Space direction="vertical" style={{ width: '100%' }} size="small">
				<Text strong>{t('otpPanel.verifyEmail')}</Text>
				<Text type="secondary">{t('otpPanel.enterCode', { email })}</Text>
				{error && <Alert type="error" showIcon message={error} />}
				<Form form={form} layout="vertical" onFinish={handleVerify}>
					<Form.Item name="code" label={t('otpPanel.verificationCode')} rules={[{ required: true, message: t('otpPanel.enterCodeRule') }, { len: 6, message: t('otpPanel.sixDigitsRule') }]}>
						<Input inputMode="numeric" maxLength={6} placeholder={t('otpPanel.placeholder')} />
					</Form.Item>
					<Space style={{ display: 'flex', justifyContent: 'space-between' }}>
						{onCancel && (
							<Button onClick={onCancel} type="default">{t('otpPanel.cancel')}</Button>
						)}
						<Button onClick={handleResend} loading={resending} type="default">{t('otpPanel.resendCode')}</Button>
						<Button htmlType="submit" loading={submitting} type="primary">{t('otpPanel.verify')}</Button>
					</Space>
				</Form>
			</Space>
		</Card>
	);
};

export default OtpPanel;



