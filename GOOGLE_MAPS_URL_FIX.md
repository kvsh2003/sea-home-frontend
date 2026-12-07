# Google Maps URL Linking Fix

## Issues Fixed

### 1. **Hardcoded Coordinates Problem**
- **Before**: The iframe was using hardcoded Tokyo coordinates (35.6762, 139.6503)
- **After**: Now uses extracted coordinates from the actual Google Maps URL

### 2. **Improved Coordinate Extraction**
- Added support for more URL formats including data parameters
- Better error handling and logging
- More robust regex patterns for coordinate detection

### 3. **Proper API Key Integration**
- Updated iframe URLs to use the Google Maps Embed API with API key
- Added fallback for missing API keys
- Improved static map integration

## Changes Made

### PropertyDetailPage.tsx
1. **Fixed iframe with coordinates**:
   ```tsx
   // Before (hardcoded)
   src={`https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3024.0!2d139.6503!3d35.6762...`}
   
   // After (dynamic)
   src={`https://www.google.com/maps/embed/v1/view?key=${process.env.REACT_APP_GOOGLE_MAPS_API_KEY}&center=${mapCoordinates.latitude},${mapCoordinates.longitude}&zoom=15&maptype=roadmap`}
   ```

2. **Fixed fallback iframe**:
   ```tsx
   // Before
   src={`https://maps.google.com/maps?q=${encodeURIComponent(apartment?.googleMapsUrl || '')}&hl=en&z=15&output=embed`}
   
   // After
   src={`https://www.google.com/maps/embed/v1/place?key=${process.env.REACT_APP_GOOGLE_MAPS_API_KEY}&q=${encodeURIComponent(apartment?.googleMapsUrl || '')}&zoom=15`}
   ```

3. **Fixed static map**:
   ```tsx
   // Before (hardcoded)
   src="https://maps.google.com/maps/api/staticmap?center=35.6762,139.6503&zoom=12&size=400x200&markers=color:red%7C35.6762,139.6503&format=png"
   
   // After (dynamic)
   src={`https://maps.google.com/maps/api/staticmap?center=${mapCoordinates?.latitude || 35.6762},${mapCoordinates?.longitude || 139.6503}&zoom=12&size=400x200&markers=color:red%7C${mapCoordinates?.latitude || 35.6762},${mapCoordinates?.longitude || 139.6503}&format=png&key=${process.env.REACT_APP_GOOGLE_MAPS_API_KEY}`}
   ```

4. **Enhanced coordinate extraction**:
   - Added Method 6 for data parameter extraction
   - Better error handling
   - More comprehensive URL format support

## Setup Required

### 1. Create .env.local file
Create a `.env.local` file in the root directory with:
```
REACT_APP_GOOGLE_MAPS_API_KEY=YOUR_ACTUAL_API_KEY_HERE
```

### 2. Google Cloud Console Setup
1. Go to [Google Cloud Console](https://console.cloud.google.com/apis/credentials)
2. Create or update your API key
3. Enable these APIs:
   - Maps JavaScript API
   - Maps Static API
   - Maps Embed API
4. Set up restrictions:
   - Application restrictions: HTTP referrers
   - Add your domains: `http://localhost:3000/*`, `https://yourdomain.com/*`

### 3. Test the Implementation
1. Restart your development server: `npm run dev`
2. Navigate to a property detail page
3. Check browser console for coordinate extraction logs
4. Verify the map displays the correct location

## Supported URL Formats

The coordinate extraction now supports:
- `https://www.google.com/maps/@35.6762,139.6503,15z`
- `https://maps.google.com/maps?q=35.6762,139.6503`
- `https://www.google.com/maps/place/Tokyo+Station/@35.6812,139.7671,17z`
- `https://maps.google.com/maps?ll=35.6762,139.6503&z=15`
- `https://maps.google.com/maps?center=35.6762,139.6503&zoom=15`
- `https://maps.google.com/maps?q=place_id:ChIJ...`
- Embed URLs with data parameters

## Troubleshooting

### If maps still don't load:
1. Check browser console for API key errors
2. Verify API key is correctly set in .env.local
3. Ensure APIs are enabled in Google Cloud Console
4. Check domain restrictions in API key settings
5. Clear browser cache and restart development server

### If coordinates aren't extracted:
1. Check browser console for extraction logs
2. Verify the Google Maps URL format is supported
3. Test with a simple coordinate URL first
4. Check if the URL is properly formatted

## Benefits

✅ **Dynamic Location Display**: Maps now show the actual property location instead of hardcoded Tokyo coordinates

✅ **Better User Experience**: Users can see the exact property location on the map

✅ **Improved Accuracy**: Coordinate extraction supports multiple URL formats

✅ **Proper API Integration**: Uses Google Maps Embed API with proper authentication

✅ **Fallback Support**: Multiple fallback options if primary methods fail






