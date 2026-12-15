export const SITE_URL = 'https://www.seahomenet.com';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/sea-home/SeaHomeNet Detective Mascot Logo.png`;

export interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string;
  image?: string;
  url?: string;
  canonicalPath?: string;
  type?: string;
  siteName?: string;
  locale?: string;
  robots?: string;
  ogImageAlt?: string;
  author?: string;
  publishedTime?: string;
  modifiedTime?: string;
  lang?: string;
}

export interface BreadcrumbItem {
  name: string;
  path: string;
}

const resolveAbsoluteUrl = (input: string, base: string = SITE_URL): string => {
  const trimmed = String(input || '').trim();
  if (!trimmed) return DEFAULT_OG_IMAGE;
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    return trimmed;
  }
  const normalizedPath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return `${base}${normalizedPath}`;
};

const upsertMetaTag = (name: string, content: string, property = false) => {
  const attribute = property ? 'property' : 'name';
  let meta = document.querySelector(`meta[${attribute}="${name}"]`);

  if (!meta) {
    meta = document.createElement('meta');
    meta.setAttribute(attribute, name);
    document.head.appendChild(meta);
  }

  meta.setAttribute('content', content);
};

const removeMetaTag = (name: string, property = false) => {
  const attribute = property ? 'property' : 'name';
  const meta = document.querySelector(`meta[${attribute}="${name}"]`);
  if (meta) {
    meta.remove();
  }
};

/**
 * SEO Utility Functions
 * Updates title, meta tags, canonical URL, Open Graph, Twitter Cards, and JSON-LD structured data.
 */
export const updateSEO = (props: SEOProps) => {
  const {
    title = 'SeaHome Net | Apartments, Houses & Real Estate in Japan for Foreigners',
    description = 'Find apartments, houses for sale, share houses, commercial properties, and furniture in Japan. SeaHome Net offers multilingual real estate support for foreigners across Tokyo, Kanagawa, and Japan.',
    keywords = 'apartments in Japan, rent apartment Japan, Tokyo apartments for foreigners, Japan real estate, buy house in Japan, share apartments Japan, SeaHome Net',
    image = DEFAULT_OG_IMAGE,
    url,
    canonicalPath,
    type = 'website',
    siteName = 'SeaHome Net',
    locale = 'en_US',
    robots = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    ogImageAlt = title,
    author,
    publishedTime,
    modifiedTime,
    lang,
  } = props;

  if (lang && document.documentElement) {
    document.documentElement.lang = lang;
  }

  const resolvedUrl = canonicalPath
    ? resolveAbsoluteUrl(canonicalPath, SITE_URL)
    : url
      ? resolveAbsoluteUrl(url, SITE_URL)
      : `${SITE_URL}${window.location.pathname || '/'}`;

  const resolvedImage = resolveAbsoluteUrl(image, SITE_URL);
  const isNoIndex = robots.toLowerCase().includes('noindex');

  document.title = title;

  // Standard meta tags
  upsertMetaTag('description', description);
  upsertMetaTag('keywords', keywords);
  upsertMetaTag('robots', robots);
  upsertMetaTag('googlebot', robots);

  // Open Graph tags
  upsertMetaTag('og:title', title, true);
  upsertMetaTag('og:description', description, true);
  upsertMetaTag('og:image', resolvedImage, true);
  upsertMetaTag('og:image:alt', ogImageAlt, true);
  upsertMetaTag('og:url', resolvedUrl, true);
  upsertMetaTag('og:type', type, true);
  upsertMetaTag('og:site_name', siteName, true);
  upsertMetaTag('og:locale', locale, true);

  if (type === 'article') {
    if (publishedTime) upsertMetaTag('article:published_time', publishedTime, true);
    if (modifiedTime) upsertMetaTag('article:modified_time', modifiedTime, true);
    if (author) upsertMetaTag('article:author', author, true);
  } else {
    removeMetaTag('article:published_time', true);
    removeMetaTag('article:modified_time', true);
    removeMetaTag('article:author', true);
  }

  // Twitter Card tags
  upsertMetaTag('twitter:card', 'summary_large_image');
  upsertMetaTag('twitter:title', title);
  upsertMetaTag('twitter:description', description);
  upsertMetaTag('twitter:image', resolvedImage);

  // Canonical URL (omit on noindex routes per search engine best practices)
  const existingCanonical = document.querySelector('link[rel="canonical"]');
  if (isNoIndex) {
    if (existingCanonical) existingCanonical.remove();
  } else {
    const canonical = existingCanonical || document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    canonical.setAttribute('href', resolvedUrl);
    if (!existingCanonical) {
      document.head.appendChild(canonical);
    }
  }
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
  propertyType?: string;
  area?: number;
  rooms?: number;
}) => {
  const resolvedImages = (property.images || [])
    .filter(Boolean)
    .map((img) => resolveAbsoluteUrl(img, SITE_URL));

  const structuredData: Record<string, any> = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateListing',
    name: property.title,
    description: property.description,
    url: resolveAbsoluteUrl(property.url, SITE_URL),
    image: resolvedImages.length > 0 ? resolvedImages : [DEFAULT_OG_IMAGE],
    offers: {
      '@type': 'Offer',
      price: property.price,
      priceCurrency: property.currency || 'JPY',
      availability: property.availability || 'https://schema.org/InStock',
      url: resolveAbsoluteUrl(property.url, SITE_URL),
    },
    address: {
      '@type': 'PostalAddress',
      addressLocality: property.location || 'Japan',
      addressCountry: 'JP',
    },
  };

  if (property.area && property.area > 0) {
    structuredData.floorSize = {
      '@type': 'QuantitativeValue',
      value: property.area,
      unitCode: 'MTK',
    };
  }
  if (property.rooms && property.rooms > 0) {
    structuredData.numberOfRooms = property.rooms;
  }

  return JSON.stringify(structuredData);
};

/**
 * Generate structured data (JSON-LD) for furniture products
 */
export const generateFurnitureStructuredData = (item: {
  name: string;
  description: string;
  price: number;
  currency?: string;
  images: string[];
  url: string;
  brand?: string;
  rating?: number;
  reviewCount?: number;
  inStock?: boolean;
}) => {
  const resolvedImages = (item.images || [])
    .filter(Boolean)
    .map((img) => resolveAbsoluteUrl(img, SITE_URL));

  const structuredData: Record<string, any> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: item.name,
    description: item.description,
    image: resolvedImages.length > 0 ? resolvedImages : [DEFAULT_OG_IMAGE],
    brand: {
      '@type': 'Brand',
      name: item.brand || 'SeaHome Net',
    },
    offers: {
      '@type': 'Offer',
      price: item.price,
      priceCurrency: item.currency || 'JPY',
      availability:
        item.inStock === false
          ? 'https://schema.org/OutOfStock'
          : 'https://schema.org/InStock',
      url: resolveAbsoluteUrl(item.url, SITE_URL),
    },
  };

  if (item.rating && item.reviewCount && item.reviewCount > 0) {
    structuredData.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: item.rating,
      reviewCount: item.reviewCount,
    };
  }

  return JSON.stringify(structuredData);
};

/**
 * Generate structured data (JSON-LD) for blog articles
 */
export const generateArticleStructuredData = (article: {
  title: string;
  description: string;
  image?: string;
  url: string;
  publishDate?: string;
  authorName?: string;
  keywords?: string[];
}) => {
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: article.title,
    description: article.description,
    image: resolveAbsoluteUrl(article.image || DEFAULT_OG_IMAGE, SITE_URL),
    url: resolveAbsoluteUrl(article.url, SITE_URL),
    datePublished: article.publishDate || '2025-01-01',
    author: {
      '@type': 'Person',
      name: article.authorName || 'SeaHome Net Editorial Team',
    },
    publisher: {
      '@type': 'Organization',
      name: 'SeaHome Net',
      logo: {
        '@type': 'ImageObject',
        url: DEFAULT_OG_IMAGE,
      },
    },
    keywords: article.keywords?.join(', '),
  };

  return JSON.stringify(structuredData);
};

/**
 * Generate structured data (JSON-LD) for real estate agents
 */
export const generateAgentStructuredData = (agent: {
  name: string;
  jobTitle?: string;
  description: string;
  image?: string;
  url: string;
  email?: string;
  telephone?: string;
  location?: string;
  languages?: string[];
}) => {
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateAgent',
    name: agent.name,
    jobTitle: agent.jobTitle || 'Real Estate Agent',
    description: agent.description,
    image: resolveAbsoluteUrl(agent.image || DEFAULT_OG_IMAGE, SITE_URL),
    url: resolveAbsoluteUrl(agent.url, SITE_URL),
    email: agent.email,
    telephone: agent.telephone,
    areaServed: {
      '@type': 'Country',
      name: 'Japan',
    },
    knowsLanguage: agent.languages,
    worksFor: {
      '@type': 'Organization',
      name: 'SeaHome Net',
      url: SITE_URL,
    },
  };

  return JSON.stringify(structuredData);
};

/**
 * Generate structured data for organization / real estate agency
 */
export const generateOrganizationStructuredData = () => {
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateAgent',
    '@id': `${SITE_URL}/#organization`,
    name: 'SeaHome Net',
    url: SITE_URL,
    logo: DEFAULT_OG_IMAGE,
    image: DEFAULT_OG_IMAGE,
    description:
      'Your trusted partner in finding your dream home in Japan. Comprehensive real estate services with multilingual support for foreigners.',
    areaServed: {
      '@type': 'Country',
      name: 'Japan',
    },
    address: {
      '@type': 'PostalAddress',
      streetAddress: '2-6 Oihama-cho',
      addressLocality: 'Yokosuka',
      addressRegion: 'Kanagawa',
      postalCode: '237-0064',
      addressCountry: 'JP',
    },
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: '+81-46-876-6363',
      contactType: 'customer service',
      email: 'info@seahomenet.com',
      availableLanguage: [
        'English',
        'Japanese',
        'Chinese',
        'Korean',
        'Nepali',
        'Hindi',
        'Sinhala',
      ],
    },
    sameAs: [
      'https://www.facebook.com/seahomenet',
      'https://www.twitter.com/seahomenet',
      'https://www.instagram.com/seahomenet',
      'https://www.linkedin.com/company/seahomenet',
    ],
  };

  return JSON.stringify(structuredData);
};

