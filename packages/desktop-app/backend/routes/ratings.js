const express = require('express');
const router = express.Router();
const { ratingOps, customerOps } = require('../services/database');

// GET ratings by customer
router.get('/customer/:customerId', (req, res) => {
    try {
        const ratings = ratingOps.getByCustomer(req.params.customerId);
        res.json(ratings);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET average rating for a style
router.get('/style/:styleId', (req, res) => {
    try {
        const stats = ratingOps.getAverageByStyle(req.params.styleId);
        res.json(stats);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// POST create rating
router.post('/', (req, res) => {
    try {
        const { customerId, styleId, stars, notes } = req.body;

        if (!customerId || !styleId || !stars) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        if (stars < 1 || stars > 5) {
            return res.status(400).json({ error: 'Stars must be between 1 and 5' });
        }

        // Create the rating
        const result = ratingOps.create({ customerId, styleId, stars, notes });

        // Update customer preferences based on rating
        const customer = customerOps.getById(customerId);
        if (customer) {
            const favoriteStyles = JSON.parse(customer.favoriteStyles || '[]');
            const blockedStyles = JSON.parse(customer.blockedStyles || '[]');

            // If rated 5 stars, add to favorites
            if (stars === 5 && !favoriteStyles.includes(styleId)) {
                favoriteStyles.push(styleId);
            }

            // If rated 1-2 stars, add to blocked
            if (stars <= 2 && !blockedStyles.includes(styleId)) {
                blockedStyles.push(styleId);
                // Remove from favorites if present
                const favIndex = favoriteStyles.indexOf(styleId);
                if (favIndex > -1) favoriteStyles.splice(favIndex, 1);
            }

            customerOps.update(customerId, { favoriteStyles, blockedStyles });
        }

        res.status(201).json({
            id: result.lastInsertRowid,
            message: 'Rating created successfully'
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
