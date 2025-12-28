const { GoogleGenAI } = require('@google/genai');

let ai = null;

function getAI() {
    if (!ai && process.env.GEMINI_API_KEY) {
        ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    }
    return ai;
}

/**
 * Generate a photorealistic hairstyle preview using Gemini 2.5 Flash Image
 * @param {Object} params
 * @param {string} params.customerPhoto - Base64 encoded customer photo
 * @param {string} params.hairstyleImage - Base64 encoded hairstyle PNG
 * @param {string} params.hairstyleName - Name of the hairstyle
 * @param {string} params.hairColor - Desired hair color (hex code)
 * @returns {Promise<{success: boolean, imageData?: string, error?: string}>}
 */
async function generateHairstylePreview({ customerPhoto, hairstyleImage, hairstyleName, hairColor }) {
    const client = getAI();

    if (!client) {
        return {
            success: false,
            error: 'Gemini API not configured. Please set GEMINI_API_KEY in .env'
        };
    }

    try {
        // Convert hex color to readable name
        const colorName = getColorName(hairColor);

        const prompt = [
            {
                text: `You are a professional hair stylist AI. Apply the hairstyle from the second image to the person in the first image.

Instructions:
- Apply the "${hairstyleName}" hairstyle shown in the reference image
- Change the hair color to ${colorName} (${hairColor})
- Make the result look photorealistic and natural
- Preserve the person's face, skin tone, and all facial features exactly
- Blend the hairstyle naturally with the person's head shape
- Maintain proper lighting and shadows
- The final image should look like a professional salon preview

Generate only the final image, no text.`
            },
            {
                inlineData: {
                    mimeType: 'image/jpeg',
                    data: customerPhoto.replace(/^data:image\/\w+;base64,/, '')
                }
            },
            {
                inlineData: {
                    mimeType: 'image/png',
                    data: hairstyleImage.replace(/^data:image\/\w+;base64,/, '')
                }
            }
        ];

        const response = await client.models.generateContent({
            model: 'gemini-2.5-flash-preview-0514',
            contents: prompt,
            generationConfig: {
                responseModalities: ['image', 'text']
            }
        });

        // Extract generated image from response
        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData) {
                return {
                    success: true,
                    imageData: `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`
                };
            }
        }

        return {
            success: false,
            error: 'No image generated in response'
        };
    } catch (error) {
        console.error('Gemini API error:', error);
        return {
            success: false,
            error: error.message
        };
    }
}

/**
 * Convert hex color to readable color name
 */
function getColorName(hex) {
    const colors = {
        '#000000': 'jet black',
        '#1C1C1C': 'natural black',
        '#3D2314': 'dark brown',
        '#5C4033': 'medium brown',
        '#8B4513': 'chestnut brown',
        '#A0522D': 'auburn',
        '#CD853F': 'caramel',
        '#DAA520': 'golden blonde',
        '#FFD700': 'platinum blonde',
        '#F5DEB3': 'light blonde',
        '#A52A2A': 'burgundy red',
        '#8B0000': 'dark red',
        '#FF6347': 'copper red',
        '#FF69B4': 'pink',
        '#800080': 'purple',
        '#4169E1': 'blue',
        '#808080': 'silver gray',
        '#C0C0C0': 'platinum silver'
    };

    // Find closest color or return hex
    const normalizedHex = hex.toUpperCase();
    return colors[normalizedHex] || `custom color (${hex})`;
}

module.exports = {
    generateHairstylePreview,
    getColorName
};
