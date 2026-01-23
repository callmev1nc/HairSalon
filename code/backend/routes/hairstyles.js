const express = require('express');
const router = express.Router();
const { hairstyleOps, ratingOps, customerOps } = require('../services/database');
const { getRecommendations } = require('../services/recommendationEngine');

// GET all hairstyles
router.get('/', (req, res) => {
    try {
        const hairstyles = hairstyleOps.getAll();
        res.json(hairstyles.map(h => ({
            ...h,
            compatibleFaceShapes: JSON.parse(h.compatibleFaceShapes || '[]'),
            previewImagePath: h.previewImagePath ? `/assets/preview/${h.previewImagePath.replace(/\\/g, '/')}` : null
        })));
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET hairstyles by gender
router.get('/gender/:gender', (req, res) => {
    try {
        const hairstyles = hairstyleOps.getByGender(req.params.gender);
        res.json(hairstyles.map(h => ({
            ...h,
            compatibleFaceShapes: JSON.parse(h.compatibleFaceShapes || '[]'),
            previewImagePath: h.previewImagePath ? `/assets/preview/${h.previewImagePath.replace(/\\/g, '/')}` : null
        })));
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET hairstyle by ID
router.get('/:id', (req, res) => {
    try {
        const hairstyle = hairstyleOps.getById(req.params.id);
        if (!hairstyle) {
            return res.status(404).json({ error: 'Hairstyle not found' });
        }
        res.json({
            ...hairstyle,
            compatibleFaceShapes: JSON.parse(hairstyle.compatibleFaceShapes || '[]'),
            previewImagePath: hairstyle.previewImagePath ? `/assets/preview/${hairstyle.previewImagePath.replace(/\\/g, '/')}` : null
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// POST create hairstyle (for seeding)
router.post('/', (req, res) => {
    try {
        hairstyleOps.create(req.body);
        res.status(201).json({ message: 'Hairstyle created successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// POST get recommendations
router.post('/recommend', (req, res) => {
    try {
        const { customerId, faceShape, gender } = req.body;

        // Get all hairstyles for gender
        const allStyles = hairstyleOps.getByGender(gender);

        // Get customer data if returning customer
        let customerData = null;
        let ratings = [];
        if (customerId) {
            customerData = customerOps.getById(customerId);
            ratings = ratingOps.getByCustomer(customerId);
        }

        // Get recommendations using rule-based engine
        const recommendations = getRecommendations({
            allStyles: allStyles.map(h => ({
                ...h,
                compatibleFaceShapes: JSON.parse(h.compatibleFaceShapes || '[]')
            })),
            faceShape,
            customer: customerData ? {
                ...customerData,
                favoriteStyles: JSON.parse(customerData.favoriteStyles || '[]'),
                blockedStyles: JSON.parse(customerData.blockedStyles || '[]')
            } : null,
            ratings
        });

        res.json(recommendations);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
