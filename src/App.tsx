import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { ConfigProvider, App as AntApp } from 'antd';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { AuthProvider } from './contexts/AuthContext';
import { AgentAuthProvider } from './contexts/AgentAuthContext';
import { FurnitureVendorAuthProvider } from './contexts/FurnitureVendorAuthContext';
import { CartProvider } from './contexts/CartContext';
import { CurrencyProvider } from './contexts/CurrencyContext';
import { ENV_CONFIG } from './config/environment';
import './i18n/config';
import './styles/soltera-theme.css';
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
import AdminShell from './components/admin/AdminShell';
import BlogPage from './pages/BlogPage';
import UserDashboard from './pages/UserDashboard';
import TrackAppliedApartmentsPage from './pages/TrackAppliedApartmentsPage';
import PropertyListingPage from './pages/PropertyListingPage';
import CompanyDashboard from './pages/CompanyDashboard';
import NewsBlogDashboard from './pages/NewsBlogDashboard';
import ApplicationFormPage from './pages/ApplicationFormPage';
import CompanyApplicationView from './pages/CompanyApplicationView';
import CompanySignupPage from './pages/CompanySignupPage';
import AgentProfilePage from './pages/AgentProfilePage';
import CompanySubAgentsPage from './pages/CompanySubAgentsPage';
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
import TermsAcceptanceModal from './components/TermsAcceptanceModal';
import GoogleTranslateWrapper from './components/GoogleTranslateWrapper';
import RouteSEO from './components/RouteSEO';

