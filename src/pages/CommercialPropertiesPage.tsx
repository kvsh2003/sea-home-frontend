import React from 'react';
import PropertyListPage from './PropertyListPage';

const CommercialPropertiesPage: React.FC = () => {
  return (
    <PropertyListPage
      defaultCategory="commercial"
      eyebrowText="COMMERCIAL REAL ESTATE"
      titleText="Commercial Properties."
      subtitleText="Offices, retail spaces, and commercial investments."
    />
  );
};

export default CommercialPropertiesPage;
