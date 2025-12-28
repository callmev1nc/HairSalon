/**
 * Rule-Based Recommendation Engine
 * Recommends hairstyles based on face shape, ratings, and customer history
 */

/**
 * Get hairstyle recommendations
 * @param {Object} params
 * @param {Array} params.allStyles - All available hairstyles
 * @param {string} params.faceShape - Detected face shape
 * @param {Object} params.customer - Customer data (if returning)
 * @param {Array} params.ratings - Customer's past ratings
 * @returns {Array} Sorted recommendations
 */
function getRecommendations({ allStyles, faceShape, customer, ratings }) {
    // Score each style
    const scoredStyles = allStyles.map(style => {
        let score = 50; // Base score
        const reasons = [];

        // Rule 1: Face shape compatibility (+30 points)
        if (style.compatibleFaceShapes.includes(faceShape)) {
            score += 30;
            reasons.push(`Great for ${faceShape} face shape`);
        } else if (style.compatibleFaceShapes.length === 0) {
            // No restrictions, slight boost
            score += 10;
        }

        // Face shape specific rules
        if (faceShape === 'round') {
            // Avoid very short/full styles for round faces
            if (style.name.toLowerCase().includes('bob') ||
                style.name.toLowerCase().includes('short')) {
                score -= 10;
                reasons.push('May not suit round faces');
            }
        }

        // Customer-specific rules (if returning customer)
        if (customer) {
            // Rule 2: Blocked styles (-100 points, effectively removes)
            if (customer.blockedStyles?.includes(style.styleId)) {
                score -= 100;
                reasons.push('Previously disliked');
            }

            // Rule 3: Favorite styles (+25 points)
            if (customer.favoriteStyles?.includes(style.styleId)) {
                score += 25;
                reasons.push('One of your favorites!');
            }
        }

        // Rating-based rules
        if (ratings?.length > 0) {
            const styleRating = ratings.find(r => r.styleId === style.styleId);

            if (styleRating) {
                // Rule 4: High-rated styles get boosted
                if (styleRating.stars >= 4) {
                    score += styleRating.stars * 5;
                    reasons.push(`You rated this ${styleRating.stars} stars`);
                }

                // Rule 5: Low-rated styles get penalized
                if (styleRating.stars <= 2) {
                    score -= 30;
                    reasons.push('Previously rated low');
                }
            }

            // Rule 6: Returning customer with good last experience
            const lastRating = ratings[0]; // Most recent
            if (lastRating && lastRating.stars >= 4 && lastRating.styleId === style.styleId) {
                score += 20;
                reasons.push('Great choice last time!');
            }
        }

        return {
            ...style,
            score,
            reasons,
            recommended: score >= 60
        };
    });

    // Sort by score (highest first) and filter out blocked styles
    return scoredStyles
        .filter(s => s.score > 0)
        .sort((a, b) => b.score - a.score)
        .map(({ score, ...rest }) => rest); // Remove score from output
}

/**
 * Get face shape specific tips
 */
function getFaceShapeTips(faceShape) {
    const tips = {
        round: {
            avoid: ['Very short bobs', 'Full bangs', 'Chin-length cuts'],
            best: ['Layered cuts', 'Long bobs', 'Side-swept bangs', 'Volume on top']
        },
        oval: {
            avoid: [],
            best: ['Most styles work well!', 'Experiment freely']
        },
        square: {
            avoid: ['Blunt cuts', 'Straight bangs'],
            best: ['Soft layers', 'Side parts', 'Waves', 'Wispy bangs']
        },
        heart: {
            avoid: ['Full volume at crown', 'Short bangs'],
            best: ['Chin-length styles', 'Side-swept bangs', 'Layered ends']
        },
        diamond: {
            avoid: ['Narrow styles at chin'],
            best: ['Side-swept bangs', 'Textured cuts', 'Chin-length bobs']
        }
    };

    return tips[faceShape] || tips.oval;
}

module.exports = {
    getRecommendations,
    getFaceShapeTips
};
