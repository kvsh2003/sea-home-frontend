/**
 * Path Constants
 * Centralized route paths for the application
 */

export const paths = {
  home: '/',
  properties: '/properties',
  propertyDetail: (id: string) => `/property/${id}`,
  agents: '/agents',
  findAgent: '/find-agent',
  agentProfile: (id: string) => `/agent/${id}`,
  furniture: '/furniture',
  furnitureDetail: (id: string) => `/furniture/${id}`,
  blog: '/blog',
  blogArticle: (id: string) => `/blog/${id}`,
  about: '/about',
  contact: '/contact',
  checkout: '/checkout',
  terms: '/terms',
  privacy: '/privacy',
  
  // Auth
  login: '/login',
  signup: '/signup',
  verifyEmail: '/verify-email',
  
  // Agent
  agentDashboard: '/agent-dashboard',
  
  // Furniture Vendor
  furnitureVendorLogin: '/furniture-vendor/login',
  furnitureVendorRegister: '/furniture-vendor/register',
  furnitureVendorDashboard: '/furniture-vendor/dashboard',
  
  // User
  userDashboard: '/user-dashboard', // Legacy - use getUserDashboardUrl instead
  getUserDashboardUrl: (userName?: string) => {
    if (userName) {
      const { getUserDashboardUrl: getUserUrl } = require('../utils/userUtils');
      return getUserUrl(userName);
    }
    return '/user-dashboard'; // Fallback
  },
  listProperty: '/list-property',
  
  // Company
  companyDashboard: (companyName?: string) => {
    if (companyName) {
      const { companyNameToSlug } = require('../utils/companyUtils');
      return `/${companyNameToSlug(companyName)}/company-dashboard`;
    }
    return '/user-dashboard'; // Fallback to user dashboard if company name not available
  },
  companySignup: '/company-signup',
  
  // Admin
  admin: '/admin',
  adminUsers: '/admin/users',
  adminFurniture: '/admin/furniture',
  adminAnalytics: '/admin/analytics-financial',
  adminInquiries: '/admin/apartments-inquiries',
  adminPropertyRequests: '/admin/homepage-property-requests',
  adminAgentManagement: '/admin/agent-management',
  adminNewsBlog: '/admin/news-blog',
  adminAppliedApartments: '/admin/applied-apartments',
  adminSettings: '/settings',
  
  // Other
  chatSpot: '/ChatSpot',
  applicationForm: '/application-form',
  companyApplication: (id: string) => `/company-application/${id}`,
  buyNewHouse: '/buy-new-house',
  buyHome: '/buy-home',
  sellProperty: '/sell-property',
};

export default paths;



















