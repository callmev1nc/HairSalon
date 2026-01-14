/**
 * Verify Hairstyle Images
 *
 * This script checks which hairstyle images exist and which are missing.
 *
 * Usage:
 *   node verify-hairstyle-images.js
 */

const path = require('path');
const fs = require('fs');
const Database = require('better-sqlite3');

function verifyHairstyleImages() {
    console.log('🔍 Verifying hairstyle images...\n');

    const dbPath = path.join(__dirname, 'database', 'local.db');

    if (!fs.existsSync(dbPath)) {
        console.error('❌ Database not found');
        process.exit(1);
    }

    const db = new Database(dbPath);
    const styles = db.prepare('SELECT styleId, name, genderType, assetPath FROM hairstyles ORDER BY genderType, styleId').all();
    db.close();

    const assetsDir = path.join(__dirname, 'assets', 'hair');

    let total = styles.length;
    let found = 0;
    let missing = 0;
    const missingList = [];

    console.log('📊 Results:\n');

    styles.forEach((style, index) => {
        const filePath = path.join(__dirname, style.assetPath);
        const exists = fs.existsSync(filePath);

        if (exists) {
            found++;
            const stats = fs.statSync(filePath);
            const sizeKB = (stats.size / 1024).toFixed(2);
            console.log(`✅ ${style.styleId} - ${style.name.padEnd(20)} ${sizeKB.padStart(8)} KB`);
        } else {
            missing++;
            missingList.push(style);
            console.log(`❌ ${style.styleId} - ${style.name.padEnd(20)} MISSING`);
        }
    });

    console.log('\n' + '='.repeat(60));
    console.log(`Total: ${total} | Found: ${found} | Missing: ${missing}`);
    console.log('='.repeat(60));

    if (missing > 0) {
        console.log('\n📋 Missing Images:\n');
        missingList.forEach(style => {
            const expectedPath = path.join('assets', 'hair', style.genderType, path.basename(style.assetPath));
            console.log(`  ${style.styleId} - ${style.name}`);
            console.log(`    Expected: ${expectedPath}`);
        });

        console.log('\n💡 To fix missing images:');
        console.log('1. Read HAIRSTYLE_IMAGE_GUIDE.md for download instructions');
        console.log('2. Visit: https://www.flaticon.com (free icons)');
        console.log('3. Search for each hairstyle name');
        console.log('4. Download as PNG (300x300px)');
        console.log('5. Place in: assets/hair/{gender}/{name}.png');
    } else {
        console.log('\n✨ All images found! Your app is ready to use.\n');
        console.log('To test:');
        console.log('  npm run dev:frontend');
    }
}

verifyHairstyleImages();
