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

Local development uses `http://localhost:5001`. Production defaults to the Render backend configured in the backend repository's `render.yaml`. If Render assigns a different service URL, override the defaults with the Vercel environment variables below.

## Deployment

The frontend is deployed on Vercel. Vercel detects this Create React App project automatically; the build command is `npm run build` and the output directory is `build`.

Set these variables in Vercel under **Project Settings → Environment Variables**, for the Production environment:

- `REACT_APP_API_URL` — Render API origin ending in `/api` (for example, `https://seahomenet-backend.onrender.com/api`)
- `REACT_APP_SOCKET_URL` — Render service origin using `wss://`
- `REACT_APP_UPLOAD_URL` — Render service origin using `https://`
- `REACT_APP_GOOGLE_CLIENT_ID` — Google OAuth client ID, if using Google sign-in

Create a new Vercel deployment after changing these values. Keep `https://www.seahomenet.com` as the canonical frontend domain and allow it in the backend CORS configuration and Google OAuth authorized JavaScript origins.

## License

Private - Kaishi Innovations
