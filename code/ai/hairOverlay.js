/**
 * Hair Overlay Engine
 * Positions and transforms hair overlays based on face landmarks
 */

// Key landmarks for hair positioning
const HAIR_ANCHOR_POINTS = {
    topOfHead: 10,      // Forehead/hairline
    leftTemple: 127,    // Left side anchor
    rightTemple: 356,   // Right side anchor
    leftEar: 234,       // Left ear area
    rightEar: 454,      // Right ear area
    foreheadCenter: 151 // Center forehead point
};

/**
 * Calculate transform parameters for hair overlay
 * @param {Array} landmarks - MediaPipe face landmarks
 * @param {number} imageWidth - Original image width
 * @param {number} imageHeight - Original image height
 * @returns {Object} Transform parameters
 */
function calculateHairTransform(landmarks, imageWidth, imageHeight) {
    if (!landmarks || landmarks.length < 468) {
        return getDefaultTransform();
    }

    const top = landmarks[HAIR_ANCHOR_POINTS.topOfHead];
    const leftTemple = landmarks[HAIR_ANCHOR_POINTS.leftTemple];
    const rightTemple = landmarks[HAIR_ANCHOR_POINTS.rightTemple];
    const leftEar = landmarks[HAIR_ANCHOR_POINTS.leftEar];
    const rightEar = landmarks[HAIR_ANCHOR_POINTS.rightEar];

    // Calculate face width (ear to ear)
    const faceWidth = Math.abs(rightEar.x - leftEar.x) * imageWidth;

    // Calculate position (top center of head)
    const centerX = ((leftTemple.x + rightTemple.x) / 2) * imageWidth;
    const topY = top.y * imageHeight;

    // Calculate rotation (head tilt)
    const deltaY = (rightTemple.y - leftTemple.y) * imageHeight;
    const deltaX = (rightTemple.x - leftTemple.x) * imageWidth;
    const rotation = Math.atan2(deltaY, deltaX) * (180 / Math.PI);

    // Scale based on face width (hair should be ~1.5x face width)
    const scale = (faceWidth * 1.5) / 200; // Assuming 200px base hair asset

    return {
        x: centerX,
        y: topY - (faceWidth * 0.3), // Position above forehead
        scale,
        rotation,
        faceWidth
    };
}

function getDefaultTransform() {
    return {
        x: 320,
        y: 100,
        scale: 1,
        rotation: 0,
        faceWidth: 200
    };
}

/**
 * Apply color transformation to hair image
 * Uses canvas for hue shifting
 * @param {HTMLCanvasElement} canvas - Canvas with hair image
 * @param {string} targetColor - Target hex color
 */
function applyHairColor(canvas, targetColor) {
    const ctx = canvas.getContext('2d');
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;

    // Parse target color
    const target = hexToRgb(targetColor);
    if (!target) return;

    // Apply color transformation
    for (let i = 0; i < data.length; i += 4) {
        // Only modify non-transparent pixels
        if (data[i + 3] > 0) {
            // Get luminance of original pixel
            const luminance = (data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114) / 255;

            // Apply target color while preserving luminance
            data[i] = Math.min(255, target.r * luminance);
            data[i + 1] = Math.min(255, target.g * luminance);
            data[i + 2] = Math.min(255, target.b * luminance);
        }
    }

    ctx.putImageData(imageData, 0, 0);
}

function hexToRgb(hex) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
    } : null;
}

module.exports = {
    calculateHairTransform,
    applyHairColor,
    HAIR_ANCHOR_POINTS
};
