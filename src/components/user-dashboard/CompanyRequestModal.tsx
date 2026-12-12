import React, { FormEvent, useEffect, useState } from 'react';
import { Alert, Button, Card, Modal, message } from 'antd';
import { useTranslation } from 'react-i18next';
import companyService, { CompanyRequestInput } from '../../services/companyService';

interface CompanyRequestModalProps {
  open: boolean;
  onClose: () => void;
}

const emptyRequest: CompanyRequestInput = {
  companyName: '',
  businessType: '',
  contactPerson: '',
  phoneNumber: '',
  email: '',
  address: '',
  yearsInBusiness: '',
  numberOfProperties: '',
  motivation: '',
  additionalInfo: '',
};

const CompanyRequestModal: React.FC<CompanyRequestModalProps> = ({ open, onClose }) => {
  const { t } = useTranslation();
  const [values, setValues] = useState<CompanyRequestInput>(emptyRequest);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const text = (key: string, fallback: string) =>
    t(`userDashboard.companyRequest.${key}`, fallback);

  useEffect(() => {
    if (open) {
      setError('');
    } else {
      setValues(emptyRequest);
      setError('');
    }
  }, [open]);

  const setField = <K extends keyof CompanyRequestInput>(
    key: K,
    value: CompanyRequestInput[K]
  ) => {
    setValues(current => ({ ...current, [key]: value }));
  };

  const closeModal = () => {
    setValues(emptyRequest);
    setError('');
    onClose();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const result = await companyService.requestCompanyRole(values);
      if (!result.success) {
        setError(result.message);
        return;
      }

      message.success(result.message);
      closeModal();
    } catch (requestError) {
      console.error('Unable to submit company application:', requestError);
      setError(
        requestError instanceof Error
          ? requestError.message
          : text('requestError', 'Unable to submit company application')
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      title={text('title', 'Work with Us as Company')}
      open={open}
      onCancel={closeModal}
      footer={null}
      width={600}
      centered
    >
      <div style={{ maxHeight: '70vh', overflowY: 'auto' }}>
        <Alert
          message={text('introTitle', 'Company Partnership Application')}
          description={text(
            'intro',
            'Join SeaHome Net as a property management company. Applications are reviewed by our admin team.'
          )}
          type="info"
          showIcon
          style={{ marginBottom: 16 }}
        />
        {error && (
          <Alert
            type="error"
            showIcon
            message={error}
            style={{ marginBottom: 16 }}
          />
        )}
        <Card
          title={text('benefitsTitle', 'Benefits of working with us')}
          style={{ marginBottom: 16, backgroundColor: '#f8f9fa' }}
        >
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            <li>{text('benefitListings', 'List properties on our platform')}</li>
            <li>{text('benefitTenants', 'Reach potential tenants')}</li>
            <li>{text('benefitSupport', 'Receive dedicated support')}</li>
          </ul>
        </Card>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <label htmlFor="company-name">{text('companyName', 'Company name')}</label>
          <input
            id="company-name"
            required
            value={values.companyName}
            onChange={event => setField('companyName', event.currentTarget.value)}
          />

          <label htmlFor="company-business-type">{text('businessType', 'Business type')}</label>
          <select
            id="company-business-type"
            required
            value={values.businessType}
            onChange={event => setField('businessType', event.currentTarget.value)}
          >
            <option value="">{text('selectBusinessType', 'Select business type')}</option>
            <option value="real_estate">Real Estate Agency</option>
            <option value="property_management">Property Management</option>
            <option value="construction">Construction Company</option>
            <option value="investment">Investment Company</option>
            <option value="other">Other</option>
          </select>

          <label htmlFor="company-contact-person">{text('contactPerson', 'Contact person')}</label>
          <input
            id="company-contact-person"
            required
            value={values.contactPerson}
            onChange={event => setField('contactPerson', event.currentTarget.value)}
          />

          <label htmlFor="company-phone">{text('phoneNumber', 'Phone number')}</label>
          <input
            id="company-phone"
            required
            value={values.phoneNumber}
            onChange={event => setField('phoneNumber', event.currentTarget.value)}
          />

          <label htmlFor="company-email">{text('email', 'Email address')}</label>
          <input
            id="company-email"
            type="email"
            required
            value={values.email}
            onChange={event => setField('email', event.currentTarget.value)}
          />

          <label htmlFor="company-address">{text('address', 'Company address')}</label>
          <textarea
            id="company-address"
            required
            value={values.address}
            onChange={event => setField('address', event.currentTarget.value)}
          />

          <label htmlFor="company-years">{text('yearsInBusiness', 'Years in business')}</label>
          <input
            id="company-years"
            type="number"
            min="1"
            required
            value={values.yearsInBusiness}
            onChange={event => setField('yearsInBusiness', event.currentTarget.value)}
          />

          <label htmlFor="company-properties">{text('numberOfProperties', 'Number of properties')}</label>
          <input
            id="company-properties"
            type="number"
            min="1"
            required
            value={values.numberOfProperties}
            onChange={event => setField('numberOfProperties', event.currentTarget.value)}
          />

          <label htmlFor="company-motivation">{text('motivation', 'Motivation')}</label>
          <textarea
            id="company-motivation"
            required
            value={values.motivation}
            onChange={event => setField('motivation', event.currentTarget.value)}
          />

          <label htmlFor="company-additional-info">{text('additionalInfo', 'Additional information')}</label>
          <textarea
            id="company-additional-info"
            value={values.additionalInfo}
            onChange={event => setField('additionalInfo', event.currentTarget.value)}
          />

          <Button type="primary" htmlType="submit" loading={submitting}>
            {text('submit', 'Submit application')}
          </Button>
          <Button htmlType="button" onClick={closeModal}>
            {text('cancel', 'Cancel')}
          </Button>
        </form>
      </div>
    </Modal>
  );
};

export default CompanyRequestModal;
