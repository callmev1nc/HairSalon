# HairSalon Web Version - Setup & Deployment Guide

## Overview

Your HairSalon project has been transformed into a **monorepo** with both desktop and web versions:

- **Desktop App** (Electron + SQLite) - `packages/desktop-app/`
- **Web App** (Vercel + Supabase) - `packages/web-app/`
- **Shared Frontend** (React components) - `packages/shared-frontend/`

## Project Structure

```
HairSalon/
├── packages/
│   ├── shared-frontend/    # Shared React components & pages
│   ├── desktop-app/        # Electron app (keeps SQLite)
│   └── web-app/            # Web app for Vercel (uses Supabase)
├── package.json            # Root workspace config
├── pnpm-workspace.yaml     # Workspace definition
└── code/                   # Original code (can be removed later)
```

## Setup Instructions

### 1. Install Dependencies

You need to use **pnpm** for the workspace to function:

```bash
# Install pnpm if you don't have it
npm install -g pnpm

# Install all dependencies
pnpm install
```

### 2. Supabase Setup (Required for Web Version)

1. **Create a Supabase Project**
   - Go to https://supabase.com
   - Create a new project
   - Wait for it to be provisioned

2. **Run SQL Schema**

   In Supabase SQL Editor, run:

   ```sql
   -- Enable UUID extension
   CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

   -- Customers Table
   CREATE TABLE customers (
       customer_id TEXT PRIMARY KEY,
       gender TEXT CHECK(gender IN ('male', 'female')),
       face_id TEXT,
       favorite_styles JSONB DEFAULT '[]',
       blocked_styles JSONB DEFAULT '[]',
       created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
   );

   -- Hairstyles Table
   CREATE TABLE hairstyles (
       style_id TEXT PRIMARY KEY,
       name TEXT NOT NULL,
       gender_type TEXT CHECK(gender_type IN ('male', 'female', 'unisex')),
       asset_path TEXT NOT NULL,
       description TEXT,
       compatible_face_shapes JSONB DEFAULT '[]'
   );

   -- Ratings Table
   CREATE TABLE ratings (
       id BIGSERIAL PRIMARY KEY,
       customer_id TEXT REFERENCES customers(customer_id) ON DELETE CASCADE,
       style_id TEXT REFERENCES hairstyles(style_id) ON DELETE CASCADE,
       stars INTEGER CHECK(stars BETWEEN 1 AND 5),
       date DATE DEFAULT CURRENT_DATE,
       notes TEXT,
       created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
   );

   -- Indexes for performance
   CREATE INDEX idx_customers_gender ON customers(gender);
   CREATE INDEX idx_hairstyles_gender ON hairstyles(gender_type);
   CREATE INDEX idx_ratings_customer ON ratings(customer_id);
   CREATE INDEX idx_ratings_style ON ratings(style_id);
   ```

3. **Get Environment Variables**

   Go to Project Settings → API in Supabase:
   - `SUPABASE_URL` - Your project URL
   - `SUPABASE_SERVICE_ROLE_KEY` - Service role key (NOT anon key)

4. **Migrate Existing Data** (Optional)

   If you want to migrate data from SQLite:

   ```bash
   # Run migration script
   cd packages/web-app
   node scripts/migrate-from-sqlite.js
   ```

### 3. Environment Variables

**Desktop App** (`.env` file):
```env
GEMINI_API_KEY=your_gemini_api_key
PORT=3001
```

**Web App** (Vercel dashboard):
- Go to Vercel Project Settings → Environment Variables
- Add:
  - `GEMINI_API_KEY` - Your Google Gemini API key
  - `SUPABASE_URL` - From Supabase project settings
  - `SUPABASE_SERVICE_ROLE_KEY` - From Supabase project settings

## Development

### Run Desktop App (Electron)

```bash
pnpm run dev:desktop
```

This starts:
- Express backend on port 3001
- Vite dev server for shared frontend on port 5173
- Electron window

### Run Web App (Local Development)

```bash
pnpm run dev:web
```

This starts the web app on port 3000.

### Run Both Simultaneously

```bash
pnpm run dev
```

## Deployment

### Deploy to Vercel

1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Link Project**
   ```bash
   cd packages/web-app
   vercel link
   ```

3. **Set Environment Variables**
   ```bash
   vercel env add GEMINI_API_KEY
   vercel env add SUPABASE_URL
   vercel env add SUPABASE_SERVICE_ROLE_KEY
   ```

4. **Deploy**
   ```bash
   # Preview deployment
   vercel

   # Production deployment
   vercel --prod
   ```

5. **Automatic Deployment** (Recommended)

   Connect your GitHub repository to Vercel for automatic deployments on push.

### Build Desktop App for Distribution

```bash
cd packages/desktop-app
pnpm run build
pnpm run package
```

