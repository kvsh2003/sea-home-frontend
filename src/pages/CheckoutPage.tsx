import React, { useState, useEffect } from 'react';
import {
  Typography,
  Row,
  Col,
  Card,
  Button,
  Form,
  Input,
  Select,
  Divider,
  Space,
  message,
  Steps,
  Result,
  Alert,
  Checkbox,
  Radio,
  InputNumber,
  Tag,
  List,
  Avatar,
  Badge,
  Spin
} from 'antd';
import {
  ShoppingCartOutlined,
  UserOutlined,
  EnvironmentOutlined,
  CreditCardOutlined,
  CheckCircleOutlined,
  ArrowLeftOutlined,
  LockOutlined,
  SafetyCertificateOutlined,
  TruckOutlined,
  GiftOutlined,
  DollarOutlined
} from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { normalizeImageUrl } from '../utils/imageUrl';
import Footer from '../components/Footer';

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;
const { TextArea } = Input;

interface ShippingInfo {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  prefecture: string;
  postalCode: string;
  country: string;
}

interface PaymentInfo {
  cardNumber: string;
  cardHolder: string;
  expiryDate: string;
  cvv: string;
  paymentMethod: 'credit' | 'paypal' | 'bank' | 'cod';
}

const CheckoutPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { state, clearCart, getTotalPrice, getTotalItems } = useCart();

  // Add error boundary state
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Error boundary effect
  useEffect(() => {
    const handleError = (error: ErrorEvent) => {
      console.error('Checkout page error:', error);
      setHasError(true);
      setErrorMessage('An error occurred. Please refresh the page.');
    };

    window.addEventListener('error', handleError);
    return () => window.removeEventListener('error', handleError);
  }, []);
  
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [orderComplete, setOrderComplete] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');
  const [shippingForm] = Form.useForm();
  const [paymentForm] = Form.useForm();

  // Redirect if cart is empty
  useEffect(() => {
    if (state.items.length === 0 && !orderComplete) {
      message.warning('Your cart is empty. Redirecting to furniture page...');
      navigate('/furniture');
    }
  }, [state.items.length, navigate, orderComplete]);

  const steps = [
    {
      title: 'Order Summary',
      icon: <ShoppingCartOutlined />,
    },
    {
      title: 'Shipping Info',
      icon: <EnvironmentOutlined />,
    },
    {
      title: 'Payment',
      icon: <CreditCardOutlined />,
    },
    {
      title: 'Confirmation',
      icon: <CheckCircleOutlined />,
    },
  ];

  const handleNext = () => {
    try {
      if (currentStep === 0) {
        setCurrentStep(1);
      } else if (currentStep === 1) {
        shippingForm.validateFields().then(() => {
          setCurrentStep(2);
        }).catch((error) => {
          console.error('Shipping form validation error:', error);
          message.error('Please fill in all required shipping information.');
        });
      } else if (currentStep === 2) {
        paymentForm.validateFields().then(() => {
          handlePlaceOrder();
        }).catch((error) => {
          console.error('Payment form validation error:', error);
          message.error('Please fill in all required payment information.');
        });
      }
    } catch (error) {
      console.error('Error in handleNext:', error);
      message.error('An error occurred. Please try again.');
    }
  };

  const handlePrev = () => {
    setCurrentStep(currentStep - 1);
  };

  const handlePlaceOrder = async () => {
    try {
      setLoading(true);
      
      // Simulate order processing
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Generate order number
      const newOrderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
      setOrderNumber(newOrderNumber);
      
      // Clear cart
      clearCart();
      
      // Move to confirmation step
      setCurrentStep(3);
      setOrderComplete(true);
      
      message.success('Order placed successfully!');
    } catch (error) {
      console.error('Error placing order:', error);
      message.error('Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const calculateSubtotal = () => {
    try {
      return getTotalPrice() || 0;
    } catch (error) {
      console.error('Error calculating subtotal:', error);
      return 0;
    }
  };

  const calculateShipping = () => {
    return 1500; // Fixed shipping cost in JPY
  };

  const calculateTax = () => {
    try {
      return Math.round(calculateSubtotal() * 0.1); // 10% tax
    } catch (error) {
      console.error('Error calculating tax:', error);
      return 0;
    }
  };

  const calculateTotal = () => {
    try {
      const baseTotal = calculateSubtotal() + calculateShipping() + calculateTax();
      // Add COD fee if payment method is cash on delivery
      const paymentMethod = paymentForm.getFieldValue('paymentMethod');
      const codFee = paymentMethod === 'cod' ? 500 : 0;
      return baseTotal + codFee;
    } catch (error) {
      console.error('Error calculating total:', error);
      return 0;
    }
  };

  const renderOrderSummary = () => {
    try {
      return (
        <Card title="Order Summary" style={{ marginBottom: '24px' }}>
          <List
            dataSource={state.items || []}
            renderItem={(item) => (
          <List.Item>
            <List.Item.Meta
              avatar={
                <Avatar
                  src={normalizeImageUrl(item.thumbnail)}
                  size={60}
                  shape="square"
                />
              }
              title={item.name}
              description={
                <div>
                  <Text type="secondary">Vendor: {item.vendor.companyName}</Text>
                  <br />
                  <Text type="secondary">Quantity: {item.quantity}</Text>
                </div>
              }
            />
            <div style={{ textAlign: 'right' }}>
              <Text strong style={{ fontSize: '16px', color: '#ff6b35' }}>
                ¥{(item.price * item.quantity).toLocaleString()}
              </Text>
            </div>
          </List.Item>
        )}
      />
      
      <Divider />
      
      <div style={{ padding: '16px 0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
          <Text>Subtotal ({getTotalItems()} items):</Text>
          <Text>¥{calculateSubtotal().toLocaleString()}</Text>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
          <Text>Shipping:</Text>
          <Text>¥{calculateShipping().toLocaleString()}</Text>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
          <Text>Tax (10%):</Text>
          <Text>¥{calculateTax().toLocaleString()}</Text>
        </div>
        {paymentForm.getFieldValue('paymentMethod') === 'cod' && (
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <Text>COD Fee:</Text>
            <Text>¥500</Text>
          </div>
        )}
        <Divider style={{ margin: '8px 0' }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
          <Text strong style={{ fontSize: '18px' }}>Total:</Text>
          <Text strong style={{ fontSize: '18px', color: '#ff6b35' }}>
            ¥{calculateTotal().toLocaleString()}
          </Text>
        </div>
      </div>
    </Card>
      );
    } catch (error) {
      console.error('Error rendering order summary:', error);
      return (
        <Card title="Order Summary" style={{ marginBottom: '24px' }}>
          <div style={{ textAlign: 'center', padding: '20px' }}>
            <Text type="secondary">Error loading order summary</Text>
          </div>
        </Card>
      );
    }
  };

  const renderShippingForm = () => (
    <Card title="Shipping Information" style={{ marginBottom: '24px' }}>
      <Form
        form={shippingForm}
        layout="vertical"
        initialValues={{
          country: 'Japan',
          prefecture: 'Tokyo'
        }}
      >
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="firstName"
              label="First Name"
              rules={[{ required: true, message: 'Please enter your first name' }]}
            >
              <Input prefix={<UserOutlined />} placeholder="First Name" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="lastName"
              label="Last Name"
              rules={[{ required: true, message: 'Please enter your last name' }]}
            >
              <Input prefix={<UserOutlined />} placeholder="Last Name" />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="email"
              label="Email"
              rules={[
                { required: true, message: 'Please enter your email' },
                { type: 'email', message: 'Please enter a valid email' }
              ]}
            >
              <Input placeholder="Email" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="phone"
              label="Phone Number"
              rules={[{ required: true, message: 'Please enter your phone number' }]}
            >
              <Input placeholder="Phone Number" />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item
          name="address"
          label="Address"
          rules={[{ required: true, message: 'Please enter your address' }]}
        >
          <TextArea rows={3} placeholder="Street Address" />
        </Form.Item>

        <Row gutter={16}>
          <Col span={8}>
            <Form.Item
              name="postalCode"
              label="Postal Code"
              rules={[{ required: true, message: 'Please enter postal code' }]}
            >
              <Input placeholder="Postal Code" />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item
              name="city"
              label="City"
              rules={[{ required: true, message: 'Please enter city' }]}
            >
              <Input placeholder="City" />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item
              name="prefecture"
              label="Prefecture"
              rules={[{ required: true, message: 'Please select prefecture' }]}
            >
              <Select placeholder="Select State / Province">
                <Option value="Tokyo">Tokyo</Option>
                <Option value="Osaka">Osaka</Option>
                <Option value="Kyoto">Kyoto</Option>
                <Option value="Yokohama">Yokohama</Option>
                <Option value="Nagoya">Nagoya</Option>
                <Option value="Sapporo">Sapporo</Option>
                <Option value="Kobe">Kobe</Option>
                <Option value="Fukuoka">Fukuoka</Option>
              </Select>
            </Form.Item>
          </Col>
        </Row>

        <Form.Item
          name="country"
          label="Country"
          rules={[{ required: true, message: 'Please select country' }]}
        >
          <Select>
            <Option value="Japan">Japan</Option>
            <Option value="United States">United States</Option>
            <Option value="Canada">Canada</Option>
            <Option value="United Kingdom">United Kingdom</Option>
            <Option value="Australia">Australia</Option>
          </Select>
        </Form.Item>

        <Form.Item
          name="notes"
          label="Delivery Notes (Optional)"
        >
          <TextArea rows={2} placeholder="Any special delivery instructions..." />
        </Form.Item>
      </Form>
    </Card>
  );

  const renderPaymentForm = () => (
    <Card title="Payment Information" style={{ marginBottom: '24px' }}>
      <Form
        form={paymentForm}
        layout="vertical"
        initialValues={{
          paymentMethod: 'credit'
        }}
      >
                 <Form.Item
           name="paymentMethod"
           label="Payment Method"
           rules={[{ required: true, message: 'Please select a payment method' }]}
         >
           <Radio.Group>
             <Space direction="vertical">
               <Radio value="credit">
                 <Space>
                   <CreditCardOutlined />
                   <Text>Credit/Debit Card</Text>
                 </Space>
               </Radio>
               <Radio value="paypal">
                 <Space>
                   <SafetyCertificateOutlined />
                   <Text>PayPal</Text>
                 </Space>
               </Radio>
               <Radio value="bank">
                 <Space>
                   <LockOutlined />
                   <Text>Bank Transfer</Text>
                 </Space>
               </Radio>
               <Radio value="cod">
                 <Space>
                   <DollarOutlined />
                   <Text>Cash on Delivery (COD)</Text>
                 </Space>
               </Radio>
             </Space>
           </Radio.Group>
         </Form.Item>

        <Form.Item
          noStyle
          shouldUpdate={(prevValues, currentValues) => prevValues.paymentMethod !== currentValues.paymentMethod}
        >
          {({ getFieldValue }) => {
            const paymentMethod = getFieldValue('paymentMethod');
            
            if (paymentMethod === 'credit') {
              return (
                <>
                  <Row gutter={16}>
                    <Col span={24}>
                      <Form.Item
                        name="cardNumber"
                        label="Card Number"
                        rules={[
                          { required: true, message: 'Please enter card number' },
                          { pattern: /^\d{16}$/, message: 'Please enter a valid 16-digit card number' }
                        ]}
                      >
                        <Input placeholder="1234 5678 9012 3456" maxLength={16} />
                      </Form.Item>
                    </Col>
                  </Row>

                  <Row gutter={16}>
                    <Col span={12}>
                      <Form.Item
                        name="cardHolder"
                        label="Cardholder Name"
                        rules={[{ required: true, message: 'Please enter cardholder name' }]}
                      >
                        <Input placeholder="John Doe" />
                      </Form.Item>
                    </Col>
                    <Col span={6}>
                      <Form.Item
                        name="expiryDate"
                        label="Expiry Date"
                        rules={[
                          { required: true, message: 'Please enter expiry date' },
                          { pattern: /^(0[1-9]|1[0-2])\/([0-9]{2})$/, message: 'Please enter in MM/YY format' }
                        ]}
                      >
                        <Input placeholder="MM/YY" maxLength={5} />
                      </Form.Item>
                    </Col>
                    <Col span={6}>
                      <Form.Item
                        name="cvv"
                        label="CVV"
                        rules={[
                          { required: true, message: 'Please enter CVV' },
                          { pattern: /^\d{3,4}$/, message: 'Please enter a valid CVV' }
                        ]}
                      >
                        <Input placeholder="123" maxLength={4} />
                      </Form.Item>
                    </Col>
                  </Row>
                </>
              );
            }
            
            return null;
          }}
        </Form.Item>

                 <Form.Item
           noStyle
           shouldUpdate={(prevValues, currentValues) => prevValues.paymentMethod !== currentValues.paymentMethod}
         >
           {({ getFieldValue }) => {
             const paymentMethod = getFieldValue('paymentMethod');
             
             if (paymentMethod === 'cod') {
               return (
                 <Alert
                   message="Cash on Delivery"
                   description="Pay with cash when your order is delivered. Please have the exact amount ready. Additional COD fee of ¥500 will be added to your total."
                   type="warning"
                   showIcon
                   icon={<DollarOutlined />}
                   style={{ marginBottom: '16px' }}
                 />
               );
             }
             
             return (
               <Alert
                 message="Secure Payment"
                 description="Your payment information is encrypted and secure. We use industry-standard SSL encryption to protect your data."
                 type="info"
                 showIcon
                 icon={<LockOutlined />}
                 style={{ marginBottom: '16px' }}
               />
             );
           }}
         </Form.Item>
      </Form>
    </Card>
  );

  const renderConfirmation = () => (
    <Result
      status="success"
      icon={<CheckCircleOutlined />}
      title="Order Placed Successfully!"
      subTitle={`Order Number: ${orderNumber}`}
      extra={[
        <Button
          type="primary"
          key="continue"
          onClick={() => navigate('/furniture')}
          size="large"
        >
          Continue Shopping
        </Button>,
        <Button
          key="dashboard"
          onClick={() => navigate('/user-dashboard')}
          size="large"
        >
          View Orders
        </Button>
      ]}
    >
      <div style={{ textAlign: 'left', maxWidth: '600px', margin: '0 auto' }}>
        <Card title="Order Details" style={{ marginBottom: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <Text>Order Total:</Text>
            <Text strong>¥{calculateTotal().toLocaleString()}</Text>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <Text>Items:</Text>
            <Text>{getTotalItems()} items</Text>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <Text>Estimated Delivery:</Text>
            <Text>3-5 business days</Text>
          </div>
        </Card>

        <Alert
          message="What's Next?"
          description="You will receive an email confirmation shortly. We'll also send you tracking information once your order ships."
          type="info"
          showIcon
          style={{ marginBottom: '16px' }}
        />

        <Alert
          message="Need Help?"
          description="If you have any questions about your order, please contact our customer support team."
          type="info"
          showIcon
        />
      </div>
    </Result>
  );

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return renderOrderSummary();
      case 1:
        return renderShippingForm();
      case 2:
        return renderPaymentForm();
      case 3:
        return renderConfirmation();
      default:
        return null;
    }
  };

  // Show error state if there's an error
  if (hasError) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 0' }}>
        <Alert
          message="Error"
          description={errorMessage}
          type="error"
          showIcon
          action={
            <Button type="primary" onClick={() => window.location.reload()}>
              Refresh Page
            </Button>
          }
        />
      </div>
    );
  }

  if (state.items.length === 0 && !orderComplete) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 0' }}>
        <Spin size="large" />
        <div style={{ marginTop: '16px' }}>
          <Text>Redirecting...</Text>
        </div>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: '#fafafa', minHeight: '100vh' }}>
      {/* Header */}
      <div style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        padding: '40px 0',
        textAlign: 'center'
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 24px' }}>
          <Title level={1} style={{ color: 'white', marginBottom: '16px' }}>
            Checkout
          </Title>
          <Paragraph style={{ color: 'rgba(255, 255, 255, 0.9)', fontSize: '18px' }}>
            Complete your purchase securely
          </Paragraph>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 24px' }}>
        <Row gutter={[32, 32]}>
          {/* Left Column - Steps and Forms */}
          <Col xs={24} lg={16}>
            <Card>
              <Steps
                current={currentStep}
                items={steps}
                style={{ marginBottom: '32px' }}
              />
              
              {renderStepContent()}
              
              {/* Navigation Buttons */}
              {currentStep < 3 && (
                <div style={{ textAlign: 'center', marginTop: '32px' }}>
                  <Space size="large">
                    {currentStep > 0 && (
                      <Button
                        size="large"
                        icon={<ArrowLeftOutlined />}
                        onClick={handlePrev}
                      >
                        Previous
                      </Button>
                    )}
                    <Button
                      type="primary"
                      size="large"
                      onClick={handleNext}
                      loading={loading}
                      style={{
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        border: 'none',
                        borderRadius: '8px'
                      }}
                    >
                      {currentStep === 2 ? 'Place Order' : 'Next'}
                    </Button>
                  </Space>
                </div>
              )}
            </Card>
          </Col>

          {/* Right Column - Order Summary (Fixed) */}
          <Col xs={24} lg={8}>
            <div style={{ position: 'sticky', top: '24px' }}>
              <Card title="Order Summary" style={{ marginBottom: '16px' }}>
                <div style={{ padding: '16px 0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <Text>Subtotal:</Text>
                    <Text>¥{calculateSubtotal().toLocaleString()}</Text>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <Text>Shipping:</Text>
                    <Text>¥{calculateShipping().toLocaleString()}</Text>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                    <Text>Tax:</Text>
                    <Text>¥{calculateTax().toLocaleString()}</Text>
                  </div>
                  {paymentForm.getFieldValue('paymentMethod') === 'cod' && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <Text>COD Fee:</Text>
                      <Text>¥500</Text>
                    </div>
                  )}
                  <Divider style={{ margin: '8px 0' }} />
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                    <Text strong style={{ fontSize: '18px' }}>Total:</Text>
                    <Text strong style={{ fontSize: '18px', color: '#ff6b35' }}>
                      ¥{calculateTotal().toLocaleString()}
                    </Text>
                  </div>
                </div>
              </Card>

              <Card title="Security & Trust">
                <Space direction="vertical" style={{ width: '100%' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <LockOutlined style={{ color: '#52c41a' }} />
                    <Text>SSL Encrypted</Text>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <SafetyCertificateOutlined style={{ color: '#1890ff' }} />
                    <Text>Secure Payment</Text>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <TruckOutlined style={{ color: '#722ed1' }} />
                    <Text>Fast Delivery</Text>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <GiftOutlined style={{ color: '#fa8c16' }} />
                    <Text>Quality Guarantee</Text>
                  </div>
                </Space>
              </Card>
            </div>
          </Col>
        </Row>
      </div>

      <Footer />
    </div>
  );
};

export default CheckoutPage;
