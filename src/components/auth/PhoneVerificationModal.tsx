import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Modal, Form, Input, Button, Typography, Space, Alert, message, Steps } from 'antd';
import { PhoneOutlined, CheckCircleOutlined } from '@ant-design/icons';
import phoneVerificationService from '../../services/phoneVerificationService';

const { Text } = Typography;

interface PhoneVerificationModalProps {
  open: boolean;
  onVerified: () => Promise<void> | void;
  onCancel?: () => void;
  currentPhone?: string;
}

const PhoneVerificationModal: React.FC<PhoneVerificationModalProps> = ({ 
  open, 
  onVerified, 
  onCancel,
  currentPhone 
}) => {
  const { t } = useTranslation();
  const [form] = Form.useForm();
  const [otpForm] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState(0); // 0: Enter phone, 1: Verify OTP
  const [phoneNumber, setPhoneNumber] = useState<string>(currentPhone || '');

  // Helper function to handle translations with fallbacks
  const translate = (key: string, fallback: string, options?: any): string => {
    const rawResult = options ? t(key, options) : t(key);
    if (!rawResult || rawResult === key) return fallback;
    if (typeof rawResult !== 'string') return fallback;
    return rawResult;
  };

  const handleSendOtp = async () => {
    setError(null);
    try {
      const { phone } = await form.validateFields();
      
      // Validate phone format
      const phoneRegex = /^\+?[1-9]\d{1,14}$/;
      const cleanPhone = phone.replace(/\s|-|\(|\)/g, '');
      
      if (!phoneRegex.test(cleanPhone)) {
        setError('Invalid phone number format. Please include country code (e.g., +1234567890)');
        return;
      }

      setSendingOtp(true);
      const result = await phoneVerificationService.sendPhoneOtp(cleanPhone);
      
      if (result?.success) {
        setPhoneNumber(cleanPhone);
        setCurrentStep(1);
        message.success('Verification code sent to your phone number');
        
        // In development, show OTP in console
        if (result.otp && process.env.NODE_ENV !== 'production') {
          console.log('📱 [DEV] Phone OTP:', result.otp);
          message.info(`[DEV] OTP: ${result.otp}`, 5);
        }
      } else {
        setError(result?.message || 'Failed to send verification code');
      }
    } catch (e: any) {
      if (e?.errorFields) {
        // Form validation error
        return;
      }
      setError(e?.response?.data?.message || 'Failed to send verification code. Please try again');
    } finally {
      setSendingOtp(false);
    }
  };

  const handleVerifyOtp = async () => {
    setError(null);
    try {
      const { otp } = await otpForm.validateFields();
      setSubmitting(true);
      
      const result = await phoneVerificationService.verifyPhoneOtp(otp);
      
      if (result?.success) {
        message.success('Phone number verified successfully!');
        await onVerified();
        handleClose();
      } else {
        setError(result?.message || 'Invalid or expired verification code');
      }
    } catch (e: any) {
      if (e?.errorFields) {
        // Form validation error
        return;
      }
      setError(e?.response?.data?.message || 'Failed to verify code. Please try again');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    setError(null);
    setSendingOtp(true);
    try {
      const result = await phoneVerificationService.sendPhoneOtp(phoneNumber);
      
      if (result?.success) {
        message.success('Verification code resent to your phone number');
        
        // In development, show OTP in console
        if (result.otp && process.env.NODE_ENV !== 'production') {
          console.log('📱 [DEV] Phone OTP:', result.otp);
          message.info(`[DEV] OTP: ${result.otp}`, 5);
        }
      } else {
        setError(result?.message || 'Failed to resend code');
      }
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Failed to resend code. Please try again');
    } finally {
      setSendingOtp(false);
    }
  };

  const handleClose = () => {
    setCurrentStep(0);
    setError(null);
    form.resetFields();
    otpForm.resetFields();
    setPhoneNumber(currentPhone || '');
    if (onCancel) {
      onCancel();
    }
  };

  return (
    <Modal
      open={open}
      onCancel={handleClose}
      footer={null}
      title={
        <Space>
          <PhoneOutlined />
          <span>{translate('phoneVerification.title', 'Verify Phone Number')}</span>
        </Space>
      }
      width={500}
    >
      <Steps
        current={currentStep}
        items={[
          {
            title: translate('phoneVerification.step1', 'Enter Phone'),
            icon: <PhoneOutlined />,
          },
          {
            title: translate('phoneVerification.step2', 'Verify Code'),
            icon: <CheckCircleOutlined />,
          },
        ]}
        style={{ marginBottom: 24 }}
      />

      {error && (
        <Alert
          type="error"
          message={error}
          showIcon
          closable
          onClose={() => setError(null)}
          style={{ marginBottom: 16 }}
        />
      )}

      {currentStep === 0 && (
        <Form form={form} layout="vertical" onFinish={handleSendOtp}>
          <Form.Item
            name="phone"
            label={translate('phoneVerification.phoneLabel', 'Phone Number')}
            rules={[
              { required: true, message: translate('phoneVerification.phoneRequired', 'Please enter your phone number') },
            ]}
            initialValue={currentPhone}
          >
            <Input
              prefix={<PhoneOutlined />}
              placeholder={translate('phoneVerification.phonePlaceholder', '+1234567890 (include country code)')}
              size="large"
            />
          </Form.Item>
          <Text type="secondary" style={{ display: 'block', marginBottom: 16, fontSize: '12px' }}>
            {translate('phoneVerification.phoneHint', 'Enter your phone number with country code. We will send you a verification code via SMS.')}
          </Text>
          <Space style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button onClick={handleClose}>
              {translate('phoneVerification.cancel', 'Cancel')}
            </Button>
            <Button type="primary" htmlType="submit" loading={sendingOtp}>
              {translate('phoneVerification.sendCode', 'Send Verification Code')}
            </Button>
          </Space>
        </Form>
      )}

      {currentStep === 1 && (
        <Form form={otpForm} layout="vertical" onFinish={handleVerifyOtp}>
          <Text type="secondary" style={{ display: 'block', marginBottom: 16 }}>
            {translate('phoneVerification.enterCode', `Enter the verification code sent to ${phoneNumber}`, { phone: phoneNumber })}
          </Text>
          <Form.Item
            name="otp"
            label={translate('phoneVerification.codeLabel', 'Verification Code')}
            rules={[
              { required: true, message: translate('phoneVerification.codeRequired', 'Please enter the verification code') },
              { len: 6, message: translate('phoneVerification.codeLength', 'Code must be 6 digits') },
            ]}
          >
            <Input
              inputMode="numeric"
              maxLength={6}
              placeholder={translate('phoneVerification.codePlaceholder', 'Enter 6-digit code')}
              size="large"
            />
          </Form.Item>
          <Space style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button onClick={() => setCurrentStep(0)}>
              {translate('phoneVerification.back', 'Back')}
            </Button>
            <Space>
              <Button onClick={handleResendOtp} loading={sendingOtp}>
                {translate('phoneVerification.resend', 'Resend Code')}
              </Button>
              <Button type="primary" htmlType="submit" loading={submitting}>
                {translate('phoneVerification.verify', 'Verify')}
              </Button>
            </Space>
          </Space>
        </Form>
      )}
    </Modal>
  );
};

export default PhoneVerificationModal;












