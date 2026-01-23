const express = require('express');
const router = express.Router();
const { generateHairstylePreview } = require('../services/geminiService');
const { visitOps } = require('../services/database');

// POST generate hairstyle preview using Gemini
router.post('/preview', async (req, res) => {
    try {
        const { customerPhoto, styleId, hairstyleName, hairColor, customerId, customDescription } = req.body;

        console.log("📸 Backend received:", {
            hasPhoto: !!customerPhoto,
            photoLength: customerPhoto?.length,
            styleId,
            hairstyleName,
            hairColor,
            customerId,
            hasCustomDescription: !!customDescription
        });

        if (!customerPhoto || !hairstyleName) {
            console.error("❌ Backend validation failed:", {
                hasPhoto: !!customerPhoto,
                hasHairstyleName: !!hairstyleName
            });
            return res.status(400).json({ error: 'Missing customerPhoto or hairstyleName' });
        }

        // Validate custom description length
        if (customDescription && customDescription.length > 500) {
            return res.status(400).json({ error: 'Custom description must be 500 characters or less' });
        }

        // Use hairstyle name directly - no need for reference image!
        // Gemini 2.5 Flash can generate from text description
        const result = await generateHairstylePreview({
            customerPhoto,
            hairstyleName,
            hairColor: hairColor || '#000000',
            customDescription: customDescription || ''
        });

        if (!result.success) {
            return res.status(500).json({ error: result.error });
        }

        // Save visit record if customer provided
        if (customerId && styleId) {
            try {
                visitOps.create({
                    customerId,
                    styleId,
                    hairColor,
                    confirmed: false
                });
            } catch (err) {
                console.log('Visit record save failed (non-critical):', err.message);
            }
        }

        res.json({
            previewImage: result.imageData,
            hairstyleName,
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
