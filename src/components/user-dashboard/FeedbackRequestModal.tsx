import React, { useState } from 'react';
import { Alert, Button, Form, Input, Modal, Rate, Space, message } from 'antd';
import { useTranslation } from 'react-i18next';
import feedbackService, { FeedbackInput } from '../../services/feedbackService';

interface FeedbackRequestModalProps {
  open: boolean;
  onClose: () => void;
  onSubmitted: () => void;
}

type FeedbackFormValues = Omit<FeedbackInput, 'rating'> & {
  rating?: number | null;
};

const FeedbackRequestModal: React.FC<FeedbackRequestModalProps> = ({
  open,
  onClose,
  onSubmitted,
}) => {
  const { t } = useTranslation();
  const [form] = Form.useForm<FeedbackFormValues>();
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const text = (key: string, fallback: string) =>
    t(`userDashboard.feedbackRequest.${key}`, fallback);

  const closeModal = () => {
    if (submitting) return;
    form.resetFields();
    setErrorMessage('');
    onClose();
  };

  const handleSubmit = async (values: FeedbackFormValues) => {
    setSubmitting(true);
    setErrorMessage('');
    try {
      const { rating, ...fields } = values;
      const feedback: FeedbackInput = {
        ...fields,
        ...(typeof rating === 'number' ? { rating } : {}),
      };
      const result = await feedbackService.submitFeedback(feedback);
      if (!result.success) {
        setErrorMessage(result.message || text('submitError', 'Failed to submit feedback. Please try again.'));
        return;
      }

      message.success(result.message || text('success', 'Thank you for your feedback!'));
      form.resetFields();
      onClose();
      onSubmitted();
    } catch (error) {
      const messageText = error instanceof Error
        ? error.message
        : text('submitError', 'Failed to submit feedback. Please try again.');
      setErrorMessage(messageText);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      title={text('title', 'Share Your Feedback')}
      open={open}
      onCancel={closeModal}
      footer={null}
      width={600}
      centered
    >
      <Alert
        message={text('introTitle', 'We Value Your Opinion')}
        description={text(
          'intro',
          'Your feedback helps us improve our service. Please share your thoughts, suggestions, or report any issues you have encountered.'
        )}
        type="info"
        showIcon
        style={{ marginBottom: 16 }}
      />
      {errorMessage && (
        <Alert
          message={errorMessage}
          type="error"
          showIcon
          role="alert"
          style={{ marginBottom: 16 }}
        />
      )}
      <Form
        form={form}
        layout="vertical"
        initialValues={{ category: 'general' }}
        onFinish={handleSubmit}
      >
        <Form.Item
          label={text('subject', 'Subject')}
          name="subject"
          rules={[{
            required: true,
            whitespace: true,
            message: text('subjectRequired', 'Please enter a subject'),
          }]}
        >
          <Input placeholder={text('subjectPlaceholder', 'Brief description of your feedback')} />
        </Form.Item>

        <Form.Item
          label={text('category', 'Category')}
          name="category"
          rules={[{ required: true }]}
        >
          <select aria-label="Category" className="ant-input">
            <option value="general">{text('general', 'General Feedback')}</option>
            <option value="compliment">{text('compliment', 'Compliment')}</option>
            <option value="suggestion">{text('suggestion', 'Suggestion')}</option>
            <option value="bug_report">{text('bugReport', 'Bug Report')}</option>
            <option value="complaint">{text('complaint', 'Complaint')}</option>
            <option value="feature_request">{text('featureRequest', 'Feature Request')}</option>
          </select>
        </Form.Item>

        <Form.Item label={text('rating', 'Rating')} name="rating">
          <Rate allowHalf />
        </Form.Item>

        <Form.Item
          label={text('feedbackMessage', 'Message')}
          name="message"
          rules={[
            {
              required: true,
              whitespace: true,
              message: text('messageRequired', 'Please enter your feedback'),
            },
            {
              min: 10,
              message: text('messageMinimum', 'Please provide at least 10 characters'),
            },
          ]}
        >
          <Input.TextArea
            rows={6}
            placeholder={text(
              'messagePlaceholder',
              'Please share your thoughts, suggestions, or report any issues.'
            )}
            showCount
            maxLength={1000}
          />
        </Form.Item>

        <div style={{ textAlign: 'center', marginTop: 24 }}>
          <Space size="middle">
            <Button onClick={closeModal} disabled={submitting}>
              {text('cancel', 'Cancel')}
            </Button>
            <Button type="primary" htmlType="submit" loading={submitting}>
              {text('submit', 'Submit feedback')}
            </Button>
          </Space>
        </div>
      </Form>
    </Modal>
  );
};

export default FeedbackRequestModal;