// Conditional Header component — renders navbar on all pages except internal dashboards
const ConditionalHeader: React.FC = () => {
  const location = useLocation();
  const dashboardRoutes = [
    "/user-dashboard",
    "/admin",
    "/agent-dashboard",
    "/furniture-vendor-dashboard",
    "/furniture-vendor/dashboard",
    "/marketing",
    "/settings",
    "/application-form",
  ];

  const isDashboard =
    dashboardRoutes.some(
      (route) =>
        location.pathname === route ||
        location.pathname.startsWith(route + "/") ||
        location.pathname.includes("/user-dashboard") ||
        location.pathname.includes("/company-dashboard") ||
        location.pathname.includes("/agent-dashboard") ||
        location.pathname.includes("/list-property") ||
        location.pathname.includes("/edit-property")
    );

  if (isDashboard) {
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
            colorPrimary: "#dc2626",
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
                    <Router
                      future={{
                        v7_startTransition: true,
                        v7_relativeSplatPath: true,
                      }}
                    >
                      <RouteSEO />
                      <ScrollToTop />
                      <RoleBasedRedirect>
                        <div className="App">
                          <GoogleTranslateWrapper />
                          <TermsAcceptanceModal />
                          <ConditionalHeader />
                          <GoToTop />
                          <CartWrapper />
                          <Routes>
                            <Route path="/" element={<HomePage />} />
                            <Route path="/home" element={<HomePage />} />
                            <Route
                              path="/properties"
                              element={
                                <PropertyListPage
                                  key="rent"
                                  defaultCategory="rent"
                                  eyebrowText="APARTMENT LENDING"
                                  titleText="Apartment Lending."
                                  subtitleText="Find verified apartments and homes for rent worldwide."
                                />
                              }
                            />
                            <Route
                              path="/buy-properties"
                              element={<BuyPropertiesPage key="sale" />}
                            />
                            <Route
                              path="/share-apartments"
                              element={<ShareApartmentsPage key="share" />}
                            />
                            <Route
                              path="/commercial-properties"
                              element={<Navigate to="/" replace />}
                            />
                            <Route
                              path="/property/:id"
                              element={<PropertyDetailPage />}
                            />
                            <Route path="/agents" element={<FindAgentPage />} />
                            <Route
                              path="/find-agent"
                              element={<FindAgentPage />}
                            />
                            <Route
                              path="/agent/:agentId/sub-agents"
                              element={<CompanySubAgentsPage />}
                            />
                            <Route
                              path="/agent/:agentId"
                              element={<AgentProfilePage />}
                            />
                            {/* Admin shell keeps Quick Actions left panel on every admin section */}
                            <Route
                              element={
                                <AdminRoute>
                                  <AdminShell />
                                </AdminRoute>
                              }
                            >
                              <Route
                                path="/admin"
                                element={<AdminDashboard />}
                              />
                              <Route
                                path="/admin/users"
                                element={<UserManagementDashboard />}
                              />
                              <Route
                                path="/admin/furniture"
                                element={<AdminFurnitureManagement />}
                              />
                              <Route
                                path="/admin/property-management"
                                element={<PropertyManagementPage />}
                              />
                              <Route
                                path="/admin/analytics-financial"
                                element={<AnalyticsFinancialDashboard />}
                              />
                              <Route
                                path="/admin/apartments-inquiries"
                                element={<ApartmentInquiryDashboard />}
                              />
                              <Route
                                path="/admin/homepage-property-requests"
                                element={<HomepagePropertyRequestsDashboard />}
                              />
                              <Route
                                path="/admin/agent-management"
                                element={<AdminAgentDashboard />}
                              />
                              <Route
                                path="/admin/news-blog"
                                element={<NewsBlogDashboard />}
                              />
                              <Route
                                path="/admin/applied-apartments"
                                element={<AppliedApartmentsDashboard />}
                              />
                              <Route
                                path="/admin/settings"
                                element={<AdminSettingsPage />}
                              />
                              <Route
                                path="/user-management"
                                element={<UserManagementDashboard />}
                              />
                              <Route
                                path="/analytics"
                                element={<AnalyticsFinancialDashboard />}
                              />
                              <Route
                                path="/inquiries"
                                element={<ApartmentInquiryDashboard />}
                              />
                            </Route>
                            <Route
                              element={
                                <MarketingRoute>
                                  <AdminShell />
                                </MarketingRoute>
                              }
                            >
                              <Route
                                path="/marketing"
                                element={<MarketingDashboard />}
                              />
                            </Route>
                            <Route
                              path="/settings"
                              element={
                                <AdminRoute>
                                  <AdminSettingsPage />
                                </AdminRoute>
                              }
                            />
                            <Route
                              path="/support"
                              element={
                                <AdminRoute>
                                  <SupportAgentDashboard />
                                </AdminRoute>
                              }
                            />
                            <Route path="/blog" element={<Navigate to="/" replace />} />
                            <Route path="/blog/*" element={<Navigate to="/" replace />} />
                            <Route path="/furniture" element={<Navigate to="/" replace />} />
                            <Route path="/furniture/*" element={<Navigate to="/" replace />} />
                            {/* Dynamic user dashboard route - section in URL (e.g. /user-name/user-dashboard/overview) */}
                            <Route
                              path="/:userName/user-dashboard/:section?"
                              element={
                                <ProtectedRoute allowedRoles={['user']}>
                                  <UserDashboard />
                                </ProtectedRoute>
                              }
                            />
                            {/* Legacy route - will be handled by RoleBasedRedirect to redirect to user-specific dashboard */}
                            <Route
                              path="/user-dashboard"
                              element={
                                <ProtectedRoute allowedRoles={['user']}>
                                  <RoleBasedRedirect>
                                    <UserDashboard />
                                  </RoleBasedRedirect>
                                </ProtectedRoute>
                              }
                            />
                            <Route
                              path="/track-applied-apartments"
                              element={
                                <ProtectedRoute allowedRoles={['user']}>
                                  <TrackAppliedApartmentsPage />
                                </ProtectedRoute>
                              }
                            />
                            <Route
                              path="/:companyName/list-property"
                              element={
                                <CompanyRoute>
                                  <PropertyListingPage />
                                </CompanyRoute>
                              }
                            />
                            <Route
                              path="/list-property"
                              element={
                                <CompanyRoute>
                                  <PropertyListingPage />
                                </CompanyRoute>
                              }
                            />
                            <Route
                              path="/:userName/:userId/company-dashboard/:section"
                              element={
                                <CompanyRoute>
                                  <CompanyDashboard />
                                </CompanyRoute>
                              }
                            />
                            <Route
                              path="/:userName/:userId/company-dashboard"
                              element={
                                <CompanyRoute>
                                  <CompanyDashboard />
                                </CompanyRoute>
                              }
                            />
                            {/* Legacy: /:companyName/company-dashboard → handled inside CompanyDashboard redirect */}
                            <Route
                              path="/:companyName/company-dashboard"
                              element={
                                <CompanyRoute>
                                  <CompanyDashboard />
                                </CompanyRoute>
                              }
                            />
                            <Route
                              path="/company-dashboard"
                              element={<Navigate to="/" replace />}
                            />
                            <Route
                              path="/application-form"
                              element={
                                <ProtectedRoute allowedRoles={['user', 'company', 'company_agent'] as any}>
                                  <ApplicationFormPage />
                                </ProtectedRoute>
                              }
                            />
                            <Route
                              path="/company-application/:applicationId"
                              element={
                                <ProtectedRoute allowedRoles={['company', 'company_agent', 'admin'] as any}>
                                  <CompanyApplicationView />
                                </ProtectedRoute>
                              }
                            />
                            <Route
                              path="/agent-signup"
                              element={<Navigate to="/" replace />}
                            />
                            <Route
                              path="/company-signup"
                              element={<CompanySignupPage />}
                            />
                            {/* Dynamic agent dashboard route - each agent has unique URL */}
                            <Route
                              path="/:agentName/agent-dashboard"
                              element={
                                <AgentProtectedRoute>
                                  <AgentDashboard />
                                </AgentProtectedRoute>
                              }
                            />
                            <Route
                              path="/:agentName/agent-dashboard/calendar"
                              element={
                                <AgentProtectedRoute>
                                  <AgentCalendarPage />
                                </AgentProtectedRoute>
                              }
                            />
                            {/* Legacy route - will redirect to agent-specific dashboard */}
                            <Route
                              path="/agent-dashboard"
                              element={
                                <AgentProtectedRoute>
                                  <AgentRedirect>
                                    <AgentDashboard />
                                  </AgentRedirect>
                                </AgentProtectedRoute>
                              }
                            />
                            <Route
                              path="/agent-dashboard/calendar"
                              element={
                                <AgentProtectedRoute>
                                  <AgentRedirect>
                                    <AgentCalendarPage />
                                  </AgentRedirect>
                                </AgentProtectedRoute>
                              }
                            />
                            <Route
                              path="/buy-new-house"
                              element={<BuyNewHousePage />}
                            />
                            <Route path="/buy-home" element={<BuyHomePage />} />
                            <Route
                              path="/sell-property"
                              element={<SellPropertyPage />}
                            />

                            {/* Furniture Vendor Routes */}
                            <Route
                              path="/furniture-vendor/login"
                              element={<FurnitureVendorLogin />}
                            />
                            <Route
                              path="/furniture-vendor-login"
                              element={<FurnitureVendorLogin />}
                            />
                            <Route
                              path="/furniture-vendor/register"
                              element={<FurnitureVendorRegister />}
                            />
                            <Route
                              path="/furniture-vendor-register"
                              element={<FurnitureVendorRegister />}
                            />
                            <Route
                              path="/furniture-vendor/dashboard"
                              element={
                                <FurnitureVendorRoute>
                                  <FurnitureVendorDashboard />
                                </FurnitureVendorRoute>
                              }
                            />
                            <Route
                              path="/furniture-vendor-dashboard"
                              element={
                                <FurnitureVendorRoute>
                                  <FurnitureVendorDashboard />
                                </FurnitureVendorRoute>
                              }
                            />

                            {/* About and Contact Pages */}
                            <Route path="/about" element={<AboutPage />} />
                            <Route path="/contact" element={<ContactPage />} />

                            {/* Checkout Page */}
                            <Route
                              path="/checkout"
                              element={
                                <ProtectedRoute allowedRoles={['user']}>
                                  <CheckoutPage />
                                </ProtectedRoute>
                              }
                            />
                            <Route path="/terms" element={<TermsPage />} />
                            <Route path="/privacy" element={<PrivacyPage />} />
                            <Route
                              path="/verify-email"
                              element={<VerifyEmailPage />}
                            />

                            {/* Catch-all route to redirect invalid URLs to homepage */}
                            <Route
                              path="*"
                              element={<Navigate to="/" replace />}
                            />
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
