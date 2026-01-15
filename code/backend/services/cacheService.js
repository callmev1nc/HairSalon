const NodeCache = require('node-cache');

// Create cache instances
const hairstyleCache = new NodeCache({
    stdTTL: 300, // 5 minutes
    checkperiod: 320, // Check for expired keys every 320 seconds
    useClones: false // Performance optimization
});

const recommendationCache = new NodeCache({
    stdTTL: 600, // 10 minutes for recommendations
    checkperiod: 620,
    useClones: false
});

// Cache middleware helper
function cacheMiddleware(cache, keyGenerator) {
    return (req, res, next) => {
        const cacheKey = keyGenerator(req);

        // Try to get from cache
        const cachedData = cache.get(cacheKey);
        if (cachedData !== undefined) {
            console.log(`✅ Cache hit: ${cacheKey}`);
            return res.json(cachedData);
        }

        // Store original res.json to intercept response
        const originalJson = res.json.bind(res);

        // Override res.json to cache the response
        res.json = function(data) {
            cache.set(cacheKey, data);
            console.log(`💾 Cached: ${cacheKey}`);
            return originalJson(data);
        };

        next();
    };
}

// Hairstyle cache helpers
function getHairstylesByGender(gender) {
    return hairstyleCache.get(`hairstyles_${gender}`);
}

function setHairstylesByGender(gender, data) {
    hairstyleCache.set(`hairstyles_${gender}`, data);
}

function clearHairstyleCache() {
    hairstyleCache.flushAll();
    console.log('🗑️  Hairstyle cache cleared');
}

// Recommendation cache helpers
function getRecommendations(customerId, faceShape, gender) {
    const cacheKey = `recommendations_${customerId}_${faceShape}_${gender}`;
    return recommendationCache.get(cacheKey);
}

function setRecommendations(customerId, faceShape, gender, data) {
    const cacheKey = `recommendations_${customerId}_${faceShape}_${gender}`;
    recommendationCache.set(cacheKey, data);
}

// Cache statistics
function getCacheStats() {
    return {
        hairstyleCache: hairstyleCache.getStats(),
        recommendationCache: recommendationCache.getStats()
    };
}

module.exports = {
    hairstyleCache,
    recommendationCache,
    cacheMiddleware,
    getHairstylesByGender,
    setHairstylesByGender,
    clearHairstyleCache,
    getRecommendations,
    setRecommendations,
    getCacheStats
};
