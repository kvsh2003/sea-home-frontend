# SeaHome Net - Real Estate Website for Foreigners in Japan

![Build Status](https://github.com/Kaishi-Innovations/seahome-net-frontend/workflows/Build%20Check/badge.svg)

A comprehensive real estate platform built with React, TypeScript, and Ant Design.

## Features

- 🏠 Property listings and details
- 👥 Agent management system
- 🛋️ Furniture vendor system
- 📝 Blog/news system
- 💬 Chat functionality
- 📋 Application forms
- 👤 User dashboards
- 🔧 Admin panels

## Tech Stack

- **Frontend**: React 18, TypeScript
- **UI Framework**: Ant Design
- **Routing**: React Router DOM
- **Charts**: Recharts
- **Real-time**: Socket.io

## Getting Started

1. **Clone the repository**

   ```bash
   git clone https://github.com/Kaishi-Innovations/seahome-net-frontend.git
   cd seahome-net-frontend
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Start development server**

   ```bash
   npm run dev
   ```

4. **Build for production**
   ```bash
   npm run build
   ```

## API Configuration

This application is configured to work with both local and Azure backends:

### **Local Development**

- **Backend URL**: `http://localhost:5000/api`
- **Usage**: Default for development environment
- **How it works**: When `NODE_ENV` is not 'production', it uses localhost

### **Azure Production**

- **Backend URL**: `https://sh-net-backend-czcgbqg3daevhwff.japanwest-01.azurewebsites.net/api`
- **Usage**: Automatically used in production builds
- **How it works**: When `NODE_ENV` is 'production', it uses Azure backend

### **Environment Variables**

- `REACT_APP_API_URL`: Override the default API URL (highest priority)
- `NODE_ENV`: Determines which backend to use (development vs production)

### **Testing Different Backends**

To test Azure backend locally, create a `.env.local` file:

```bash
REACT_APP_API_URL=https://sh-net-backend-czcgbqg3daevhwff.japanwest-01.azurewebsites.net/api
```

To test local backend in production build:

```bash
REACT_APP_API_URL=http://localhost:5000/api npm run build
```

## Deployment

### Vercel

Vercel should detect this Create React App project automatically.

- Build command: `npm run build`
- Output directory: `build`
- Install command: `npm install`

In the Vercel project settings, add production environment variables for the active backend:

- `REACT_APP_API_URL` — API URL ending in `/api`
- `REACT_APP_SOCKET_URL` — secure WebSocket URL beginning with `wss://`
- `REACT_APP_UPLOAD_URL` — backend base URL for uploads
- `REACT_APP_GOOGLE_CLIENT_ID` — Google OAuth client ID, if using Google sign-in

After adding variables, redeploy. Add your custom domain in Vercel and configure the DNS records Vercel provides. Also add the domain to the backend's CORS allowlist and to the Google OAuth authorized JavaScript origins.

Netlify deployment configuration remains available in [netlify.toml](./netlify.toml).

**Status**: 🌐 API Configuration Updated - Local & Azure Ready!

## License

Private - Kaishi Innovations
