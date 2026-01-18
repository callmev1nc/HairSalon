const express = require('express');
const router = express.Router();
const { generateHairstylePreview } = require('../services/geminiService');
const { hairstyleOps, visitOps } = require('../services/database');
const path = require('path');
const fs = require('fs');

// POST generate hairstyle preview using Gemini
router.post('/preview', async (req, res) => {
    try {
        const { customerPhoto, styleId, hairColor, customerId, customDescription } = req.body;

        console.log("📸 Backend received:", {
            hasPhoto: !!customerPhoto,
            photoLength: customerPhoto?.length,
            styleId,
            hairColor,
            customerId,
            hasCustomDescription: !!customDescription
        });

        if (!customerPhoto || !styleId) {
            console.error("❌ Backend validation failed:", {
                hasPhoto: !!customerPhoto,
                hasStyleId: !!styleId
            });
            return res.status(400).json({ error: 'Missing customerPhoto or styleId' });
        }

        // Validate custom description length
        if (customDescription && customDescription.length > 500) {
            return res.status(400).json({ error: 'Custom description must be 500 characters or less' });
        }

        // Get hairstyle info
        const hairstyle = hairstyleOps.getById(styleId);
        if (!hairstyle) {
            return res.status(404).json({ error: 'Hairstyle not found' });
        }

        // Read hairstyle asset
        const assetPath = path.join(__dirname, '../../', hairstyle.assetPath);
        if (!fs.existsSync(assetPath)) {
            return res.status(404).json({ error: 'Hairstyle asset not found' });
        }

        const hairstyleImage = fs.readFileSync(assetPath).toString('base64');

        // Generate preview using Gemini
        const result = await generateHairstylePreview({
            customerPhoto,
            hairstyleImage,
            hairstyleName: hairstyle.name,
            hairColor: hairColor || '#000000',
            customDescription: customDescription || ''
        });

        if (!result.success) {
            return res.status(500).json({ error: result.error });
        }

        // Save visit record if customer provided
        if (customerId) {
            visitOps.create({
                customerId,
                styleId,
                hairColor,
                confirmed: false
            });
        }

        res.json({
            previewImage: result.imageData,
            hairstyleName: hairstyle.name,
            hairColor,
            generatedAt: new Date().toISOString()
        });
    } catch (error) {
        console.error('Generate preview error:', error);
        res.status(500).json({ error: error.message });
    }
});

// POST confirm hairstyle selection
router.post('/confirm', (req, res) => {
    try {
        const { visitId } = req.body;

        if (!visitId) {
            return res.status(400).json({ error: 'Missing visitId' });
        }

        visitOps.confirm(visitId);
        res.json({ message: 'Selection confirmed successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
