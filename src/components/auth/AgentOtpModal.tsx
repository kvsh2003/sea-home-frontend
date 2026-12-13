import React, { useState } from 'react';
import { Modal, Form, Input, Button, Typography, message, Space } from 'antd';
import otpService from '../../services/otpService';

const { Text } = Typography;

interface AgentOtpModalProps {
	open: boolean;
	email: string;
	onVerified: () => Promise<void> | void;
	onCancel: () => void;
}

const AgentOtpModal: React.FC<AgentOtpModalProps> = ({ open, email, onVerified, onCancel }) => {
	const [form] = Form.useForm();
	const [submitting, setSubmitting] = useState(false);
	const [resending, setResending] = useState(false);

	const handleVerify = async () => {
		try {
			const { code } = await form.validateFields();
			setSubmitting(true);
			const result = await otpService.verifyOtp(email, code);
			if (result?.success) {
				message.success('Email verified successfully');
				await onVerified();
			} else {
				message.error(result?.message || 'Invalid code');
			}
		} catch (_) {
			// validation or request error surfaced via message
		} finally {
			setSubmitting(false);
		}
	};

	const handleResend = async () => {
		setResending(true);
		try {
			const resp = await otpService.sendOtp(email);
			if (resp?.success) {
				message.success('OTP resent to your email');
			} else {
				message.error(resp?.message || 'Failed to resend OTP');
			}
		} catch (err: any) {
			message.error(err?.response?.data?.message || 'Failed to resend OTP');
		} finally {
			setResending(false);
		}
	};

	return (
		<Modal open={open} onCancel={onCancel} footer={null} title="Verify your email">
			<Text type="secondary">Enter the 6-digit code sent to {email}</Text>
			<Form form={form} layout="vertical" style={{ marginTop: 16 }} onFinish={handleVerify}>
				<Form.Item name="code" label="Verification Code" rules={[{ required: true, message: 'Enter the code' }, { len: 6, message: '6 digits' }]}>
					<Input inputMode="numeric" maxLength={6} placeholder="123456" />
				</Form.Item>
				<Space style={{ display: 'flex', justifyContent: 'space-between' }}>
					<Button onClick={handleResend} loading={resending} type="default">Resend Code</Button>
					<Button htmlType="submit" loading={submitting} type="primary">Verify</Button>
				</Space>
			</Form>
		</Modal>
	);
};

export default AgentOtpModal;

