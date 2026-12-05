import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Form, 
  Input, 
  Button, 
  Card, 
  Typography, 
  message, 
  Divider, 
  Space, 
  Checkbox,
  Row,
  Col,
  Select,
  InputNumber,
  Alert,
  Steps,
  Upload,
  Tag
} from 'antd';
import { 
  BankOutlined, 
  LockOutlined, 
  MailOutlined, 
  PhoneOutlined, 
  IdcardOutlined,
  TeamOutlined,
  EnvironmentOutlined,
  TrophyOutlined,
  CheckCircleOutlined,
  GlobalOutlined,
  BarChartOutlined,
  DollarOutlined,
  UploadOutlined,
  FileTextOutlined
} from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../config/api';

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;
const { TextArea } = Input;

interface CompanySignupFormData {
  // Account Information
  email: string;
  password: string;
  confirmPassword: string;
  
  // Company Information
  companyName: string;
  businessType: string;
  contactPerson: string;
  phoneNumber: string;
  address: string;
  website?: string;
  prefecture?: string;
  city?: string;
  serviceAreas?: string[];
  supportedLanguages?: string[];
  
  // Business Details
  yearsInBusiness: number;
  numberOfProperties: string;
  licenseNumber?: string;
  
  // Additional Information
  motivation: string;
  additionalInfo?: string;
  
  // Terms
  agreeToTerms: boolean;
}

