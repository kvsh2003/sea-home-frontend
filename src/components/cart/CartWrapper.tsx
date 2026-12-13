import React from 'react';
import { useCart } from '../../contexts/CartContext';
import FloatingCartButton from '../FloatingCartButton';
import CartPanel from '../CartPanel';
import { useLocation } from 'react-router-dom';

const CartWrapper: React.FC = () => {
  const { state, closeCart } = useCart();
  const location = useLocation();
  const showFloatingButton = location.pathname === '/furniture';

  return (
    <>
      {showFloatingButton && <FloatingCartButton />}
      <CartPanel visible={state.isOpen} onClose={closeCart} />
    </>
  );
};

export default CartWrapper;
