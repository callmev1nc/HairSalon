/**
 * Update Hairstyle Asset Paths from SVG to PNG
 *
 * This script updates all hairstyle asset paths in the database
 * from .svg to .png format after you've downloaded new images.
 *
 * Usage:
 *   node update-hairstyle-paths.js
 */

const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

function updateHairstylePaths() {
    console.log('🔄 Updating hairstyle asset paths...\n');

    const dbPath = path.join(__dirname, 'database', 'local.db');

    if (!fs.existsSync(dbPath)) {
        console.error('❌ Database not found at:', dbPath);
        console.log('Please make sure the database exists before running this script.');
        process.exit(1);
    }

    const db = new Database(dbPath);

    try {
        // Check current state
        console.log('📊 Current state:');
        const currentStyles = db.prepare('SELECT styleId, name, assetPath FROM hairstyles').all();
        console.log(`Total hairstyles: ${currentStyles.length}`);
        const svgCount = currentStyles.filter(s => s.assetPath.endsWith('.svg')).length;
        const pngCount = currentStyles.filter(s => s.assetPath.endsWith('.png')).length;
        console.log(`SVG files: ${svgCount}`);
        console.log(`PNG files: ${pngCount}\n`);

        if (pngCount > 0) {
            console.log('⚠️  Some paths are already PNG. Do you want to continue?');
            console.log('This script will only update .svg paths to .png\n');
        }

        // Update paths
        console.log('🔄 Updating paths from .svg to .png...');
        const updateResult = db.prepare(`
            UPDATE hairstyles
            SET assetPath = REPLACE(assetPath, '.svg', '.png')
            WHERE assetPath LIKE '%.svg'
        `).run();

        console.log(`✅ Updated ${updateResult.changes} rows\n`);

        // Verify updates
        console.log('📋 Updated hairstyles:');
        const updatedStyles = db.prepare('SELECT styleId, name, assetPath FROM hairstyles WHERE assetPath LIKE "%.png"').all();
        updatedStyles.forEach(style => {
            console.log(`  ${style.styleId} - ${style.name}: ${style.assetPath}`);
        });

        // Check for missing files
        console.log('\n🔍 Checking for missing image files...');
        const assetsDir = path.join(__dirname, 'assets', 'hair');
        let missingCount = 0;

        updatedStyles.forEach(style => {
            const filePath = path.join(__dirname, style.assetPath);
            if (!fs.existsSync(filePath)) {
                console.log(`  ⚠️  Missing: ${filePath}`);
                missingCount++;
            }
        });

        if (missingCount === 0) {
            console.log('✅ All image files found!');
        } else {
            console.log(`\n⚠️  ${missingCount} image files are missing.`);
            console.log('Please download and place the images in the correct folders.');
            console.log('See HAIRSTYLE_IMAGE_GUIDE.md for instructions.\n');
        }

        console.log('\n✨ Update complete!\n');
        console.log('Next steps:');
        console.log('1. Download hairstyle images (see HAIRSTYLE_IMAGE_GUIDE.md)');
        console.log('2. Place PNG files in assets/hair/{gender}/ folders');
        console.log('3. Test: npm run dev:frontend');

    } catch (error) {
        console.error('❌ Error updating database:', error.message);
        process.exit(1);
    } finally {
        db.close();
    }
}

// Run the update
updateHairstylePaths();
