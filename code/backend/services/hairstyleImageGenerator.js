require('dotenv').config();
const { GoogleGenAI } = require("@google/genai");
const fs = require('fs');
const path = require('path');
const { hairstyleOps } = require('./database');

// Initialize Gemini client
const genAI = new GoogleGenAI(process.env.GEMINI_API_KEY);

// Image storage directory
const PREVIEW_DIR = path.join(__dirname, '../../assets/hair-preview');

// Ensure preview directories exist
function ensureDirectories() {
    const dirs = ['male', 'female', 'unisex'];
    dirs.forEach(dir => {
        const fullPath = path.join(PREVIEW_DIR, dir);
        if (!fs.existsSync(fullPath)) {
            fs.mkdirSync(fullPath, { recursive: true });
            console.log(`✅ Created directory: ${fullPath}`);
        }
    });
}

/**
 * Generate a professional salon-quality hairstyle preview image using Gemini API
 * @param {Object} hairstyle - {styleId, name, genderType, description}
 * @returns {Promise<{success: boolean, imagePath?: string, error?: string}>}
 */
async function generateHairstyleImage(hairstyle) {
    try {
        console.log(`🎨 Generating preview for: ${hairstyle.name} (${hairstyle.styleId})`);

        // Build prompt for hair/head only
        const prompt = `Generate a professional salon photograph of a "${hairstyle.name}" hairstyle.

Requirements:
- Gender: ${hairstyle.genderType}
- Style: ${hairstyle.name} - Focus on showing the hair texture, cut, and styling
- View: Front-facing headshot showing ONLY the hair/head area (no face features)
- Quality: Professional salon portfolio photo
- Lighting: Soft, flattering studio lighting with warm tones
- Background: Clean, neutral cream/light beige gradient
- Color: Natural hair color (warm brown/black tones)
- Style: Premium, elegant look matching a Rose Gold & Bronze aesthetic
- No face: Do not include detailed facial features like eyes, nose, mouth - focus purely on the hairstyle

The image should look like a high-end salon portfolio photograph showcasing ONLY the hairstyle from the neck up, with no facial details visible. Just the hair and head silhouette.`;

        // Call Gemini API to generate image
        const response = await genAI.models.generateContent({
            model: "gemini-2.5-flash-image",
            contents: [{ text: prompt }]
        });

        // Check if response has candidates
        if (!response.candidates || response.candidates.length === 0) {
            throw new Error('No response generated from Gemini API');
        }

        // Get the generated image data (first image if multiple)
        const imageData = response.candidates[0]?.content?.parts?.find(part => part.inlineData);

        if (!imageData || !imageData.inlineData) {
            throw new Error('No image data in Gemini response');
        }

        // Save image to file
        const filename = `${hairstyle.styleId}-${hairstyle.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')}.png`;
        const genderDir = hairstyle.genderType;
        const imagePath = path.join(genderDir, filename);
        const fullPath = path.join(PREVIEW_DIR, imagePath);

        // Decode base64 and save (inlineData has .data property)
        const buffer = Buffer.from(imageData.inlineData.data, 'base64');
        fs.writeFileSync(fullPath, buffer);

        console.log(`✅ Saved: ${imagePath}`);

        // Update database
        hairstyleOps.updatePreviewImagePath(hairstyle.styleId, imagePath);

        return {
            success: true,
            imagePath: imagePath
        };

    } catch (error) {
        console.error(`❌ Error generating preview for ${hairstyle.styleId}:`, error.message);

        // Mark as failed in database
        hairstyleOps.markPreviewGenerationFailed(hairstyle.styleId, error.message);

        return {
            success: false,
            error: error.message
        };
    }
}

/**
 * Generate preview images for all missing hairstyles
 * @param {string} genderType - 'male', 'female', 'unisex', or 'all'
 * @param {Object} options - { force: boolean, delay: number }
 * @returns {Promise<{generated: number, failed: number, errors: []}>}
 */
async function generateAllHairstyleImages(genderType = 'all', options = {}) {
    const { force = false, delay = 2000 } = options;

    ensureDirectories();

    // Get hairstyles to generate
    let hairstyles;
    if (genderType === 'all') {
        hairstyles = force
            ? hairstyleOps.getAll()
            : hairstyleOps.getAllMissingPreviews();
    } else {
        hairstyles = force
            ? hairstyleOps.getByGender(genderType)
            : hairstyleOps.getMissingPreviews(genderType);
    }

    if (hairstyles.length === 0) {
        console.log('✨ No hairstyles to generate (all have previews already).');
        return { generated: 0, failed: 0, errors: [] };
    }

    console.log(`🎨 Starting generation for ${hairstyles.length} hairstyles...`);

    let generated = 0;
    let failed = 0;
    const errors = [];

    for (let i = 0; i < hairstyles.length; i++) {
        const hairstyle = hairstyles[i];
        const progress = `[${i + 1}/${hairstyles.length}]`;

        process.stdout.write(`\r${progress} Generating: ${hairstyle.name}...`);

        try {
            const result = await generateHairstyleImage(hairstyle);

            if (result.success) {
                generated++;
                process.stdout.write(`\r${progress} ✅ ${hairstyle.name}\n`);
            } else {
                failed++;
                errors.push({
                    hairstyle: hairstyle.name,
                    styleId: hairstyle.styleId,
                    error: result.error
                });
                process.stdout.write(`\r${progress} ❌ ${hairstyle.name}\n`);
            }

            // Add delay between generations to avoid rate limiting
            if (i < hairstyles.length - 1) {
                await sleep(delay);
            }

        } catch (error) {
            failed++;
            errors.push({
                hairstyle: hairstyle.name,
                styleId: hairstyle.styleId,
                error: error.message
            });
            console.error(`❌ Error with ${hairstyle.name}:`, error.message);
        }
    }

    console.log(`\n\n📊 Generation complete!`);
    console.log(`   ✅ Generated: ${generated}`);
    console.log(`   ❌ Failed: ${failed}`);
    console.log(`   📈 Success Rate: ${((generated / hairstyles.length) * 100).toFixed(1)}%`);

    if (errors.length > 0) {
        console.log(`\n❌ Failed hairstyles:`);
        errors.forEach(e => {
            console.log(`   - ${e.hairstyle} (${e.styleId}): ${e.error}`);
        });
    }

    return { generated, failed, errors };
}

/**
 * Sleep utility for delays
 */
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

module.exports = {
    generateHairstyleImage,
    generateAllHairstyleImages
};
