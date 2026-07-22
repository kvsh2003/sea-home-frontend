import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate, Outlet } from 'react-router-dom';
import { ConfigProvider, App as AntApp } from 'antd';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { AuthProvider } from './contexts/AuthContext';
import { AgentAuthProvider } from './contexts/AgentAuthContext';
import { FurnitureVendorAuthProvider } from './contexts/FurnitureVendorAuthContext';
import { CartProvider } from './contexts/CartContext';
import { CurrencyProvider } from './contexts/CurrencyContext';
import { ENV_CONFIG } from './config/environment';
import './i18n/config';
import Header from './components/Header';
import GoToTop from './components/GoToTop';
import ScrollToTop from './components/ScrollToTop';
import CartWrapper from './components/CartWrapper';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';
import CompanyRoute from './components/CompanyRoute';
import AgentProtectedRoute from './components/AgentProtectedRoute';
import FurnitureVendorProtectedRoute from './components/FurnitureVendorProtectedRoute';
import FurnitureVendorRoute from './components/FurnitureVendorRoute';
import RoleBasedRedirect from './components/RoleBasedRedirect';
import AgentRedirect from './components/AgentRedirect';
import HomePage from './pages/HomePage';
import PropertyListPage from './pages/PropertyListPage';
import BuyPropertiesPage from './pages/BuyPropertiesPage';
import ShareApartmentsPage from './pages/ShareApartmentsPage';
import CommercialPropertiesPage from './pages/CommercialPropertiesPage';
import PropertyDetailPage from './pages/PropertyDetailPage';
import FindAgentPage from './pages/FindAgentPage';
import FurniturePage from './pages/FurniturePage';
import FurnitureDetailPage from './pages/FurnitureDetailPage';
import AdminDashboard from './pages/AdminDashboard';
import UserManagementDashboard from './pages/UserManagementDashboard';
import AdminFurnitureManagement from './pages/AdminFurnitureManagement';
import PropertyManagementPage from './pages/PropertyManagementPage';
import SupportAgentDashboard from './pages/SupportAgentDashboard';
import MarketingDashboard from './pages/MarketingDashboard';
import MarketingRoute from './components/MarketingRoute';
import AnalyticsFinancialDashboard from './pages/AnalyticsFinancialDashboard';
import ApartmentInquiryDashboard from './pages/ApartmentInquiryDashboard';
import AdminAgentDashboard from './pages/AdminAgentDashboard';
import BlogPage from './pages/BlogPage';
import UserDashboard from './pages/UserDashboard';
import TrackAppliedApartmentsPage from './pages/TrackAppliedApartmentsPage';
import PropertyListingPage from './pages/PropertyListingPage';
import CompanyDashboard from './pages/CompanyDashboard';
import NewsBlogDashboard from './pages/NewsBlogDashboard';
import ChatSpotDashboard from './pages/ChatSpotDashboard';
import ApplicationFormPage from './pages/ApplicationFormPage';
import CompanyApplicationView from './pages/CompanyApplicationView';
import CompanySignupPage from './pages/CompanySignupPage';
import AgentProfilePage from './pages/AgentProfilePage';
import AgentDashboard from './pages/AgentDashboard';
import AgentCalendarPage from './pages/AgentCalendarPage';
import BuyNewHousePage from './pages/BuyNewHousePage';
import BuyHomePage from './pages/BuyHomePage';
import SellPropertyPage from './pages/SellPropertyPage';
import FurnitureVendorLogin from './pages/FurnitureVendorLogin';
import FurnitureVendorRegister from './pages/FurnitureVendorRegister';
import FurnitureVendorDashboard from './pages/FurnitureVendorDashboard';
import AppliedApartmentsDashboard from './pages/AppliedApartmentsDashboard';
import HomepagePropertyRequestsDashboard from './pages/HomepagePropertyRequestsDashboard';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import BlogArticlePage from './pages/BlogArticlePage';
import CheckoutPage from './pages/CheckoutPage';
import VerifyEmailPage from './pages/VerifyEmailPage';
import TermsPage from './pages/TermsPage';
import PrivacyPage from './pages/PrivacyPage';
import AdminSettingsPage from './pages/AdminSettingsPage';
import SeamailPage from './pages/SeamailPage';
import TermsAcceptanceModal from './components/TermsAcceptanceModal';
import GoogleTranslateWrapper from './components/GoogleTranslateWrapper';

