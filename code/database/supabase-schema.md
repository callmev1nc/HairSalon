# Supabase Database Schema

Execute this SQL in your Supabase SQL Editor to create the required tables.

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Customer Table
CREATE TABLE customers (
  "customerId" TEXT PRIMARY KEY,
  "faceId" TEXT,
  gender TEXT CHECK(gender IN ('male', 'female', 'other')),
  "favoriteStyles" JSONB DEFAULT '[]',
  "blockedStyles" JSONB DEFAULT '[]',
  "createdAt" TIMESTAMPTZ DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ DEFAULT NOW()
);

-- Hairstyle Table
CREATE TABLE hairstyles (
  "styleId" TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  "genderType" TEXT CHECK("genderType" IN ('male', 'female', 'unisex')),
  "compatibleFaceShapes" JSONB DEFAULT '[]',
  "assetPath" TEXT NOT NULL,
  description TEXT
);

-- Rating Table
CREATE TABLE ratings (
  id SERIAL PRIMARY KEY,
  "customerId" TEXT REFERENCES customers("customerId"),
  "styleId" TEXT REFERENCES hairstyles("styleId"),
  stars INTEGER CHECK(stars BETWEEN 1 AND 5),
  date DATE DEFAULT CURRENT_DATE,
  notes TEXT
);

-- Visit History Table
CREATE TABLE visits (
  id SERIAL PRIMARY KEY,
  "customerId" TEXT REFERENCES customers("customerId"),
  "styleId" TEXT REFERENCES hairstyles("styleId"),
  "hairColor" TEXT,
  "generatedImagePath" TEXT,
  "visitDate" TIMESTAMPTZ DEFAULT NOW(),
  confirmed BOOLEAN DEFAULT FALSE
);

-- Create indexes for performance
CREATE INDEX idx_ratings_customer ON ratings("customerId");
CREATE INDEX idx_ratings_style ON ratings("styleId");
CREATE INDEX idx_visits_customer ON visits("customerId");

-- Enable Row Level Security (optional but recommended)
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE hairstyles ENABLE ROW LEVEL SECURITY;
ALTER TABLE ratings ENABLE ROW LEVEL SECURITY;
ALTER TABLE visits ENABLE ROW LEVEL SECURITY;

-- Create policies for public access (adjust as needed)
CREATE POLICY "Enable all access" ON customers FOR ALL USING (true);
CREATE POLICY "Enable all access" ON hairstyles FOR ALL USING (true);
CREATE POLICY "Enable all access" ON ratings FOR ALL USING (true);
CREATE POLICY "Enable all access" ON visits FOR ALL USING (true);
```

## Setup Instructions

1. Go to [Supabase](https://supabase.com) and create a new project
2. Navigate to SQL Editor
3. Copy and paste the above SQL
4. Click "Run"
5. Copy your project URL and anon key from Settings > API
6. Add them to your `.env` file