const CompanySignupPage: React.FC = () => {
  const { t } = useTranslation();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedBusinessType, setSelectedBusinessType] = useState<string>('');
  const [formDataCache, setFormDataCache] = useState<Partial<CompanySignupFormData>>({});
  const navigate = useNavigate();

  // Helper function to get translation with fallback
  const translate = (key: string, fallback: string): string => {
    const result = t(key);
    if (!result || result === key) return fallback;
    return result;
  };

  const prefectures = [
    'Hokkaido', 'Aomori', 'Iwate', 'Miyagi', 'Akita', 'Yamagata', 'Fukushima',
    'Ibaraki', 'Tochigi', 'Gunma', 'Saitama', 'Chiba', 'Tokyo', 'Kanagawa',
    'Niigata', 'Toyama', 'Ishikawa', 'Fukui', 'Yamanashi', 'Nagano', 'Gifu',
    'Shizuoka', 'Aichi', 'Mie', 'Shiga', 'Kyoto', 'Osaka', 'Hyogo', 'Nara',
    'Wakayama', 'Tottori', 'Shimane', 'Okayama', 'Hiroshima', 'Yamaguchi',
    'Tokushima', 'Kagawa', 'Ehime', 'Kochi', 'Fukuoka', 'Saga', 'Nagasaki',
    'Kumamoto', 'Oita', 'Miyazaki', 'Kagoshima', 'Okinawa'
  ];

  // Watch businessType field changes
  const businessType = Form.useWatch('businessType', form);
  
  useEffect(() => {
    if (businessType) {
      setSelectedBusinessType(businessType);
      // Clear prefecture and city if business type changes away from real_estate
      if (businessType !== 'real_estate') {
        form.setFieldsValue({ prefecture: undefined, city: undefined });
      }
    } else {
      setSelectedBusinessType('');
    }
  }, [businessType, form]);

  const steps = [
    {
      title: translate('companySignup.step1Title', 'Company Information'),
      icon: <BankOutlined />
    },
    {
      title: translate('companySignup.step2Title', 'Business Details'),
      icon: <FileTextOutlined />
    },
    {
      title: translate('companySignup.step3Title', 'Account Setup'),
      icon: <IdcardOutlined />
    }
  ];

  // Handler to validate and move to next step
  const handleNextStep = async () => {
    try {
      let fieldsToValidate: string[] = [];

      // Define fields for each step
      if (currentStep === 0) {
        // Step 1: Company Information
        fieldsToValidate = ['companyName', 'businessType', 'contactPerson', 'phoneNumber', 'address', 'serviceAreas', 'supportedLanguages'];
        // Add conditional fields if Real Estate Agency is selected
        const currentBusinessType = form.getFieldValue('businessType');
        if (currentBusinessType === 'real_estate') {
          fieldsToValidate.push('prefecture', 'city');
        }
      } else if (currentStep === 1) {
        // Step 2: Business Details
        fieldsToValidate = ['yearsInBusiness', 'numberOfProperties', 'motivation'];
      } else if (currentStep === 2) {
        // Step 3: Account Setup - validation happens on submit
        // This step doesn't need validation for "Next" as it's the last step
        return;
      }

      console.log('🔍 Validating step', currentStep, 'fields:', fieldsToValidate);
      
      // Get current values before validation for debugging
      const currentValues = form.getFieldsValue();
      console.log('📋 Current form values before validation:', currentValues);

      // Validate only the fields in the current step
      await form.validateFields(fieldsToValidate);
      
      // Save current step values to cache before moving to next step
      const currentStepValues = form.getFieldsValue();
      setFormDataCache(prev => ({ ...prev, ...currentStepValues }));
      
      console.log('✅ Step validation passed, moving to next step');
      console.log('💾 Cached form data:', { ...formDataCache, ...currentStepValues });
      
      // If validation passes, move to next step
      setCurrentStep(currentStep + 1);
    } catch (errorInfo: any) {
      console.error('❌ Step validation failed:', errorInfo);
      const firstError = errorInfo.errorFields?.[0];
      if (firstError) {
        // Use the actual error message from validation rules (e.g., "Please enter company name")
        const errorMessage = firstError.errors?.[0] || translate('companySignup.fillFieldCorrectly', 'Please fill in this field correctly').replace('{{field}}', String(firstError.name?.[0] || 'field'));
        
        console.log('❌ First error:', {
          field: firstError.name,
          message: errorMessage,
          value: form.getFieldValue(firstError.name?.[0])
        });
        
        message.error(errorMessage);
        // Scroll to the first error field
        setTimeout(() => {
          form.scrollToField(firstError.name);
        }, 100);
      } else {
        message.error('Please fill in all required fields before proceeding to the next step');
      }
    }
  };

  // Handler to go to previous step (no validation needed)
  const handlePreviousStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async (values: CompanySignupFormData) => {
    setLoading(true);
    try {
      // First, validate all required fields before proceeding
      // Validate fields from all steps, not just the current one
      const allRequiredFields = [
        'companyName', 'businessType', 'contactPerson', 'phoneNumber', 'address',
        'serviceAreas', 'supportedLanguages',
        'yearsInBusiness', 'numberOfProperties', 'motivation',
        'email', 'password', 'confirmPassword', 'agreeToTerms'
      ];
      
      // Add conditional fields if Real Estate Agency is selected
      const businessType = form.getFieldValue('businessType');
      if (businessType === 'real_estate') {
        allRequiredFields.push('prefecture', 'city');
      }

      try {
        await form.validateFields(allRequiredFields);
      } catch (validationError: any) {
        console.error('❌ Form validation failed on submit:', validationError);
        const firstError = validationError.errorFields?.[0];
        if (firstError) {
          const errorMessage = firstError.errors?.[0] || translate('companySignup.fillAllFieldsCorrectly', 'Please fill in all required fields correctly');
          const fieldName = firstError.name?.[0];
          
          // Navigate to the step containing the error field
          if (['companyName', 'businessType', 'contactPerson', 'phoneNumber', 'address', 'prefecture', 'city', 'serviceAreas', 'supportedLanguages'].includes(fieldName)) {
            setCurrentStep(0);
          } else if (['yearsInBusiness', 'numberOfProperties', 'motivation'].includes(fieldName)) {
            setCurrentStep(1);
          } else {
            setCurrentStep(2);
          }
          
          message.error(errorMessage);
          setTimeout(() => {
            form.scrollToField(firstError.name);
          }, 100);
        } else {
          message.error('Please fill in all required fields correctly');
        }
        setLoading(false);
        return;
      }

      // Get ALL form values - merge cached data, form state, and onFinish values
      const allFormValuesFromState = form.getFieldsValue();
      // Merge: cached data (from previous steps) + form state (all fields) + onFinish (current step updates)
      const allFormValues = { ...formDataCache, ...allFormValuesFromState, ...values };
      
      console.log('📋 Form.getFieldsValue() (ALL fields):', allFormValuesFromState);
      console.log('📋 Values from onFinish (current step only):', values);
      console.log('📋 Final merged values:', allFormValues);

      // Get company name - form.getFieldsValue() should have it from step 1
      const companyNameRaw = allFormValuesFromState.companyName || allFormValues.companyName || values.companyName || '';
      const companyName = String(companyNameRaw).trim();
      
      console.log('🔍 Company name check:', {
        fromFormState: allFormValuesFromState.companyName,
        fromMerged: allFormValues.companyName,
        fromOnFinish: values.companyName,
        raw: companyNameRaw,
        trimmed: companyName,
        isEmpty: !companyName || companyName === '',
        allKeys: Object.keys(allFormValuesFromState)
      });

      // Validate that company name is provided
      if (!companyName || companyName === '') {
        console.error('❌ Company name is missing:', {
          formState: allFormValuesFromState,
          merged: allFormValues,
          onFinish: values,
          companyName: companyName,
          allFormKeys: Object.keys(allFormValuesFromState)
        });
        message.error(translate('companySignup.companyNameMissing', 'Company name is required. Please go back to Step 1 and fill in the Company Name field.'));
        setCurrentStep(0);
        setTimeout(() => {
          form.scrollToField('companyName');
          form.validateFields(['companyName']);
        }, 100);
        setLoading(false);
        return;
      }
      
      console.log('✅ Company name found:', companyName);

      // Trim all string values from the form
      const trimmedValues = {
        ...allFormValues,
        companyName: companyName, // Use the validated company name
        contactPerson: String(allFormValues.contactPerson || '').trim(),
        phoneNumber: String(allFormValues.phoneNumber || '').trim(),
        address: String(allFormValues.address || '').trim(),
        website: String(allFormValues.website || '').trim(),
        city: String(allFormValues.city || '').trim(),
        licenseNumber: String(allFormValues.licenseNumber || '').trim(),
        motivation: String(allFormValues.motivation || '').trim(),
        additionalInfo: String(allFormValues.additionalInfo || '').trim(),
      };

      console.log('✅ Form validation passed. Processing registration...', {
        companyName: companyName,
        email: trimmedValues.email,
        businessType: trimmedValues.businessType
      });

      let token: string | null = null;
      let userData: any = null;

      const registerPayload = {
        email: trimmedValues.email,
        password: trimmedValues.password,
        name: companyName, // Use company name as user name
        role: 'user', // Set as 'user' initially, will be changed to 'company' after admin approval
        phone: trimmedValues.phoneNumber || undefined
      };

      console.log('📝 Attempting to register user with payload:', { 
        email: registerPayload.email,
        name: registerPayload.name,
        nameLength: registerPayload.name?.length,
        nameType: typeof registerPayload.name,
        role: registerPayload.role,
        password: '***'
      });

      const registerResponse = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(registerPayload),
      });

      if (registerResponse.ok) {
        // Registration successful
        const registerData = await registerResponse.json();
        console.log('✅ Registration response:', registerData);
        
        token = registerData.token;

        if (!token) {
          console.error('❌ No token received from registration:', registerData);
          message.error('Registration successful but failed to get authentication token. Please try logging in.');
          setLoading(false);
          return;
        }

        // Prepare user data for storage
        userData = registerData.data || {
          userId: registerData.userId,
          email: registerData.email,
          name: registerData.name,
          role: registerData.role,
          isVerified: registerData.isVerified
        };

        console.log('✅ User registered and logged in:', userData);
      } else {
        // Registration failed - check if user already exists
        let errorData;
        try {
          errorData = await registerResponse.json();
        } catch (e) {
          errorData = { message: `Registration failed: ${registerResponse.status} ${registerResponse.statusText}` };
        }
        
        console.log('⚠️ Registration response:', errorData);

        // If user already exists, try to login instead
        if (errorData.message?.toLowerCase().includes('already exists') || 
            errorData.message?.toLowerCase().includes('user already')) {
          console.log('🔄 User already exists, attempting to login...');
          
          const loginResponse = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              email: values.email,
              password: values.password
            }),
          });

          if (loginResponse.ok) {
            const loginData = await loginResponse.json();
            console.log('✅ Login successful:', loginData);
            
            token = loginData.token;
            userData = loginData.user || {
              _id: loginData.data?.userId,
              email: loginData.data?.email,
              name: loginData.data?.name,
              role: loginData.data?.role,
              isVerified: loginData.data?.isVerified
            };

            // Update user's name to company name if different
            if (userData.name !== companyName) {
              console.log('🔄 Updating user name from', userData.name, 'to', companyName);
              userData.name = companyName;
              
              // Update user name in backend
              try {
                const updateResponse = await fetch(`${API_BASE_URL}/users/profile`, {
                  method: 'PUT',
                  headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                  },
                  body: JSON.stringify({ name: companyName }),
                });
                
                if (updateResponse.ok) {
                  console.log('✅ User name updated successfully');
                } else {
                  console.warn('⚠️ Failed to update user name, but continuing with company application');
                }
              } catch (error) {
                console.warn('⚠️ Error updating user name:', error);
              }
            }

            console.log('✅ User logged in successfully:', userData);
          } else {
            let loginError;
            try {
              loginError = await loginResponse.json();
            } catch (e) {
              loginError = { message: 'Login failed' };
            }
            console.error('❌ Login error:', loginError);
            message.error(loginError.message || 'Invalid email or password. Please check your credentials.');
            setLoading(false);
            return;
          }
        } else {
          // Other registration errors
          console.error('❌ Registration error:', errorData);
          message.error(errorData.message || errorData.error || 'Failed to register company account');
          setLoading(false);
          return;
        }
      }

      if (!token || !userData) {
        console.error('❌ Failed to get authentication token or user data');
        message.error('Failed to authenticate. Please try again.');
        setLoading(false);
        return;
      }

      // Save token and user data
      localStorage.setItem('seahome_token', token);
      localStorage.setItem('seahome_user', JSON.stringify(userData));

      // Submit company partnership application to MongoDB
      // Use the validated company name (trimmed earlier) - it's already in scope from line 143
      if (!companyName) {
        console.error('❌ Company name is missing when submitting application');
        message.error('Company name is required');
        setLoading(false);
        return;
      }

      // Filter out undefined and empty string values
      // Build application payload with ALL company registration fields
      const applicationPayload: any = {
        name: companyName, // Company Name
        businessType: trimmedValues.businessType, // Business Type
        contactPerson: trimmedValues.contactPerson, // Contact Person
        phone: trimmedValues.phoneNumber, // Company Phone Number
        address: trimmedValues.address, // Company Address
        email: trimmedValues.email, // Email (from account setup)
        description: trimmedValues.motivation || trimmedValues.additionalInfo || '', // Description
      };

      // Add optional website field
      if (trimmedValues.website && trimmedValues.website.trim()) {
        applicationPayload.website = trimmedValues.website.trim();
      }

      // Add prefecture and city (required for Real Estate Agency)
      if (trimmedValues.prefecture && trimmedValues.prefecture.trim()) {
        applicationPayload.prefecture = trimmedValues.prefecture.trim();
      }
      if (trimmedValues.city && trimmedValues.city.trim()) {
        applicationPayload.city = trimmedValues.city.trim();
      }

      // Add years in business
      if (trimmedValues.yearsInBusiness !== undefined && trimmedValues.yearsInBusiness !== null) {
        applicationPayload.yearsInBusiness = Number(trimmedValues.yearsInBusiness);
      }

      // Add number of properties (dropdown value)
      if (trimmedValues.numberOfProperties && typeof trimmedValues.numberOfProperties === 'string') {
        applicationPayload.numberOfProperties = trimmedValues.numberOfProperties.trim();
      }

      // Add optional license number
      if (trimmedValues.licenseNumber && trimmedValues.licenseNumber.trim()) {
        applicationPayload.licenseNumber = trimmedValues.licenseNumber.trim();
      }

      // Add motivation (Why do you want to work with SeaHome Net?)
      if (trimmedValues.motivation && trimmedValues.motivation.trim()) {
        applicationPayload.motivation = trimmedValues.motivation.trim();
      }

      // Add additional information (optional)
      if (trimmedValues.additionalInfo && trimmedValues.additionalInfo.trim()) {
        applicationPayload.additionalInfo = trimmedValues.additionalInfo.trim();
      }

      // Add service areas (array)
      if (trimmedValues.serviceAreas && Array.isArray(trimmedValues.serviceAreas) && trimmedValues.serviceAreas.length > 0) {
        applicationPayload.serviceAreas = trimmedValues.serviceAreas;
      }

      // Add supported languages (array)
      if (trimmedValues.supportedLanguages && Array.isArray(trimmedValues.supportedLanguages) && trimmedValues.supportedLanguages.length > 0) {
        applicationPayload.supportedLanguages = trimmedValues.supportedLanguages;
      }

      console.log('📤 Complete company application payload:', {
        name: applicationPayload.name,
        businessType: applicationPayload.businessType,
        contactPerson: applicationPayload.contactPerson,
        phone: applicationPayload.phone,
        address: applicationPayload.address,
        email: applicationPayload.email,
        website: applicationPayload.website,
        prefecture: applicationPayload.prefecture,
        city: applicationPayload.city,
        yearsInBusiness: applicationPayload.yearsInBusiness,
        numberOfProperties: applicationPayload.numberOfProperties,
        licenseNumber: applicationPayload.licenseNumber,
        motivation: applicationPayload.motivation,
        additionalInfo: applicationPayload.additionalInfo
      });

      console.log('📤 Submitting company application with payload:', {
        name: applicationPayload.name,
        nameLength: applicationPayload.name?.length,
        nameType: typeof applicationPayload.name,
        email: applicationPayload.email,
        businessType: applicationPayload.businessType
      });

      const applicationResponse = await fetch(`${API_BASE_URL}/companies/request`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(applicationPayload),
      });

      if (!applicationResponse.ok) {
        const errorData = await applicationResponse.json().catch(() => ({ message: 'Failed to submit company application' }));
        console.error('Company application error:', errorData);
        message.error(errorData.message || errorData.details || 'Failed to submit company application');
        setLoading(false);
        return;
      }

      const applicationData = await applicationResponse.json();
      
      if (applicationData.success) {
        message.success(translate('companySignup.registrationSuccess', 'Company registration successful! Your application has been submitted. Our admin team will review your application and contact you within 3-5 business days. Once approved, you will be able to access the company dashboard.'));
        
        // Update user data with company name for proper redirect
        if (userData && companyName) {
          userData.name = companyName;
          localStorage.setItem('seahome_user', JSON.stringify(userData));
        }
        
        // Redirect to company dashboard using company name
        setTimeout(() => {
          if (companyName) {
            const { getCompanyDashboardUrl } = require('../utils/companyUtils');
            const companyDashboardUrl = getCompanyDashboardUrl(
              companyName,
              userData?._id || userData?.id
            );
            navigate(companyDashboardUrl);
          } else {
            // Fallback to user dashboard if company name not available
            navigate('/user-dashboard');
          }
        }, 2000);
      } else {
        message.error(applicationData.message || translate('companySignup.applicationFailed', 'Failed to submit company application'));
      }

    } catch (error) {
      console.error('Error registering company:', error);
      message.error(translate('companySignup.registrationFailed', 'Failed to register company account. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
      padding: '40px 20px'
    }}>
      <div style={{ 
        maxWidth: '1200px', 
        margin: '0 auto'
      }}>
        {/* Header Section */}
        <div style={{ 
          textAlign: 'center', 
          marginBottom: '40px'
        }}>
          <Title level={1} style={{ 
            color: '#dc2626',
            marginBottom: '16px',
            fontSize: '2.5rem'
          }}>
            <BankOutlined style={{ marginRight: '12px' }} />
            {translate('companySignup.title', 'Join SeaHome Net as Partner Company')}
          </Title>
          <Paragraph style={{ 
            fontSize: '18px',
            color: '#666',
            maxWidth: '800px',
            margin: '0 auto'
          }}>
            {translate('companySignup.subtitle', 'Partner with SeaHome Net and expand your reach to thousands of international tenants looking for properties in Japan. Join our network of trusted real estate partners and grow your business.')}
          </Paragraph>
        </div>

        <Row gutter={[24, 24]}>
          {/* Left Side - Benefits & Information */}
          <Col xs={24} lg={8}>
            <Card 
              style={{ 
                marginBottom: '24px',
                borderRadius: '12px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
              }}
            >
              <Title level={4} style={{ color: '#dc2626', marginBottom: '16px' }}>
                <TrophyOutlined style={{ marginRight: '8px' }} />
                {translate('companySignup.benefitsTitle', 'Benefits of Partnership')}
              </Title>
              <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start' }}>
                  <CheckCircleOutlined style={{ color: '#52c41a', fontSize: '18px', marginRight: '12px', marginTop: '2px' }} />
                  <div>
                    <Text strong>{translate('companySignup.benefit1Title', 'Reach International Tenants')}</Text>
                    <br />
                    <Text type="secondary" style={{ fontSize: '13px' }}>
                      {translate('companySignup.benefit1Desc', 'Access thousands of international tenants looking for properties in Japan')}
                    </Text>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-start' }}>
                  <CheckCircleOutlined style={{ color: '#52c41a', fontSize: '18px', marginRight: '12px', marginTop: '2px' }} />
                  <div>
                    <Text strong>{translate('companySignup.benefit2Title', 'Advanced Analytics Dashboard')}</Text>
                    <br />
                    <Text type="secondary" style={{ fontSize: '13px' }}>
                      {translate('companySignup.benefit2Desc', 'Track performance, views, inquiries, and revenue with detailed analytics')}
                    </Text>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-start' }}>
                  <CheckCircleOutlined style={{ color: '#52c41a', fontSize: '18px', marginRight: '12px', marginTop: '2px' }} />
                  <div>
                    <Text strong>{translate('companySignup.benefit3Title', 'Dedicated Support Team')}</Text>
                    <br />
                    <Text type="secondary" style={{ fontSize: '13px' }}>
                      {translate('companySignup.benefit3Desc', 'Get personalized support from our expert team')}
                    </Text>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-start' }}>
                  <CheckCircleOutlined style={{ color: '#52c41a', fontSize: '18px', marginRight: '12px', marginTop: '2px' }} />
                  <div>
                    <Text strong>{translate('companySignup.benefit4Title', 'Competitive Commission Rates')}</Text>
                    <br />
                    <Text type="secondary" style={{ fontSize: '13px' }}>
                      {translate('companySignup.benefit4Desc', 'Enjoy competitive rates and flexible payment options')}
                    </Text>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-start' }}>
                  <CheckCircleOutlined style={{ color: '#52c41a', fontSize: '18px', marginRight: '12px', marginTop: '2px' }} />
                  <div>
                    <Text strong>{translate('companySignup.benefit5Title', 'Marketing Support')}</Text>
                    <br />
                    <Text type="secondary" style={{ fontSize: '13px' }}>
                      {translate('companySignup.benefit5Desc', 'Get featured on our platform and social media channels')}
                    </Text>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-start' }}>
                  <CheckCircleOutlined style={{ color: '#52c41a', fontSize: '18px', marginRight: '12px', marginTop: '2px' }} />
                  <div>
                    <Text strong>{translate('companySignup.benefit6Title', 'Unlimited Property Listings')}</Text>
                    <br />
                    <Text type="secondary" style={{ fontSize: '13px' }}>
                      {translate('companySignup.benefit6Desc', 'List as many properties as you want with no limits')}
                    </Text>
                  </div>
                </div>
              </Space>
            </Card>

            <Card 
              style={{ 
                borderRadius: '12px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                background: 'linear-gradient(135deg, #dc2626 0%, #991b1b 100%)',
                color: '#ffffff'
              }}
            >
              <Title level={4} style={{ color: '#ffffff', marginBottom: '16px' }}>
                <TeamOutlined style={{ marginRight: '8px' }} />
                {translate('companySignup.whyChooseUs', 'Why Choose Us?')}
              </Title>
              <Paragraph style={{ color: 'rgba(255,255,255,0.9)', marginBottom: '16px' }}>
                {translate('companySignup.whyChooseUsDesc', 'SeaHome Net is Japan\'s leading platform for international tenants. With thousands of active users and growing, we help real estate companies reach their target audience effectively.')}
              </Paragraph>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                <Tag color="white" style={{ color: '#dc2626' }}>{translate('companySignup.partnerCompanies', '100+ Partner Companies')}</Tag>
                <Tag color="white" style={{ color: '#dc2626' }}>{translate('companySignup.properties', '10,000+ Properties')}</Tag>
                <Tag color="white" style={{ color: '#dc2626' }}>{translate('companySignup.users', '50,000+ Users')}</Tag>
              </div>
            </Card>
          </Col>

          {/* Right Side - Registration Form */}
          <Col xs={24} lg={16}>
            <Card 
              style={{ 
                borderRadius: '12px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
              }}
            >
              <Alert
                message={translate('companySignup.applicationTitle', 'Company Partnership Application')}
                description={translate('companySignup.applicationDesc', 'Please fill out all required fields. Our admin team will review your application and contact you within 3-5 business days.')}
                type="info"
                showIcon
                style={{ marginBottom: '24px', borderRadius: '8px' }}
              />

              <Steps
                current={currentStep}
                items={steps}
                style={{ marginBottom: '32px' }}
              />

              <Form
                form={form}
                layout="vertical"
                onFinish={handleSubmit}
                onFinishFailed={(errorInfo) => {
                  console.error('❌ Form validation failed:', errorInfo);
                  const firstError = errorInfo.errorFields?.[0];
                  if (firstError) {
                    const fieldName = String(firstError.name?.[0] || 'field');
                    message.error(translate('companySignup.fillFieldCorrectly', 'Please fill in {{field}} correctly').replace('{{field}}', fieldName));
                    // Scroll to the first error field
                    form.scrollToField(firstError.name);
                  } else {
                    message.error(translate('companySignup.fillAllFieldsCorrectly', 'Please fill in all required fields correctly'));
                  }
                }}
                validateTrigger="onBlur"
                size="large"
              >
                {/* Step 1: Company Information */}
                {currentStep === 0 && (
                  <>
                    <Title level={4} style={{ marginBottom: '24px' }}>
                      {translate('companySignup.step1Title', 'Company Information')}
                    </Title>
                    
                    <Row gutter={16}>
                      <Col xs={24} sm={12}>
                        <Form.Item
                          label={translate('companySignup.companyName', 'Company Name')}
                          name="companyName"
                          rules={[
                            { 
                              required: true, 
                              message: translate('companySignup.companyNameRequired', 'Please enter company name'),
                              whitespace: true
                            },
                            {
                              validator: async (_, value) => {
                                // Convert to string and trim
                                const stringValue = value ? String(value) : '';
                                const trimmed = stringValue.trim();
                                
                                if (!trimmed || trimmed === '') {
                                  return Promise.reject(new Error(translate('companySignup.companyNameRequired', 'Please enter company name')));
                                }
                                
                                // Update form with trimmed value if different
                                if (value !== trimmed) {
                                  form.setFieldsValue({ companyName: trimmed });
                                }
                                
                                return Promise.resolve();
                              }
                            }
                          ]}
                        >
                          <Input 
                            prefix={<BankOutlined />}
                            placeholder={translate('companySignup.companyNamePlaceholder', 'Enter your company name')} 
                            allowClear
                            onChange={(e) => {
                              // Update form value on change to ensure it's captured
                              const value = e.target.value;
                              form.setFieldsValue({ companyName: value });
                            }}
                            onBlur={(e) => {
                              const trimmed = e.target.value.trim();
                              if (trimmed !== e.target.value) {
                                form.setFieldsValue({ companyName: trimmed });
                                // Re-validate after trimming
                                form.validateFields(['companyName']);
                              }
                            }}
                          />
                        </Form.Item>
                      </Col>
                      <Col xs={24} sm={12}>
                        <Form.Item
                          label={translate('companySignup.businessType', 'Business Type')}
                          name="businessType"
                          rules={[{ required: true, message: translate('companySignup.businessTypeRequired', 'Please select business type') }]}
                        >
                          <Select placeholder={translate('companySignup.businessTypePlaceholder', 'Select business type')}>
                            <Option value="real_estate">{translate('companySignup.realEstate', 'Real Estate Agency')}</Option>
                            <Option value="property_management">{translate('companySignup.propertyManagement', 'Property Management Company')}</Option>
                            <Option value="guarantor">{translate('companySignup.guarantor', 'Guarantor Companies')}</Option>
                            <Option value="sim_wifi">{translate('companySignup.simWifi', 'SIM card and Home Wifi Company')}</Option>
                            <Option value="energy">{translate('companySignup.energy', 'Energy Partners')}</Option>
                            <Option value="gas">{translate('companySignup.gas', 'Gas Company')}</Option>
                            <Option value="water">{translate('companySignup.water', 'Water Company')}</Option>
                            <Option value="furniture">{translate('companySignup.furniture', 'Furniture Supply Company')}</Option>
                            <Option value="moving">{translate('companySignup.moving', 'Prorow Moving Service')}</Option>
                            <Option value="construction">{translate('companySignup.construction', 'Construction Company')}</Option>
                            <Option value="lifestyle_finance">{translate('companySignup.lifestyleFinance', 'Lifestyle & Finance Partner Company')}</Option>
                            <Option value="developer">{translate('companySignup.developer', 'Property Developer')}</Option>
                          </Select>
                        </Form.Item>
                      </Col>
                    </Row>

                    {/* Conditional Fields for Real Estate Agency */}
                    {selectedBusinessType === 'real_estate' && (
                      <Row gutter={16} style={{ marginTop: 16 }}>
                        <Col xs={24} sm={12}>
                          <Form.Item
                            label={translate('companySignup.prefecture', 'Company Located Prefecture')}
                            name="prefecture"
                            rules={[{ required: true, message: translate('companySignup.prefectureRequired', 'Please select prefecture') }]}
                          >
                            <Select placeholder={translate('companySignup.prefecturePlaceholder', 'Select prefecture')}>
                              {prefectures.map((pref) => (
                                <Option key={pref} value={pref}>{pref}</Option>
                              ))}
                            </Select>
                          </Form.Item>
                        </Col>
                        <Col xs={24} sm={12}>
                          <Form.Item
                            label={translate('companySignup.city', 'City')}
                            name="city"
                            rules={[{ required: true, message: translate('companySignup.cityRequired', 'Please enter city') }]}
                          >
                            <Input 
                              placeholder={translate('companySignup.cityPlaceholder', 'Enter city name')} 
                            />
                          </Form.Item>
                        </Col>
                      </Row>
                    )}

                    <Row gutter={16}>
                      <Col xs={24} sm={12}>
                        <Form.Item
                          label={translate('companySignup.contactPerson', 'Contact Person')}
                          name="contactPerson"
                          rules={[{ required: true, message: translate('companySignup.contactPersonRequired', 'Please enter contact person name') }]}
                        >
                          <Input 
                            prefix={<IdcardOutlined />}
                            placeholder={translate('companySignup.contactPersonPlaceholder', 'Enter contact person name')} 
                          />
                        </Form.Item>
                      </Col>
                      <Col xs={24} sm={12}>
                        <Form.Item
                          label={translate('companySignup.phoneNumber', 'Company Phone Number')}
                          name="phoneNumber"
                          rules={[{ required: true, message: translate('companySignup.phoneNumberRequired', 'Please enter company phone number') }]}
                        >
                          <Input 
                            prefix={<PhoneOutlined />}
                            placeholder={translate('companySignup.phoneNumberPlaceholder', 'Enter company phone number')} 
                          />
                        </Form.Item>
                      </Col>
                    </Row>

                    <Form.Item
                      label={translate('companySignup.address', 'Company Address')}
                      name="address"
                      rules={[{ required: true, message: translate('companySignup.addressRequired', 'Please enter company address') }]}
                    >
                      <TextArea 
                        rows={3} 
                        placeholder={translate('companySignup.addressPlaceholder', 'Enter your company\'s full address')}
                      />
                    </Form.Item>

                    <Form.Item
                      label={translate('companySignup.website', 'Website (Optional)')}
                      name="website"
                    >
                      <Input 
                        prefix={<GlobalOutlined />}
                        placeholder={translate('companySignup.websitePlaceholder', 'https://yourcompany.com')} 
                      />
                    </Form.Item>

                    <Form.Item
                      label={translate('companySignup.serviceAreas', 'Service Areas')}
                      name="serviceAreas"
                      rules={[{ required: true, message: translate('companySignup.serviceAreasRequired', 'Please select at least one service area') }]}
                      tooltip={translate('companySignup.serviceAreasTooltip', 'Select the prefectures or regions where your company provides services')}
                    >
                      <Select
                        mode="multiple"
                        placeholder={translate('companySignup.serviceAreasPlaceholder', 'Select service areas (e.g., Tokyo, Osaka, Kanagawa)')}
                        allowClear
                        showSearch
                        filterOption={(input, option) =>
                          (option?.children as unknown as string)?.toLowerCase().includes(input.toLowerCase())
                        }
                      >
                        {prefectures.map(pref => (
                          <Option key={pref} value={pref}>{pref}</Option>
                        ))}
                      </Select>
                    </Form.Item>

                    <Form.Item
                      label={translate('companySignup.supportedLanguages', 'Supported Languages')}
                      name="supportedLanguages"
                      rules={[{ required: true, message: translate('companySignup.supportedLanguagesRequired', 'Please select at least one supported language') }]}
                      tooltip={translate('companySignup.supportedLanguagesTooltip', 'Select the languages your company can communicate in with clients')}
                    >
                      <Select
                        mode="multiple"
                        placeholder={translate('companySignup.supportedLanguagesPlaceholder', 'Select supported languages')}
                        allowClear
                      >
                        <Option value="English">English</Option>
                        <Option value="日本語">日本語 (Japanese)</Option>
                        <Option value="한국어">한국어 (Korean)</Option>
                        <Option value="中文">中文 (Chinese)</Option>
                        <Option value="Français">Français (French)</Option>
                        <Option value="Español">Español (Spanish)</Option>
                        <Option value="Deutsch">Deutsch (German)</Option>
                        <Option value="ไทย">ไทย (Thai)</Option>
                        <Option value="Tiếng Việt">Tiếng Việt (Vietnamese)</Option>
                        <Option value="Português">Português (Portuguese)</Option>
                        <Option value="Italiano">Italiano (Italian)</Option>
                        <Option value="Русский">Русский (Russian)</Option>
                        <Option value="සිංහල (Sinhala)">සිංහල (Sinhala)</Option>
                        <Option value="မြန်မာဘာသာစကား (Burmese)">မြန်မာဘာသာစကား (Burmese)</Option>
                        <Option value="Tagalog (Filipino)">Tagalog (Filipino)</Option>
                      </Select>
                    </Form.Item>

                    <div style={{ textAlign: 'right', marginTop: '24px' }}>
                      <Button 
                        type="primary" 
                        onClick={handleNextStep}
                        size="large"
                      >
                        {translate('companySignup.nextBusinessDetails', 'Next: Business Details')}
                      </Button>
                    </div>
                  </>
                )}

                {/* Step 2: Business Details */}
                {currentStep === 1 && (
                  <>
                    <Title level={4} style={{ marginBottom: '24px' }}>
                      {translate('companySignup.step2Title', 'Business Details')}
                    </Title>
                    
                    <Row gutter={16}>
                      <Col xs={24} sm={12}>
                        <Form.Item
                          label={translate('companySignup.yearsInBusiness', 'Years in Business')}
                          name="yearsInBusiness"
                          rules={[{ required: true, message: translate('companySignup.yearsInBusinessRequired', 'Please enter years in business') }]}
                        >
                          <InputNumber 
                            style={{ width: '100%' }}
                            min={1}
                            placeholder={translate('companySignup.yearsInBusinessPlaceholder', 'e.g., 5')}
                          />
                        </Form.Item>
                      </Col>
                      <Col xs={24} sm={12}>
                        <Form.Item
                          label={translate('companySignup.numberOfProperties', 'Number of Own Properties (Average)')}
                          name="numberOfProperties"
                          rules={[{ required: true, message: translate('companySignup.numberOfPropertiesRequired', 'Please select number of own properties on average') }]}
                        >
                          <Select placeholder={translate('companySignup.numberOfPropertiesPlaceholder', 'Select range')}>
                            <Option value="1-10">{translate('companySignup.properties1to10', '1 to 10')}</Option>
                            <Option value="10-50">{translate('companySignup.properties10to50', '10 to 50')}</Option>
                            <Option value="50-100">{translate('companySignup.properties50to100', '50 to 100')}</Option>
                            <Option value="more-than-100">{translate('companySignup.propertiesMoreThan100', 'More than 100')}</Option>
                          </Select>
                        </Form.Item>
                      </Col>
                    </Row>

                    <Form.Item
                      label={translate('companySignup.licenseNumber', 'License Number (Optional)')}
                      name="licenseNumber"
                    >
                      <Input 
                        placeholder={translate('companySignup.licenseNumberPlaceholder', 'Enter your business license number')}
                      />
                    </Form.Item>

                    <Form.Item
                      label={translate('companySignup.motivation', 'Why do you want to work with SeaHome Net?')}
                      name="motivation"
                      rules={[{ required: true, message: translate('companySignup.motivationRequired', 'Please tell us why you want to work with us') }]}
                    >
                      <TextArea 
                        rows={4} 
                        placeholder={translate('companySignup.motivationPlaceholder', 'Tell us about your motivation and goals for partnering with SeaHome Net...')}
                      />
                    </Form.Item>

                    <Form.Item
                      label={translate('companySignup.additionalInfo', 'Additional Information (Optional)')}
                      name="additionalInfo"
                    >
                      <TextArea 
                        rows={3} 
                        placeholder={translate('companySignup.additionalInfoPlaceholder', 'Any additional information about your company, experience, or special requirements...')}
                      />
                    </Form.Item>

                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '24px' }}>
                      <Button 
                        onClick={handlePreviousStep}
                        size="large"
                      >
                        {translate('companySignup.previous', 'Previous')}
                      </Button>
                      <Button 
                        type="primary" 
                        onClick={handleNextStep}
                        size="large"
                      >
                        {translate('companySignup.nextAccountSetup', 'Next: Account Setup')}
                      </Button>
                    </div>
                  </>
                )}

                {/* Step 3: Account Setup */}
                {currentStep === 2 && (
                  <>
                    <Title level={4} style={{ marginBottom: '24px' }}>
                      {translate('companySignup.step3Title', 'Account Setup')}
                    </Title>
                    
                    <Form.Item
                      label={translate('companySignup.email', 'Email Address')}
                      name="email"
                      rules={[
                        { required: true, message: translate('companySignup.emailRequired', 'Please enter email address') },
                        { type: 'email', message: translate('companySignup.emailInvalid', 'Please enter a valid email address') }
                      ]}
                    >
                      <Input 
                        prefix={<MailOutlined />}
                        placeholder={translate('companySignup.emailPlaceholder', 'Enter email address')}
                      />
                    </Form.Item>

                    <Row gutter={16}>
                      <Col xs={24} sm={12}>
                        <Form.Item
                          label={translate('companySignup.password', 'Password')}
                          name="password"
                          rules={[
                            { required: true, message: translate('companySignup.passwordRequired', 'Please enter password') },
                            { min: 8, message: translate('companySignup.passwordMinLength', 'Password must be at least 8 characters') }
                          ]}
                        >
                          <Input.Password 
                            prefix={<LockOutlined />}
                            placeholder={translate('companySignup.passwordPlaceholder', 'Enter password')}
                          />
                        </Form.Item>
                      </Col>
                      <Col xs={24} sm={12}>
                        <Form.Item
                          label={translate('companySignup.confirmPassword', 'Confirm Password')}
                          name="confirmPassword"
                          dependencies={['password']}
                          rules={[
                            { required: true, message: translate('companySignup.confirmPasswordRequired', 'Please confirm password') },
                            ({ getFieldValue }) => ({
                              validator(_, value) {
                                if (!value || getFieldValue('password') === value) {
                                  return Promise.resolve();
                                }
                                return Promise.reject(new Error(translate('companySignup.passwordsNotMatch', 'Passwords do not match')));
                              },
                            }),
                          ]}
                        >
                          <Input.Password 
                            prefix={<LockOutlined />}
                            placeholder={translate('companySignup.confirmPasswordPlaceholder', 'Confirm password')} 
                          />
                        </Form.Item>
                      </Col>
                    </Row>

                    <div style={{ 
                      marginBottom: '16px',
                      padding: '16px',
                      background: '#f0f7ff',
                      borderRadius: '8px',
                      border: '1px solid #d4edda'
                    }}>
                      <Text style={{ fontSize: '14px', color: '#666', lineHeight: '1.6' }}>
                        <strong>{translate('companySignup.importantInfo', 'Important Information for New Companies:')}</strong><br />
                        {translate('companySignup.importantInfoDesc', 'By registering as a partner company, you agree to comply with SeaHome Net\'s partnership terms, including our commission structure, property listing guidelines, and quality standards. Your application will be reviewed by our admin team within 3-5 business days. Once approved, you\'ll gain access to our comprehensive dashboard to manage your properties, track inquiries, and grow your business with international tenants in Japan.')}
                      </Text>
                    </div>

                    <Form.Item
                      name="agreeToTerms"
                      valuePropName="checked"
                      rules={[
                        {
                          validator: (_, value) =>
                            value ? Promise.resolve() : Promise.reject(new Error(translate('companySignup.agreeToTermsRequired', 'You must agree to the terms and conditions'))),
                        },
                      ]}
                    >
                      <Checkbox>
                        {translate('companySignup.agreeToTerms', 'I agree to the')} <Link to="/terms" target="_blank">{translate('companySignup.termsAndConditions', 'Terms and Conditions')}</Link> {translate('companySignup.and', 'and')} <Link to="/privacy" target="_blank">{translate('companySignup.privacyPolicy', 'Privacy Policy')}</Link>
                      </Checkbox>
                    </Form.Item>

                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '24px' }}>
                      <Button 
                        onClick={handlePreviousStep}
                        size="large"
                      >
                        {translate('companySignup.previous', 'Previous')}
                      </Button>
                      <Button 
                        type="primary" 
                        htmlType="submit"
                        loading={loading}
                        size="large"
                        style={{
                          background: '#dc2626',
                          borderColor: '#dc2626',
                          height: '48px',
                          padding: '0 48px',
                          fontSize: '16px',
                          fontWeight: '600'
                        }}
                      >
                        {translate('companySignup.submitApplication', 'Submit Application')}
                      </Button>
                    </div>
                  </>
                )}
              </Form>
            </Card>

            <div style={{ textAlign: 'center', marginTop: '24px' }}>
              <Text type="secondary">
                {translate('companySignup.alreadyHaveAccount', 'Already have an account?')} <Link to="/login">{translate('companySignup.loginHere', 'Login here')}</Link>
              </Text>
            </div>
          </Col>
        </Row>
      </div>
    </div>
  );
};

export default CompanySignupPage;
