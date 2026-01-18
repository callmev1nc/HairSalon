 const { GoogleGenAI } = require("@google/genai");

let ai = null;

function getAI() {
  if (!ai && process.env.GEMINI_API_KEY) {
    ai = new GoogleGenAI(process.env.GEMINI_API_KEY);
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
 * @param {string} params.customDescription - Custom user instructions (optional)
 * @returns {Promise<{success: boolean, imageData?: string, error?: string}>}
 */
async function generateHairstylePreview({
  customerPhoto,
  hairstyleImage,
  hairstyleName,
  hairColor,
  customDescription,
}) {
  const client = getAI();

  if (!client) {
    return {
      success: false,
      error: "Gemini API not configured. Please set GEMINI_API_KEY in .env",
    };
  }

  try {
    // Convert hex color to readable name
    const colorName = getColorName(hairColor);

    // Strip data URL prefix from customerPhoto
    const customerPhotoBase64 = customerPhoto.replace(
      /^data:image\/\w+;base64,/,
      ""
    );

    // Strip data URL prefix from hairstyleImage if present
    const hairstyleImageBase64 = hairstyleImage.replace(
      /^data:image\/\w+;base64,/,
      ""
    );

    // Log for debugging
    console.log("Customer photo base64 length:", customerPhotoBase64.length);
    console.log(
      "Customer photo starts with:",
      customerPhotoBase64.substring(0, 50)
    );
    console.log("Hairstyle image base64 length:", hairstyleImageBase64.length);
    console.log(
      "Hairstyle image starts with:",
      hairstyleImageBase64.substring(0, 50)
    );

    // Prepare content with text prompt and images
    const contents = [
      {
        text: `You are a professional hair stylist AI. Apply the hairstyle from the second image to the person in the first image.

Instructions:
- Apply the "${hairstyleName}" hairstyle shown in the reference image
${customDescription ? `- ${customDescription}\n` : ''}- Change the hair color to ${colorName} (${hairColor})
- Make the result look photorealistic and natural
- Preserve the person's face, skin tone, and all facial features exactly
- Blend the hairstyle naturally with the person's head shape
- Maintain proper lighting and shadows
- The final image should look like a professional salon preview

Generate only the final image, no text.`,
      },
      {
        inlineData: {
          mimeType: "image/jpeg",
          data: customerPhotoBase64,
        },
      },
    ];

    // Use gemini-2.5-flash-image for image generation/editing
    const response = await client.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: contents,
    });

    // Check if response has candidates
    if (!response.candidates || response.candidates.length === 0) {
      return {
        success: false,
        error: "No response generated from Gemini API",
      };
    }

    // Extract generated image from response
    const parts = response.candidates[0].content.parts;
    for (const part of parts) {
      if (part.inlineData) {
        return {
          success: true,
          imageData: `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`,
        };
      }
    }

    // If only text was returned, report it
    const textParts = parts.filter((p) => p.text);
    if (textParts.length > 0) {
      console.log(
        "Gemini returned text:",
        textParts.map((p) => p.text).join("\n")
      );
    }

    return {
      success: false,
      error:
        "No image generated in response. The model may have returned only text.",
    };
  } catch (error) {
    console.error("Gemini API error:", error);

    // Provide more helpful error messages
    let errorMessage = error.message;
    if (error.message.includes("API key")) {
      errorMessage =
        "Invalid API key. Please check your GEMINI_API_KEY in .env file.";
    } else if (error.message.includes("quota")) {
      errorMessage =
        "API quota exceeded. Please check your Google AI Studio quota.";
    } else if (error.message.includes("permission")) {
      errorMessage =
        "API permission denied. Make sure your API key has access to image generation.";
    }

    return {
      success: false,
      error: errorMessage,
    };
  }
}

/**
 * Convert hex color to readable color name
 */
function getColorName(hex) {
  const colors = {
    "#000000": "jet black",
    "#1C1C1C": "natural black",
    "#3D2314": "dark brown",
    "#5C4033": "medium brown",
    "#8B4513": "chestnut brown",
    "#A0522D": "auburn",
    "#CD853F": "caramel",
    "#DAA520": "golden blonde",
    "#FFD700": "platinum blonde",
    "#F5DEB3": "light blonde",
    "#A52A2A": "burgundy red",
    "#8B0000": "dark red",
    "#FF6347": "copper red",
    "#FF69B4": "pink",
    "#800080": "purple",
    "#4169E1": "blue",
    "#808080": "silver gray",
    "#C0C0C0": "platinum silver",
  };

  // Find closest color or return hex
  const normalizedHex = hex.toUpperCase();
  return colors[normalizedHex] || `custom color (${hex})`;
}

module.exports = {
  generateHairstylePreview,
  getColorName,
};
