# Google Maps API Setup Guide

## Current Issue
The API key `AIzaSyB41DRUbKWJHPxaFjMAwdrzWzbVKartNGg` is not authorized for localhost requests.

## Quick Fix Steps

### Option 1: Update Existing API Key
1. Go to: https://console.cloud.google.com/apis/credentials
2. Find API key: `AIzaSyB41DRUbKWJHPxaFjMAwdrzWzbVKartNGg`
3. Click to edit
4. Under "Application restrictions":
   - Select "HTTP referrers (web sites)"
   - Add: `http://localhost:3000/*`
   - Add: `http://127.0.0.1:3000/*`
5. Save changes
6. Wait 1-2 minutes
7. Clear browser cache and refresh

### Option 2: Create New API Key
1. Go to: https://console.cloud.google.com/apis/credentials
2. Click "CREATE CREDENTIALS" → "API key"
3. Configure restrictions:
   - Application restrictions: HTTP referrers
   - Add: `http://localhost:3000/*`
   - API restrictions: Maps JavaScript API, Maps Static API
4. Copy the new API key
5. Update .env.local file with new key

### Option 3: Temporary No Restrictions
1. Edit existing API key
2. Set Application restrictions to "None"
3. Save and test
4. **Remember to add restrictions back!**

## Environment File
The .env.local file has been created with:
```
REACT_APP_GOOGLE_MAPS_API_KEY=AIzaSyB41DRUbKWJHPxaFjMAwdrzWzbVKartNGg
```

## After Fixing
1. Restart development server: `npm run dev`
2. Clear browser cache
3. Test the maps functionality