/**
 * Generate WebSite structured data with Sitelinks SearchBox
 */
export const generateWebSiteStructuredData = () => {
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    name: 'SeaHome Net',
    url: SITE_URL,
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${SITE_URL}/properties?search={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };

  return JSON.stringify(structuredData);
};

/**
 * Generate BreadcrumbList structured data
 */
export const generateBreadcrumbStructuredData = (items: BreadcrumbItem[]) => {
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: resolveAbsoluteUrl(item.path, SITE_URL),
    })),
  };

  return JSON.stringify(structuredData);
};

/**
 * Add or replace a specific JSON-LD structured data script on the page
 */
export const addStructuredData = (data: string, schemaId: string = 'page') => {
  const selector = `script[type="application/ld+json"][data-seo-schema="${schemaId}"]`;
  const existingScript = document.querySelector(selector);
  if (existingScript) {
    existingScript.remove();
  }

  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.setAttribute('data-seo-schema', schemaId);
  script.text = data;
  document.head.appendChild(script);
};

export const removeStructuredData = (schemaId: string) => {
  const script = document.querySelector(
    `script[type="application/ld+json"][data-seo-schema="${schemaId}"]`
  );
  if (script) {
    script.remove();
  }
};

export default {
  SITE_URL,
  DEFAULT_OG_IMAGE,
  updateSEO,
  generatePropertyStructuredData,
  generateFurnitureStructuredData,
  generateArticleStructuredData,
  generateAgentStructuredData,
  generateOrganizationStructuredData,
  generateWebSiteStructuredData,
  generateBreadcrumbStructuredData,
  addStructuredData,
  removeStructuredData,
};
