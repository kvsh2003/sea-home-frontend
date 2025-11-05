import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Layout,
  Typography,
  Form,
  Input,
  Button,
  Card,
  Space,
  Divider,
  message,
  Select,
  DatePicker,
  Upload,
  Row,
  Col,
  Steps,
  Progress,
  Alert,
  Spin,
  Tag,
  List
} from 'antd';
import {
  UserOutlined,
  FileTextOutlined,
  UploadOutlined,
  ArrowLeftOutlined
} from '@ant-design/icons';
import type { Dayjs } from 'dayjs';
import dayjs from 'dayjs';

import apartmentService, { Apartment } from '../services/apartmentService';
import { useAuth } from '../contexts/AuthContext';
import applicationService from '../services/applicationService';
import { apartmentApplicationService } from '../services/apartmentApplicationService';



// Country data with phone codes
const countries = [
  { name: 'Japan', code: 'JP', phoneCode: '+81' },
  { name: 'United States', code: 'US', phoneCode: '+1' },
  { name: 'United Kingdom', code: 'GB', phoneCode: '+44' },
  { name: 'Canada', code: 'CA', phoneCode: '+1' },
  { name: 'Australia', code: 'AU', phoneCode: '+61' },
  { name: 'Germany', code: 'DE', phoneCode: '+49' },
  { name: 'France', code: 'FR', phoneCode: '+33' },
  { name: 'Italy', code: 'IT', phoneCode: '+39' },
  { name: 'Spain', code: 'ES', phoneCode: '+34' },
  { name: 'Netherlands', code: 'NL', phoneCode: '+31' },
  { name: 'Belgium', code: 'BE', phoneCode: '+32' },
  { name: 'Switzerland', code: 'CH', phoneCode: '+41' },
  { name: 'Austria', code: 'AT', phoneCode: '+43' },
  { name: 'Sweden', code: 'SE', phoneCode: '+46' },
  { name: 'Norway', code: 'NO', phoneCode: '+47' },
  { name: 'Denmark', code: 'DK', phoneCode: '+45' },
  { name: 'Finland', code: 'FI', phoneCode: '+358' },
  { name: 'Poland', code: 'PL', phoneCode: '+48' },
  { name: 'Czech Republic', code: 'CZ', phoneCode: '+420' },
  { name: 'Hungary', code: 'HU', phoneCode: '+36' },
  { name: 'Slovakia', code: 'SK', phoneCode: '+421' },
  { name: 'Slovenia', code: 'SI', phoneCode: '+386' },
  { name: 'Croatia', code: 'HR', phoneCode: '+385' },
  { name: 'Bulgaria', code: 'BG', phoneCode: '+359' },
  { name: 'Romania', code: 'RO', phoneCode: '+40' },
  { name: 'Greece', code: 'GR', phoneCode: '+30' },
  { name: 'Portugal', code: 'PT', phoneCode: '+351' },
  { name: 'Ireland', code: 'IE', phoneCode: '+353' },
  { name: 'Luxembourg', code: 'LU', phoneCode: '+352' },
  { name: 'Malta', code: 'MT', phoneCode: '+356' },
  { name: 'Cyprus', code: 'CY', phoneCode: '+357' },
  { name: 'Estonia', code: 'EE', phoneCode: '+372' },
  { name: 'Latvia', code: 'LV', phoneCode: '+371' },
  { name: 'Lithuania', code: 'LT', phoneCode: '+370' },
  { name: 'China', code: 'CN', phoneCode: '+86' },
  { name: 'South Korea', code: 'KR', phoneCode: '+82' },
  { name: 'Singapore', code: 'SG', phoneCode: '+65' },
  { name: 'Hong Kong', code: 'HK', phoneCode: '+852' },
  { name: 'Taiwan', code: 'TW', phoneCode: '+886' },
  { name: 'India', code: 'IN', phoneCode: '+91' },
  { name: 'Brazil', code: 'BR', phoneCode: '+55' },
  { name: 'Mexico', code: 'MX', phoneCode: '+52' },
  { name: 'Argentina', code: 'AR', phoneCode: '+54' },
  { name: 'Chile', code: 'CL', phoneCode: '+56' },
  { name: 'Colombia', code: 'CO', phoneCode: '+57' },
  { name: 'Peru', code: 'PE', phoneCode: '+51' },
  { name: 'Venezuela', code: 'VE', phoneCode: '+58' },
  { name: 'Uruguay', code: 'UY', phoneCode: '+598' },
  { name: 'Paraguay', code: 'PY', phoneCode: '+595' },
  { name: 'Bolivia', code: 'BO', phoneCode: '+591' },
  { name: 'Ecuador', code: 'EC', phoneCode: '+593' },
  { name: 'Russia', code: 'RU', phoneCode: '+7' },
  { name: 'Ukraine', code: 'UA', phoneCode: '+380' },
  { name: 'Belarus', code: 'BY', phoneCode: '+375' },
  { name: 'Kazakhstan', code: 'KZ', phoneCode: '+7' },
  { name: 'Uzbekistan', code: 'UZ', phoneCode: '+998' },
  { name: 'Kyrgyzstan', code: 'KG', phoneCode: '+996' },
  { name: 'Tajikistan', code: 'TJ', phoneCode: '+992' },
  { name: 'Turkmenistan', code: 'TM', phoneCode: '+993' },
  { name: 'Azerbaijan', code: 'AZ', phoneCode: '+994' },
  { name: 'Georgia', code: 'GE', phoneCode: '+995' },
  { name: 'Armenia', code: 'AM', phoneCode: '+374' },
  { name: 'Moldova', code: 'MD', phoneCode: '+373' },
  { name: 'Turkey', code: 'TR', phoneCode: '+90' },
  { name: 'Israel', code: 'IL', phoneCode: '+972' },
  { name: 'Lebanon', code: 'LB', phoneCode: '+961' },
  { name: 'Jordan', code: 'JO', phoneCode: '+962' },
  { name: 'Syria', code: 'SY', phoneCode: '+963' },
  { name: 'Iraq', code: 'IQ', phoneCode: '+964' },
  { name: 'Iran', code: 'IR', phoneCode: '+98' },
  { name: 'Afghanistan', code: 'AF', phoneCode: '+93' },
  { name: 'Pakistan', code: 'PK', phoneCode: '+92' },
  { name: 'Bangladesh', code: 'BD', phoneCode: '+880' },
  { name: 'Sri Lanka', code: 'LK', phoneCode: '+94' },
  { name: 'Nepal', code: 'NP', phoneCode: '+977' },
  { name: 'Bhutan', code: 'BT', phoneCode: '+975' },
  { name: 'Maldives', code: 'MV', phoneCode: '+960' },
  { name: 'Myanmar', code: 'MM', phoneCode: '+95' },
  { name: 'Thailand', code: 'TH', phoneCode: '+66' },
  { name: 'Vietnam', code: 'VN', phoneCode: '+84' },
  { name: 'Laos', code: 'LA', phoneCode: '+856' },
  { name: 'Cambodia', code: 'KH', phoneCode: '+855' },
  { name: 'Malaysia', code: 'MY', phoneCode: '+60' },
  { name: 'Indonesia', code: 'ID', phoneCode: '+62' },
  { name: 'Philippines', code: 'PH', phoneCode: '+63' },
  { name: 'Brunei', code: 'BN', phoneCode: '+673' },
  { name: 'East Timor', code: 'TL', phoneCode: '+670' },
  { name: 'Papua New Guinea', code: 'PG', phoneCode: '+675' },
  { name: 'Fiji', code: 'FJ', phoneCode: '+679' },
  { name: 'New Zealand', code: 'NZ', phoneCode: '+64' },
  { name: 'South Africa', code: 'ZA', phoneCode: '+27' },
  { name: 'Egypt', code: 'EG', phoneCode: '+20' },
  { name: 'Morocco', code: 'MA', phoneCode: '+212' },
  { name: 'Algeria', code: 'DZ', phoneCode: '+213' },
  { name: 'Tunisia', code: 'TN', phoneCode: '+216' },
  { name: 'Libya', code: 'LY', phoneCode: '+218' },
  { name: 'Sudan', code: 'SD', phoneCode: '+249' },
  { name: 'Ethiopia', code: 'ET', phoneCode: '+251' },
  { name: 'Kenya', code: 'KE', phoneCode: '+254' },
  { name: 'Uganda', code: 'UG', phoneCode: '+256' },
  { name: 'Tanzania', code: 'TZ', phoneCode: '+255' },
  { name: 'Rwanda', code: 'RW', phoneCode: '+250' },
  { name: 'Burundi', code: 'BI', phoneCode: '+257' },
  { name: 'Democratic Republic of the Congo', code: 'CD', phoneCode: '+243' },
  { name: 'Republic of the Congo', code: 'CG', phoneCode: '+242' },
  { name: 'Central African Republic', code: 'CF', phoneCode: '+236' },
  { name: 'Chad', code: 'TD', phoneCode: '+235' },
  { name: 'Cameroon', code: 'CM', phoneCode: '+237' },
  { name: 'Gabon', code: 'GA', phoneCode: '+241' },
  { name: 'Equatorial Guinea', code: 'GQ', phoneCode: '+240' },
  { name: 'Sao Tome and Principe', code: 'ST', phoneCode: '+239' },
  { name: 'Nigeria', code: 'NG', phoneCode: '+234' },
  { name: 'Ghana', code: 'GH', phoneCode: '+233' },
  { name: 'Ivory Coast', code: 'CI', phoneCode: '+225' },
  { name: 'Burkina Faso', code: 'BF', phoneCode: '+226' },
  { name: 'Mali', code: 'ML', phoneCode: '+223' },
  { name: 'Niger', code: 'NE', phoneCode: '+227' },
  { name: 'Senegal', code: 'SN', phoneCode: '+221' },
  { name: 'Gambia', code: 'GM', phoneCode: '+220' },
  { name: 'Guinea-Bissau', code: 'GW', phoneCode: '+245' },
  { name: 'Guinea', code: 'GN', phoneCode: '+224' },
  { name: 'Sierra Leone', code: 'SL', phoneCode: '+232' },
  { name: 'Liberia', code: 'LR', phoneCode: '+231' },
  { name: 'Togo', code: 'TG', phoneCode: '+228' },
  { name: 'Benin', code: 'BJ', phoneCode: '+229' },
  { name: 'Mauritania', code: 'MR', phoneCode: '+222' },
  { name: 'Western Sahara', code: 'EH', phoneCode: '+212' },
  { name: 'Angola', code: 'AO', phoneCode: '+244' },
  { name: 'Zambia', code: 'ZM', phoneCode: '+260' },
  { name: 'Zimbabwe', code: 'ZW', phoneCode: '+263' },
  { name: 'Botswana', code: 'BW', phoneCode: '+267' },
  { name: 'Namibia', code: 'NA', phoneCode: '+264' },
  { name: 'Lesotho', code: 'LS', phoneCode: '+266' },
  { name: 'Eswatini', code: 'SZ', phoneCode: '+268' },
  { name: 'Madagascar', code: 'MG', phoneCode: '+261' },
  { name: 'Comoros', code: 'KM', phoneCode: '+269' },
  { name: 'Mauritius', code: 'MU', phoneCode: '+230' },
  { name: 'Seychelles', code: 'SC', phoneCode: '+248' },
  { name: 'Reunion', code: 'RE', phoneCode: '+262' },
  { name: 'Mayotte', code: 'YT', phoneCode: '+262' },
  { name: 'Djibouti', code: 'DJ', phoneCode: '+253' },
  { name: 'Somalia', code: 'SO', phoneCode: '+252' },
  { name: 'Eritrea', code: 'ER', phoneCode: '+291' },
  { name: 'Yemen', code: 'YE', phoneCode: '+967' },
  { name: 'Oman', code: 'OM', phoneCode: '+968' },
  { name: 'United Arab Emirates', code: 'AE', phoneCode: '+971' },
  { name: 'Qatar', code: 'QA', phoneCode: '+974' },
  { name: 'Bahrain', code: 'BH', phoneCode: '+973' },
  { name: 'Kuwait', code: 'KW', phoneCode: '+965' },
  { name: 'Saudi Arabia', code: 'SA', phoneCode: '+966' }
];