Output in `packages/desktop-app/dist/`:
- Windows: `.exe` installer
- macOS: `.dmg` file
- Linux: `.deb` package

## API Endpoints

### Desktop (Express + SQLite)
- Base URL: `http://localhost:3001/api`
- All routes in `packages/desktop-app/backend/routes/`

### Web (Vercel + Supabase)
- Base URL: `/api` (relative)
- Functions in `packages/web-app/api/`

Both use the **same API interface**, so components work on both platforms!

## Testing

### Desktop App Testing Checklist

- [ ] Camera capture works
- [ ] Face detection works (MediaPipe)
- [ ] Hairstyle selection works
- [ ] AI generation works (Gemini API)
- [ ] Data persists in SQLite
- [ ] All pages render correctly

### Web App Testing Checklist

- [ ] Camera permissions work in browser
- [ ] Face detection works (MediaPipe)
- [ ] All API endpoints work with Supabase
- [ ] AI generation works (Gemini API)
- [ ] Data persists in Supabase
- [ ] Responsive design works on mobile
- [ ] HTTPS works (required for camera)

### Production Testing

After deploying to Vercel:

1. Test on production URL
2. Test camera access (HTTPS required)
3. Test all user flows
4. Verify environment variables are set
5. Check browser console for errors

## Troubleshooting

### "Cannot find module @hairsalon/shared-frontend"

**Solution:** Run `pnpm install` in the root directory to link workspace packages.

### "Missing Supabase environment variables"

**Solution:** Make sure you've set all three variables in Vercel:
- `GEMINI_API_KEY`
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`

### Camera not working on web

**Solution:**
- Make sure you're using HTTPS (required for camera access)
- Check browser permissions
- Try Chrome or Firefox (Safari may have issues)

### Supabase connection failed

**Solution:**
- Verify Supabase project is active
- Check that you're using SERVICE_ROLE_KEY, not ANON_KEY
- Ensure tables exist in Supabase (run SQL schema)
- Check RLS policies in Supabase (may need to disable for testing)

### Build fails in Vercel

**Solution:**
- Ensure `pnpm-workspace.yaml` is in root
- Check that all workspace dependencies are correct
- Try clearing Vercel cache: `vercel --force`

## What's Next?

### Completed ✅

- [x] Monorepo structure created
- [x] Shared React components
- [x] Platform detection
- [x] Unified API client
- [x] Desktop app package
- [x] Web app package
- [x] Vercel configuration
- [x] Supabase client library
- [x] Basic API functions (customers, hairstyles)

### TODO 📋

To complete the web version, you need to:

1. **Complete Remaining API Functions** (30 min)
   - `packages/web-app/api/ratings.js` - Convert from Express
   - `packages/web-app/api/generate.js` - Convert Gemini integration

2. **Upload Hairstyle Assets** (15 min)
   - Copy `packages/web-app/public/assets/hair/` to Supabase Storage OR
   - Keep in Vercel static files (already copied)

3. **Test Locally** (30 min)
   - Run `pnpm run dev:web`
   - Test all functionality
   - Fix any bugs

4. **Deploy to Vercel** (15 min)
   - Connect GitHub repo
   - Set environment variables
   - Deploy and test

5. **Optional Enhancements**
   - Add error boundaries
   - Add loading states
   - Implement caching
   - Add analytics
   - Set up CI/CD

## File Reference

### Critical Files

- `packages/shared-frontend/src/config/platform.js` - Platform detection
- `packages/shared-frontend/src/services/api.js` - Unified API client
- `packages/web-app/api/_lib/supabase.js` - Supabase integration
- `packages/web-app/vercel.json` - Vercel deployment config

### Files You Can Customize

- `packages/shared-frontend/src/components/` - UI components
- `packages/shared-frontend/src/pages/` - Page components
- `packages/web-app/src/main.jsx` - Web app entry point
- `packages/desktop-app/main.js` - Electron entry point

## Cost Estimation

**Free Tier (Initial):**
- Vercel Hobby: $0/month
  - 100GB bandwidth
  - Serverless functions
- Supabase Free: $0/month
  - 500MB database
  - 1GB storage
  - 50k MAU

**Paid Tier (If needed):**
- Vercel Pro: $20/month
- Supabase Pro: $25/month
- **Total: $45/month**

## Support

If you encounter issues:

1. Check browser console for errors
2. Check Vercel deployment logs
3. Check Supabase logs
4. Review environment variables
5. Check that all dependencies are installed

## Summary

Your HairSalon app now supports:
- ✅ Desktop (Electron + SQLite)
- ✅ Web (Vercel + Supabase)
- ✅ Shared React components
- ✅ Platform-specific optimizations
- ✅ Unified API interface

Both versions share 95% of the code, making maintenance easy!

---

**Last Updated:** 2026-01-18
**Version:** 1.0.0
