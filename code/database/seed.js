/**
 * Seed Database with Sample Hairstyles
 * Run with: node database/seed.js
 */

require('dotenv').config();
const path = require('path');

// Import database module
const { initDatabase, hairstyleOps } = require('../backend/services/database');

const sampleHairstyles = [
    // Male styles
    {
        styleId: 'M01',
        name: 'Classic Fade',
        genderType: 'male',
        compatibleFaceShapes: ['oval', 'square', 'diamond'],
        assetPath: '/assets/hair/male/fade.png',
        description: 'Timeless short sides with gradual fade'
    },
    {
        styleId: 'M02',
        name: 'Undercut',
        genderType: 'male',
        compatibleFaceShapes: ['oval', 'heart', 'diamond'],
        assetPath: '/assets/hair/male/undercut.png',
        description: 'Disconnected sides with longer top'
    },
    {
        styleId: 'M03',
        name: 'Pompadour',
        genderType: 'male',
        compatibleFaceShapes: ['round', 'oval', 'square'],
        assetPath: '/assets/hair/male/pompadour.png',
        description: 'Volume on top swept back'
    },
    {
        styleId: 'M04',
        name: 'Crew Cut',
        genderType: 'male',
        compatibleFaceShapes: ['oval', 'square'],
        assetPath: '/assets/hair/male/crew.png',
        description: 'Short and professional'
    },
    {
        styleId: 'M05',
        name: 'Textured Quiff',
        genderType: 'male',
        compatibleFaceShapes: ['round', 'diamond', 'oval'],
        assetPath: '/assets/hair/male/quiff.png',
        description: 'Modern textured style with height'
    },

    // Female styles
    {
        styleId: 'F01',
        name: 'Long Layers',
        genderType: 'female',
        compatibleFaceShapes: ['round', 'oval', 'square'],
        assetPath: '/assets/hair/female/layers.png',
        description: 'Flowing layers add movement and dimension'
    },
    {
        styleId: 'F02',
        name: 'Bob Cut',
        genderType: 'female',
        compatibleFaceShapes: ['oval', 'heart', 'diamond'],
        assetPath: '/assets/hair/female/bob.png',
        description: 'Classic chin-length bob'
    },
    {
        styleId: 'F03',
        name: 'Pixie Cut',
        genderType: 'female',
        compatibleFaceShapes: ['oval', 'heart'],
        assetPath: '/assets/hair/female/pixie.png',
        description: 'Short and playful'
    },
    {
        styleId: 'F04',
        name: 'Beach Waves',
        genderType: 'female',
        compatibleFaceShapes: ['round', 'square', 'oval'],
        assetPath: '/assets/hair/female/waves.png',
        description: 'Relaxed wavy texture'
    },
    {
        styleId: 'F05',
        name: 'Sleek Straight',
        genderType: 'female',
        compatibleFaceShapes: ['oval', 'diamond', 'heart'],
        assetPath: '/assets/hair/female/straight.png',
        description: 'Smooth and polished'
    },

    // Unisex styles
    {
        styleId: 'U01',
        name: 'Textured Crop',
        genderType: 'unisex',
        compatibleFaceShapes: ['oval', 'square', 'round', 'diamond'],
        assetPath: '/assets/hair/unisex/crop.png',
        description: 'Modern textured short cut'
    },
    {
        styleId: 'U02',
        name: 'Buzz Cut',
        genderType: 'unisex',
        compatibleFaceShapes: ['oval', 'square'],
        assetPath: '/assets/hair/unisex/buzz.png',
        description: 'Ultra short and low maintenance'
    }
];

async function seed() {
    console.log('🌱 Seeding database...\n');

    // Initialize database
    initDatabase();

    // Insert hairstyles
    for (const style of sampleHairstyles) {
        try {
            hairstyleOps.create(style);
            console.log(`✅ Added: ${style.name} (${style.genderType})`);
        } catch (error) {
            console.log(`⚠️ Skipped: ${style.name} - ${error.message}`);
        }
    }

    console.log('\n✨ Seeding complete!');
    console.log(`Total styles: ${sampleHairstyles.length}`);
    process.exit(0);
}

seed().catch(err => {
    console.error('❌ Seeding failed:', err);
    process.exit(1);
});
