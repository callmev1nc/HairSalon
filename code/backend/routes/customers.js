const express = require('express');
const router = express.Router();
const { customerOps } = require('../services/database');
const { v4: uuidv4 } = require('uuid');

// Generate UUID without external dependency
function generateId() {
    return 'C' + Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

// GET all customers
router.get('/', (req, res) => {
    try {
        const customers = customerOps.getAll();
        res.json(customers.map(c => ({
            ...c,
            favoriteStyles: JSON.parse(c.favoriteStyles || '[]'),
            blockedStyles: JSON.parse(c.blockedStyles || '[]')
        })));
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET customer by ID
router.get('/:id', (req, res) => {
    try {
        const customer = customerOps.getById(req.params.id);
        if (!customer) {
            return res.status(404).json({ error: 'Customer not found' });
        }
        res.json({
            ...customer,
            favoriteStyles: JSON.parse(customer.favoriteStyles || '[]'),
            blockedStyles: JSON.parse(customer.blockedStyles || '[]')
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// POST create new customer
router.post('/', (req, res) => {
    try {
        const { gender, faceId } = req.body;

        // Validate gender
        if (gender && !['male', 'female'].includes(gender)) {
            return res.status(400).json({
                error: 'Invalid gender. Must be either "male" or "female"'
            });
        }

        const customerId = generateId();

        customerOps.create({
            customerId,
            gender,
            faceId,
            favoriteStyles: [],
            blockedStyles: []
        });

        res.status(201).json({
            customerId,
            message: 'Customer created successfully'
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// PUT update customer
router.put('/:id', (req, res) => {
    try {
        const result = customerOps.update(req.params.id, req.body);
        if (result.changes === 0) {
            return res.status(404).json({ error: 'Customer not found' });
        }
        res.json({ message: 'Customer updated successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// DELETE customer
router.delete('/:id', (req, res) => {
    try {
        const result = customerOps.delete(req.params.id);
        if (result.changes === 0) {
            return res.status(404).json({ error: 'Customer not found' });
        }
        res.json({ message: 'Customer deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
