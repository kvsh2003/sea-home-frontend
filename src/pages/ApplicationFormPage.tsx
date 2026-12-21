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
  List,
  Modal
} from 'antd';
import {
  UserOutlined,
  FileTextOutlined,
  UploadOutlined,
  ArrowLeftOutlined,
  EyeOutlined
} from '@ant-design/icons';
import type { Dayjs } from 'dayjs';
import dayjs from 'dayjs';

import apartmentService, { Apartment } from '../services/apartmentService';
import { useAuth } from '../contexts/AuthContext';
import applicationService from '../services/applicationService';
import { apartmentApplicationService, apartmentApplicationAdminService } from '../services/apartmentApplicationService';
import companyCustomerService, { CompanyCustomerOption } from '../services/companyCustomerService';
import frontendMailService from '../services/frontendMailService';
import { getUserDashboardUrl } from '../utils/userUtils';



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
    japaneseNameKatakana: string;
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
  const urlSearchParams = new URLSearchParams(location.search);
  const forUserId = urlSearchParams.get('forUserId') || '';
  const editApplicationId = urlSearchParams.get('editApplicationId') || '';
  const returnTo = urlSearchParams.get('returnTo') || '';
  const isCompanyProxyMode = (user?.role === 'company' || (user?.role as string) === 'company_agent') && Boolean(forUserId || editApplicationId);
  const [targetUserInfo, setTargetUserInfo] = useState<CompanyCustomerOption | null>(null);
  const [selectedUnitNumber, setSelectedUnitNumber] = useState<string>(
    () => new URLSearchParams(window.location.search).get('unit') || new URLSearchParams(window.location.search).get('unitNumber') || ''
  );
  const selectedUnitRef = React.useRef<string>(selectedUnitNumber);
  selectedUnitRef.current = selectedUnitNumber;
  const updateSelectedUnit = (val: string) => {
    const clean = String(val || '').trim();
    selectedUnitRef.current = clean;
    setSelectedUnitNumber(clean);
  };

  // Sync selected unit when apartment loads
  useEffect(() => {
    const unitsArr: any[] = Array.isArray((selectedApartment as any)?.units) ? (selectedApartment as any).units : [];
    if (unitsArr.length === 0) return;
    const matched = unitsArr.find(
      (u) => String(u.unitNumber).trim() === String(selectedUnitRef.current).trim() && u.status !== 'sold' && u.status !== 'rented'
    );
    if (matched) return;
    const firstAvailable = unitsArr.find((u) => u.status !== 'sold' && u.status !== 'rented') || unitsArr[0];
    if (firstAvailable?.unitNumber) {
      updateSelectedUnit(String(firstAvailable.unitNumber));
    }
  }, [selectedApartment]);

  // URL guard: block direct access to /application-form if user already has an active application for this property/unit
  useEffect(() => {
    let active = true;
    const aptId = selectedApartment?._id || new URLSearchParams(window.location.search).get('apartmentId') || '';
    if (!user || user.role !== 'user' || !aptId) return;
    apartmentApplicationService
      .getMyApplications()
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res?.data) ? res.data : [];
        const unitsArr: any[] = Array.isArray((selectedApartment as any)?.units) ? (selectedApartment as any).units : [];
        const targetUnit = String(selectedUnitNumber || '').trim();
        const duplicate = list.some((a: any) => {
          const aAptId = String(a.apartment?._id || a.apartment || '');
          const st = String(a.status || 'pending').toLowerCase();
          if (aAptId !== String(aptId) || st === 'withdrawn' || st === 'rejected') return false;
          if (unitsArr.length > 1 && targetUnit) {
            return !a.unitNumber || String(a.unitNumber).trim() === targetUnit;
          }
          return true;
        });
        if (duplicate) {
          message.warning('You have already applied for this property. You can apply again only if your application is cancelled.');
          navigate(`/property/${aptId}`, { replace: true });
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user, selectedApartment?._id, selectedUnitNumber, navigate]);
  const [selectedInsuranceType, setSelectedInsuranceType] = useState<string>('');
  const [selectedVisaCategory, setSelectedVisaCategory] = useState<string>('employee');
  const [selectedIndustryCategory, setSelectedIndustryCategory] = useState<string>('');
  const [currentRentDisplay, setCurrentRentDisplay] = useState<string>('');
  const [redirectModalVisible, setRedirectModalVisible] = useState(false);

  const [formData, setFormData] = useState<ApplicationFormData>({
    personalInfo: {
      desiredMoveInDate: '',
      firstName: '',
      lastName: '',
      japaneseName: '',
      japaneseNameKatakana: '',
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

  // Load target user info & existing application data when in Company proxy create/edit mode
  useEffect(() => {
    if (!isCompanyProxyMode) return;
    let active = true;

    const loadProxyContext = async () => {
      try {
        if (forUserId) {
          const users = await companyCustomerService.searchCustomers('');
          const matched = users.find((u) => String(u._id) === String(forUserId));
          if (active && matched) {
            setTargetUserInfo(matched);
            if (!editApplicationId) {
              const nameParts = String(matched.name || '').trim().split(/\s+/);
              form.setFieldsValue({
                firstName: nameParts[0] || '',
                lastName: nameParts.slice(1).join(' ') || '',
                email: matched.email || '',
                phone: matched.phone || '',
                ...(matched.country ? { country: matched.country } : {}),
              });
            }
          }
        }

        if (editApplicationId) {
          const res = await apartmentApplicationAdminService.getApplicationById(editApplicationId);
          const app = res?.data;
          if (active && app) {
            const p = app.personalInfo || {};
            const emp = app.statusDetails || app.employmentInfo || {};
            const ecJp = app.emergencyContactJapan || {};
            const ecHome = app.emergencyContactHomeCountry || {};
            const cat = app.visaCategory || p.visaCategory || 'employee';
            setSelectedVisaCategory(cat);
            if (app.unitNumber) updateSelectedUnit(String(app.unitNumber));
            if (p.insuranceType) setSelectedInsuranceType(String(p.insuranceType));
            if (emp.industryCategory) setSelectedIndustryCategory(String(emp.industryCategory));

            const toDayjs = (val: any) => (val && dayjs(val).isValid() ? dayjs(val) : undefined);

            const sanitizedEmp: Record<string, any> = { ...emp };
            Object.keys(sanitizedEmp).forEach((k) => {
              if (/date/i.test(k)) {
                sanitizedEmp[k] = toDayjs(sanitizedEmp[k]);
              }
            });

            const hydratedValues = {
              country: app.country || p.country || undefined,
              visaCategory: cat,
              desiredMoveInDate: toDayjs(p.desiredMoveInDate),
              firstName: p.firstName || '',
              lastName: p.lastName || '',
              dateOfBirth: toDayjs(p.dateOfBirth),
              age: p.age || undefined,
              maritalStatus: p.maritalStatus || undefined,
              phone: p.phone || '',
              email: p.email || '',
              currentAddress: p.currentAddress || '',
              currentHomeType: p.currentHomeType || undefined,
              currentRent: p.currentRent || undefined,
              howLongAtCurrentAddress: p.howLongAtCurrentAddress || '',
              yearsInJapan: p.yearsInCurrentCountry ?? p.yearsInJapan ?? undefined,
              reasonForMoving: p.reasonForMoving || '',
              insuranceType: p.insuranceType || undefined,
              otherInsuranceType: p.otherInsuranceType || '',
              ...sanitizedEmp,
              emergencyContactJapan: {
                ...ecJp,
                dateOfBirth: toDayjs(ecJp.dateOfBirth),
              },
              emergencyContactHomeCountry: {
                ...ecHome,
                dateOfBirth: toDayjs(ecHome.dateOfBirth),
              },
            };

            form.setFieldsValue(hydratedValues);
            setFormData((prev) => ({
              ...prev,
              personalInfo: {
                ...prev.personalInfo,
                ...p,
                desiredMoveInDate: hydratedValues.desiredMoveInDate as any,
                dateOfBirth: hydratedValues.dateOfBirth as any,
                yearsInJapan: hydratedValues.yearsInJapan ?? prev.personalInfo.yearsInJapan,
              },
              employmentInfo: {
                ...prev.employmentInfo,
                ...sanitizedEmp,
              },
              emergencyContactJapan: {
                ...prev.emergencyContactJapan,
                ...ecJp,
                dateOfBirth: hydratedValues.emergencyContactJapan.dateOfBirth as any,
              },
              emergencyContactHomeCountry: {
                ...prev.emergencyContactHomeCountry,
                ...ecHome,
                dateOfBirth: hydratedValues.emergencyContactHomeCountry.dateOfBirth as any,
              },
            }));
          }
        }
      } catch (err) {
        console.error('Failed to load company proxy application context:', err);
      }
    };

    loadProxyContext();
    return () => {
      active = false;
    };
  }, [isCompanyProxyMode, forUserId, editApplicationId, form]);

  // Set initial form values
  useEffect(() => {
    if (form && user && !isCompanyProxyMode) {
      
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
      form.setFieldsValue(initialValues);
      
      // Test if the form is working
      setTimeout(() => {
        const testValues = form.getFieldsValue();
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
        navigate('/');
      }
    } catch (error) {
      console.error('Error fetching apartment:', error);
      message.error('Failed to load apartment details');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };



  const appCurrencyCode = (selectedApartment as any)?.currency || 'USD';
  const appCurrencySymbol = appCurrencyCode === 'JPY' ? '¥' : appCurrencyCode;

  const step2TitleMap: Record<string, string> = {
    employee: 'Employment Details',
    student: 'Student & School Details',
    family: 'Family & Sponsor Details',
    visitor: 'Visit & Stay Details',
    self_employed: 'Business Details',
    resident: 'Occupation & Income',
    other: 'Status & Income Details',
  };

  const steps = [
    {
      title: 'Personal Information',
      icon: <UserOutlined />,
      content: 'personalInfo'
    },
    {
      title: 'Emergency Contact (Local)',
      icon: <UserOutlined />,
      content: 'emergencyContactJapan'
    },
    {
      title: 'Emergency Contact (Home Country)',
      icon: <UserOutlined />,
      content: 'emergencyContactHomeCountry'
    }
  ];

  const handleNext = async () => {
    try {
      await form.validateFields();
    } catch {
      message.error('Please complete all required fields on this step correctly before continuing.');
      return;
    }

    const allValues = form.getFieldsValue();
    
    // Update form data - preserve all nested structures
    const stepKey = steps[currentStep].content as keyof ApplicationFormData;
    
    // Extract only the relevant fields for the current step
    let stepValues: any = {};
    if (stepKey === 'personalInfo') {
      // Personal info might be at top level or nested
      stepValues = allValues.personalInfo || {
        ...Object.keys(allValues).filter(k => !['employmentInfo', 'emergencyContactJapan', 'emergencyContactHomeCountry', 'documents'].includes(k))
          .reduce((acc, k) => ({ ...acc, [k]: allValues[k] }), {})
      };
    } else if (stepKey === 'employmentInfo') {
      // Capture all dynamic Step 2 fields (employee / student / family / visitor / self_employed / resident)
      const {
        personalInfo: _pi,
        emergencyContactJapan: _ecj,
        emergencyContactHomeCountry: _ech,
        documents: _doc,
        ...restFields
      } = allValues;
      stepValues = allValues.employmentInfo || restFields;
    } else if (stepKey === 'emergencyContactJapan') {
      stepValues = allValues.emergencyContactJapan || {};
    } else if (stepKey === 'emergencyContactHomeCountry') {
      stepValues = allValues.emergencyContactHomeCountry || {};
    }
    
    // Update form data, preserving all nested structures
    setFormData(prev => {
      const updated = {
        ...prev,
        [stepKey]: stepValues,
      };
      
      // Always preserve emergency contact values if they exist in form (even if not on that step)
      if (allValues.emergencyContactJapan) {
        updated.emergencyContactJapan = allValues.emergencyContactJapan;
      }
      if (allValues.emergencyContactHomeCountry) {
        updated.emergencyContactHomeCountry = allValues.emergencyContactHomeCountry;
      }
      
      return updated;
    });
    
    // Move to next step without validation
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      // If on last step, trigger submit which will validate everything
      await handleSubmit();
    }
  };

  const handlePrev = () => {
    setCurrentStep(currentStep - 1);
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      
      // First, save current step values (use getFieldsValue(true) so all steps' values are preserved)
      const allLiveFormValues = form.getFieldsValue(true);
      const currentStepValues = form.getFieldsValue();
      const currentStepKey = steps[currentStep].content as keyof ApplicationFormData;
      const merged = {
        ...formData,
        personalInfo: { ...formData.personalInfo, ...allLiveFormValues },
        employmentInfo: { ...formData.employmentInfo, ...allLiveFormValues },
        ...(allLiveFormValues.emergencyContactJapan ? { emergencyContactJapan: { ...formData.emergencyContactJapan, ...allLiveFormValues.emergencyContactJapan } } : {}),
        ...(allLiveFormValues.emergencyContactHomeCountry ? { emergencyContactHomeCountry: { ...formData.emergencyContactHomeCountry, ...allLiveFormValues.emergencyContactHomeCountry } } : {}),
        [currentStepKey]: currentStepValues,
      } as ApplicationFormData;
      setFormData(merged);
      
      // Now validate ALL steps - validate the entire form
      try {
        // Validate current step first
        await form.validateFields();
        
        // Get current form values
        const currentFormValues = form.getFieldsValue();
        
        // Priority: merged state (formData) > current form values
        // merged state contains all values saved from previous steps
        const personalInfo = merged.personalInfo || currentFormValues.personalInfo || {};
        // Employment fields can be nested under employmentInfo OR at top level of form
        const employmentInfo = merged.employmentInfo || currentFormValues.employmentInfo || {
          occupation: currentFormValues.occupation,
          companyName: currentFormValues.companyName,
          monthlySalary: currentFormValues.monthlySalary,
        };
        // Get emergency contact values from multiple sources
        const emergencyContactJapan = merged.emergencyContactJapan || currentFormValues.emergencyContactJapan || {};
        const emergencyContactHomeCountry = merged.emergencyContactHomeCountry || currentFormValues.emergencyContactHomeCountry || {};
        
        // Also check direct form values using getFieldValue for nested fields
        const emergencyContactJapanName = emergencyContactJapan.name || form.getFieldValue(['emergencyContactJapan', 'name']);
        const emergencyContactJapanPhone = emergencyContactJapan.phone || form.getFieldValue(['emergencyContactJapan', 'phone']);
        const emergencyContactJapanAddress = emergencyContactJapan.address || form.getFieldValue(['emergencyContactJapan', 'address']);
        
        const emergencyContactHomeCountryName = emergencyContactHomeCountry.name || form.getFieldValue(['emergencyContactHomeCountry', 'name']);
        const emergencyContactHomeCountryPhone = emergencyContactHomeCountry.phone || form.getFieldValue(['emergencyContactHomeCountry', 'phone']);
        const emergencyContactHomeCountryAddress = emergencyContactHomeCountry.address || form.getFieldValue(['emergencyContactHomeCountry', 'address']);
        
        // Check required fields from all steps
        const requiredFields = [
          // Personal Info - check merged first, then form values, then top-level
          { field: 'firstName', value: personalInfo.firstName || currentFormValues.firstName, step: 'Personal Information' },
          { field: 'lastName', value: personalInfo.lastName || currentFormValues.lastName, step: 'Personal Information' },
          { field: 'dateOfBirth', value: personalInfo.dateOfBirth || currentFormValues.dateOfBirth, step: 'Personal Information' },
          { field: 'maritalStatus', value: personalInfo.maritalStatus || currentFormValues.maritalStatus, step: 'Personal Information' },
          { field: 'phone', value: personalInfo.phone || currentFormValues.phone, step: 'Personal Information' },
          { field: 'email', value: personalInfo.email || currentFormValues.email, step: 'Personal Information' },
          { field: 'currentAddress', value: personalInfo.currentAddress || currentFormValues.currentAddress, step: 'Personal Information' },
          // Emergency Contact Local
          { field: 'emergencyContactJapan.name', value: emergencyContactJapanName, step: 'Emergency Contact (Local)' },
          { field: 'emergencyContactJapan.phone', value: emergencyContactJapanPhone, step: 'Emergency Contact (Local)' },
          { field: 'emergencyContactJapan.address', value: emergencyContactJapanAddress, step: 'Emergency Contact (Local)' },
          // Emergency Contact Home Country
          { field: 'emergencyContactHomeCountry.name', value: emergencyContactHomeCountryName, step: 'Emergency Contact (Home Country)' },
          { field: 'emergencyContactHomeCountry.phone', value: emergencyContactHomeCountryPhone, step: 'Emergency Contact (Home Country)' },
          { field: 'emergencyContactHomeCountry.address', value: emergencyContactHomeCountryAddress, step: 'Emergency Contact (Home Country)' },
        ];
        
        const missingFields = requiredFields.filter(f => {
          // Check if value is empty or just whitespace
          if (!f.value) return true;
          if (typeof f.value === 'string' && f.value.trim() === '') return true;
          // Check if it's a Dayjs object (date fields) - they're valid if they exist
          if (f.value && typeof f.value === 'object' && 'format' in f.value) return false;
          return false;
        });
        
        if (missingFields.length > 0) {
          const missingSteps = Array.from(new Set(missingFields.map(f => f.step)));
          message.error(`Please fill in all required fields. Missing fields in: ${missingSteps.join(', ')}`);
          setLoading(false);
          return;
        }
      } catch (validationError: any) {
        console.error('❌ Form validation failed:', validationError);
        message.error('Please fill in all required fields correctly. Check the form for highlighted errors.');
        setLoading(false);
        return;
      }
      
      // Use form.getFieldsValue(true) so ALL fields across ALL 4 steps are always captured identically
      const finalFormValues = form.getFieldsValue(true);
      var allFormValues: any = {
        ...(merged.personalInfo || {}),
        ...(merged.employmentInfo || {}),
        ...finalFormValues,
        emergencyContactJapan: {
          ...(merged.emergencyContactJapan || {}),
          ...(finalFormValues.emergencyContactJapan || {}),
        },
        emergencyContactHomeCountry: {
          ...(merged.emergencyContactHomeCountry || {}),
          ...(finalFormValues.emergencyContactHomeCountry || {}),
        },
      };
      
      // Get apartment ID from URL
      const params = new URLSearchParams(location.search);
      const apartmentId = params.get('apartmentId');
      
      if (!apartmentId) {
        message.error('Apartment ID not found. Please try again.');
        setLoading(false);
        return;
      }
      
      // Prepare application data with proper structure

      // Normalize nested emergency contact shapes from the form across steps
      const emergencyJapanSrc: any = merged.emergencyContactJapan;
      const emergencyHomeSrc: any = merged.emergencyContactHomeCountry;
      const emergencyContactJapanNormalized: any = emergencyJapanSrc?.emergencyContactJapan || emergencyJapanSrc || allFormValues.emergencyContactJapan || {};
      const emergencyContactHomeNormalized: any = emergencyHomeSrc?.emergencyContactHomeCountry || emergencyHomeSrc || allFormValues.emergencyContactHomeCountry || {};

      const resolvedVisaCategory =
        (allFormValues.visaCategory || selectedVisaCategory) === 'other' && allFormValues.otherVisaCategory
          ? String(allFormValues.otherVisaCategory).trim()
          : (allFormValues.visaCategory || selectedVisaCategory || 'employee');

      const buildStatusDetails = () => {
        const cat = allFormValues.visaCategory || selectedVisaCategory || 'employee';
        if (cat === 'student') {
          return {
            visaCategory: 'Student Visa',
            schoolName: allFormValues.schoolName || '',
            schoolAddress: allFormValues.schoolAddress || '',
            schoolPhone: allFormValues.schoolPhone || '',
            courseOrMajor: allFormValues.courseOrMajor || '',
            expectedGraduationDate: allFormValues.expectedGraduationDate?.format?.('YYYY-MM-DD') || allFormValues.expectedGraduationDate || '',
            fundingSource: allFormValues.fundingSource || '',
            partTimeJob: allFormValues.partTimeJob || '',
            monthlyAllowanceOrIncome: allFormValues.monthlyAllowanceOrIncome || 0,
          };
        }
        if (cat === 'family') {
          return {
            visaCategory: 'Family / Spouse / Dependent Visa',
            sponsorName: allFormValues.sponsorName || '',
            sponsorRelationship: allFormValues.sponsorRelationship || '',
            sponsorOccupation: allFormValues.sponsorOccupation || '',
            sponsorPhone: allFormValues.sponsorPhone || '',
            householdMonthlyIncome: allFormValues.householdMonthlyIncome || 0,
            familyMembersCount: allFormValues.familyMembersCount || 1,
            childrenCount: allFormValues.childrenCount || 0,
          };
        }
        if (cat === 'visitor') {
          return {
            visaCategory: 'Visit / Tourist / Short-Stay Visa',
            visitPurpose: allFormValues.visitPurpose || '',
            plannedStayDuration: allFormValues.plannedStayDuration || '',
            returnDate: allFormValues.returnDate?.format?.('YYYY-MM-DD') || allFormValues.returnDate || '',
            fundingSource: allFormValues.fundingSource || '',
            monthlyBudget: allFormValues.monthlyBudget || 0,
            homeCountryOccupation: allFormValues.homeCountryOccupation || '',
          };
        }
        if (cat === 'self_employed') {
          return {
            visaCategory: 'Self-Employed / Business Owner',
            businessName: allFormValues.businessName || '',
            businessType: allFormValues.businessType || '',
            businessAddress: allFormValues.businessAddress || '',
            businessPhone: allFormValues.businessPhone || '',
            monthlyNetIncome: allFormValues.monthlyNetIncome || 0,
            annualRevenue: allFormValues.annualRevenue || 0,
            yearsInBusiness: allFormValues.yearsInBusiness || 0,
          };
        }
        if (cat === 'resident' || cat === 'other') {
          return {
            visaCategory: resolvedVisaCategory,
            currentActivityStatus: allFormValues.currentActivityStatus || '',
            occupation: allFormValues.occupation || '',
            organizationName: allFormValues.companyName || '',
            monthlyIncome: allFormValues.monthlySalary || 0,
            sourceOfFunds: allFormValues.fundingSource || '',
          };
        }
        return {
          visaCategory: 'Employee / Work Visa',
          occupation: allFormValues.occupation || '',
          companyName: allFormValues.companyName || '',
          companyPhone: allFormValues.companyPhone || '',
          companyAddress: allFormValues.companyAddress || '',
          industryCategory:
            allFormValues.industryCategory === 'Others' && allFormValues.otherIndustryCategory
              ? String(allFormValues.otherIndustryCategory).trim()
              : (allFormValues.industryCategory || ''),
          otherIndustryCategory: allFormValues.otherIndustryCategory || '',
          department: allFormValues.department || '',
          monthlySalary: allFormValues.monthlySalary || 0,
          yearlySalary: allFormValues.yearlySalary || 0,
          yearsAtCompany: allFormValues.yearsAtCompany || 0,
          salaryCurrency: 'USD',
        };
      };

      const statusDetailsPayload = buildStatusDetails();

      const resolvedCountry =
        allFormValues.country === 'Other' && allFormValues.customCountry
          ? String(allFormValues.customCountry).trim()
          : (allFormValues.country || '');

      const resolvedUnitNumber = (() => {
        const unitsArr: any[] = Array.isArray((selectedApartment as any)?.units) ? (selectedApartment as any).units : [];
        const currentSel = String(selectedUnitNumber || selectedUnitRef.current || '').trim();
        const activeUnit = unitsArr.length > 0
          ? unitsArr.find((u) => String(u.unitNumber).trim() === currentSel) || unitsArr.find((u) => u.status !== 'sold' && u.status !== 'rented') || unitsArr[0]
          : null;
        return activeUnit?.unitNumber
          ? String(activeUnit.unitNumber).trim()
          : (currentSel || new URLSearchParams(window.location.search).get('unit') || new URLSearchParams(window.location.search).get('unitNumber') || '');
      })();

      const applicationData: any = {
        apartmentId,
        ...(isCompanyProxyMode && forUserId ? { targetUserId: forUserId } : {}),
        unitNumber: resolvedUnitNumber,
        country: resolvedCountry,
        visaCategory: resolvedVisaCategory,
        statusDetails: statusDetailsPayload,
        personalInfo: {
          country: resolvedCountry,
          visaCategory: resolvedVisaCategory,
          desiredMoveInDate: allFormValues.desiredMoveInDate?.format?.('YYYY-MM-DD') || allFormValues.desiredMoveInDate || '',
          firstName: allFormValues.firstName || '',
          lastName: allFormValues.lastName || '',
          dateOfBirth: allFormValues.dateOfBirth?.format?.('YYYY-MM-DD') || allFormValues.dateOfBirth || '',
          age: allFormValues.age || 0,
          maritalStatus: allFormValues.maritalStatus || 'single',
          phone: allFormValues.phone || '',
          email: allFormValues.email || 'no-email@seahome.net',
          currentAddress: allFormValues.currentAddress || '',
          currentHomeType: allFormValues.currentHomeType || 'rent-apartment',
          currentRent: allFormValues.currentRent || 0,
          howLongAtCurrentAddress: allFormValues.howLongAtCurrentAddress || '',
          yearsInCurrentCountry: allFormValues.yearsInJapan || 0,
          reasonForMoving: allFormValues.reasonForMoving || '',
          insuranceType:
            allFormValues.insuranceType === 'other' && allFormValues.otherInsuranceType
              ? String(allFormValues.otherInsuranceType).trim()
              : (allFormValues.insuranceType || 'none'),
          otherInsuranceType: allFormValues.otherInsuranceType || ''
        },
        employmentInfo: statusDetailsPayload,
        emergencyContactJapan: {
          name: emergencyContactJapanNormalized?.name || '',
          gender: emergencyContactJapanNormalized?.gender || 'male',
          dateOfBirth: emergencyContactJapanNormalized?.dateOfBirth?.format?.('YYYY-MM-DD') || emergencyContactJapanNormalized?.dateOfBirth || '',
          address: emergencyContactJapanNormalized?.address || '',
          relationship: emergencyContactJapanNormalized?.relationship || '',
          phone: emergencyContactJapanNormalized?.phone || ''
        },
        emergencyContactHomeCountry: {
          name: emergencyContactHomeNormalized?.name || '',
          gender: emergencyContactHomeNormalized?.gender || 'female',
          dateOfBirth: emergencyContactHomeNormalized?.dateOfBirth?.format?.('YYYY-MM-DD') || emergencyContactHomeNormalized?.dateOfBirth || '',
          address: emergencyContactHomeNormalized?.address || '',
          relationship: emergencyContactHomeNormalized?.relationship || '',
          phone: emergencyContactHomeNormalized?.phone || ''
        }
      };
      
      // Try multiple sources for the name
      const firstName = allFormValues.firstName || '';
      const lastName = allFormValues.lastName || '';
      const fullName = `${firstName} ${lastName}`.trim();
      
      const transformedData = {
        // Personal Information
        applicantName: fullName || 'Anonymous',
        email: allFormValues.email || 'no-email@seahome.net',
        phone: allFormValues.phone || 'Not provided',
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
        apartmentId: apartmentId,
        unitNumber: (() => {
          const unitsArr: any[] = Array.isArray((selectedApartment as any)?.units) ? (selectedApartment as any).units : [];
          const currentSel = String(selectedUnitNumber || selectedUnitRef.current || '').trim();
          const activeUnit = unitsArr.length > 0
            ? unitsArr.find((u) => String(u.unitNumber).trim() === currentSel) || unitsArr.find((u) => u.status !== 'sold' && u.status !== 'rented') || unitsArr[0]
            : null;
          return activeUnit?.unitNumber ? String(activeUnit.unitNumber).trim() : (currentSel || new URLSearchParams(window.location.search).get('unit') || new URLSearchParams(window.location.search).get('unitNumber') || '');
        })()
      };

      // Submit application using BOTH the old service (for compatibility) AND new service
      // Ensure token exists and is valid
      const token = localStorage.getItem('seahome_token');
      if (!token) {
        message.error('Please log in to submit the application.');
        setLoading(false);
        return;
      }
      const result = editApplicationId
        ? await apartmentApplicationService.updateApplication(editApplicationId, applicationData)
        : await apartmentApplicationService.submitApplication(applicationData);
      
      if (result.success) {
        if (!editApplicationId) {
          const n = result.notifications || {};
          frontendMailService
            .sendApplicationSubmittedEmails({
              userName: n.userName || `${allFormValues.firstName || ''} ${allFormValues.lastName || ''}`.trim() || 'Applicant',
              userEmail: n.userEmail || allFormValues.email || '',
              companyName: n.companyName || (selectedApartment as any)?.agentName || 'Property Company',
              companyEmail: n.companyEmail || (selectedApartment as any)?.contactEmail || '',
              subAgentEmail:
                (selectedApartment as any)?.submittedBy?.role === 'company_agent'
                  ? (selectedApartment as any)?.submittedBy?.email || ''
                  : '',
              apartmentTitle: n.apartmentTitle || selectedApartment?.title || 'Property',
              apartmentLocation: n.apartmentLocation || selectedApartment?.location || '',
              rent: n.rent ?? selectedApartment?.rent,
              currency: n.currency || (selectedApartment as any)?.currency || 'JPY',
              listingPurpose: n.listingPurpose || (selectedApartment as any)?.listingPurpose || 'rent',
              unitNumber: n.unitNumber || (applicationData as any).unitNumber || '',
              moveInDate: allFormValues.desiredMoveInDate?.format?.('YYYY-MM-DD') || allFormValues.desiredMoveInDate || '',
              phone: allFormValues.phone || '',
            })
            .catch(() => {});
        }
        message.success(
          editApplicationId
            ? 'Application updated successfully!'
            : 'Application submitted successfully! Confirmation emails sent.'
        );
        if (isCompanyProxyMode) {
          if (returnTo) {
            navigate(returnTo);
          } else {
            navigate(-1);
          }
        } else {
          const dashUrl = user?.name
            ? `${getUserDashboardUrl(user.name)}/applied-properties`
            : '/user-dashboard?tab=applied-properties';
          navigate(dashUrl);
        }
      } else {
        console.error('Application submission failed:', result);
        message.error(result.message || 'Failed to submit application. Please try again.');
      }
    } catch (error: any) {
      console.error('❌ Error submitting application:', error);
      console.error('❌ Error response:', error.response);
      console.error('❌ Error data:', error.response?.data);
      
      if (error.response?.status === 401) {
        message.error('Your session has expired. Please log in again.');
        // Clear auth data and redirect to login
        localStorage.removeItem('seahome_token');
        localStorage.removeItem('seahome_user');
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
              name="visaCategory"
              label="Visa / Applicant Status"
              initialValue="employee"
              rules={[{ required: true, message: 'Please select your visa / applicant status' }]}
            >
              <Select
                placeholder="Select your visa / applicant status"
                onChange={(value) => setSelectedVisaCategory(value)}
              >
                <Option value="employee">Employee / Work Visa</Option>
                <Option value="student">Student Visa</Option>
                <Option value="family">Family / Spouse / Dependent Visa</Option>
                <Option value="visitor">Visit / Tourist / Short-Stay Visa</Option>
                <Option value="self_employed">Self-Employed / Business Owner</Option>
                <Option value="resident">Permanent Resident / Local Citizen</Option>
                <Option value="other">Other (Specify)</Option>
              </Select>
            </Form.Item>
          </Col>
          {selectedVisaCategory === 'other' && (
            <Col span={12}>
              <Form.Item
                name="otherVisaCategory"
                label="Specify Visa / Applicant Status"
                rules={[{ required: true, whitespace: true, message: 'Please specify your visa or applicant status' }]}
              >
                <Input placeholder="Enter your visa or applicant status" />
              </Form.Item>
            </Col>
          )}
          <Col span={24}>
            <div
              style={{
                background: '#fafafa',
                border: '1px solid #ececec',
                borderRadius: 16,
                padding: '18px 20px 6px',
                marginBottom: 20,
              }}
            >
              {renderEmploymentInfo()}
            </div>
          </Col>
          <Col span={12}>
            <Form.Item
              name="country"
              label="Country / Nationality"
              rules={[{ required: true, message: 'Please select your country' }]}
            >
              <Select
                showSearch
                placeholder="Select your country"
                optionFilterProp="children"
                disabled={isViewMode}
              >
                {countries.map((c) => (
                  <Option key={c.code} value={c.name}>
                    {c.name}
                  </Option>
                ))}
                <Option value="Other">Other (Type country)</Option>
              </Select>
            </Form.Item>
          </Col>
          <Form.Item noStyle shouldUpdate={(prev, cur) => prev.country !== cur.country}>
            {({ getFieldValue }) =>
              getFieldValue('country') === 'Other' ? (
                <Col span={12}>
                  <Form.Item
                    name="customCountry"
                    label="Specify Country"
                    rules={[{ required: true, whitespace: true, message: 'Please type your country name' }]}
                  >
                    <Input placeholder="Enter your country name" disabled={isViewMode} />
                  </Form.Item>
                </Col>
              ) : null
            }
          </Form.Item>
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
                }}
              />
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
              label="Current Home Type (Optional)"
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
              label="Current Monthly Rent (USD) (Optional)"
              rules={[
                { type: 'number', min: 0, message: 'Rent must be a positive number' },
              ]}
            >
              <Input 
                type="text" 
                placeholder="Enter current monthly rent" 
                prefix={<span style={{ color: '#6b7280', fontWeight: 600, marginRight: 4 }}>USD</span>}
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
              Enter your current monthly rent amount (USD)
            </Text>
          </Col>
          <Col span={12}>
            <Form.Item
              name="howLongAtCurrentAddress"
              label="How long have you lived at this address? (Optional)"
            >
              <Input placeholder="e.g., 2 years, 6 months" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="yearsInJapan"
              label="Years in Current Country (Optional)"
            >
              <Input type="number" min={0} placeholder="Enter years in current country" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="reasonForMoving"
              label="Reason for Moving (Optional)"
            >
              <TextArea rows={3} placeholder="Enter your reason for moving" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="insuranceType"
              label="Type of Insurance (Optional)"
            >
              <Select 
                placeholder="Select insurance type"
                onChange={(value) => setSelectedInsuranceType(value)}
              >
                <Option value="National / Public Health Insurance">National / Public Health Insurance</Option>
                <Option value="Employer / Corporate Health Insurance">Employer / Corporate Health Insurance</Option>
                <Option value="Private Health Insurance">Private Health Insurance</Option>
                <Option value="Student / International Health Insurance">Student / International Health Insurance</Option>
                <Option value="Social Security / Welfare Insurance">Social Security / Welfare Insurance</Option>
                <Option value="None">None</Option>
                <Option value="other">Other (Specify)</Option>
              </Select>
            </Form.Item>
          </Col>
          {selectedInsuranceType === 'other' && (
            <Col span={12}>
              <Form.Item
                name="otherInsuranceType"
                label="Specify Insurance Type"
                rules={[{ required: true, whitespace: true, message: 'Please specify your insurance type' }]}
              >
                <Input placeholder="Enter your insurance type" />
              </Form.Item>
            </Col>
          )}
        </Row>
      </div>
    );
  };

  const renderEmploymentInfo = () => {
    if (selectedVisaCategory === 'student') {
      return (
        <div>
          <Title level={4}>Student &amp; School Details</Title>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="schoolName"
                label="School / University Name"
                rules={[{ required: true, whitespace: true, message: 'Please enter your school or university name' }]}
              >
                <Input placeholder="Enter school or university name" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="courseOrMajor"
                label="Course / Major / Program"
                rules={[{ required: true, whitespace: true, message: 'Please enter your course or major' }]}
              >
                <Input placeholder="e.g., Computer Science, Language Course" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="schoolAddress"
                label="School Address"
                rules={[{ required: true, whitespace: true, message: 'Please enter school address' }]}
              >
                <TextArea rows={2} placeholder="Enter school address" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="schoolPhone"
                label="School Phone Number (Optional)"
              >
                <Input placeholder="Enter school contact number" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="expectedGraduationDate"
                label="Expected Graduation Date"
                rules={[{ required: true, message: 'Please select expected graduation date' }]}
              >
                <DatePicker style={{ width: '100%' }} placeholder="Select graduation date" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="fundingSource"
                label="Primary Funding Source"
                rules={[{ required: true, message: 'Please select your primary funding source' }]}
              >
                <Select placeholder="Select funding source">
                  <Option value="Parents / Family Support">Parents / Family Support</Option>
                  <Option value="Scholarship">Scholarship</Option>
                  <Option value="Part-Time Job">Part-Time Job</Option>
                  <Option value="Personal Savings">Personal Savings</Option>
                  <Option value="Student Loan">Student Loan</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="partTimeJob"
                label="Part-Time Job / Employer (Optional)"
              >
                <Input placeholder="Enter part-time workplace if any" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="monthlyAllowanceOrIncome"
                label={`Monthly Allowance / Income (${appCurrencyCode})`}
                rules={[{ required: true, message: 'Please enter monthly allowance or income' }]}
              >
                <Input type="number" min={0} placeholder="Enter monthly allowance or income" />
              </Form.Item>
            </Col>
          </Row>
        </div>
      );
    }

    if (selectedVisaCategory === 'family') {
      return (
        <div>
          <Title level={4}>Family &amp; Sponsor Details</Title>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="sponsorName"
                label="Primary Sponsor / Spouse Full Name"
                rules={[{ required: true, whitespace: true, message: 'Please enter sponsor or spouse name' }]}
              >
                <Input placeholder="Enter sponsor or spouse full name" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="sponsorRelationship"
                label="Relationship to Sponsor"
                rules={[{ required: true, whitespace: true, message: 'Please enter relationship' }]}
              >
                <Input placeholder="e.g., Spouse, Parent, Child" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="sponsorOccupation"
                label="Sponsor Occupation & Company"
                rules={[{ required: true, whitespace: true, message: 'Please enter sponsor occupation/company' }]}
              >
                <Input placeholder="Enter sponsor occupation and company" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="sponsorPhone"
                label="Sponsor Phone Number"
                rules={[{ required: true, whitespace: true, message: 'Please enter sponsor phone number' }]}
              >
                <Input placeholder="Enter sponsor phone number" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="householdMonthlyIncome"
                label={`Household Monthly Income (${appCurrencyCode})`}
                rules={[{ required: true, message: 'Please enter household monthly income' }]}
              >
                <Input type="number" min={0} placeholder="Enter monthly income" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="familyMembersCount"
                label="Total Family Members Moving In"
                rules={[{ required: true, message: 'Please enter number of family members' }]}
              >
                <Input type="number" min={1} max={20} placeholder="e.g., 3" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="childrenCount"
                label="Number of Children (Optional)"
              >
                <Input type="number" min={0} max={15} placeholder="e.g., 0, 1, 2" />
              </Form.Item>
            </Col>
          </Row>
        </div>
      );
    }

    if (selectedVisaCategory === 'visitor') {
      return (
        <div>
          <Title level={4}>Visit &amp; Stay Details</Title>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="visitPurpose"
                label="Purpose of Visit"
                rules={[{ required: true, message: 'Please select purpose of visit' }]}
              >
                <Select placeholder="Select purpose of visit">
                  <Option value="Tourism / Vacation">Tourism / Vacation</Option>
                  <Option value="Business Trip">Business Trip</Option>
                  <Option value="Visiting Family / Friends">Visiting Family / Friends</Option>
                  <Option value="Medical / Treatment">Medical / Treatment</Option>
                  <Option value="Short-Term Study / Training">Short-Term Study / Training</Option>
                  <Option value="Other">Other</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="plannedStayDuration"
                label="Planned Length of Stay"
                rules={[{ required: true, whitespace: true, message: 'Please enter planned length of stay' }]}
              >
                <Input placeholder="e.g., 2 weeks, 3 months" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="returnDate"
                label="Expected Departure / Return Date"
                rules={[{ required: true, message: 'Please select expected departure date' }]}
              >
                <DatePicker style={{ width: '100%' }} placeholder="Select departure date" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="fundingSource"
                label="Source of Funds for Stay"
                rules={[{ required: true, message: 'Please select source of funds' }]}
              >
                <Select placeholder="Select source of funds">
                  <Option value="Personal Savings">Personal Savings</Option>
                  <Option value="Company Sponsored">Company Sponsored</Option>
                  <Option value="Family Sponsored">Family Sponsored</Option>
                  <Option value="Travel Allowance">Travel Allowance</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="monthlyBudget"
                label={`Available Budget (${appCurrencyCode})`}
                rules={[{ required: true, message: 'Please enter your available budget' }]}
              >
                <Input type="number" min={0} placeholder="Enter available budget" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="homeCountryOccupation"
                label="Home Country Occupation (Optional)"
              >
                <Input placeholder="Enter your occupation in your home country" />
              </Form.Item>
            </Col>
          </Row>
        </div>
      );
    }

    if (selectedVisaCategory === 'self_employed') {
      return (
        <div>
          <Title level={4}>Business &amp; Self-Employment Details</Title>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="businessName"
                label="Business / Trade Name"
                rules={[{ required: true, whitespace: true, message: 'Please enter your business name' }]}
              >
                <Input placeholder="Enter business or trade name" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="businessType"
                label="Business Type / Industry"
                rules={[{ required: true, whitespace: true, message: 'Please enter business type or industry' }]}
              >
                <Input placeholder="e.g., Consulting, E-Commerce, Software, Retail" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="businessAddress"
                label="Business Address"
                rules={[{ required: true, whitespace: true, message: 'Please enter business address' }]}
              >
                <TextArea rows={2} placeholder="Enter business address" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="businessPhone"
                label="Business Phone Number"
                rules={[{ required: true, whitespace: true, message: 'Please enter business phone number' }]}
              >
                <Input placeholder="Enter business phone number" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="monthlyNetIncome"
                label={`Monthly Net Income (${appCurrencyCode})`}
                rules={[{ required: true, message: 'Please enter monthly net income' }]}
              >
                <Input type="number" min={0} placeholder="Enter monthly net income" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="annualRevenue"
                label={`Annual Revenue (${appCurrencyCode}) (Optional)`}
              >
                <Input type="number" min={0} placeholder="Enter annual revenue" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="yearsInBusiness"
                label="Years in Business"
                rules={[{ required: true, message: 'Please enter years in business' }]}
              >
                <Input type="number" min={0} placeholder="e.g., 3" />
              </Form.Item>
            </Col>
          </Row>
        </div>
      );
    }

    if (selectedVisaCategory === 'resident' || selectedVisaCategory === 'other') {
      return (
        <div>
          <Title level={4}>Occupation &amp; Income Details</Title>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="currentActivityStatus"
                label="Current Status"
                rules={[{ required: true, message: 'Please select your current status' }]}
              >
                <Select placeholder="Select current status">
                  <Option value="Employed">Employed</Option>
                  <Option value="Self-Employed">Self-Employed</Option>
                  <Option value="Student">Student</Option>
                  <Option value="Retired">Retired</Option>
                  <Option value="Homemaker">Homemaker</Option>
                  <Option value="Other">Other</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="occupation"
                label="Occupation / Primary Activity"
                rules={[{ required: true, whitespace: true, message: 'Please enter your occupation or activity' }]}
              >
                <Input placeholder="Enter your occupation or activity" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="companyName"
                label="Company / Organization (Optional)"
              >
                <Input placeholder="Enter company or organization name" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="monthlySalary"
                label={`Monthly Income (${appCurrencyCode})`}
                rules={[{ required: true, message: 'Please enter your monthly income' }]}
              >
                <Input type="number" min={0} placeholder="Enter monthly income" />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item
                name="fundingSource"
                label="Source of Funds"
                rules={[{ required: true, whitespace: true, message: 'Please enter your source of funds' }]}
              >
                <Input placeholder="e.g., Salary, Pension, Business Income, Savings" />
              </Form.Item>
            </Col>
          </Row>
        </div>
      );
    }

    return (
      <div>
        <Title level={4}>Employment Information</Title>
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="occupation"
              label="Occupation"
              rules={[{ required: true, whitespace: true, message: 'Please enter your occupation' }]}
            >
              <Input placeholder="Enter your occupation" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="companyName"
              label="Company Name"
              rules={[{ required: true, whitespace: true, message: 'Please enter your company name' }]}
            >
              <Input placeholder="Enter your company name" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="companyPhone"
              label="Company Phone Number (Optional)"
            >
              <Input placeholder="Enter company phone number" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="companyAddress"
              label="Company Address (Optional)"
            >
              <TextArea rows={2} placeholder="Enter company address" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="industryCategory"
              label="Industry Category (Optional)"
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
                <Option value="Hospitality">Hospitality / Food Service</Option>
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
              label="Department (Optional)"
            >
              <Input placeholder="Enter your department" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="monthlySalary"
              label="Monthly Salary (USD)"
              rules={[{ required: true, message: 'Please enter your monthly salary' }]}
            >
              <Input type="number" min={0} placeholder="Enter monthly salary" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="yearlySalary"
              label="Yearly Salary (USD) (Optional)"
            >
              <Input type="number" min={0} placeholder="Enter yearly salary" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="yearsAtCompany"
              label="Years at Company (Optional)"
            >
              <Input type="number" min={0} placeholder="Enter years at company" />
            </Form.Item>
          </Col>
        </Row>
      </div>
    );
  };

  const renderEmergencyContactJapan = () => (
    <div>
      <Title level={4}>Local Emergency Contact</Title>
      <Row gutter={16}>
        <Col span={12}>
          <Form.Item
            name={['emergencyContactJapan', 'name']}
            label="Emergency Contact Name"
            rules={[{ required: true, message: 'Please enter emergency contact name' }]}
          >
            <Input placeholder="Enter contact name" />
          </Form.Item>
        </Col>
        <Col span={12}>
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
            rules={[{ required: true, message: 'Please enter emergency contact address' }]}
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
            rules={[{ required: true, message: 'Please enter emergency contact phone number' }]}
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
        <Col span={12}>
          <Form.Item
            name={['emergencyContactHomeCountry', 'name']}
            label="Emergency Contact Name"
            rules={[{ required: true, message: 'Please enter emergency contact name' }]}
          >
            <Input placeholder="Enter contact name" />
          </Form.Item>
        </Col>
        <Col span={12}>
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
            rules={[{ required: true, message: 'Please enter emergency contact address' }]}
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
            rules={[{ required: true, message: 'Please enter emergency contact phone number' }]}
          >
            <Input placeholder="Enter phone number" />
          </Form.Item>
        </Col>
      </Row>
    </div>
  );

  // Removed renderDocuments function - documents section removed
  // Documents are now sent via Chat in Chat after application submission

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
    <Layout className="sol-app-form-page" style={{ minHeight: '100vh', paddingTop: 74, background: '#ffffff', fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif" }}>
      <style>{`
        .sol-app-form-page .ant-steps-item-process .ant-steps-item-icon > .ant-steps-icon,
        .sol-app-form-page .ant-steps-item-finish .ant-steps-item-icon > .ant-steps-icon {
          color: #0b0b0b !important;
        }
        .sol-app-form-page .ant-steps-item-process > .ant-steps-item-container > .ant-steps-item-content > .ant-steps-item-title,
        .sol-app-form-page .ant-steps-item-finish > .ant-steps-item-container > .ant-steps-item-content > .ant-steps-item-title {
          color: #0b0b0b !important;
          font-weight: 600;
        }
        .sol-app-form-page .ant-steps-item-finish > .ant-steps-item-container > .ant-steps-item-content > .ant-steps-item-title::after {
          background-color: #0b0b0b !important;
        }
        .sol-app-form-page .ant-input,
        .sol-app-form-page .ant-input-affix-wrapper,
        .sol-app-form-page .ant-picker,
        .sol-app-form-page .ant-input-number,
        .sol-app-form-page .ant-select-selector {
          border-radius: 12px !important;
          border-color: #e5e7eb !important;
        }
        .sol-app-form-page .ant-input:focus,
        .sol-app-form-page .ant-input-affix-wrapper-focused,
        .sol-app-form-page .ant-picker-focused,
        .sol-app-form-page .ant-select-focused .ant-select-selector {
          border-color: #0b0b0b !important;
          box-shadow: 0 0 0 2px rgba(11, 11, 11, 0.08) !important;
        }
        .sol-app-form-page .ant-form-item-label > label {
          font-weight: 600;
          color: #18181b;
          font-size: 13px;
        }
        .sol-app-form-page .ant-btn-primary {
          background: #0b0b0b !important;
          border-color: #0b0b0b !important;
          color: #ffffff !important;
          border-radius: 999px !important;
          height: 42px !important;
          padding: 0 26px !important;
          font-weight: 600 !important;
        }
        .sol-app-form-page .ant-btn-primary:hover {
          background: #27272a !important;
          border-color: #27272a !important;
        }
      `}</style>
      <Content style={{ padding: '18px clamp(14px, 2vw, 28px) 64px', background: '#ffffff' }}>
        <div style={{ maxWidth: 1520, margin: '0 auto' }}>
          {/* Header */}
          <div style={{ marginBottom: 18 }}>
            <Button 
              icon={<ArrowLeftOutlined />} 
              onClick={() => {
                if (isCompanyProxyMode) {
                  if (returnTo) navigate(returnTo);
                  else navigate(-1);
                } else if (selectedApartment?._id) {
                  navigate(`/property/${selectedApartment._id}`);
                } else {
                  navigate(-1);
                }
              }}
              style={{ marginBottom: 14, borderRadius: 999, height: 38, padding: '0 18px', borderColor: '#e5e7eb', color: '#0b0b0b', fontWeight: 600 }}
            >
              {isCompanyProxyMode ? 'Back to Company Dashboard' : 'Back to Property'}
            </Button>

            {isCompanyProxyMode && (
              <div
                style={{
                  background: '#0b0b0b',
                  color: '#ffffff',
                  borderRadius: 18,
                  padding: '14px 20px',
                  marginBottom: 16,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 10,
                }}
              >
                <div>
                  <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.62)' }}>
                    • COMPANY ON BEHALF OF USER
                  </div>
                  <div style={{ fontSize: 15, fontWeight: 700, marginTop: 2 }}>
                    {editApplicationId ? 'Editing Application' : 'Creating Application'}
                    {targetUserInfo ? ` for ${targetUserInfo.name} (${targetUserInfo.email})` : ''}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                  <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.72)' }}>
                    Changes save automatically to both Company &amp; User Dashboards
                  </div>
                  {editApplicationId && (
                    <Button
                      loading={loading}
                      onClick={handleSubmit}
                      style={{
                        borderRadius: 999,
                        height: 36,
                        padding: '0 18px',
                        background: '#ffffff',
                        color: '#0b0b0b',
                        border: 'none',
                        fontWeight: 700,
                      }}
                    >
                      Save Changes
                    </Button>
                  )}
                </div>
              </div>
            )}
            
            {selectedApartment && (() => {
              const unitsArr: any[] = Array.isArray((selectedApartment as any)?.units) ? (selectedApartment as any).units : [];
              const activeUnit = unitsArr.length > 0
                ? unitsArr.find((u) => String(u.unitNumber).trim() === String(selectedUnitNumber).trim()) || unitsArr[0]
                : null;
              const displayRent = activeUnit?.rent ?? activeUnit?.price ?? selectedApartment?.rent ?? 0;
              const displayLayout = activeUnit?.layout || selectedApartment?.layout || 'Layout TBD';
              const displayArea = activeUnit?.area ?? activeUnit?.size ?? selectedApartment?.area ?? 0;
              const cur = (selectedApartment as any)?.currency;
              const curPrefix = cur && cur !== 'JPY' ? `${cur} ` : '¥';

              return (
                <Card
                  style={{
                    marginBottom: 18,
                    background: '#f7f7f7',
                    border: '1px solid #ececec',
                    borderRadius: 22,
                    boxShadow: 'none',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
                    <div>
                      <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#6b7280', marginBottom: 4 }}>
                        • {(selectedApartment as any)?.listingPurpose === 'sale' ? 'PURCHASE APPLICATION' : 'RENTAL APPLICATION'}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                        <Title level={4} style={{ margin: 0, color: '#0b0b0b', fontWeight: 700 }}>
                          Application for: {selectedApartment?.title || 'Unknown Property'}
                        </Title>
                        {activeUnit?.unitNumber && (
                          <span style={{ fontSize: 12, fontWeight: 700, padding: '3px 12px', borderRadius: 999, background: '#0b0b0b', color: '#ffffff' }}>
                            Room {activeUnit.unitNumber}
                          </span>
                        )}
                      </div>
                      <Text type="secondary">{selectedApartment?.location || 'Location TBD'}</Text>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                      {unitsArr.length > 1 && (
                        <div style={{ minWidth: 220 }}>
                          <div style={{ fontSize: 11, fontWeight: 700, color: '#52525b', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                            Select / Change Room
                          </div>
                          <Select
                            value={selectedUnitNumber || activeUnit?.unitNumber}
                            onChange={(val) => updateSelectedUnit(String(val))}
                            style={{ width: '100%' }}
                            size="middle"
                          >
                            {unitsArr.map((u: any) => {
                              const isSold = u.status === 'sold' || u.status === 'rented';
                              const uRent = u.rent ?? u.price ?? selectedApartment?.rent ?? 0;
                              return (
                                <Option key={u.unitNumber} value={String(u.unitNumber)} disabled={isSold}>
                                  Room {u.unitNumber} · {u.layout || selectedApartment?.layout || '—'} · {curPrefix}{Number(uRent).toLocaleString()} {isSold ? '(Sold Out)' : ''}
                                </Option>
                              );
                            })}
                          </Select>
                        </div>
                      )}

                      <div style={{ textAlign: 'right' }}>
                        <Text strong style={{ color: '#0b0b0b', fontSize: 22, fontWeight: 800 }}>
                          {curPrefix}{Number(displayRent).toLocaleString()}
                          {(selectedApartment as any)?.listingPurpose !== 'sale' && (
                            <span style={{ fontSize: 13, fontWeight: 500, color: '#6b7280' }}>/month</span>
                          )}
                        </Text>
                        <br />
                        <Text type="secondary">{displayLayout} • {displayArea}㎡</Text>
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })()}
          </div>

          {/* Progress */}
          <div style={{ marginBottom: 18 }}>
            <Progress 
              percent={((currentStep + 1) / steps.length) * 100} 
              status="active"
              strokeColor="#0b0b0b"
              trailColor="#efefef"
            />
          </div>

          {/* Steps */}
          <Card
            style={{
              borderRadius: 24,
              border: '1px solid #ececec',
              boxShadow: '0 8px 30px rgba(11, 11, 11, 0.04)',
              background: '#ffffff',
            }}
          >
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
              <div style={{ marginTop: 28, paddingTop: 18, borderTop: '1px solid #f0f0f0', display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <Space>
                  {currentStep > 0 && (
                    <Button
                      onClick={handlePrev}
                      style={{ borderRadius: 999, height: 42, padding: '0 22px', borderColor: '#d4d4d4', color: '#0b0b0b', fontWeight: 600 }}
                    >
                      Previous
                    </Button>
                  )}
                  <Button 
                    type="primary" 
                    onClick={handleNext}
                    loading={loading}
                    disabled={isViewMode}
                  >
                    {isViewMode ? 'View Mode' : (currentStep === steps.length - 1 ? 'Submit Application' : 'Next →')}
                  </Button>
                </Space>
              </div>
            </Form>
          </Card>

          {/* Information Alert */}
          <Alert
            message="Application Information"
            description="Please ensure all information provided is accurate and complete. Incomplete applications may delay the approval process. After submission, email the required documents to SeaHome Admin using your registered email address."
            type="info"
            showIcon
            style={{ marginTop: 24 }}
          />
        </div>
      </Content>

      {/* Redirect Modal */}
      <Modal
        title="Application Submitted Successfully!"
        open={redirectModalVisible}
        onOk={() => {
          setRedirectModalVisible(false);
          navigate('/track-applied-apartments');
        }}
        onCancel={() => {
          setRedirectModalVisible(false);
          navigate('/track-applied-apartments');
        }}
        okText="Track Application"
        cancelText="Close"
        width={600}
      >
        <div style={{ padding: '20px 0' }}>
          <Alert
            message="Next Step: Send Required Documents"
            description={
              <div>
                <p style={{ marginBottom: 16 }}>
                  Your application has been submitted successfully! Please email the following required documents to SeaHome Admin:
                </p>
                <ul style={{ marginLeft: 20, marginBottom: 16 }}>
                  <li><strong>Resident Card (Copy)</strong> - Copy of your resident card (e.g., Alien Registration Card)</li>
                  <li><strong>School ID Card (if applicable)</strong> - Copy of your school ID card (if you are a student)</li>
                  <li><strong>Passport (Copy)</strong> - Copy of your passport (pages 1-4 and 5-8)</li>
                  <li><strong>Bank Book (Last 3 Months)</strong> - Last 3 months of bank statements or bank book</li>
                  <li><strong>Salary Sheets (Last 3 Months)</strong> - Last 3 months of salary sheets or employment letter</li>
                </ul>
                <p style={{ marginBottom: 0 }}>
                  You can track your application status from your dashboard.
                </p>
              </div>
            }
            type="info"
            showIcon
          />
        </div>
      </Modal>
    </Layout>
  );
};

export default ApplicationFormPage; 