import { Navbar } from './layouts/Navbar';
import { Footer } from './layouts/Footer';
import { SLHomepage } from './pages/SLHomepage';
import { JapanRentalPage } from './pages/JapanHomepage';
import { BuyPage } from './pages/BuyPage';
import { InvestPage } from './pages/InvestPage';
import { CountryPage } from './pages/CountryPage';
import { HomePagePublic } from './pages/HomePagePublic';

// Layout wrapper for public pages — shows Navbar + Footer from layouts
const NavbarFooterLayout: React.FC = () => {
  return (
    <div className="min-h-screen bg-white text-slate-800 antialiased font-sans selection:bg-blue-500 selection:text-white flex flex-col">
      <Navbar />
      <div className="flex-1">
        <Outlet />
      </div>
      <Footer />
    </div>
  );
};

// Conditional Header component that hides header on dashboard pages
const ConditionalHeader: React.FC = () => {
  const location = useLocation();

  // Define routes where header should NOT be shown (dashboard and public landing pages)
  const hiddenHeaderRoutes = [
    '/',
    '/buy',
    '/invest',
    '/country',
    '/sl-homepage',
    '/japan-rental',
    '/user-dashboard',
    '/admin',
    '/company-dashboard',
    '/agent-dashboard',
    '/furniture-vendor-dashboard',
    '/furniture-vendor/dashboard',
    '/marketing',
    '/ChatSpot',
    '/seamail',
    '/admin/seamail',
    '/settings',
    '/application-form',
  ];

  // Check for company-specific routes (e.g., /company-name/seamail, /company-name/company-dashboard)
  const isCompanySpecificRoute = /^\/[^/]+\/(seamail|company-dashboard|list-property)/.test(location.pathname);

  // Check if current path starts with any of the hidden header routes
  const shouldHideHeader = hiddenHeaderRoutes.some(route => {
    if (route === '/') {
      return location.pathname === '/';
    }
    return location.pathname === route || location.pathname.startsWith(route + '/');
  }) || isCompanySpecificRoute;

  // Don't render header on dashboard and public landing pages
  if (shouldHideHeader) {
    return null;
  }

  return <Header />;
};

