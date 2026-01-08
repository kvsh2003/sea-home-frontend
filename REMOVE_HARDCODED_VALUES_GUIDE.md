# Remove Hardcoded Values - Implementation Guide

## Overview
This guide outlines the systematic approach to remove all hardcoded values from the SeaHome Net website and centralize them in configuration files.

## Constants Files Created

### 1. `src/constants/theme.ts`
Contains all color values, spacing, typography, shadows, breakpoints, and other design tokens.

### 2. `src/constants/paths.ts`
Contains all route paths and URL generation functions.

### 3. `src/constants/images.ts`
Contains all image paths.

## Implementation Steps

### Step 1: Import Constants
```typescript
import theme from '../constants/theme';
import paths from '../constants/paths';
import images from '../constants/images';
```

### Step 2: Replace Hardcoded Colors
```typescript
// Before:
style={{ color: '#dc2626' }}
background: '#ffffff'

// After:
style={{ color: theme.colors.primary }}
background: theme.colors.white
```

### Step 3: Replace Hardcoded Spacing
```typescript
// Before:
padding: '16px'
margin: '24px'

// After:
padding: theme.spacing.lg
margin: theme.spacing.xxl
```

### Step 4: Replace Hardcoded Paths
```typescript
// Before:
navigate('/properties')
<Link to="/agent/1">

// After:
navigate(paths.properties)
<Link to={paths.agentProfile('1')}>
```

### Step 5: Replace Hardcoded Images
```typescript
// Before:
src="/logo-image.png"
background: `url('/road-7704729_1280.jpg')`

// After:
src={images.logo}
background: `url('${images.hero}')`
```

### Step 6: Replace Hardcoded Font Sizes
```typescript
// Before:
fontSize: '16px'
fontSize: '18px'

// After:
fontSize: theme.fontSize.lg
fontSize: theme.fontSize.xl
```

### Step 7: Replace Hardcoded Shadows
```typescript
// Before:
boxShadow: '0 0 10px rgba(220, 38, 38, 0.5)'

// After:
boxShadow: theme.shadows.redGlow
```

### Step 8: Replace Hardcoded Border Radius
```typescript
// Before:
borderRadius: '8px'
borderRadius: '12px'

// After:
borderRadius: theme.borderRadius.large
borderRadius: theme.borderRadius.xl
```

## Files to Update

### High Priority (User-Facing Pages)
1. `src/pages/HomePage.tsx` - Main landing page
2. `src/components/Header.tsx` - Navigation
3. `src/components/Footer.tsx` - Footer
4. `src/components/PropertyCard.tsx` - Property cards
5. `src/pages/PropertyListPage.tsx` - Property listing
6. `src/pages/PropertyDetailPage.tsx` - Property details
7. `src/pages/FindAgentPage.tsx` - Agent finder
8. `src/pages/BlogPage.tsx` - Blog listing

### Medium Priority (Components)
1. `src/components/CurrencyConverter.tsx`
2. `src/components/LanguageSwitcher.tsx`
3. `src/components/CartPanel.tsx`
4. All other components

### Lower Priority (Admin/Dashboard Pages)
1. All dashboard pages
2. Admin pages
3. Internal tools

## Example: Updating HomePage.tsx

### Before:
```typescript
<div style={{ 
  background: '#ffffff',
  padding: '24px',
  color: '#dc2626'
}}>
  <Link to="/properties">View All</Link>
</div>
```

### After:
```typescript
import theme from '../constants/theme';
import paths from '../constants/paths';

<div style={{ 
  background: theme.colors.white,
  padding: theme.spacing.xxl,
  color: theme.colors.primary
}}>
  <Link to={paths.properties}>View All</Link>
</div>
```

## Benefits

1. **Maintainability**: Change colors/spacing in one place
2. **Consistency**: Ensures design system consistency
3. **Theme Support**: Easy to add dark mode or other themes
4. **Type Safety**: TypeScript autocomplete for all constants
5. **Refactoring**: Easy to update values across entire app

## Next Steps

1. Start with `HomePage.tsx` as it has the most hardcoded values
2. Update `Header.tsx` and `Footer.tsx` next
3. Systematically update all components
4. Update all pages
5. Test thoroughly after each update

## Notes

- Keep existing functionality intact
- Test after each file update
- Use TypeScript for type safety
- Document any new constants added























