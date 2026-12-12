import React, { FormEvent, useEffect, useState } from 'react';
import { Alert, Button, Modal, message } from 'antd';
import { useTranslation } from 'react-i18next';
import withdrawalService, {
  CreateWithdrawalInput,
  WithdrawalMethod,
} from '../../services/withdrawalService';

interface WithdrawalRequestModalProps {
  open: boolean;
  onClose: () => void;
  onSubmitted: () => void;
}

interface WithdrawalFormValues {
  amount: string;
  method: WithdrawalMethod | '';
  accountDetails: string;
}

const emptyValues: WithdrawalFormValues = {
  amount: '',
  method: '',
  accountDetails: '',
};

const WithdrawalRequestModal: React.FC<WithdrawalRequestModalProps> = ({
  open,
  onClose,
  onSubmitted,
}) => {
  const { t } = useTranslation();
  const [values, setValues] = useState<WithdrawalFormValues>(emptyValues);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const text = (key: string, fallback: string) =>
    t(`userDashboard.withdrawalRequest.${key}`, fallback);

  useEffect(() => {
    if (open) {
      setError('');
    } else {
      setValues(emptyValues);
      setError('');
    }
  }, [open]);

  const setField = <K extends keyof WithdrawalFormValues>(
    key: K,
    value: WithdrawalFormValues[K]
  ) => {
    setValues(current => ({ ...current, [key]: value }));
  };

  const setMethod = (value: string) => {
    if (value === 'bank' || value === 'paypal' || value === 'stripe' || value === 'crypto') {
      setField('method', value);
    } else {
      setField('method', '');
    }
  };

  const closeModal = () => {
    if (submitting) return;
    setValues(emptyValues);
    setError('');
    onClose();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');

    const amount = Number(values.amount);
    if (!Number.isFinite(amount) || amount < 5000) {
      setError(text('minimumError', 'The minimum withdrawal amount is ¥5,000.'));
      return;
    }
    if (!values.method || !values.accountDetails.trim()) {
      setError(text('requiredError', 'Select a payment method and enter account details.'));
      return;
    }

    const input: CreateWithdrawalInput = {
      amount,
      method: values.method,
      accountDetails: values.accountDetails.trim(),
    };
    setSubmitting(true);
    try {
      await withdrawalService.createRequest(input);
      message.success(text('submitted', 'Withdrawal request submitted for admin review.'));
      setValues(emptyValues);
      onClose();
      onSubmitted();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : text('submitError', 'Unable to submit withdrawal request.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      title={text('title', 'Withdrawal Request')}
      open={open}
      onCancel={closeModal}
      footer={null}
      width={500}
      centered
    >
      <Alert
        message={text(
          'reviewNotice',
          'Every withdrawal request is subject to admin verification and approval.'
        )}
        description={text('minimumNotice', 'Minimum withdrawal amount: ¥5,000.')}
        type="info"
        showIcon
        style={{ marginBottom: 16 }}
      />
      {error && (
        <Alert
          message={error}
          type="error"
          showIcon
          role="alert"
          style={{ marginBottom: 16 }}
        />
      )}
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <label htmlFor="withdrawal-amount">{text('amount', 'Withdrawal amount')}</label>
        <input
          id="withdrawal-amount"
          type="number"
          min="5000"
          step="1"
          required
          value={values.amount}
          onChange={event => setField('amount', event.currentTarget.value)}
        />

        <label htmlFor="withdrawal-method">{text('method', 'Payment method')}</label>
        <select
          id="withdrawal-method"
          required
          value={values.method}
          onChange={event => setMethod(event.currentTarget.value)}
        >
          <option value="">{text('selectMethod', 'Select payment method')}</option>
          <option value="bank">{text('bank', 'Bank transfer')}</option>
          <option value="paypal">{text('paypal', 'PayPal')}</option>
          <option value="stripe">{text('stripe', 'Stripe')}</option>
          <option value="crypto">{text('crypto', 'Cryptocurrency')}</option>
        </select>

        <label htmlFor="withdrawal-account-details">
          {text('accountDetails', 'Account details')}
        </label>
        <textarea
          id="withdrawal-account-details"
          required
          rows={3}
          value={values.accountDetails}
          onChange={event => setField('accountDetails', event.currentTarget.value)}
        />

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 16 }}>
          <Button onClick={closeModal} disabled={submitting}>
            {text('cancel', 'Cancel')}
          </Button>
          <Button type="primary" htmlType="submit" loading={submitting}>
            {text('submit', 'Submit withdrawal request')}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default WithdrawalRequestModal;
