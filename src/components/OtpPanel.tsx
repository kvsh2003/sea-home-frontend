import React, { useState } from 'react';
import { Card, Form, Input, Button, Typography, Space, Alert } from 'antd';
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
				setError(result?.message || 'Invalid or expired code');
			}
		} catch (e: any) {
			setError(e?.response?.data?.message || 'Failed to verify code. Please try again.');
		} finally {
			setSubmitting(false);
		}
	};

	const handleResend = async () => {
		setError(null);
		setResending(true);
		try {
			const resp = await otpService.sendOtp(email);
			if (!resp?.success) {
				setError(resp?.message || 'Failed to resend OTP');
			}
		} catch (e: any) {
			setError(e?.response?.data?.message || 'Failed to resend OTP. Please try again later.');
		} finally {
			setResending(false);
		}
	};

	return (
		<Card bordered style={{ marginTop: 12, ...style }}>
			<Space direction="vertical" style={{ width: '100%' }} size="small">
				<Text strong>Verify your email</Text>
				<Text type="secondary">Enter the 6-digit code sent to {email}</Text>
				{error && <Alert type="error" showIcon message={error} />}
				<Form form={form} layout="vertical" onFinish={handleVerify}>
					<Form.Item name="code" label="Verification Code" rules={[{ required: true, message: 'Enter the code' }, { len: 6, message: '6 digits' }]}>
						<Input inputMode="numeric" maxLength={6} placeholder="123456" />
					</Form.Item>
					<Space style={{ display: 'flex', justifyContent: 'space-between' }}>
						{onCancel && (
							<Button onClick={onCancel} type="default">Cancel</Button>
						)}
						<Button onClick={handleResend} loading={resending} type="default">Resend Code</Button>
						<Button htmlType="submit" loading={submitting} type="primary">Verify</Button>
					</Space>
				</Form>
			</Space>
		</Card>
	);
};

export default OtpPanel;



