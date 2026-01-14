# Hairstyle Image Download Guide

## Quick Start
1. Visit recommended free illustration websites
2. Search for each hairstyle name
3. Download 32 images (PNG format, 300x300px)
4. Place in `assets/hair/{gender}/` folders
5. Run the database update script

## Recommended Websites (Free!)

### 1. Flaticon (BEST OPTION)
**URL**: https://www.flaticon.com

**How to Download Free Images:**
1. Create a free account
2. Search for hairstyle names (see list below)
3. Filter by: "Free" and "Icons"
4. Click on the icon
5. Select "PNG" format
6. Choose size: 256px or 512px
7. Download

**Search Terms for Men:**
- fade haircut, undercut, pompadour, crew cut
- quiff, buzz cut, side part, faux hawk
- ivy league, slick back, high and tight
- french crop, taper cut, comb over, mohawk

**Search Terms for Women:**
- long layers, bob cut, pixie cut, beach waves
- sleek straight, curls, ponytail, braid
- updo, shag haircut, side bangs
- wavy bob, short hair, half up half down, voluminous hair

**Search Terms for Unisex:**
- textured crop, buzz cut

### 2. IconScout
**URL**: https://iconscout.com/free-icons

**Steps:**
1. Search: "hairstyle" or specific cut name
2. Filter: Free, Icons
3. Download PNG (512px recommended)

### 3. SVGRepo
**URL**: https://www.svgrepo.com

**Steps:**
1. Search for hairstyle
2. Download SVG or PNG
3. All images are 100% free

## File Organization

After downloading, organize files like this:

```
e:\Study 2025\HairSalon\code\assets\hair\
├── male\
│   ├── fade.png
│   ├── undercut.png
│   ├── pompadour.png
│   ├── crew.png
│   ├── quiff.png
│   ├── buzz.png
│   ├── sidepart.png
│   ├── fauxhawk.png
│   ├── ivyleague.png
│   ├── slickback.png
│   ├── hightight.png
│   ├── frenchcrop.png
│   ├── taper.png
│   ├── combover.png
│   └── mohawk.png
├── female\
│   ├── layers.png
│   ├── bob.png
│   ├── pixie.png
│   ├── waves.png
│   ├── straight.png
│   ├── curls.png
│   ├── ponytail.png
│   ├── braid.png
│   ├── updo.png
│   ├── shag.png
│   ├── sidebangs.png
│   ├── wavybob.png
│   ├── shorthair.png
│   ├── halfuphalfdown.png
│   └── voluminous.png
└── unisex\
    ├── crop.png
    └── buzz.png
```

## Image Specifications

**Recommended:**
- Format: PNG with transparent background
- Size: 300x300 pixels (min 200x200, max 512x512)
- Style: Flat illustration or line art
- Background: Transparent
- Consistent style across all images

## After Downloading

### Step 1: Place all images in folders
Copy downloaded PNG files to the corresponding folders

### Step 2: Update database
Run this command:
```bash
cd "e:\Study 2025\HairSalon\code"
node update-hairstyle-paths.js
```

### Step 3: Test
```bash
npm run dev:frontend
```
Navigate to the style selection page and verify images load

## Troubleshooting

**Images not showing?**
- Check file names match exactly (lowercase, no spaces)
- Verify PNG format (not JPG)
- Ensure files are in correct folders
- Check browser console for 404 errors

**Images too large/small?**
- Optimize using: https://squoosh.app
- Target: 300x300px, file size < 50KB

**Can't find specific hairstyle?**
- Try alternative search terms
- Use similar hairstyle and rename file
- Contact me for creating custom SVG

## Time Estimate
- Downloading: 30-45 minutes
- Organizing: 10 minutes
- Updating database: 2 minutes
- Testing: 5 minutes

**Total: ~1 hour**

## Need Help?
If you can't find specific images or need custom illustrations, I can:
1. Create improved SVG files directly
2. Help you search for alternative sources
3. Generate simple placeholder icons with better design
