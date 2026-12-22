import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  updateSEO,
  addStructuredData,
  removeStructuredData,
  generateOrganizationStructuredData,
  generateWebSiteStructuredData,
  generateBreadcrumbStructuredData,
  BreadcrumbItem,
} from '../../utils/seo';

interface RouteMetaConfig {
  title: string;
  description: string;
  keywords: string;
  canonicalPath?: string;
  breadcrumbs?: BreadcrumbItem[];
}

const PRIVATE_ROUTE_PREFIXES = [
  '/admin',
  '/user-management',
  '/analytics',
  '/inquiries',
  '/marketing',
  '/settings',
  '/support',
  '/user-dashboard',
  '/track-applied-apartments',
  '/list-property',
  '/company-dashboard',
  '/application-form',
  '/company-application',
  '/agent-dashboard',
  '/furniture-vendor',
  '/checkout',
  '/verify-email',
];

const PRIVATE_DYNAMIC_PATTERN =
  /^\/[^/]+\/(user-dashboard|company-dashboard|list-property|agent-dashboard)(\/|$)/;

const STATIC_ROUTE_META: Record<string, RouteMetaConfig> = {
  '/': {
    title: 'SeaHome Net | Apartments, Houses & Real Estate in Japan for Foreigners',
    description:
      'Find apartments for rent, homes for sale, share houses, commercial properties, and furniture in Japan with multilingual support for foreigners in Tokyo, Kanagawa, and nationwide.',
    keywords:
      'apartments in Japan, rent apartment Japan, Tokyo apartments for foreigners, buy house in Japan, share houses Japan, SeaHome Net, Japan real estate',
    canonicalPath: '/',
    breadcrumbs: [{ name: 'Home', path: '/' }],
  },
  '/home': {
    title: 'SeaHome Net | Apartments, Houses & Real Estate in Japan for Foreigners',
    description:
      'Find apartments for rent, homes for sale, share houses, commercial properties, and furniture in Japan with multilingual support for foreigners.',
    keywords:
      'apartments in Japan, rent apartment Japan, Tokyo apartments for foreigners, Japan real estate, SeaHome Net',
    canonicalPath: '/',
    breadcrumbs: [{ name: 'Home', path: '/' }],
  },
  '/properties': {
    title: 'Apartments & Properties for Rent in Japan | SeaHome Net',
    description:
      'Browse verified apartments and rental properties across Japan. Filter by station, rent, visa-friendly options, no guarantor, and furnished homes.',
    keywords:
      'Japan rental apartments, foreigner friendly apartments Japan, no guarantor apartment Tokyo, visa friendly housing Japan',
    canonicalPath: '/properties',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Properties', path: '/properties' },
    ],
  },
  '/buy-properties': {
    title: 'Properties & Houses for Sale in Japan | SeaHome Net',
    description:
      'Explore houses, condos, and investment properties for sale in Japan with end-to-end multilingual support for international buyers.',
    keywords:
      'buy property in Japan, houses for sale Japan, Tokyo real estate investment, buy apartment Japan foreigner',
    canonicalPath: '/buy-properties',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Buy Properties', path: '/buy-properties' },
    ],
  },
  '/share-apartments': {
    title: 'Share Houses & Shared Apartments in Japan | SeaHome Net',
    description:
      'Affordable share houses and shared apartments in Japan for students, working professionals, and newcomers. Flexible terms and multilingual support.',
    keywords:
      'share house Japan, shared apartment Tokyo, student housing Japan, affordable room rent Japan',
    canonicalPath: '/share-apartments',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Share Apartments', path: '/share-apartments' },
    ],
  },
  '/commercial-properties': {
    title: 'Commercial Real Estate & Office Spaces in Japan | SeaHome Net',
    description:
      'Find retail shops, offices, warehouses, and commercial spaces across Japan with bilingual brokerage support.',
    keywords:
      'commercial property Japan, office space Tokyo, retail space rent Japan, Japan business real estate',
    canonicalPath: '/commercial-properties',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Commercial Properties', path: '/commercial-properties' },
    ],
  },
  '/agents': {
    title: 'Find Multilingual Real Estate Agents in Japan | SeaHome Net',
    description:
      'Connect with experienced multilingual real estate agents in Japan speaking English, Japanese, Sinhala, Chinese, Korean, Nepali, and Hindi.',
    keywords:
      'real estate agent Japan, English speaking realtor Tokyo, bilingual property agent Japan',
    canonicalPath: '/agents',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Agents', path: '/agents' },
    ],
  },
  '/find-agent': {
    title: 'Find Multilingual Real Estate Agents in Japan | SeaHome Net',
    description:
      'Connect with experienced multilingual real estate agents in Japan speaking English, Japanese, Sinhala, Chinese, Korean, Nepali, and Hindi.',
    keywords:
      'real estate agent Japan, English speaking realtor Tokyo, bilingual property agent Japan',
    canonicalPath: '/agents',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Agents', path: '/agents' },
    ],
  },
  '/furniture': {
    title: 'Home Furniture & Appliances for Japan Apartments | SeaHome Net',
    description:
      'Shop beds, sofas, desks, appliances, and move-in furniture packages delivered directly to your new home in Japan.',
    keywords:
      'furniture Japan, apartment furniture Tokyo, move-in furniture package Japan, SeaHome furniture',
    canonicalPath: '/furniture',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Furniture', path: '/furniture' },
    ],
  },
  '/blog': {
    title: 'Japan Housing Guides, Real Estate News & Tips | SeaHome Net Blog',
    description:
      'Practical guides on renting apartments, buying property, visas, guarantors, and living in Japan as a foreigner.',
    keywords:
      'renting in Japan guide, living in Japan housing, Japan real estate blog, foreigner apartment guide Tokyo',
    canonicalPath: '/blog',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Blog', path: '/blog' },
    ],
  },
  '/buy-new-house': {
    title: 'Buy a New House in Japan | SeaHome Net',
    description:
      'Discover newly built homes in Japan with transparent pricing, financing guidance, and multilingual real estate consultants.',
    keywords:
      'buy new house Japan, new build homes Tokyo, Kanagawa new houses, Japan home buying guide',
    canonicalPath: '/buy-new-house',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Buy New House', path: '/buy-new-house' },
    ],
  },
  '/buy-home': {
    title: 'Buy Your Dream Home in Japan | SeaHome Net',
    description:
      'Step-by-step support to buy an apartment or family home in Japan as a resident or international buyer.',
    keywords:
      'buy home in Japan, Japan mortgage foreigners, Tokyo family home for sale',
    canonicalPath: '/buy-home',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Buy Home', path: '/buy-home' },
    ],
  },
  '/sell-property': {
    title: 'Sell Your Property in Japan | SeaHome Net',
    description:
      'List and sell your apartment, house, or commercial property in Japan to local and international buyers with SeaHome Net.',
    keywords:
      'sell property Japan, sell house Tokyo, list real estate Japan, SeaHome Net',
    canonicalPath: '/sell-property',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Sell Property', path: '/sell-property' },
    ],
  },
  '/about': {
    title: 'About SeaHome Net | Trusted Real Estate Partner in Japan',
    description:
      'Learn about SeaHome Net, our multilingual real estate team in Kanagawa & Tokyo, and how we help foreigners find homes across Japan.',
    keywords:
      'about SeaHome Net, Japan real estate company Yokosuka, multilingual realtor Japan',
    canonicalPath: '/about',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'About Us', path: '/about' },
    ],
  },
  '/contact': {
    title: 'Contact SeaHome Net | Multilingual Real Estate Support in Japan',
    description:
      'Contact SeaHome Net in Yokosuka, Kanagawa for apartment viewings, property inquiries, and multilingual housing assistance in Japan.',
    keywords:
      'contact SeaHome Net, Japan real estate inquiry, Yokosuka realtor contact',
    canonicalPath: '/contact',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Contact', path: '/contact' },
    ],
  },
  '/company-signup': {
    title: 'Partner Real Estate Company Registration | SeaHome Net',
    description:
      'Register your real estate company with SeaHome Net to list properties and reach international tenants and buyers in Japan.',
    keywords:
      'real estate partner Japan, list properties SeaHome Net, property management partner Japan',
    canonicalPath: '/company-signup',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Partner Signup', path: '/company-signup' },
    ],
  },
  '/terms': {
    title: 'Terms & Conditions | SeaHomeNet',
    description: 'Read the global Terms & Conditions for using the SeaHomeNet worldwide real estate platform.',
    keywords: 'SeaHomeNet terms and conditions, global real estate platform terms',
    canonicalPath: '/terms-and-conditions',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Terms & Conditions', path: '/terms-and-conditions' },
    ],
  },
  '/terms-and-conditions': {
    title: 'Terms & Conditions | SeaHomeNet',
    description: 'Read the global Terms & Conditions for using the SeaHomeNet worldwide real estate platform.',
    keywords: 'SeaHomeNet terms and conditions, global real estate platform terms',
    canonicalPath: '/terms-and-conditions',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Terms & Conditions', path: '/terms-and-conditions' },
    ],
  },
  '/privacy': {
    title: 'Privacy Policy | SeaHomeNet',
    description: 'Read how SeaHomeNet protects your personal information and data privacy worldwide.',
    keywords: 'SeaHomeNet privacy policy, global real estate data protection, GDPR',
    canonicalPath: '/privacy-policy',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Privacy Policy', path: '/privacy-policy' },
    ],
  },
  '/privacy-policy': {
    title: 'Privacy Policy | SeaHomeNet',
    description: 'Read how SeaHomeNet protects your personal information and data privacy worldwide.',
    keywords: 'SeaHomeNet privacy policy, global real estate data protection, GDPR',
    canonicalPath: '/privacy-policy',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Privacy Policy', path: '/privacy-policy' },
    ],
  },
  '/data-deletion': {
    title: 'User Data Deletion Instructions | SeaHomeNet',
    description: 'Instructions for requesting permanent deletion of your SeaHomeNet account and personal data.',
    keywords: 'SeaHomeNet data deletion, GDPR account deletion, Meta data deletion instructions',
    canonicalPath: '/data-deletion',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Data Deletion', path: '/data-deletion' },
    ],
  },
};

