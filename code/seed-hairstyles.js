const fs = require('fs');
const path = require('path');
const { hairstyleOps } = require('./backend/services/database');

// Helper to convert filename to readable name
function filenameToName(filename) {
    // Remove .svg extension
    const name = filename.replace('.svg', '');

    // Add spaces before capital letters
    const withSpaces = name.replace(/([A-Z])/g, ' $1').trim();

    // Capitalize first letter of each word
    return withSpaces.split(' ')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join(' ');
}

// Face shapes for compatibility
const allFaceShapes = ['oval', 'round', 'square', 'heart', 'diamond'];

// Scan directories for hairstyles
function scanHairstyles(dir, genderType) {
    const hairstyles = [];
    const fullPath = path.join(__dirname, dir);

    if (!fs.existsSync(fullPath)) {
        console.log(`⚠️  Directory not found: ${dir}`);
        return hairstyles;
    }

    const files = fs.readdirSync(fullPath);
    const svgFiles = files.filter(f => f.endsWith('.svg'));

    console.log(`\n📁 Found ${svgFiles.length} files in ${dir}`);

    let counter = 1;
    svgFiles.forEach(file => {
        const name = filenameToName(file);
        const styleId = `${genderType.charAt(0).toUpperCase()}${String(counter).padStart(2, '0')}`;

        hairstyles.push({
            styleId,
            name,
            genderType,
            compatibleFaceShapes: JSON.stringify(allFaceShapes),
            assetPath: `/${dir.replace(/\\/g, '/')}/${file}`,
            description: `${name} hairstyle for ${genderType}`
        });

        console.log(`   ${styleId}: ${name} (${file})`);
        counter++;
    });

    return hairstyles;
}

// Main seeding function
async function seedDatabase() {
    console.log('🌱 Starting hairstyle database seeding...\n');

    try {
        // Scan all hairstyle directories
        const maleHairstyles = scanHairstyles('assets/hair/male', 'male');
        const femaleHairstyles = scanHairstyles('assets/hair/female', 'female');
        const unisexHairstyles = scanHairstyles('assets/hair/unisex', 'unisex');

        const allHairstyles = [...maleHairstyles, ...femaleHairstyles, ...unisexHairstyles];

        console.log(`\n📊 Total hairstyles to seed: ${allHairstyles.length}`);

        // Clear existing hairstyles (optional - comment out if you want to keep existing)
        console.log('🗑️  Clearing existing hairstyles...');
        // Note: We'd need a deleteAll function in database.js, skipping for now

        // Insert new hairstyles
        console.log('💾 Inserting hairstyles into database...\n');

        let successCount = 0;
        let errorCount = 0;

        allHairstyles.forEach(hairstyle => {
            try {
                hairstyleOps.create(hairstyle);
                console.log(`✅ Inserted: ${hairstyle.styleId} - ${hairstyle.name}`);
                successCount++;
            } catch (error) {
                console.log(`❌ Failed to insert ${hairstyle.styleId}: ${error.message}`);
                errorCount++;
            }
        });

        console.log(`\n🎉 Seeding complete!`);
        console.log(`   ✅ Success: ${successCount}`);
        console.log(`   ❌ Errors: ${errorCount}`);
        console.log(`   📊 Total: ${allHairstyles.length}`);

        // Verify
        console.log('\n🔍 Verifying database...');
        const allInDb = hairstyleOps.getAll();
        console.log(`📊 Total hairstyles in database: ${allInDb.length}`);

    } catch (error) {
        console.error('❌ Seeding error:', error);
        process.exit(1);
    }
}

// Run the seeding
seedDatabase().then(() => {
    console.log('\n✅ Done!');
    process.exit(0);
}).catch(error => {
    console.error('❌ Fatal error:', error);
    process.exit(1);
});
