# Google OAuth Redirect URI Fix

## Problem
Error 400: `redirect_uri_mismatch` when trying to login with Google on the production website.

## Solution
You need to add the authorized redirect URIs in Google Cloud Console.

## Steps to Fix

1. **Go to Google Cloud Console**
   - Visit: https://console.cloud.google.com/
   - Select your project (or create one if needed)

2. **Navigate to OAuth Credentials**
   - Go to: **APIs & Services** → **Credentials**
   - Find your OAuth 2.0 Client ID: `837807626868-d67sbml7vil6nmo0n5k4tv7v1qeb7crj.apps.googleusercontent.com`
   - Click on it to edit

3. **Add Authorized Redirect URIs**
   Add the following URIs (one per line):
   ```
   http://localhost:3000
   https://www.seahomenet.com
   https://ambitious-ground-0534e6700.1.azurestaticapps.net
   ```

4. **Add Authorized JavaScript Origins**
   Add the following origins (one per line):
   ```
   http://localhost:3000
   https://www.seahomenet.com
   https://ambitious-ground-0534e6700.1.azurestaticapps.net
   ```

5. **Save Changes**
   - Click **Save**
   - Wait a few minutes for changes to propagate

6. **Test**
   - Try logging in with Google again
   - The error should be resolved

## Important Notes

- The `@react-oauth/google` library automatically uses the current origin as the redirect URI
- Make sure the URIs match exactly (including `http://` vs `https://` and trailing slashes)
- Changes may take a few minutes to propagate
- If you have multiple domains, add all of them

## Current Configuration

- **Client ID**: `837807626868-d67sbml7vil6nmo0n5k4tv7v1qeb7crj.apps.googleusercontent.com`
- **Production URL**: `https://www.seahomenet.com`
- **Development URL**: `http://localhost:3000`
- **Azure Static Web App URL**: `https://ambitious-ground-0534e6700.1.azurestaticapps.net`