const { Title, Text } = Typography;
const { Content } = Layout;
const { Option } = Select;
const { TextArea } = Input;

interface ApplicationFormData {
  personalInfo: {
    // Basic Information
    desiredMoveInDate: string;
    firstName: string;
    lastName: string;
    japaneseName: string;
    dateOfBirth: string;
    age: number;
    maritalStatus: 'single' | 'married' | 'divorced' | 'widowed';
    
    // Contact Information
    phone: string;
    email: string;
    
    // Current Address
    currentAddress: string;
    currentHomeType: 'owned-house' | 'rent-house' | 'rent-apartment' | 'family-rent-apartment';
    currentRent: number;
    howLongAtCurrentAddress: string;
    yearsInJapan: number;
    
    // Reason for Moving
    reasonForMoving: string;
    
    // Insurance
    insuranceType: string;
    otherInsuranceType?: string;
  };
  employmentInfo: {
    occupation: string;
    companyName: string;
    companyPhone: string;
    companyAddress: string;
    industryCategory: string;
    otherIndustryCategory?: string;
    department: string;
    monthlySalary: number;
    yearlySalary: number;
    yearsAtCompany: number;
  };
  emergencyContactJapan: {
    name: string;
    japaneseName: string;
    gender: 'male' | 'female' | 'other';
    dateOfBirth: string;
    address: string;
    relationship: string;
    phone: string;
  };
  emergencyContactHomeCountry: {
    name: string;
    japaneseName: string;
    gender: 'male' | 'female' | 'other';
    dateOfBirth: string;
    address: string;
    relationship: string;
    phone: string;
  };
  documents: {
    residentCard: File[];
    schoolIdCard?: File[];
    passport: File[];
    bankBook: File[];
    salarySheets: File[];
  };
}

const ApplicationFormPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [isViewMode, setIsViewMode] = useState(false);

  const [form] = Form.useForm();
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [selectedApartment, setSelectedApartment] = useState<Apartment | null>(null);
  const [selectedInsuranceType, setSelectedInsuranceType] = useState<string>('');
  const [selectedIndustryCategory, setSelectedIndustryCategory] = useState<string>('');
  const [currentRentDisplay, setCurrentRentDisplay] = useState<string>('');

  const [formData, setFormData] = useState<ApplicationFormData>({
    personalInfo: {
      desiredMoveInDate: '',
      firstName: '',
      lastName: '',
      japaneseName: '',
      dateOfBirth: '',
      age: 0,
      maritalStatus: 'single',
      phone: '',
      email: '',
      currentAddress: '',
      currentHomeType: 'rent-house',
      currentRent: 0,
      howLongAtCurrentAddress: '',
      yearsInJapan: 0,
      reasonForMoving: '',
      insuranceType: '',
      otherInsuranceType: '',
    },
    employmentInfo: {
      occupation: '',
      companyName: '',
      companyPhone: '',
      companyAddress: '',
      industryCategory: '',
      otherIndustryCategory: '',
      department: '',
      monthlySalary: 0,
      yearlySalary: 0,
      yearsAtCompany: 0,
    },
    emergencyContactJapan: {
      name: '',
      japaneseName: '',
      gender: 'male',
      dateOfBirth: '',
      address: '',
      relationship: '',
      phone: '',
    },
    emergencyContactHomeCountry: {
      name: '',
      japaneseName: '',
      gender: 'male',
      dateOfBirth: '',
      address: '',
      relationship: '',
      phone: '',
    },
    documents: {
      residentCard: [],
      schoolIdCard: [],
      passport: [],
      bankBook: [],
      salarySheets: [],
    },
  });

  // Get apartment ID from URL params and check for view mode
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const apartmentId = params.get('apartmentId');
    const mode = params.get('mode');
    
    if (apartmentId) {
      fetchApartmentDetails(apartmentId);
    }
    
    // If in view mode, populate form with stored data
    if (mode === 'view') {
      setIsViewMode(true);
      const storedData = localStorage.getItem('applicationFormData');
      if (storedData) {
        try {
          const applicationData = JSON.parse(storedData);
          populateFormWithData(applicationData);
        } catch (error) {
          console.error('Error parsing stored application data:', error);
        }
      }
    }
  }, [location]);

  // Set initial form values
  useEffect(() => {
    if (form && user) {
      console.log('🔧 Setting initial form values...');
      console.log('🔧 User email:', user.email);
      
      const initialValues = {
        email: user.email || '',
        firstName: '',
        lastName: '',
        desiredMoveInDate: undefined,
        dateOfBirth: undefined,
        age: undefined,
        maritalStatus: undefined,
        phone: '',
        currentAddress: '',
        currentHomeType: undefined,
        currentRent: undefined,
        howLongAtCurrentAddress: '',
        yearsInJapan: undefined,
        reasonForMoving: '',
        insuranceType: undefined,
        otherInsuranceType: '',
        occupation: '',
        companyName: '',
        companyPhone: '',
        companyAddress: '',
        industryCategory: '',
        otherIndustryCategory: '',
        department: '',
        monthlySalary: undefined,
        yearlySalary: undefined,
        yearsAtCompany: undefined
      };
      
      console.log('🔧 Initial values:', initialValues);
      form.setFieldsValue(initialValues);
      
      // Test if the form is working
      setTimeout(() => {
        const testValues = form.getFieldsValue();
        console.log('🔧 Test form values after setFieldsValue:', testValues);
      }, 100);
    }
  }, [form, user]);

  // Update rent display when form value changes
  useEffect(() => {
    const currentRent = form.getFieldValue('currentRent');
    if (currentRent && currentRent > 0) {
      setCurrentRentDisplay(currentRent.toLocaleString('en-US'));
    } else {
      setCurrentRentDisplay('');
    }
  }, [form.getFieldValue('currentRent')]);

  // Listen for form field changes
  const handleFormChange = (changedValues: any, allValues: any) => {
    if (changedValues.currentRent !== undefined) {
      if (changedValues.currentRent && changedValues.currentRent > 0) {
        setCurrentRentDisplay(changedValues.currentRent.toLocaleString('en-US'));
      } else {
        setCurrentRentDisplay('');
      }
    }
  };



  const populateFormWithData = (applicationData: any) => {
    try {
      // Populate personal info
      if (applicationData.personalInfo) {
        const personalInfo = applicationData.personalInfo;
        form.setFieldsValue({
          desiredMoveInDate: personalInfo.desiredMoveInDate ? dayjs(personalInfo.desiredMoveInDate) : undefined,
          firstName: personalInfo.firstName || '',
          lastName: personalInfo.lastName || '',
          japaneseName: personalInfo.japaneseName || '',
          dateOfBirth: personalInfo.dateOfBirth ? dayjs(personalInfo.dateOfBirth) : undefined,
          age: personalInfo.age || 0,
          maritalStatus: personalInfo.maritalStatus || 'single',
          phone: personalInfo.phone || '',
          email: personalInfo.email || '',
          currentAddress: personalInfo.currentAddress || '',
          currentHomeType: personalInfo.currentHomeType || 'rent-house',
          currentRent: personalInfo.currentRent || 0,
          howLongAtCurrentAddress: personalInfo.howLongAtCurrentAddress || '',
          yearsInJapan: personalInfo.yearsInJapan || 0,
          reasonForMoving: personalInfo.reasonForMoving || '',
          insuranceType: personalInfo.insuranceType || '',
          otherInsuranceType: personalInfo.otherInsuranceType || ''
        });
      }

      // Populate employment info
      if (applicationData.employmentInfo) {
        const employmentInfo = applicationData.employmentInfo;
        form.setFieldsValue({
          occupation: employmentInfo.occupation || '',
          companyName: employmentInfo.companyName || '',
          companyPhone: employmentInfo.companyPhone || '',
          companyAddress: employmentInfo.companyAddress || '',
          industryCategory: employmentInfo.industryCategory || '',
          otherIndustryCategory: employmentInfo.otherIndustryCategory || '',
          department: employmentInfo.department || '',
          monthlySalary: employmentInfo.monthlySalary || 0,
          yearlySalary: employmentInfo.yearlySalary || 0,
          yearsAtCompany: employmentInfo.yearsAtCompany || 0
        });
      }

      // Populate emergency contact Japan
      if (applicationData.emergencyContactJapan) {
        const emergencyContactJapan = applicationData.emergencyContactJapan;
        form.setFieldsValue({
          'emergencyContactJapan.name': emergencyContactJapan.name || '',
          'emergencyContactJapan.japaneseName': emergencyContactJapan.japaneseName || '',
          'emergencyContactJapan.gender': emergencyContactJapan.gender || 'male',
          'emergencyContactJapan.dateOfBirth': emergencyContactJapan.dateOfBirth ? dayjs(emergencyContactJapan.dateOfBirth) : undefined,
          'emergencyContactJapan.address': emergencyContactJapan.address || '',
          'emergencyContactJapan.relationship': emergencyContactJapan.relationship || '',
          'emergencyContactJapan.phone': emergencyContactJapan.phone || ''
        });
      }

      // Populate emergency contact home country
      if (applicationData.emergencyContactHomeCountry) {
        const emergencyContactHomeCountry = applicationData.emergencyContactHomeCountry;
        form.setFieldsValue({
          'emergencyContactHomeCountry.name': emergencyContactHomeCountry.name || '',
          'emergencyContactHomeCountry.japaneseName': emergencyContactHomeCountry.japaneseName || '',
          'emergencyContactHomeCountry.gender': emergencyContactHomeCountry.gender || 'male',
          'emergencyContactHomeCountry.dateOfBirth': emergencyContactHomeCountry.dateOfBirth ? dayjs(emergencyContactHomeCountry.dateOfBirth) : undefined,
          'emergencyContactHomeCountry.address': emergencyContactHomeCountry.address || '',
          'emergencyContactHomeCountry.relationship': emergencyContactHomeCountry.relationship || '',
          'emergencyContactHomeCountry.phone': emergencyContactHomeCountry.phone || ''
        });
      }

      console.log('✅ Form populated with application data');
    } catch (error) {
      console.error('Error populating form with data:', error);
    }
  };

  const fetchApartmentDetails = async (apartmentId: string) => {
    try {
      setLoading(true);
      const response = await apartmentService.getApartmentById(apartmentId);
      if (response.success) {
        setSelectedApartment(response.data);
      } else {
        message.error('Failed to load apartment details');
        navigate('/ChatSpot');
      }
    } catch (error) {
      console.error('Error fetching apartment:', error);
      message.error('Failed to load apartment details');
      navigate('/ChatSpot');
    } finally {
      setLoading(false);
    }
  };



  const steps = [
    {
      title: 'Personal Information',
      icon: <UserOutlined />,
      content: 'personalInfo'
    },
    {
      title: 'Employment Details',
      icon: <FileTextOutlined />,
      content: 'employmentInfo'
    },
    {
      title: 'Emergency Contact (Japan)',
      icon: <UserOutlined />,
      content: 'emergencyContactJapan'
    },
    {
      title: 'Emergency Contact (Home Country)',
      icon: <UserOutlined />,
      content: 'emergencyContactHomeCountry'
    },
    {
      title: 'Documents',
      icon: <UploadOutlined />,
      content: 'documents'
    }
  ];

  const handleNext = async () => {
    try {
      const values = await form.validateFields();
      
      // Update form data based on current step
      const stepKey = steps[currentStep].content as keyof ApplicationFormData;
      setFormData(prev => ({
        ...prev,
        [stepKey]: values
      }));

      if (currentStep < steps.length - 1) {
        setCurrentStep(currentStep + 1);
      } else {
        await handleSubmit();
      }
    } catch (error) {
      console.error('Validation failed:', error);
    }
  };

  const handlePrev = () => {
    setCurrentStep(currentStep - 1);
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      
      // Get current step values and merge with accumulated formData across steps
      let formValues;
      try {
        formValues = await form.validateFields();
        console.log('✅ Form validation passed');
        const currentStepKey = steps[currentStep].content as keyof ApplicationFormData;
        const merged = { ...formData, [currentStepKey]: formValues } as ApplicationFormData;
        console.log('📋 Merged form data for submission:', merged);
        
        // Replace formData with merged for subsequent usage
        setFormData(merged);
        
        // Use merged for building payloads
        var allFormValues: any = {
          ...merged.personalInfo,
          ...merged.employmentInfo,
          emergencyContactJapan: merged.emergencyContactJapan,
          emergencyContactHomeCountry: merged.emergencyContactHomeCountry,
          documents: merged.documents,
        };
      } catch (validationError: any) {
        console.error('❌ Form validation failed:', validationError);
        console.log('❌ Validation error details:', validationError.errorFields);
        console.log('❌ Error fields:', validationError.errorFields?.map((field: any) => field.name));
        
        
        message.error('Please fill in all required fields correctly. Check the form for highlighted errors.');
        setLoading(false);
        return;
      }
      
      // Get apartment ID from URL
      const params = new URLSearchParams(location.search);
      const apartmentId = params.get('apartmentId');
      
      if (!apartmentId) {
        message.error('Apartment ID not found. Please try again.');
        setLoading(false);
        return;
      }
      
      // Prepare application data with proper structure
      // Normalize documents to simple metadata arrays
      const rawDocs = allFormValues.documents || {};
      const serialize = (arr: any[]) => Array.isArray(arr) ? arr.map((f: any) => ({
        name: f.name,
        size: f.size,
        type: f.type,
        uid: f.uid,
        status: f.status,
        url: (f.response && (f.response.url || f.response.path)) || f.url || undefined
      })) : [];

      // Normalize nested emergency contact shapes from the form across steps
      const emergencyJapanSrc: any = (formData as any).emergencyContactJapan;
      const emergencyHomeSrc: any = (formData as any).emergencyContactHomeCountry;
      const emergencyContactJapanNormalized: any = emergencyJapanSrc?.emergencyContactJapan || emergencyJapanSrc || allFormValues.emergencyContactJapan || {};
      const emergencyContactHomeNormalized: any = emergencyHomeSrc?.emergencyContactHomeCountry || emergencyHomeSrc || allFormValues.emergencyContactHomeCountry || {};

      const applicationData = {
        apartmentId,
        personalInfo: {
          desiredMoveInDate: allFormValues.desiredMoveInDate?.format?.('YYYY-MM-DD') || allFormValues.desiredMoveInDate || '',
          firstName: allFormValues.firstName || '',
          lastName: allFormValues.lastName || '',
          japaneseName: allFormValues.japaneseName || '',
          japaneseNameKatakana: allFormValues.japaneseNameKatakana || '',
          dateOfBirth: allFormValues.dateOfBirth?.format?.('YYYY-MM-DD') || allFormValues.dateOfBirth || '',
          age: allFormValues.age || 0,
          maritalStatus: allFormValues.maritalStatus || 'single',
          phone: allFormValues.phone || '',
          email: allFormValues.email || 'no-email@seahome.net',
          currentAddress: allFormValues.currentAddress || '',
          currentHomeType: allFormValues.currentHomeType || 'rent-apartment',
          currentRent: allFormValues.currentRent || 0,
          howLongAtCurrentAddress: allFormValues.howLongAtCurrentAddress || '',
          yearsInJapan: allFormValues.yearsInJapan || 0,
          reasonForMoving: allFormValues.reasonForMoving || '',
          insuranceType: allFormValues.insuranceType || 'none',
          otherInsuranceType: allFormValues.otherInsuranceType || ''
        },
        employmentInfo: {
          occupation: allFormValues.occupation || '',
          companyName: allFormValues.companyName || '',
          companyPhone: allFormValues.companyPhone || '',
          companyAddress: allFormValues.companyAddress || '',
          industryCategory: allFormValues.industryCategory || '',
          otherIndustryCategory: allFormValues.otherIndustryCategory || '',
          department: allFormValues.department || '',
          monthlySalary: allFormValues.monthlySalary || 0,
          yearlySalary: allFormValues.yearlySalary || 0,
          yearsAtCompany: allFormValues.yearsAtCompany || 0
        },
        emergencyContactJapan: {
          name: emergencyContactJapanNormalized?.name || '',
          japaneseName: emergencyContactJapanNormalized?.japaneseName || '',
          gender: emergencyContactJapanNormalized?.gender || 'male',
          dateOfBirth: emergencyContactJapanNormalized?.dateOfBirth?.format?.('YYYY-MM-DD') || emergencyContactJapanNormalized?.dateOfBirth || '',
          address: emergencyContactJapanNormalized?.address || '',
          relationship: emergencyContactJapanNormalized?.relationship || '',
          phone: emergencyContactJapanNormalized?.phone || ''
        },
        emergencyContactHomeCountry: {
          name: emergencyContactHomeNormalized?.name || '',
          japaneseName: emergencyContactHomeNormalized?.japaneseName || '',
          gender: emergencyContactHomeNormalized?.gender || 'female',
          dateOfBirth: emergencyContactHomeNormalized?.dateOfBirth?.format?.('YYYY-MM-DD') || emergencyContactHomeNormalized?.dateOfBirth || '',
          address: emergencyContactHomeNormalized?.address || '',
          relationship: emergencyContactHomeNormalized?.relationship || '',
          phone: emergencyContactHomeNormalized?.phone || ''
        },
        documents: {
          residentCard: serialize(rawDocs.residentCard),
          schoolIdCard: serialize(rawDocs.schoolIdCard),
          passport: serialize(rawDocs.passport),
          bankBook: serialize(rawDocs.bankBook),
          salarySheets: serialize(rawDocs.salarySheets)
        }
      };
      
      console.log('Submitting application:', applicationData);
      console.log('Application data personalInfo:', applicationData.personalInfo);
      console.log('Application data employmentInfo:', applicationData.employmentInfo);
      
      // Additional debugging for key fields
      console.log('🔍 Key field values being sent:');
      console.log('First Name:', applicationData.personalInfo.firstName);
      console.log('Last Name:', applicationData.personalInfo.lastName);
      console.log('Email:', applicationData.personalInfo.email);
      console.log('Phone:', applicationData.personalInfo.phone);
      console.log('Occupation:', applicationData.employmentInfo.occupation);
      console.log('Company Name:', applicationData.employmentInfo.companyName);
      console.log('Current Address:', applicationData.personalInfo.currentAddress);
      console.log('Years in Japan:', applicationData.personalInfo.yearsInJapan);
      console.log('Emergency Contact Japan Name:', applicationData.emergencyContactJapan.name);
      console.log('Emergency Contact Home Country Name:', applicationData.emergencyContactHomeCountry.name);
      
      // Transform data to match new apartment application model
      console.log('🔍 Debugging applicant name extraction:');
      console.log('allFormValues.firstName:', allFormValues.firstName);
      console.log('allFormValues.lastName:', allFormValues.lastName);
      console.log('formValues.firstName:', formValues.firstName);
      console.log('formValues.lastName:', formValues.lastName);
      
      // Try multiple sources for the name
      const firstName = allFormValues.firstName || formValues.firstName || '';
      const lastName = allFormValues.lastName || formValues.lastName || '';
      const fullName = `${firstName} ${lastName}`.trim();
      
      console.log('🔍 Extracted names:');
      console.log('firstName:', firstName);
      console.log('lastName:', lastName);
      console.log('fullName:', fullName);
      
      const transformedData = {
        // Personal Information
        applicantName: fullName || 'Anonymous',
        email: allFormValues.email || formValues.email || 'no-email@seahome.net',
        phone: allFormValues.phone || formValues.phone || 'Not provided',
        dateOfBirth: allFormValues.dateOfBirth?.format?.('YYYY-MM-DD') || allFormValues.dateOfBirth || '1990-01-01',
        nationality: allFormValues.nationality || 'Unknown',
        passportNumber: allFormValues.passportNumber || '',
        
        // Visa and Legal Status
        visaType: allFormValues.visaType || 'other',
        visaExpiryDate: allFormValues.visaExpiryDate?.format?.('YYYY-MM-DD') || allFormValues.visaExpiryDate,
        visaNumber: allFormValues.visaNumber || '',
        hasJapaneseGuarantor: allFormValues.hasJapaneseGuarantor || false,
        guarantorInfo: allFormValues.hasJapaneseGuarantor ? {
          name: allFormValues.guarantorName || '',
          relationship: allFormValues.guarantorRelationship || '',
          phone: allFormValues.guarantorPhone || '',
          address: allFormValues.guarantorAddress || ''
        } : undefined,
        
        // Employment Information
        employmentStatus: allFormValues.employmentStatus || 'other',
        companyName: allFormValues.companyName || '',
        jobTitle: allFormValues.occupation || '',
        workAddress: allFormValues.companyAddress || '',
        monthlyIncome: Number(allFormValues.monthlyIncome) || 0,
        employmentPeriod: allFormValues.employmentPeriod || '',
        
        // Emergency Contact
        emergencyContact: {
          name: allFormValues.emergencyContactJapan?.name || allFormValues.emergencyContactHomeCountry?.name || 'Emergency Contact',
          relationship: allFormValues.emergencyContactJapan?.relationship || allFormValues.emergencyContactHomeCountry?.relationship || 'Friend',
          phone: allFormValues.emergencyContactJapan?.phone || allFormValues.emergencyContactHomeCountry?.phone || 'Not provided',
          address: allFormValues.emergencyContactJapan?.address || allFormValues.emergencyContactHomeCountry?.address || 'Not provided'
        },
        
        // Housing Preferences
        preferredLocation: allFormValues.preferredLocation ? [allFormValues.preferredLocation] : ['Tokyo'],
        budgetRange: {
          min: Number(allFormValues.budgetMin) || 50000,
          max: Number(allFormValues.budgetMax) || 200000
        },
        moveInDate: allFormValues.desiredMoveInDate?.format?.('YYYY-MM-DD') || allFormValues.desiredMoveInDate || dayjs().add(1, 'month').format('YYYY-MM-DD'),
        leaseDuration: allFormValues.leaseDuration || '1_year',
        roomType: allFormValues.roomType || '1K',
        petFriendly: allFormValues.petFriendly || false,
        furnished: allFormValues.furnished || false,
        
        // Additional Information
        additionalRequests: allFormValues.additionalRequests || allFormValues.reasonForMoving || '',
        previousRentalHistory: allFormValues.previousRentalHistory || allFormValues.howLongAtCurrentAddress || '',
        numberOfOccupants: Number(allFormValues.numberOfOccupants) || 1,
        hasChildren: allFormValues.hasChildren || false,
        smokingStatus: allFormValues.smokingStatus || 'non-smoker',
        
        // Documents (placeholder - actual file uploads would need separate handling)
        documents: {
          identityDocument: allFormValues.identityDocument || '',
          visaDocument: allFormValues.visaDocument || '',
          incomeProof: allFormValues.incomeProof || '',
          employmentCertificate: allFormValues.employmentCertificate || '',
          bankStatement: allFormValues.bankStatement || '',
          guarantorDocument: allFormValues.guarantorDocument || ''
        },
        
        // System Information
        referralSource: 'application-form',
        apartmentId: apartmentId
      };

      // Submit application using BOTH the old service (for compatibility) AND new service
      // Ensure token exists and is valid
      const token = localStorage.getItem('seahome_token');
      console.log('🔍 Token check:', { token: token ? `${token.substring(0, 20)}...` : 'null' });
      if (!token) {
        message.error('Please log in to submit the application.');
        setLoading(false);
        return;
      }

      // Note: We'll handle token validation in the error handling below
      // This approach is more efficient as it only validates when needed
      
      console.log('🔍 Submitting to /api/apartment-applications with payload:', applicationData);
      const result = await apartmentApplicationService.submitApplication(applicationData);
      console.log('🔍 New service result:', result);
      
      if (result.success) {
        const applicationId = result.data?._id || result.data?.applicationId;
        if (applicationId) {
          message.success(`Application submitted successfully! Your application ID is: ${applicationId}`);
          console.log('Application ID:', applicationId);
        } else {
          message.success('Application submitted successfully!');
        }
        navigate('/ChatSpot');
      } else {
        console.error('Application submission failed:', result);
        message.error(result.message || 'Failed to submit application. Please try again.');
      }
    } catch (error: any) {
      console.error('❌ Error submitting application:', error);
      console.error('❌ Error response:', error.response);
      console.error('❌ Error data:', error.response?.data);
      
      if (error.response?.status === 401) {
        console.log('❌ 401 Unauthorized - Token is invalid or expired');
        console.log('🔄 Clearing auth data and redirecting to login...');
        message.error('Your session has expired. Please log in again.');
        // Clear auth data and redirect to login
        localStorage.removeItem('seahome_token');
        localStorage.removeItem('seahome_user');
        console.log('🔄 Redirecting to login page...');
        navigate('/login');
      } else if (error.response?.data?.message) {
        message.error(error.response.data.message);
      } else if (error.response?.data?.errors) {
        message.error(`Validation errors: ${error.response.data.errors.join(', ')}`);
      } else if (error.response?.status === 500) {
        message.error('Server error occurred. Please try again later.');
      } else if (error.response?.status === 400) {
        message.error('Please check your form data and try again.');
      } else {
        message.error('Failed to submit application. Please check your connection and try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const renderPersonalInfo = () => {

    return (
      <div>
        <Title level={4}>Personal Information</Title>
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="desiredMoveInDate"
              label="Desired Move-In Date"
            rules={[{ required: true, message: 'Please select desired move-in date' }]}
            >
              <DatePicker style={{ width: '100%' }} placeholder="Select desired move-in date" />
            </Form.Item>
            <Text type="secondary" style={{ fontSize: '12px', marginTop: '-8px', marginBottom: '16px' }}>
              Note: Application process will take two to three weeks
            </Text>
          </Col>
          <Col span={12}>
            <Form.Item
              name="firstName"
              label="First Name"
            rules={[{ required: true, message: 'Please enter your first name' }]}
            >
              <Input 
                placeholder="Enter your first name" 
                disabled={isViewMode}
                onChange={(e) => {
                  console.log('firstName onChange:', e.target.value);
                  console.log('isViewMode in onChange:', isViewMode);
                }}
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="lastName"
              label="Last Name"
            rules={[{ required: true, message: 'Please enter your last name' }]}
            >
              <Input 
                placeholder="Enter your last name" 
                disabled={isViewMode}
                onChange={(e) => {
                  console.log('lastName onChange:', e.target.value);
                  console.log('isViewMode in onChange:', isViewMode);
                }}
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="japaneseName"
              label="Japanese Name (if applicable)"
            >
              <Input placeholder="Enter your Japanese name" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="japaneseNameKatakana"
              label="Japanese Name in Katakana"
            >
              <Input placeholder="Enter your Japanese name in Katakana" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="dateOfBirth"
              label="Date of Birth"
            rules={[{ required: true, message: 'Please select date of birth' }]}
            >
              <DatePicker 
                style={{ width: '100%' }} 
                placeholder="Select date of birth"
                onChange={(date: Dayjs | null) => {
                  if (date) {
                    const today = new Date();
                    const birthDate = date.toDate();
                    let age = today.getFullYear() - birthDate.getFullYear();
                    const monthDiff = today.getMonth() - birthDate.getMonth();
                    
                    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
                      age--;
                    }
                    
                    form.setFieldsValue({ age: age });
                  }
                }}
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="age"
              label="Age"
            rules={[{ required: true, message: 'Age is required' }]}
            >
              <Input type="number" placeholder="Age will be calculated automatically" disabled />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="maritalStatus"
              label="Marital Status"
            rules={[{ required: true, message: 'Please select marital status' }]}
            >
              <Select placeholder="Select marital status">
                <Option value="single">Single</Option>
                <Option value="married">Married</Option>
                <Option value="divorced">Divorced</Option>
                <Option value="widowed">Widowed</Option>
              </Select>
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="email"
              label="Email Address"
              rules={[
                { required: true, message: 'Please enter your email' },
                { type: 'email', message: 'Please enter a valid email' }
              ]}
            >
              <Input 
                placeholder="Enter your email address" 
                onChange={(e) => {
                  console.log('email onChange:', e.target.value);
                }}
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="phone"
              label="Phone Number"
              rules={[{ required: true, message: 'Please enter your phone number' }]}
            >
              <Input placeholder="Enter your phone number" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="currentAddress"
              label="Current Address"
            rules={[{ required: true, message: 'Please enter your current address' }]}
            >
              <TextArea rows={3} placeholder="Enter your complete current address" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="currentHomeType"
              label="Current Home Type"
            rules={[{ required: true, message: 'Please select your current home type' }]}
            >
              <Select placeholder="Select current home type">
                <Option value="owned-house">Owned House</Option>
                <Option value="rent-house">Rent House</Option>
                <Option value="rent-apartment">Rent Apartment</Option>
                <Option value="family-rent-apartment">Family Rent Apartment</Option>
              </Select>
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="currentRent"
              label="Current Monthly Rent (¥)"
              rules={[
                { required: true, message: 'Please enter your current monthly rent' },
                { type: 'number', min: 0, message: 'Rent must be a positive number' },
                { 
                  validator: (_, value) => {
                    if (value && value > 1000000) {
                      return Promise.reject(new Error('Rent amount seems too high. Please verify.'));
                    }
                    return Promise.resolve();
                  }
                }
              ]}
            >
              <Input 
                type="text" 
                placeholder="Enter current monthly rent (e.g., 80,000)" 
                addonBefore="¥"
                style={{ width: '100%' }}
                value={currentRentDisplay}
                onChange={(e) => {
                  // Remove all non-digit characters
                  const rawValue = e.target.value.replace(/[^\d]/g, '');
                  
                  if (rawValue) {
                    const numericValue = parseInt(rawValue);
                    // Update form with numeric value
                    form.setFieldsValue({ currentRent: numericValue });
                    // Update display with formatted value
                    setCurrentRentDisplay(numericValue.toLocaleString('en-US'));
                  } else {
                    // Clear form value if empty
                    form.setFieldsValue({ currentRent: undefined });
                    setCurrentRentDisplay('');
                  }
                }}
                onBlur={(e) => {
                  // Ensure proper formatting when leaving field
                  const rawValue = e.target.value.replace(/[^\d]/g, '');
                  if (rawValue) {
                    const numericValue = parseInt(rawValue);
                    form.setFieldsValue({ currentRent: numericValue });
                    setCurrentRentDisplay(numericValue.toLocaleString('en-US'));
                  }
                }}
                onFocus={(e) => {
                  // Show raw number when focusing for easier editing
                  const rawValue = e.target.value.replace(/[^\d]/g, '');
                  if (rawValue) {
                    setCurrentRentDisplay(rawValue);
                  }
                }}
              />
            </Form.Item>
            <Text type="secondary" style={{ fontSize: '12px', marginTop: '-8px', marginBottom: '16px' }}>
              Enter your current monthly rent amount in Japanese Yen
            </Text>
          </Col>
          <Col span={12}>
            <Form.Item
              name="howLongAtCurrentAddress"
              label="How long have you lived at this address?"
            rules={[{ required: true, message: 'Please enter how long you have lived at this address' }]}
            >
              <Input placeholder="e.g., 2 years, 6 months" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="yearsInJapan"
              label="How many years have you lived in Japan?"
            rules={[{ required: true, message: 'Please enter how many years you have lived in Japan' }]}
            >
              <Input type="number" placeholder="Enter years in Japan" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="reasonForMoving"
              label="Reason for Moving"
            rules={[{ required: true, message: 'Please enter your reason for moving' }]}
            >
              <TextArea rows={3} placeholder="Enter your reason for moving" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="insuranceType"
              label={t('applicationForm.typeOfInsurance')}
            rules={[{ required: true, message: t('applicationForm.pleaseSelectInsuranceType') }]}
            >
              <Select 
                placeholder={t('applicationForm.selectInsuranceType')}
                onChange={(value) => setSelectedInsuranceType(value)}
              >
                <Option value="shakaiHoken">{t('applicationForm.insuranceTypes.shakaiHoken')}</Option>
                <Option value="kenkoHoken">{t('applicationForm.insuranceTypes.kenkoHoken')}</Option>
                <Option value="koseiNenkinHoken">{t('applicationForm.insuranceTypes.koseiNenkinHoken')}</Option>
                <Option value="koyoHoken">{t('applicationForm.insuranceTypes.koyoHoken')}</Option>
                <Option value="rosaiHoken">{t('applicationForm.insuranceTypes.rosaiHoken')}</Option>
                <Option value="kokuminHoken">{t('applicationForm.insuranceTypes.kokuminHoken')}</Option>
                <Option value="other">{t('applicationForm.insuranceTypes.other')}</Option>
              </Select>
            </Form.Item>
          </Col>
          {selectedInsuranceType === 'other' && (
            <Col span={12}>
              <Form.Item
                name="otherInsuranceType"
                label={t('applicationForm.specifyInsuranceType')}
              >
                <Input placeholder={t('applicationForm.enterInsuranceType')} />
              </Form.Item>
            </Col>
          )}
        </Row>
      </div>
    );
  };

  const renderEmploymentInfo = () => (
    <div>
      <Title level={4}>Employment Information</Title>
      <Row gutter={16}>
        <Col span={12}>
                      <Form.Item
              name="occupation"
              label="Occupation"
            >
            <Input placeholder="Enter your occupation" />
          </Form.Item>
        </Col>
        <Col span={12}>
                      <Form.Item
              name="companyName"
              label="Company Name"
            >
            <Input placeholder="Enter your company name" />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            name="companyPhone"
            label="Company Phone Number"
          >
            <Input placeholder="Enter company phone number" />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            name="companyAddress"
            label="Company Address"
          >
            <TextArea rows={2} placeholder="Enter company address" />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            name="industryCategory"
            label="Industry Category"
          >
            <Select 
              placeholder="Select industry category"
              onChange={(value) => setSelectedIndustryCategory(value)}
            >
              <Option value="IT">Information Technology</Option>
              <Option value="Finance">Finance</Option>
              <Option value="Manufacturing">Manufacturing</Option>
              <Option value="Education">Education</Option>
              <Option value="Healthcare">Healthcare</Option>
              <Option value="Retail">Retail</Option>
              <Option value="Transport">Transport</Option>
              <Option value="Bento">Bento</Option>
              <Option value="Others">Others</Option>
            </Select>
          </Form.Item>
        </Col>
        {selectedIndustryCategory === 'Others' && (
          <Col span={12}>
                          <Form.Item
                name="otherIndustryCategory"
                label="Specify Industry Category"
              >
              <Input placeholder="Enter your industry category" />
            </Form.Item>
          </Col>
        )}
        <Col span={12}>
          <Form.Item
            name="department"
            label="Department"
          >
            <Input placeholder="Enter your department" />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            name="monthlySalary"
            label="Monthly Salary (¥)"
            rules={[{ required: false, message: 'Please enter your monthly salary' }]}
          >
            <Input type="number" placeholder="Enter monthly salary" />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            name="yearlySalary"
            label="Yearly Salary (¥)"
            rules={[{ required: false, message: 'Please enter your yearly salary' }]}
          >
            <Input type="number" placeholder="Enter yearly salary" />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            name="yearsAtCompany"
            label="How many years have you worked at this company?"
            rules={[{ required: false, message: 'Please enter how many years you have worked at this company' }]}
          >
            <Input type="number" placeholder="Enter years at company" />
          </Form.Item>
        </Col>
      </Row>
    </div>
  );

  const renderEmergencyContactJapan = () => (
    <div>
      <Title level={4}>Emergency Contact in Japan</Title>
      <Row gutter={16}>
        <Col span={8}>
          <Form.Item
            name={['emergencyContactJapan', 'name']}
            label="Emergency Contact Name"
          >
            <Input placeholder="Enter contact name" />
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item
            name={['emergencyContactJapan', 'japaneseName']}
            label="Japanese Name (if applicable)"
          >
            <Input placeholder="Enter Japanese name" />
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item
            name={['emergencyContactJapan', 'gender']}
            label="Gender"
          >
            <Select placeholder="Select gender">
              <Option value="male">Male</Option>
              <Option value="female">Female</Option>
              <Option value="other">Other</Option>
            </Select>
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item
            name={['emergencyContactJapan', 'dateOfBirth']}
            label="Date of Birth"
            rules={[{ required: false, message: 'Please select date of birth' }]}
          >
            <DatePicker style={{ width: '100%' }} placeholder="Select date of birth" />
          </Form.Item>
        </Col>
        <Col span={16}>
          <Form.Item
            name={['emergencyContactJapan', 'address']}
            label="Address"
          >
            <TextArea rows={2} placeholder="Enter address" />
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item
            name={['emergencyContactJapan', 'relationship']}
            label="Relationship"
          >
            <Input placeholder="e.g., Spouse, Parent, Friend" />
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item
            name={['emergencyContactJapan', 'phone']}
            label="Phone Number"
          >
            <Input placeholder="Enter phone number" />
          </Form.Item>
        </Col>
      </Row>
    </div>
  );

  const renderEmergencyContactHomeCountry = () => (
    <div>
      <Title level={4}>Emergency Contact in Home Country</Title>
      <Row gutter={16}>
        <Col span={8}>
          <Form.Item
            name={['emergencyContactHomeCountry', 'name']}
            label="Emergency Contact Name"
          >
            <Input placeholder="Enter contact name" />
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item
            name={['emergencyContactHomeCountry', 'japaneseName']}
            label="Japanese Name (if applicable)"
          >
            <Input placeholder="Enter Japanese name" />
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item
            name={['emergencyContactHomeCountry', 'gender']}
            label="Gender"
          >
            <Select placeholder="Select gender">
              <Option value="male">Male</Option>
              <Option value="female">Female</Option>
              <Option value="other">Other</Option>
            </Select>
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item
            name={['emergencyContactHomeCountry', 'dateOfBirth']}
            label="Date of Birth"
            rules={[{ required: false, message: 'Please select date of birth' }]}
          >
            <DatePicker style={{ width: '100%' }} placeholder="Select date of birth" />
          </Form.Item>
        </Col>
        <Col span={16}>
          <Form.Item
            name={['emergencyContactHomeCountry', 'address']}
            label="Address"
          >
            <TextArea rows={2} placeholder="Enter address" />
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item
            name={['emergencyContactHomeCountry', 'relationship']}
            label="Relationship"
          >
            <Input placeholder="e.g., Spouse, Parent, Friend" />
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item
            name={['emergencyContactHomeCountry', 'phone']}
            label="Phone Number"
          >
            <Input placeholder="Enter phone number" />
          </Form.Item>
        </Col>
      </Row>
    </div>
  );

  const renderDocuments = () => {
    const documents = form.getFieldValue('documents') || {};
    
    return (
      <div>
        <Title level={4}>Required Documents</Title>
        
        {/* Upload Section */}
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name={['documents', 'residentCard']}
              label="Resident Card (Copy)"
              rules={[{ required: false, message: 'Please upload your resident card copy' }]}
            >
              <Upload
                multiple
                beforeUpload={() => false}
                accept=".pdf,.jpg,.jpeg,.png"
                fileList={documents.residentCard || []}
                onChange={(info) => {
                  form.setFieldsValue({
                    documents: {
                      ...form.getFieldValue('documents'),
                      residentCard: info.fileList
                    }
                  });
                }}
                onRemove={(file) => {
                  const currentFiles = documents.residentCard || [];
                  const updatedFiles = currentFiles.filter((f: any) => f.uid !== file.uid);
                  form.setFieldsValue({
                    documents: {
                      ...form.getFieldValue('documents'),
                      residentCard: updatedFiles
                    }
                  });
                }}
              >
                <Button icon={<UploadOutlined />}>Upload Resident Card</Button>
              </Upload>
              <Text type="secondary">Copy of your resident card (e.g., Alien Registration Card)</Text>
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name={['documents', 'schoolIdCard']}
              label="School ID Card (if applicable)"
            >
              <Upload
                multiple
                beforeUpload={() => false}
                accept=".pdf,.jpg,.jpeg,.png"
                fileList={documents.schoolIdCard || []}
                onChange={(info) => {
                  form.setFieldsValue({
                    documents: {
                      ...form.getFieldValue('documents'),
                      schoolIdCard: info.fileList
                    }
                  });
                }}
                onRemove={(file) => {
                  const currentFiles = documents.schoolIdCard || [];
                  const updatedFiles = currentFiles.filter((f: any) => f.uid !== file.uid);
                  form.setFieldsValue({
                    documents: {
                      ...form.getFieldValue('documents'),
                      schoolIdCard: updatedFiles
                    }
                  });
                }}
              >
                <Button icon={<UploadOutlined />}>Upload School ID Card</Button>
              </Upload>
              <Text type="secondary">Copy of your school ID card (if you are a student)</Text>
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name={['documents', 'passport']}
              label="Passport (Copy)"
              rules={[{ required: false, message: 'Please upload your passport copy' }]}
            >
              <Upload
                multiple
                beforeUpload={() => false}
                accept=".pdf,.jpg,.jpeg,.png"
                fileList={documents.passport || []}
                onChange={(info) => {
                  form.setFieldsValue({
                    documents: {
                      ...form.getFieldValue('documents'),
                      passport: info.fileList
                    }
                  });
                }}
                onRemove={(file) => {
                  const currentFiles = documents.passport || [];
                  const updatedFiles = currentFiles.filter((f: any) => f.uid !== file.uid);
                  form.setFieldsValue({
                    documents: {
                      ...form.getFieldValue('documents'),
                      passport: updatedFiles
                    }
                  });
                }}
              >
                <Button icon={<UploadOutlined />}>Upload Passport</Button>
              </Upload>
              <Text type="secondary">Copy of your passport (pages 1-4 and 5-8)</Text>
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name={['documents', 'bankBook']}
              label="Bank Book (Last 3 Months)"
              rules={[{ required: false, message: 'Please upload your bank book' }]}
            >
              <Upload
                multiple
                beforeUpload={() => false}
                accept=".pdf,.jpg,.jpeg,.png"
                fileList={documents.bankBook || []}
                onChange={(info) => {
                  form.setFieldsValue({
                    documents: {
                      ...form.getFieldValue('documents'),
                      bankBook: info.fileList
                    }
                  });
                }}
                onRemove={(file) => {
                  const currentFiles = documents.bankBook || [];
                  const updatedFiles = currentFiles.filter((f: any) => f.uid !== file.uid);
                  form.setFieldsValue({
                    documents: {
                      ...form.getFieldValue('documents'),
                      bankBook: updatedFiles
                    }
                  });
                }}
              >
                <Button icon={<UploadOutlined />}>Upload Bank Book</Button>
              </Upload>
              <Text type="secondary">Last 3 months of bank statements or bank book</Text>
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name={['documents', 'salarySheets']}
              label="Salary Sheets (Last 3 Months)"
              rules={[{ required: false, message: 'Please upload your salary sheets' }]}
            >
              <Upload
                multiple
                beforeUpload={() => false}
                accept=".pdf,.jpg,.jpeg,.png"
                fileList={documents.salarySheets || []}
                onChange={(info) => {
                  form.setFieldsValue({
                    documents: {
                      ...form.getFieldValue('documents'),
                      salarySheets: info.fileList
                    }
                  });
                }}
                onRemove={(file) => {
                  const currentFiles = documents.salarySheets || [];
                  const updatedFiles = currentFiles.filter((f: any) => f.uid !== file.uid);
                  form.setFieldsValue({
                    documents: {
                      ...form.getFieldValue('documents'),
                      salarySheets: updatedFiles
                    }
                  });
                }}
              >
                <Button icon={<UploadOutlined />}>Upload Salary Sheets</Button>
              </Upload>
              <Text type="secondary">Last 3 months of salary sheets or employment letter</Text>
            </Form.Item>
          </Col>
        </Row>

        {/* Uploaded Documents Summary */}
        <div style={{ marginTop: 32 }}>
          <Title level={5} style={{ marginBottom: 16, color: '#52c41a' }}>
            📄 Uploaded Documents Summary
          </Title>
          <Row gutter={16}>
            <Col span={8}>
              <Card size="small" style={{ backgroundColor: documents.residentCard?.length > 0 ? '#f6ffed' : '#fff2f0' }}>
                <div style={{ textAlign: 'center' }}>
                  <Text strong>Resident Card</Text>
                  <br />
                  <Tag color={documents.residentCard?.length > 0 ? 'green' : 'red'}>
                    {documents.residentCard?.length > 0 ? `${documents.residentCard.length} file(s)` : 'Not uploaded'}
                  </Tag>
                </div>
              </Card>
            </Col>
            <Col span={8}>
              <Card size="small" style={{ backgroundColor: documents.schoolIdCard?.length > 0 ? '#f6ffed' : '#fff7e6' }}>
                <div style={{ textAlign: 'center' }}>
                  <Text strong>School ID Card</Text>
                  <br />
                  <Tag color={documents.schoolIdCard?.length > 0 ? 'green' : 'orange'}>
                    {documents.schoolIdCard?.length > 0 ? `${documents.schoolIdCard.length} file(s)` : 'Optional'}
                  </Tag>
                </div>
              </Card>
            </Col>
            <Col span={8}>
              <Card size="small" style={{ backgroundColor: documents.passport?.length > 0 ? '#f6ffed' : '#fff2f0' }}>
                <div style={{ textAlign: 'center' }}>
                  <Text strong>Passport</Text>
                  <br />
                  <Tag color={documents.passport?.length > 0 ? 'green' : 'red'}>
                    {documents.passport?.length > 0 ? `${documents.passport.length} file(s)` : 'Not uploaded'}
                  </Tag>
                </div>
              </Card>
            </Col>
            <Col span={8}>
              <Card size="small" style={{ backgroundColor: documents.bankBook?.length > 0 ? '#f6ffed' : '#fff2f0' }}>
                <div style={{ textAlign: 'center' }}>
                  <Text strong>Bank Book</Text>
                  <br />
                  <Tag color={documents.bankBook?.length > 0 ? 'green' : 'red'}>
                    {documents.bankBook?.length > 0 ? `${documents.bankBook.length} file(s)` : 'Not uploaded'}
                  </Tag>
                </div>
              </Card>
            </Col>
            <Col span={8}>
              <Card size="small" style={{ backgroundColor: documents.salarySheets?.length > 0 ? '#f6ffed' : '#fff2f0' }}>
                <div style={{ textAlign: 'center' }}>
                  <Text strong>Salary Sheets</Text>
                  <br />
                  <Tag color={documents.salarySheets?.length > 0 ? 'green' : 'red'}>
                    {documents.salarySheets?.length > 0 ? `${documents.salarySheets.length} file(s)` : 'Not uploaded'}
                  </Tag>
                </div>
              </Card>
            </Col>
          </Row>
        </div>

        {/* Document Details */}
        {Object.keys(documents).some(key => Array.isArray(documents[key]) && documents[key].length > 0) && (
          <div style={{ marginTop: 24 }}>
            <Title level={5} style={{ marginBottom: 16, color: '#1890ff' }}>
              📋 Document Details
            </Title>
            <Row gutter={16}>
              {Object.entries(documents).map(([docType, files]) => {
                if (!Array.isArray(files) || files.length === 0) return null;
                
                return (
                  <Col span={24} key={docType} style={{ marginBottom: 16 }}>
                    <Card size="small" title={docType.charAt(0).toUpperCase() + docType.slice(1).replace(/([A-Z])/g, ' $1')}>
                      <List
                        size="small"
                        dataSource={files}
                        renderItem={(file: any) => (
                          <List.Item>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                              <div>
                                <Text strong>{file.name}</Text>
                                <br />
                                <Text type="secondary">
                                  Size: {(file.size / 1024 / 1024).toFixed(2)} MB • Type: {file.type || 'Unknown'}
                                </Text>
                              </div>
                              <Tag color="blue">{file.status}</Tag>
                            </div>
                          </List.Item>
                        )}
                      />
                    </Card>
                  </Col>
                );
              })}
            </Row>
          </div>
        )}
      </div>
    );
  };

  const renderStepContent = () => {
    const stepKey = steps[currentStep].content;
    
    switch (stepKey) {
      case 'personalInfo':
        return renderPersonalInfo();
      case 'employmentInfo':
        return renderEmploymentInfo();
      case 'emergencyContactJapan':
        return renderEmergencyContactJapan();
      case 'emergencyContactHomeCountry':
        return renderEmergencyContactHomeCountry();
      case 'documents':
        return renderDocuments();
      default:
        return null;
    }
  };

  if (loading && !selectedApartment) {
    return (
      <Layout style={{ minHeight: '100vh', paddingTop: 64 }}>
        <Content style={{ padding: '50px', textAlign: 'center' }}>
          <Spin size="large" />
          <Text style={{ marginTop: 16, display: 'block' }}>Loading apartment details...</Text>
        </Content>
      </Layout>
    );
  }

  return (
    <Layout style={{ minHeight: '100vh', paddingTop: 64 }}>
      <Content style={{ padding: '24px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          {/* Header */}
          <div style={{ marginBottom: 24 }}>
            <Button 
              icon={<ArrowLeftOutlined />} 
              onClick={() => navigate('/ChatSpot')}
              style={{ marginBottom: 16 }}
            >
              Back to ChatSpot
            </Button>
            
            {selectedApartment && (
              <Card style={{ marginBottom: 24 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <Title level={4} style={{ margin: 0 }}>
                      Application for: {selectedApartment?.title || 'Unknown Property'}
                    </Title>
                    <Text type="secondary">{selectedApartment?.location || 'Location TBD'}</Text>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <Text strong style={{ color: '#1890ff', fontSize: 18 }}>
                      ¥{(selectedApartment?.rent || 0).toLocaleString()}/month
                    </Text>
                    <br />
                    <Text type="secondary">{selectedApartment?.layout || 'Layout TBD'} • {selectedApartment?.area || 0}㎡</Text>
                  </div>
                </div>
              </Card>
            )}
          </div>

          {/* Progress */}
          <div style={{ marginBottom: 24 }}>
            <Progress 
              percent={((currentStep + 1) / steps.length) * 100} 
              status="active"
              strokeColor="#1890ff"
            />
          </div>

          {/* Steps */}
          <Card>
            <Steps current={currentStep} style={{ marginBottom: 32 }}>
              {steps.map((step, index) => (
                <Steps.Step
                  key={index}
                  title={step.title}
                  icon={step.icon}
                />
              ))}
            </Steps>

            {/* Form */}
            <Form
              form={form}
              layout="vertical"
              onValuesChange={handleFormChange}
              onFinish={currentStep === steps.length - 1 ? handleSubmit : handleNext}
            >
              {renderStepContent()}

              {/* Navigation Buttons */}
              <div style={{ marginTop: 24, textAlign: 'right' }}>
                <Space>
                                <Button 
                onClick={() => {
                  const values = form.getFieldsValue();
                  console.log('🔍 Manual form check:', values);
                  console.log('🔍 Form field names:', Object.keys(values));
                  console.log('🔍 firstName from manual check:', values.firstName);
                  console.log('🔍 lastName from manual check:', values.lastName);
                  console.log('🔍 email from manual check:', values.email);
                }}
                style={{ marginRight: 8 }}
              >
                Debug Form
              </Button>
                  {currentStep > 0 && (
                    <Button onClick={handlePrev}>
                      Previous
                    </Button>
                  )}
                  <Button 
                    type="primary" 
                    onClick={handleNext}
                    loading={loading}
                    disabled={isViewMode}
                  >
                    {isViewMode ? 'View Mode' : (currentStep === steps.length - 1 ? 'Submit Application' : 'Next')}
                  </Button>
                </Space>
              </div>
            </Form>
          </Card>

          {/* Information Alert */}
          <Alert
            message="Application Information"
            description="Please ensure all information provided is accurate and complete. Incomplete applications may delay the approval process. All required documents must be uploaded before submission."
            type="info"
            showIcon
            style={{ marginTop: 24 }}
          />
        </div>
      </Content>
    </Layout>
  );
};

export default ApplicationFormPage; 