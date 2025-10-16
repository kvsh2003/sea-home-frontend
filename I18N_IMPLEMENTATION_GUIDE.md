# i18n Implementation Guide for SeaHome Net

## ✅ Completed Pages (8/37)

1. HomePage.tsx
2. HomepagePropertyRequestsDashboard.tsx
3. AboutPage.tsx
4. ContactPage.tsx
5. VerifyEmailPage.tsx
6. AgentLoginPage.tsx
7. AgentSignupPage.tsx
8. Header.tsx (LanguageSwitcher component added)

## 📋 Remaining Pages to Translate (29/37)

### Admin Pages
- [ ] AdminAgentDashboard.tsx
- [ ] AdminDashboard.tsx
- [ ] AdminSettingsPage.tsx

### Agent Pages
- [ ] AgentDashboard.tsx
- [ ] AgentProfilePage.tsx

### Application & Property Pages
- [ ] ApplicationFormPage.tsx
- [ ] AppliedApartmentsDashboard.tsx
- [ ] ApartmentInquiryDashboard.tsx
- [ ] PropertyDetailPage.tsx
- [ ] PropertyListingPage.tsx
- [ ] PropertyListPage.tsx
- [ ] BuyNewHousePage.tsx
- [ ] SellPropertyPage.tsx

### User & Company Pages
- [ ] UserDashboard.tsx
- [ ] UserManagementDashboard.tsx
- [ ] CompanyDashboard.tsx
- [ ] CompanyApplicationView.tsx

### Vendor Pages
- [ ] FurniturePage.tsx
- [ ] FurnitureVendorDashboard.tsx
- [ ] FurnitureVendorLogin.tsx
- [ ] FurnitureVendorRegister.tsx

### Communication & Support
- [ ] ChatSpotDashboard.tsx
- [ ] SupportAgentDashboard.tsx

### Content & Marketing
- [ ] BlogPage.tsx
- [ ] BlogArticlePage.tsx
- [ ] NewsBlogDashboard.tsx
- [ ] MarketingDashboard.tsx

### Financial & Analytics
- [ ] AnalyticsFinancialDashboard.tsx
- [ ] CheckoutPage.tsx

### Legal Pages
- [ ] TermsPage.tsx
- [ ] PrivacyPage.tsx

### Other
- [ ] FindAgentPage.tsx

## 🔧 Implementation Pattern

### For Each Page:

#### 1. Import useTranslation
```typescript
import { useTranslation } from 'react-i18next';
```

#### 2. Add hook in component
```typescript
const YourComponent: React.FC = () => {
  const { t } = useTranslation();
  // ...
```

#### 3. Replace text with translation keys
```typescript
// Before:
<Title>Dashboard</Title>
<Button>Submit</Button>
<message.success('Data saved successfully')>

// After:
<Title>{t('dashboard.title')}</Title>
<Button>{t('dashboard.submit')}</Button>
<message.success(t('dashboard.messages.saveSuccess'))>
```

#### 4. Add keys to both locale files

**en.json:**
```json
{
  "dashboard": {
    "title": "Dashboard",
    "submit": "Submit",
    "messages": {
      "saveSuccess": "Data saved successfully"
    }
  }
}
```

**ja.json:**
```json
{
  "dashboard": {
    "title": "ダッシュボード",
    "submit": "送信",
    "messages": {
      "saveSuccess": "データが正常に保存されました"
    }
  }
}
```

## 💡 Tips

1. **Organize by page:** Each page gets its own top-level key (e.g., `"dashboard"`, `"blog"`, `"contact"`)
2. **Group related text:** Use nested objects for sections (e.g., `"dashboard.table.column"`)
3. **Dynamic content:** For lists/arrays, use keys like `"members.yuki.name"`
4. **Form validation:** Translate error messages in rules
5. **Status/Tags:** Use dynamic keys: `t(\`status.\${statusValue}\`)`

## 🚀 Quick Start for Any Page

1. Open the page file
2. Add `import { useTranslation } from 'react-i18next';`
3. Add `const { t } = useTranslation();` at component start
4. Find all hardcoded strings
5. Replace with `{t('key')}` pattern
6. Add those keys to both `en.json` and `ja.json`
7. Test by switching language in header

## ✨ Language Switcher Location

The language toggle is in the **Header component** (top navigation bar):
- Desktop: Shows as `EN ⟷ 日本語` toggle switch
- Mobile: Shows in the drawer menu

Users can switch languages and all translated content updates immediately!

