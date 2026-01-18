# 🚀 Quick Start - HairSalon Web Version

## What You Got

Your HairSalon app is now ready for **both desktop and web deployment**!

✅ Monorepo structure created
✅ Shared React components
✅ Desktop app (Electron + SQLite)
✅ Web app structure (Vercel + Supabase)
✅ Platform detection & unified API

## 5-Minute Setup

### 1. Install Dependencies (1 min)
```bash
pnpm install
```

### 2. Create Supabase Project (3 min)
1. Go to https://supabase.com → Create Project
2. In SQL Editor, run this:

```sql
CREATE TABLE customers (
    customer_id TEXT PRIMARY KEY,
    gender TEXT CHECK(gender IN ('male', 'female')),
    face_id TEXT,
    favorite_styles JSONB DEFAULT '[]',
    blocked_styles JSONB DEFAULT '[]'
);

CREATE TABLE hairstyles (
    style_id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    gender_type TEXT,
    asset_path TEXT NOT NULL,
    description TEXT
);

CREATE TABLE ratings (
    id BIGSERIAL PRIMARY KEY,
    customer_id TEXT REFERENCES customers(customer_id),
    style_id TEXT REFERENCES hairstyles(style_id),
    stars INTEGER CHECK(stars BETWEEN 1 AND 5)
);
```

3. Get your credentials from Project Settings → API

### 3. Test Locally (1 min)
```bash
pnpm run dev:web
```

Visit http://localhost:3000

## Deploy to Vercel (5 min)

1. **Install Vercel CLI**
   ```bash
   npm i -g vercel
   ```

2. **Set Environment Variables**
   ```bash
   cd packages/web-app
   vercel env add GEMINI_API_KEY
   vercel env add SUPABASE_URL
   vercel env add SUPABASE_SERVICE_ROLE_KEY
   ```

3. **Deploy**
   ```bash
   vercel --prod
   ```

That's it! Your app is live! 🎉

## What's Left?

Only 2 API functions need conversion:
- `ratings.js` (~30 lines)
- `generate.js` (~100 lines, includes Gemini AI)

Everything else is done!

See [IMPLEMENTATION-SUMMARY.md](./IMPLEMENTATION-SUMMARY.md) for details.

---

**Need help?** Check [README-WEB-DEPLOYMENT.md](./README-WEB-DEPLOYMENT.md) for full guide.
