# Google Maps API Key - Free Setup Guide

## 🆓 Free Tier Information
- **$200 monthly credit** (covers most small websites)
- **28,000 map loads** per month
- **40,000 direction calls** per month
- **No charges** unless you exceed free limits

## 📋 Step-by-Step Setup

### Step 1: Create Google Cloud Project
1. Go to: https://console.cloud.google.com/
2. Sign in with your Google account
3. Click "Select a project" → "New Project"
4. Enter project name: "SeaHome Net Maps"
5. Click "Create"

### Step 2: Enable Required APIs
1. Go to "APIs & Services" → "Library"
2. Search and enable these APIs:
   - **Maps JavaScript API**
   - **Maps Static API** 
   - **Maps Embed API**
   - **Geocoding API** (optional, for address lookup)

### Step 3: Set Up Billing (Required but Free)
1. Go to "Billing" in the left menu
2. Click "Link a billing account"
3. Follow the setup process
4. **You won't be charged** unless you exceed $200/month

### Step 4: Create API Key
1. Go to "APIs & Services" → "Credentials"
2. Click "Create Credentials" → "API key"
3. Copy your new API key
4. Click "Restrict Key" for security

### Step 5: Configure API Key Restrictions
1. Under "Application restrictions":
   - Select "HTTP referrers (web sites)"
   - Add: `http://localhost:3000/*`
   - Add: `https://yourdomain.com/*`
2. Under "API restrictions":
   - Select "Restrict key"
   - Choose: Maps JavaScript API, Maps Static API, Maps Embed API
3. Click "Save"

### Step 6: Add to Your Project
1. Create `.env.local` file in your project root:
```env
REACT_APP_GOOGLE_MAPS_API_KEY=YOUR_ACTUAL_API_KEY_HERE
```

2. Restart your development server:
```bash
npm run dev
```

## 🔒 Security Best Practices
- ✅ Always restrict your API key
- ✅ Use environment variables (never commit API keys)
- ✅ Monitor usage in Google Cloud Console
- ✅ Set up billing alerts (optional)

## 📊 Usage Monitoring
- Check usage at: https://console.cloud.google.com/billing
- Set up alerts if you want notifications
- Most small websites never exceed free limits

## 🆘 Troubleshooting

### "API key is invalid" Error
1. Check if API key is correctly set in `.env.local`
2. Verify APIs are enabled in Google Cloud Console
3. Check API key restrictions match your domain
4. Restart development server after adding API key

### "This API project is not authorized" Error
1. Enable the required APIs in Google Cloud Console
2. Wait 5-10 minutes after enabling APIs
3. Check billing account is linked

### Maps Not Loading
1. Check browser console for errors
2. Verify API key restrictions
3. Ensure correct domain is added to restrictions

## 💡 Pro Tips
- The free tier is generous - most websites never pay
- You can always upgrade to paid plan if needed
- Google provides detailed usage analytics
- Consider setting up billing alerts for peace of mind

## 🆓 Alternative: OpenStreetMap (No API Key Required)
If you prefer not to use Google Maps, you can use OpenStreetMap:

```tsx
// Replace Google Maps iframe with OpenStreetMap
<iframe
  src={`https://www.openstreetmap.org/export/embed.html?bbox=${lng-0.01},${lat-0.01},${lng+0.01},${lat+0.01}&layer=mapnik&marker=${lat},${lng}`}
  width="100%"
  height="300"
  style={{ border: 0 }}
  title="Property Location Map"
/>
```

This is completely free but has fewer features than Google Maps.






