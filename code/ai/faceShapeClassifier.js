/**
 * Face Shape Classification
 * Uses MediaPipe Face Mesh landmarks to classify face shape
 * Pre-built algorithm - no training data required
 */

// Key landmark indices from MediaPipe Face Mesh (468 points)
const LANDMARKS = {
    // Forehead
    foreheadTop: 10,
    foreheadLeft: 70,
    foreheadRight: 300,

    // Cheeks
    leftCheek: 234,
    rightCheek: 454,

    // Jaw
    leftJaw: 172,
    rightJaw: 397,
    chin: 152,

    // Face boundary
    leftTemple: 127,
    rightTemple: 356
};

/**
 * Calculate Euclidean distance between two points
 */
function distance(p1, p2) {
    return Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2));
}

/**
 * Classify face shape based on landmark geometry
 * @param {Array} landmarks - Array of 468 landmark points from MediaPipe
 * @returns {string} Face shape: 'round' | 'oval' | 'square' | 'heart' | 'diamond'
 */
function classifyFaceShape(landmarks) {
    if (!landmarks || landmarks.length < 468) {
        return 'oval'; // Default fallback
    }

    // Extract key points
    const forehead = {
        top: landmarks[LANDMARKS.foreheadTop],
        left: landmarks[LANDMARKS.foreheadLeft],
        right: landmarks[LANDMARKS.foreheadRight]
    };

    const cheeks = {
        left: landmarks[LANDMARKS.leftCheek],
        right: landmarks[LANDMARKS.rightCheek]
    };

    const jaw = {
        left: landmarks[LANDMARKS.leftJaw],
        right: landmarks[LANDMARKS.rightJaw],
        chin: landmarks[LANDMARKS.chin]
    };

    // Calculate measurements
    const faceHeight = distance(forehead.top, jaw.chin);
    const foreheadWidth = distance(forehead.left, forehead.right);
    const cheekWidth = distance(cheeks.left, cheeks.right);
    const jawWidth = distance(jaw.left, jaw.right);

    // Calculate ratios
    const heightToWidthRatio = faceHeight / cheekWidth;
    const foreheadToJawRatio = foreheadWidth / jawWidth;
    const jawToCheekRatio = jawWidth / cheekWidth;
    const foreheadToCheekRatio = foreheadWidth / cheekWidth;

    // Classification rules based on geometric proportions
    // Round: Similar width and height, soft jaw
    if (heightToWidthRatio < 1.2 && jawToCheekRatio > 0.8) {
        return 'round';
    }

    // Square: Strong jaw, similar forehead and jaw width
    if (Math.abs(foreheadToJawRatio - 1) < 0.1 && jawToCheekRatio > 0.85) {
        return 'square';
    }

    // Heart: Wide forehead, narrow chin
    if (foreheadToJawRatio > 1.15 && jawToCheekRatio < 0.75) {
        return 'heart';
    }

    // Diamond: Narrow forehead AND jaw, wide cheeks
    if (foreheadToCheekRatio < 0.85 && jawToCheekRatio < 0.8) {
        return 'diamond';
    }

    // Oval: Balanced proportions, longer than wide
    return 'oval';
}

/**
 * Get style recommendations based on face shape
 */
function getStyleTips(faceShape) {
    const tips = {
        round: {
            best: ['Layered cuts', 'Long bobs', 'Side-swept bangs', 'Volume on top'],
            avoid: ['Very short bobs', 'Full bangs', 'Chin-length cuts'],
            description: 'Add height and angles to elongate the face'
        },
        oval: {
            best: ['Almost any style!', 'Bobs', 'Layers', 'Bangs', 'Pixie cuts'],
            avoid: [],
            description: 'Balanced proportions suit most hairstyles'
        },
        square: {
            best: ['Soft layers', 'Side parts', 'Waves', 'Wispy bangs'],
            avoid: ['Blunt cuts', 'Straight bangs', 'One-length styles'],
            description: 'Soften the angles with layers and movement'
        },
        heart: {
            best: ['Chin-length styles', 'Side-swept bangs', 'Layered ends'],
            avoid: ['Full volume at crown', 'Short bangs', 'Slicked back styles'],
            description: 'Balance the forehead by adding width at the chin'
        },
        diamond: {
            best: ['Side-swept bangs', 'Textured cuts', 'Chin-length bobs'],
            avoid: ['Narrow styles at chin', 'Volume at cheeks'],
            description: 'Add fullness at forehead and chin to balance cheekbones'
        }
    };

    return tips[faceShape] || tips.oval;
}

module.exports = {
    classifyFaceShape,
    getStyleTips,
    LANDMARKS
};
