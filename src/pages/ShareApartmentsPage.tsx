import React from 'react';
import PropertyListPage from './PropertyListPage';

const ShareApartmentsPage: React.FC = () => {
  return (
    <PropertyListPage
      defaultCategory="share"
      eyebrowText="SHARED LIVING"
      titleText="Share Apartments."
      subtitleText="Furnished share houses and co-living spaces ready to move in."
    />
  );
};

export default ShareApartmentsPage;