const App: React.FC = () => {
  return (
    <GoogleOAuthProvider clientId={ENV_CONFIG.GOOGLE.CLIENT_ID}>
      <ConfigProvider
        theme={{
          token: {
            colorPrimary: '#dc2626',
            borderRadius: 6,
          },
        }}
      >
        <AntApp>
          <AuthProvider>
            <AgentAuthProvider>
              <FurnitureVendorAuthProvider>
                <CartProvider>
                  <CurrencyProvider>
                    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
                      <ScrollToTop />
                      <RoleBasedRedirect>
                        <div className="App">
                          <GoogleTranslateWrapper />
                          <TermsAcceptanceModal />
                          <ConditionalHeader />
                          <GoToTop />
                          <CartWrapper />
                          <Routes>
                            {/* ── PUBLIC PAGES (with Navbar + Footer from layouts) ── */}
                            <Route element={<NavbarFooterLayout />}>
                              <Route path="/" element={<HomePagePublic />} />
                              <Route path="/buy" element={<BuyPage />} />
                              <Route path="/invest" element={<InvestPage />} />
                              <Route path="/country/:countryId" element={<CountryPage />} />
                              <Route path="/sl-homepage" element={<SLHomepage />} />
                              <Route path="/japan-rental" element={<JapanRentalPage />} />
                            </Route>
                            {/* ── EXISTING APP ROUTES (keep original layout) ── */}
                            <Route path="/home" element={<HomePage />} />
                            <Route path="/properties" element={<PropertyListPage />} />
                            <Route path="/buy-properties" element={<BuyPropertiesPage />} />
                            <Route path="/share-apartments" element={<ShareApartmentsPage />} />
                            <Route path="/commercial-properties" element={<CommercialPropertiesPage />} />
                            <Route path="/property/:id" element={<PropertyDetailPage />} />
                            <Route path="/agents" element={<FindAgentPage />} />
                            <Route path="/find-agent" element={<FindAgentPage />} />
                            <Route path="/agent/:agentId" element={<AgentProfilePage />} />
                            <Route path="/admin" element={
                              <AdminRoute>
                                <AdminDashboard />
                              </AdminRoute>
                            } />
                            <Route path="/admin/settings" element={
                              <AdminRoute>
                                <AdminSettingsPage />
                              </AdminRoute>
                            } />
                            <Route path="/admin/seamail" element={
                              <AdminRoute>
                                <SeamailPage />
                              </AdminRoute>
                            } />
                            <Route path="/settings" element={
                              <AdminRoute>
                                <AdminSettingsPage />
                              </AdminRoute>
                            } />
                            <Route path="/admin/users" element={
                              <AdminRoute>
                                <UserManagementDashboard />
                              </AdminRoute>
                            } />
                            <Route path="/admin/furniture" element={
                              <AdminRoute>
                                <AdminFurnitureManagement />
                              </AdminRoute>
                            } />
                            <Route path="/admin/property-management" element={
                              <AdminRoute>
                                <PropertyManagementPage />
                              </AdminRoute>
                            } />
                            <Route path="/admin/analytics-financial" element={
                              <AdminRoute>
                                <AnalyticsFinancialDashboard />
                              </AdminRoute>
                            } />
                            <Route path="/admin/apartments-inquiries" element={
                              <AdminRoute>
                                <ApartmentInquiryDashboard />
                              </AdminRoute>
                            } />
                            <Route path="/admin/homepage-property-requests" element={
                              <AdminRoute>
                                <HomepagePropertyRequestsDashboard />
                              </AdminRoute>
                            } />
                            <Route path="/admin/agent-management" element={
                              <AdminRoute>
                                <AdminAgentDashboard />
                              </AdminRoute>
                            } />
                            <Route path="/user-management" element={
                              <AdminRoute>
                                <UserManagementDashboard />
                              </AdminRoute>
                            } />
                            <Route path="/support" element={
                              <AdminRoute>
                                <SupportAgentDashboard />
                              </AdminRoute>
                            } />
                            <Route path="/marketing" element={
                              <MarketingRoute>
                                <MarketingDashboard />
                              </MarketingRoute>
                            } />
                            <Route path="/analytics" element={
                              <AdminRoute>
                                <AnalyticsFinancialDashboard />
                              </AdminRoute>
                            } />
                            <Route path="/inquiries" element={
                              <AdminRoute>
                                <ApartmentInquiryDashboard />
                              </AdminRoute>
                            } />
                            <Route path="/blog" element={<BlogPage />} />
                            <Route path="/blog/:id" element={<BlogArticlePage />} />
                            <Route path="/furniture" element={<FurniturePage />} />
                            <Route path="/furniture/:id" element={<FurnitureDetailPage />} />
                            {/* Dynamic user dashboard route - section in URL (e.g. /user-name/user-dashboard/overview) */}
                            <Route path="/:userName/user-dashboard/:section?" element={
                              <ProtectedRoute>
                                <UserDashboard />
                              </ProtectedRoute>
                            } />
                            {/* Legacy route - will be handled by RoleBasedRedirect to redirect to user-specific dashboard */}
                            <Route path="/user-dashboard" element={
                              <ProtectedRoute>
                                <RoleBasedRedirect>
                                  <UserDashboard />
                                </RoleBasedRedirect>
                              </ProtectedRoute>
                            } />
                            <Route path="/track-applied-apartments" element={
                              <ProtectedRoute>
                                <TrackAppliedApartmentsPage />
                              </ProtectedRoute>
                            } />
                            <Route path="/:companyName/list-property" element={
                              <CompanyRoute>
                                <PropertyListingPage />
                              </CompanyRoute>
                            } />
                            <Route path="/list-property" element={
                              <ProtectedRoute>
                                <PropertyListingPage />
                              </ProtectedRoute>
                            } />
                            <Route path="/:companyName/company-dashboard" element={
                              <CompanyRoute>
                                <CompanyDashboard />
                              </CompanyRoute>
                            } />
                            {/* Legacy route - redirect to company-specific URL */}
                            <Route path="/company-dashboard" element={<Navigate to="/" replace />} />
                            <Route path="/admin/news-blog" element={
                              <AdminRoute>
                                <NewsBlogDashboard />
                              </AdminRoute>
                            } />
                            <Route path="/ChatSpot" element={
                              <ProtectedRoute>
                                <ChatSpotDashboard />
                              </ProtectedRoute>
                            } />
                            <Route path="/seamail" element={
                              <ProtectedRoute>
                                <SeamailPage />
                              </ProtectedRoute>
                            } />
                            <Route path="/:companyName/seamail" element={
                              <CompanyRoute>
                                <SeamailPage />
                              </CompanyRoute>
                            } />
                            <Route path="/application-form" element={
                              <ProtectedRoute>
                                <ApplicationFormPage />
                              </ProtectedRoute>
                            } />
                            <Route path="/company-application/:applicationId" element={
                              <ProtectedRoute>
                                <CompanyApplicationView />
                              </ProtectedRoute>
                            } />
                            <Route path="/agent-signup" element={<Navigate to="/" replace />} />
                            <Route path="/company-signup" element={<CompanySignupPage />} />
                            {/* Dynamic agent dashboard route - each agent has unique URL */}
                            <Route path="/:agentName/agent-dashboard" element={
                              <AgentProtectedRoute>
                                <AgentDashboard />
                              </AgentProtectedRoute>
                            } />
                            <Route path="/:agentName/agent-dashboard/calendar" element={
                              <AgentProtectedRoute>
                                <AgentCalendarPage />
                              </AgentProtectedRoute>
                            } />
                            {/* Legacy route - will redirect to agent-specific dashboard */}
                            <Route path="/agent-dashboard" element={
                              <AgentProtectedRoute>
                                <AgentRedirect>
                                  <AgentDashboard />
                                </AgentRedirect>
                              </AgentProtectedRoute>
                            } />
                            <Route path="/agent-dashboard/calendar" element={
                              <AgentProtectedRoute>
                                <AgentRedirect>
                                  <AgentCalendarPage />
                                </AgentRedirect>
                              </AgentProtectedRoute>
                            } />
                            <Route path="/buy-new-house" element={<BuyNewHousePage />} />
                            <Route path="/buy-home" element={<BuyHomePage />} />
                            <Route path="/sell-property" element={<SellPropertyPage />} />

                            {/* Furniture Vendor Routes */}
                            <Route path="/furniture-vendor/login" element={<FurnitureVendorLogin />} />
                            <Route path="/furniture-vendor-login" element={<FurnitureVendorLogin />} />
                            <Route path="/furniture-vendor/register" element={<FurnitureVendorRegister />} />
                            <Route path="/furniture-vendor-register" element={<FurnitureVendorRegister />} />
                            <Route path="/furniture-vendor/dashboard" element={
                              <FurnitureVendorRoute>
                                <FurnitureVendorDashboard />
                              </FurnitureVendorRoute>
                            } />
                            <Route path="/furniture-vendor-dashboard" element={
                              <FurnitureVendorRoute>
                                <FurnitureVendorDashboard />
                              </FurnitureVendorRoute>
                            } />

                            {/* Applied Apartments Dashboard */}
                            <Route path="/admin/applied-apartments" element={
                              <AdminRoute>
                                <AppliedApartmentsDashboard />
                              </AdminRoute>
                            } />

                            {/* About and Contact Pages */}
                            <Route path="/about" element={<AboutPage />} />
                            <Route path="/contact" element={<ContactPage />} />

                            {/* Checkout Page */}
                            <Route path="/checkout" element={<CheckoutPage />} />
                            <Route path="/terms" element={<TermsPage />} />
                            <Route path="/privacy" element={<PrivacyPage />} />
                            <Route path="/verify-email" element={<VerifyEmailPage />} />

                            {/* Catch-all route to redirect invalid URLs to homepage */}
                            <Route path="*" element={<Navigate to="/" replace />} />
                          </Routes>
                        </div>
                      </RoleBasedRedirect>
                    </Router>
                  </CurrencyProvider>
                </CartProvider>
              </FurnitureVendorAuthProvider>
            </AgentAuthProvider>
          </AuthProvider>
        </AntApp>
      </ConfigProvider>
    </GoogleOAuthProvider>
  );
};

export default App; 