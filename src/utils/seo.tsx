import React from 'react';

interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string;
  image?: string;
  url?: string;
  type?: string;
  siteName?: string;
  locale?: string;
}

/**
 * SEO Utility Functions
 * Helps with meta tags and structured data for better search engine visibility
 */

export const updateSEO = (props: SEOProps) => {
  const {
    title = 'SeaHome Net - Your Dream Home in Japan',
    description = 'Find your perfect apartment in Japan. We provide comprehensive real estate services with multilingual support for foreigners.',
    keywords = 'apartments Japan, rent Japan, Japan real estate, Tokyo apartments, Japan housing',
    image = '/images/seahome-og-image.jpg',
    url = window.location.href,
    type = 'website',
    siteName = 'SeaHome Net',
    locale = 'en_US'
  } = props;

  // Update title
  document.title = title;

  // Update or create meta tags
  const updateMetaTag = (name: string, content: string, property = false) => {
    const attribute = property ? 'property' : 'name';
    let meta = document.querySelector(`meta[${attribute}="${name}"]`);
    
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute(attribute, name);
      document.head.appendChild(meta);
    }
    
    meta.setAttribute('content', content);
  };

  // Basic meta tags
  updateMetaTag('description', description);
  updateMetaTag('keywords', keywords);
  updateMetaTag('viewport', 'width=device-width, initial-scale=1.0');

  // Open Graph tags
  updateMetaTag('og:title', title, true);
  updateMetaTag('og:description', description, true);
  updateMetaTag('og:image', image, true);
  updateMetaTag('og:url', url, true);
  updateMetaTag('og:type', type, true);
  updateMetaTag('og:site_name', siteName, true);
  updateMetaTag('og:locale', locale, true);

  // Twitter Card tags
  updateMetaTag('twitter:card', 'summary_large_image');
  updateMetaTag('twitter:title', title);
  updateMetaTag('twitter:description', description);
  updateMetaTag('twitter:image', image);

  // Canonical URL
  let canonical = document.querySelector('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  canonical.setAttribute('href', url);
};

/**
 * Generate structured data (JSON-LD) for properties
 */
export const generatePropertyStructuredData = (property: {
  title: string;
  description: string;
  price: number;
  currency: string;
  location: string;
  images: string[];
  url: string;
  availability?: string;
}) => {
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: property.title,
    description: property.description,
    image: property.images,
    offers: {
      '@type': 'Offer',
      price: property.price,
      priceCurrency: property.currency,
      availability: property.availability || 'https://schema.org/InStock',
      url: property.url
    },
    address: {
      '@type': 'PostalAddress',
      addressLocality: property.location
    }
  };

  return JSON.stringify(structuredData);
};

/**
 * Generate structured data for organization
 */
export const generateOrganizationStructuredData = () => {
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'SeaHome Net',
    url: window.location.origin,
    logo: `${window.location.origin}/images/logo.png`,
    description: 'Your trusted partner in finding your dream home in Japan. We provide comprehensive real estate services with multilingual support.',
    address: {
      '@type': 'PostalAddress',
      streetAddress: '2-6 Oihama-cho',
      addressLocality: 'Yokosuka',
      addressRegion: 'Kanagawa',
      postalCode: '237-0064',
      addressCountry: 'JP'
    },
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: '+81-46-876-6363',
      contactType: 'customer service',
      email: 'info@seahomenet.com',
      availableLanguage: ['English', 'Japanese', 'Chinese', 'Korean', 'Nepali', 'Hindi', 'Sinhala']
    },
    sameAs: [
      'https://www.facebook.com/seahomenet',
      'https://www.twitter.com/seahomenet',
      'https://www.instagram.com/seahomenet',
      'https://www.linkedin.com/company/seahomenet'
    ]
  };

  return JSON.stringify(structuredData);
};

/**
 * Add structured data script to page
 */
export const addStructuredData = (data: string) => {
  // Remove existing structured data script if any
  const existingScript = document.querySelector('script[type="application/ld+json"]');
  if (existingScript) {
    existingScript.remove();
  }

  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.text = data;
  document.head.appendChild(script);
};

export default {
  updateSEO,
  generatePropertyStructuredData,
  generateOrganizationStructuredData,
  addStructuredData
};
