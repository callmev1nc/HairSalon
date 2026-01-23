#!/usr/bin/env node

/**
 * CLI Tool to Generate All Hairstyle Preview Images
 *
 * Usage:
 *   node scripts/generate-hairstyle-previews.js
 *   node scripts/generate-hairstyle-previews.js --gender male
 *   node scripts/generate-hairstyle-previews.js --gender female --force
 *   node scripts/generate-hairstyle-previews.js --all --force
 */

const { generateAllHairstyleImages } = require('../backend/services/hairstyleImageGenerator');
const path = require('path');

// Parse command line arguments
const args = process.argv.slice(2);
const genderArg = args.find(a => a.startsWith('--gender='));
const forceFlag = args.includes('--force');

const genderType = genderArg ? genderArg.split('=')[1] : 'all';
const force = forceFlag || false;

// Display banner
console.log('\n' + '='.repeat(70));
console.log('  🎨 HAIRSTYLE PREVIEW IMAGE GENERATOR');
console.log('='.repeat(70));
console.log(`\n📁 Gender: ${genderType.toUpperCase()}`);
console.log(`🔄 Force Regenerate: ${force ? 'Yes' : 'No (only missing previews)'}`);
console.log(`\n⏱️  Estimated Time: ${estimateTime(genderType, force)}`);
console.log(`💰 Estimated API Cost: $${estimateCost(genderType, force)}`);
console.log(`\n` + '='.repeat(70) + '\n');

function estimateTime(gender, force) {
    const counts = {
        male: 40,
        female: 40,
        unisex: 1,
        all: 81
    };

    const count = force ? counts[gender] || counts.all : counts.all; // Approximate for missing
    const timePerImage = 3; // seconds including API call + saving
    const totalSeconds = count * timePerImage;
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    if (minutes > 0) {
        return `~${minutes}m ${seconds}s`;
    }
    return `~${seconds}s`;
}

function estimateCost(gender, force) {
    const counts = {
        male: 40,
        female: 40,
        unisex: 1,
        all: 81
    };

    const count = force ? counts[gender] || counts.all : counts.all; // Approximate
    const costPerImage = 0.02; // $0.02 average per image
    return `$${(count * costPerImage).toFixed(2)}`;
}

async function main() {
    const startTime = Date.now();

    try {
        const result = await generateAllHairstyleImages(genderType, { force });

        const duration = ((Date.now() - startTime) / 1000).toFixed(1);

        console.log('\n' + '='.repeat(70));
        console.log('  ✅ GENERATION COMPLETE');
        console.log('='.repeat(70));
        console.log(`\n📊 Results:`);
        console.log(`   ✅ Successfully Generated: ${result.generated}`);
        console.log(`   ❌ Failed: ${result.failed}`);
        console.log(`   📈 Success Rate: ${result.generated > 0 ? ((result.generated / (result.generated + result.failed)) * 100).toFixed(1) + '%' : '0%'}`);
        console.log(`   ⏱️  Time Taken: ${duration}s`);

        if (result.errors.length > 0) {
            console.log(`\n❌ Failed Hairstyles:`);
            result.errors.slice(0, 10).forEach((e, i) => {
                console.log(`   ${i + 1}. ${e.hairstyle} (${e.styleId})`);
                console.log(`      ${e.error}`);
            });
            if (result.errors.length > 10) {
                console.log(`   ... and ${result.errors.length - 10} more`);
            }
        }

        console.log(`\n✨ All done! Your hairstyle preview images are ready.`);
        console.log(`📁 Location: code/assets/hair-preview/`);
        console.log(`\nNext steps:`);
        console.log(`   1. Start/restart the backend server`);
        console.log(`   2. Navigate to the Styles page in your app`);
        console.log(`   3. You should see the new preview images!\n`);

        if (result.failed > 0) {
            console.log(`💡 Tip: You can regenerate failed hairstyles with:`);
            console.log(`   node scripts/generate-hairstyle-previews.js --force --gender ${genderType}\n`);
        }

        process.exit(result.failed > 0 ? 1 : 0);

    } catch (error) {
        console.error('\n❌ Fatal error:', error);
        console.error('\nTroubleshooting:');
        console.error('   1. Make sure the backend server is not running');
        console.error('   2. Check your GEMINI_API_KEY in .env');
        console.error('   3. Ensure database is initialized\n');
        process.exit(1);
    }
}

// Handle unhandled rejections
process.on('unhandledRejection', (error) => {
    console.error('\n❌ Unhandled error:', error);
    process.exit(1);
});

// Run the generator
if (require.main === module) {
    main();
}

module.exports = { generateAllHairstyleImages };