const LOCALE_MAP: Record<string, string> = {
  en: 'en_US',
  ja: 'ja_JP',
  zh: 'zh_CN',
  ko: 'ko_KR',
  ne: 'ne_NP',
  hi: 'hi_IN',
  si: 'si_LK',
};

const RouteSEO: React.FC = () => {
  const { pathname } = useLocation();
  const { i18n } = useTranslation();

  useEffect(() => {
    const cleanPath = pathname !== '/' ? pathname.replace(/\/+$/, '') : '/';
    const langCode = (i18n.language || 'en').split('-')[0];
    const ogLocale = LOCALE_MAP[langCode] || 'en_US';

    const isPrivate =
      PRIVATE_ROUTE_PREFIXES.some(
        (prefix) => cleanPath === prefix || cleanPath.startsWith(`${prefix}/`)
      ) || PRIVATE_DYNAMIC_PATTERN.test(cleanPath);

    if (isPrivate) {
      updateSEO({
        title: 'Dashboard | SeaHome Net',
        description: 'SeaHome Net account and management portal.',
        robots: 'noindex, nofollow',
        locale: ogLocale,
        lang: langCode,
      });
      removeStructuredData('breadcrumbs');
      removeStructuredData('detail');
      return;
    }

    // Clear previous page's detail schema on route navigation
    removeStructuredData('detail');

    const staticMeta = STATIC_ROUTE_META[cleanPath];
    if (staticMeta) {
      updateSEO({
        title: staticMeta.title,
        description: staticMeta.description,
        keywords: staticMeta.keywords,
        canonicalPath: staticMeta.canonicalPath || cleanPath,
        locale: ogLocale,
        lang: langCode,
      });
      if (staticMeta.breadcrumbs) {
        addStructuredData(
          generateBreadcrumbStructuredData(staticMeta.breadcrumbs),
          'breadcrumbs'
        );
      }
    } else if (cleanPath.startsWith('/property/')) {
      updateSEO({
        title: 'Property Details | SeaHome Net',
        description:
          'View full property specifications, nearby stations, rent breakdown, and schedule a viewing with SeaHome Net.',
        keywords: 'Japan apartment details, rent apartment Japan, SeaHome Net',
        canonicalPath: cleanPath,
        locale: ogLocale,
        lang: langCode,
      });
      addStructuredData(
        generateBreadcrumbStructuredData([
          { name: 'Home', path: '/' },
          { name: 'Properties', path: '/properties' },
          { name: 'Property Details', path: cleanPath },
        ]),
        'breadcrumbs'
      );
    } else if (cleanPath.startsWith('/furniture/')) {
      updateSEO({
        title: 'Furniture Details | SeaHome Net',
        description:
          'View dimensions, pricing, and delivery options for apartment furniture in Japan on SeaHome Net.',
        keywords: 'Japan apartment furniture, buy furniture Tokyo, SeaHome Net',
        canonicalPath: cleanPath,
        locale: ogLocale,
        lang: langCode,
      });
      addStructuredData(
        generateBreadcrumbStructuredData([
          { name: 'Home', path: '/' },
          { name: 'Furniture', path: '/furniture' },
          { name: 'Item Details', path: cleanPath },
        ]),
        'breadcrumbs'
      );
    } else if (cleanPath.startsWith('/agent/')) {
      updateSEO({
        title: 'Real Estate Agent Profile | SeaHome Net',
        description:
          'View agent experience, languages spoken, specializations, and contact details on SeaHome Net.',
        keywords: 'Japan real estate agent, bilingual realtor Japan, SeaHome Net',
        canonicalPath: cleanPath,
        locale: ogLocale,
        lang: langCode,
      });
      addStructuredData(
        generateBreadcrumbStructuredData([
          { name: 'Home', path: '/' },
          { name: 'Agents', path: '/agents' },
          { name: 'Agent Profile', path: cleanPath },
        ]),
        'breadcrumbs'
      );
    } else if (cleanPath.startsWith('/blog/')) {
      updateSEO({
        title: 'Japan Real Estate Article | SeaHome Net Blog',
        description:
          'Expert insights, housing guides, and tips for living in Japan from SeaHome Net.',
        keywords: 'Japan housing guide, real estate blog Japan, SeaHome Net',
        canonicalPath: cleanPath,
        type: 'article',
        locale: ogLocale,
        lang: langCode,
      });
      addStructuredData(
        generateBreadcrumbStructuredData([
          { name: 'Home', path: '/' },
          { name: 'Blog', path: '/blog' },
          { name: 'Article', path: cleanPath },
        ]),
        'breadcrumbs'
      );
    } else {
      updateSEO({
        canonicalPath: cleanPath,
        locale: ogLocale,
        lang: langCode,
      });
    }

    // Ensure Organization and WebSite schemas are present
    addStructuredData(generateOrganizationStructuredData(), 'organization');
    addStructuredData(generateWebSiteStructuredData(), 'website');
  }, [pathname, i18n.language]);

  return null;
};

export default RouteSEO;
