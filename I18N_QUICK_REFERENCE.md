# 🚀 i18n Quick Reference Guide

## ✅ Status: **COMPLETE** (37/37 Pages - 100%)

---

## 📁 Key Files

| File | Purpose |
|------|---------|
| `src/i18n/config.ts` | i18n configuration & setup |
| `src/i18n/locales/en.json` | English translations (967 lines, 900+ keys) |
| `src/i18n/locales/ja.json` | Japanese translations (967 lines, 900+ keys) |
| `src/components/LanguageSwitcher.tsx` | Language toggle component |
| `src/index.tsx` | i18n initialization |

---

## 🎯 Quick Usage

### In Any Component
```typescript
import { useTranslation } from 'react-i18next';

const MyComponent = () => {
  const { t } = useTranslation();
  
  return (
    <div>
      <h1>{t('section.title')}</h1>
      <p>{t('section.description')}</p>
      <button>{t('section.button')}</button>
    </div>
  );
};
```

### Common Patterns
```typescript
// Simple text
{t('home.welcome')}

// With variables
{t('user.greeting', { name: 'John' })}

// Form labels
<Form.Item label={t('form.email')} />

// Validation messages
rules={[{ required: true, message: t('form.required') }]}

// Success/Error messages
message.success(t('messages.saveSuccess'));
message.error(t('messages.saveError'));
```

---

## 🌍 Language Switching

### For Users
1. Click the toggle in the header (EN/JP)
2. Language preference is saved automatically
3. Works across all pages

### Programmatically
```typescript
const { i18n } = useTranslation();

// Change language
i18n.changeLanguage('ja'); // Japanese
i18n.changeLanguage('en'); // English

// Get current language
const currentLang = i18n.language; // 'en' or 'ja'
```

---

## ➕ Adding New Translations

### Step 1: Add to en.json
```json
{
  "newSection": {
    "title": "New Title",
    "button": "Click Me"
  }
}
```

### Step 2: Add to ja.json
```json
{
  "newSection": {
    "title": "新しいタイトル",
    "button": "クリックしてください"
  }
}
```

### Step 3: Use in Component
```typescript
{t('newSection.title')}
{t('newSection.button')}
```

---

## 📊 All Translated Pages (37/37)

### Public Pages (10) ✅
- HomePage, AboutPage, ContactPage
- PropertyListPage, PropertyDetailPage
- BuyNewHousePage, SellPropertyPage
- FurniturePage, TermsPage, PrivacyPage

### Auth Pages (5) ✅
- AgentLoginPage, AgentSignupPage
- FurnitureVendorLogin, FurnitureVendorRegister
- VerifyEmailPage

### Content Pages (5) ✅
- FindAgentPage, AgentProfilePage
- BlogPage, BlogArticlePage
- CheckoutPage

### Operations (3) ✅
- PropertyListingPage, ApplicationFormPage
- AgentDashboard

### Dashboards (13) ✅
- UserDashboard, FurnitureVendorDashboard
- AppliedApartmentsDashboard, ApartmentInquiryDashboard
- CompanyDashboard, CompanyApplicationView
- ChatSpotDashboard, SupportAgentDashboard
- AdminDashboard, AdminAgentDashboard
- AdminSettingsPage, HomepagePropertyRequestsDashboard
- UserManagementDashboard

### Components (1) ✅
- Header (with LanguageSwitcher)

---

## 🔧 Troubleshooting

### Translation Not Showing
1. Check key exists in both `en.json` and `ja.json`
2. Verify import: `import { useTranslation } from 'react-i18next';`
3. Confirm hook usage: `const { t } = useTranslation();`
4. Clear browser cache and reload

### Language Not Switching
1. Check LanguageSwitcher component is in Header
2. Verify `i18n/config.ts` is imported in `index.tsx`
3. Check localStorage for `i18nextLng` key
4. Try clearing localStorage and reloading

### Missing Translations
- Fallback to English automatically
- Check console for warnings
- Add missing keys to both locale files

---

## 📈 Translation Statistics

- **Total Keys:** 900+
- **Total Lines:** 1,934 (both files)
- **Languages:** 2 (English, Japanese)
- **Pages Ready:** 37/37 (100%)
- **Components:** All have i18n hooks

---

## 🎨 Language Switcher

### Location
- Desktop: Header right side
- Mobile: Drawer menu

### Behavior
- Toggle between EN/JP
- Saves preference to localStorage
- Instant switching (no reload)
- Visual feedback on selection

---

## 📝 Best Practices

### ✅ DO
- Use descriptive key names
- Group related translations
- Keep translations consistent
- Test in both languages
- Add comments for context

### ❌ DON'T
- Hardcode text strings
- Skip translation keys
- Mix languages in one key
- Forget mobile testing
- Leave missing translations

---

## 🚀 Deployment Checklist

- ✅ All translation files committed
- ✅ i18n config verified
- ✅ Language switcher tested
- ✅ Both languages tested
- ✅ Mobile responsiveness checked
- ✅ No console errors
- ✅ Fallback working
- ✅ localStorage functioning

---

## 📚 Documentation Files

1. **I18N_FINAL_SUMMARY.md** - Complete implementation report
2. **I18N_IMPLEMENTATION_COMPLETE.md** - Detailed progress
3. **I18N_IMPLEMENTATION_GUIDE.md** - Step-by-step guide
4. **TRANSLATION_STATUS.md** - Status tracking
5. **I18N_PROGRESS_REPORT.md** - Milestone report
6. **I18N_QUICK_REFERENCE.md** - This file

---

## 💡 Pro Tips

1. **Use Variables:** `t('key', { variable: 'value' })`
2. **Nested Keys:** `t('section.subsection.item')`
3. **Pluralization:** `t('items', { count: 5 })`
4. **Default Values:** `t('key', 'Fallback text')`
5. **Current Language:** `i18n.language`

---

## 🎯 Quick Commands

```bash
# Install dependencies (already done)
npm install react-i18next i18next i18next-browser-languagedetector

# Start development server
npm run dev

# Build for production
npm run build
```

---

## ✨ Key Features

- ✅ Automatic language detection
- ✅ Language persistence
- ✅ Fallback mechanism
- ✅ TypeScript support
- ✅ Mobile responsive
- ✅ Zero config for new pages
- ✅ Easy to extend

---

**Status:** ✅ Production Ready  
**Version:** 1.0.0  
**Last Updated:** October 16, 2025

