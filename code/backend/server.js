require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

// Import routes
const customersRouter = require('./routes/customers');
const hairstylesRouter = require('./routes/hairstyles');
const ratingsRouter = require('./routes/ratings');
const generateRouter = require('./routes/generate');
const hairstyleImagesRouter = require('./routes/hairstyleImages');
const voiceToTextRouter = require('./routes/voiceToText');

// Import services
const { initDatabase } = require('./services/database');
const { startSyncScheduler } = require('./services/syncService');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Serve static assets
app.use('/assets', express.static(path.join(__dirname, '../assets')));

// Serve AI-generated preview images (with caching)
app.use('/assets/preview', express.static(path.join(__dirname, '../assets/hair-preview'), {
  maxAge: '7d', // Cache for 7 days
  etag: true,
  lastModified: true
}));

// API Routes
app.use('/api/customers', customersRouter);
app.use('/api/hairstyles', hairstylesRouter);
app.use('/api/ratings', ratingsRouter);
app.use('/api/generate', generateRouter);
app.use('/api/hairstyle-images', hairstyleImagesRouter);
app.use('/api/voice-to-text', voiceToTextRouter);

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Initialize and start server
async function startServer() {
    try {
        // Initialize database
        await initDatabase();
        console.log('✅ Database initialized');

        // Start background sync (if online)
        startSyncScheduler();
        console.log('✅ Sync scheduler started');

        app.listen(PORT, () => {
            console.log(`🚀 Server running on http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('❌ Failed to start server:', error);
        process.exit(1);
    }
}

startServer();
