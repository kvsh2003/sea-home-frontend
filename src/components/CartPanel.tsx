import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  Drawer,
  Typography,
  List,
  Button,
  Space,
  InputNumber,
  Empty,
  Divider,
  message,
  Badge
} from 'antd';
import {
  ShoppingCartOutlined,
  DeleteOutlined,
  CloseOutlined,
  MinusOutlined,
  PlusOutlined
} from '@ant-design/icons';
import { useCart, CartItem } from '../contexts/CartContext';
import { useNavigate } from 'react-router-dom';

const { Title, Text } = Typography;

interface CartPanelProps {
  visible: boolean;
  onClose: () => void;
}

const CartPanel: React.FC<CartPanelProps> = ({ visible, onClose }) => {
  const { t } = useTranslation();
  const { state, removeItem, updateQuantity, clearCart, getTotalItems, getTotalPrice } = useCart();
  const navigate = useNavigate();

  const handleQuantityChange = (item: CartItem, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeItem(item._id);
      message.success(t('cartPanel.removedFromCart', { name: item.name }));
    } else {
      updateQuantity(item._id, newQuantity);
    }
  };

  const handleRemoveItem = (item: CartItem) => {
    removeItem(item._id);
    message.success(t('cartPanel.removedFromCart', { name: item.name }));
  };

  const handleCheckout = () => {
    if (state.items.length === 0) {
      message.warning(t('cartPanel.cartIsEmpty'));
      return;
    }
    onClose(); // Close the cart panel
    navigate('/checkout'); // Navigate to checkout page
  };

  const handleClearCart = () => {
    clearCart();
    message.success(t('cartPanel.cartCleared'));
  };

  return (
    <Drawer
      title={
        <Space>
          <ShoppingCartOutlined />
          <span>{t('cartPanel.title')}</span>
          {getTotalItems() > 0 && (
            <Badge count={getTotalItems()} size="small" />
          )}
        </Space>
      }
      placement="right"
      onClose={onClose}
      open={visible}
      width={400}
      extra={
        <Button
          type="text"
          icon={<CloseOutlined />}
          onClick={onClose}
        />
      }
    >
      {state.items.length === 0 ? (
        <Empty
          description={t('cartPanel.empty')}
          style={{ marginTop: '60px' }}
        >
          <Button type="primary" onClick={onClose}>
            {t('cartPanel.continueShopping')}
          </Button>
        </Empty>
      ) : (
        <>
          <List
            dataSource={state.items}
            renderItem={(item) => (
              <List.Item
                style={{ padding: '12px 0' }}
                actions={[
                  <Button
                    type="text"
                    danger
                    icon={<DeleteOutlined />}
                    onClick={() => handleRemoveItem(item)}
                    size="small"
                  />
                ]}
              >
                <List.Item.Meta
                  avatar={
                    <img
                      src={item.thumbnail}
                      alt={item.name}
                      style={{
                        width: '60px',
                        height: '60px',
                        objectFit: 'cover',
                        borderRadius: '8px'
                      }}
                    />
                  }
                  title={
                    <Text strong style={{ fontSize: '14px' }}>
                      {item.name}
                    </Text>
                  }
                  description={
                    <div>
                      <Text type="secondary" style={{ fontSize: '12px' }}>
                        {item.vendor.companyName}
                      </Text>
                      <div style={{ marginTop: '4px' }}>
                        <Text strong style={{ color: '#ff6b35', fontSize: '16px' }}>
                          ¥{item.price.toLocaleString()}
                        </Text>
                      </div>
                    </div>
                  }
                />
                <div style={{ textAlign: 'center' }}>
                  <Space>
                    <Button
                      type="text"
                      size="small"
                      icon={<MinusOutlined />}
                      onClick={() => handleQuantityChange(item, item.quantity - 1)}
                    />
                    <InputNumber
                      min={1}
                      max={99}
                      value={item.quantity}
                      onChange={(value) => handleQuantityChange(item, value || 1)}
                      size="small"
                      style={{ width: '60px' }}
                    />
                    <Button
                      type="text"
                      size="small"
                      icon={<PlusOutlined />}
                      onClick={() => handleQuantityChange(item, item.quantity + 1)}
                    />
                  </Space>
                  <div style={{ marginTop: '4px' }}>
                    <Text type="secondary" style={{ fontSize: '12px' }}>
                      {t('cartPanel.itemTotal', { total: (item.price * item.quantity).toLocaleString() })}
                    </Text>
                  </div>
                </div>
              </List.Item>
            )}
          />

          <Divider />

          <div style={{ padding: '16px 0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <Text>{t('cartPanel.subtotal', { count: getTotalItems() })}</Text>
              <Text strong>¥{getTotalPrice().toLocaleString()}</Text>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
              <Text>{t('cartPanel.shipping')}</Text>
              <Text>{t('cartPanel.free')}</Text>
            </div>
            <Divider style={{ margin: '8px 0' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
              <Text strong style={{ fontSize: '16px' }}>{t('cartPanel.total')}</Text>
              <Text strong style={{ fontSize: '16px', color: '#ff6b35' }}>
                ¥{getTotalPrice().toLocaleString()}
              </Text>
            </div>

            <Space direction="vertical" style={{ width: '100%' }}>
              <Button
                type="primary"
                size="large"
                block
                onClick={handleCheckout}
                style={{
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  border: 'none',
                  borderRadius: '8px'
                }}
              >
                {t('cartPanel.proceedToCheckout')}
              </Button>
              <Button
                size="large"
                block
                onClick={handleClearCart}
                danger
              >
                {t('cartPanel.clearCart')}
              </Button>
            </Space>
          </div>
        </>
      )}
    </Drawer>
  );
};

export default CartPanel;
