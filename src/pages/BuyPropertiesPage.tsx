import React from 'react';
import PropertyListPage from './PropertyListPage';

const BuyPropertiesPage: React.FC = () => {
  return (
    <PropertyListPage
      defaultCategory="sale"
      eyebrowText="FOR SALE PORTFOLIO"
      titleText="Buy Properties."
      subtitleText="Apartments and houses available for purchase worldwide."
    />
  );
};

export default BuyPropertiesPage;
