const express = require('express');
const router = express.Router();
const { generateHairstyleImage, generateAllHairstyleImages } = require('../services/hairstyleImageGenerator');
const { hairstyleOps } = require('../services/database');

// Generate preview for a single hairstyle
router.post('/generate/:styleId', async (req, res) => {
    try {
        const { styleId } = req.params;

        // Get hairstyle from database
        const hairstyle = hairstyleOps.getById(styleId);
        if (!hairstyle) {
            return res.status(404).json({ error: 'Hairstyle not found' });
        }

        console.log(`🎨 Generating preview for: ${hairstyle.name}`);

        // Generate image
        const result = await generateHairstyleImage(hairstyle);

        if (result.success) {
            res.json({
                success: true,
                imagePath: result.imagePath,
                message: `Preview generated for ${hairstyle.name}`
            });
        } else {
            res.status(500).json({
                success: false,
                error: result.error,
                message: `Failed to generate preview for ${hairstyle.name}`
            });
        }

    } catch (error) {
        console.error('Error generating preview:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Batch generate all missing previews
router.post('/generate-all', async (req, res) => {
    try {
        const { gender = 'all', force = false } = req.body;

        console.log(`🎨 Starting batch generation for gender: ${gender || 'all'}`);

        // Start generation in background
        generateAllHairstyleImages(gender, { force })
            .then(result => {
                console.log('✅ Batch generation complete:', result);
            })
            .catch(error => {
                console.error('❌ Batch generation error:', error);
            });

        res.json({
            success: true,
            message: 'Batch generation started',
            gender,
            force
        });

    } catch (error) {
        console.error('Error starting batch generation:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Get generation status
router.get('/status', (req, res) => {
    try {
        const stats = hairstyleOps.getPreviewGenerationStats();

        res.json({
            success: true,
            stats: {
                total: stats.total,
                generated: stats.generated,
                pending: stats.pending,
                failed: stats.failed,
                byGender: stats.byGender
            }
        });

    } catch (error) {
        console.error('Error getting status:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Get generation dashboard (detailed stats)
router.get('/dashboard', (req, res) => {
    try {
        const stats = hairstyleOps.getPreviewGenerationStats();
        const allHairstyles = hairstyleOps.getAll();

        // Get pending hairstyles
        const pending = allHairstyles.filter(h =>
            h.previewGenerationStatus !== 'generated'
        );

        res.json({
            success: true,
            overview: {
                total: stats.total,
                generated: stats.generated,
                pending: stats.pending,
                failed: stats.failed
            },
            byGender: stats.byGender,
            pendingHairstyles: pending.map(h => ({
                styleId: h.styleId,
                name: h.name,
                genderType: h.genderType,
                status: h.previewGenerationStatus || 'pending'
            }))
        });

    } catch (error) {
        console.error('Error getting dashboard:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Regenerate a specific hairstyle preview (force regenerate)
router.post('/regenerate/:styleId', async (req, res) => {
    try {
        const { styleId } = req.params;

        // Get hairstyle from database
        const hairstyle = hairstyleOps.getById(styleId);
        if (!hairstyle) {
            return res.status(404).json({ error: 'Hairstyle not found' });
        }

        console.log(`🔄 Regenerating preview for: ${hairstyle.name}`);

        // Generate image
        const result = await generateHairstyleImage(hairstyle);

        if (result.success) {
            res.json({
                success: true,
                imagePath: result.imagePath,
                message: `Preview regenerated for ${hairstyle.name}`
            });
        } else {
            res.status(500).json({
                success: false,
                error: result.error
            });
        }

    } catch (error) {
        console.error('Error regenerating preview:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

module.exports = router;
