const { GoogleGenAI } = require("@google/genai");

let ai = null;

function getAI() {
  if (!ai && process.env.GEMINI_API_KEY) {
    ai = new GoogleGenAI(process.env.GEMINI_API_KEY);
  }
  return ai;
}

/**
 * Transcribe audio to text using Gemini Flash API
 * @param {Object} params
 * @param {string} params.audioData - Base64 encoded audio data (without data URL prefix)
 * @param {string} params.mimeType - MIME type of audio (e.g., "audio/webm", "audio/mp4")
 * @returns {Promise<{success: boolean, text?: string, error?: string}>}
 */
async function transcribeAudio({ audioData, mimeType }) {
  const client = getAI();

  if (!client) {
    return {
      success: false,
      error: "Gemini API not configured. Please set GEMINI_API_KEY in .env",
    };
  }

  try {
    console.log("Transcribing audio, MIME type:", mimeType);
    console.log("Audio data length:", audioData.length);

    // Prepare content with audio data and transcription prompt
    const contents = [
      {
        text: "Transcribe the following audio to text. Return only the transcribed text, nothing else. Do not include any explanations, notes, or additional text.",
      },
      {
        inlineData: {
          mimeType: mimeType,
          data: audioData,
        },
      },
    ];

    // Use gemini-3.5-flash-exp for multimodal audio transcription
    const response = await client.models.generateContent({
      model: "gemini-3.5-flash-exp",
      contents: contents,
    });

    // Check if response has candidates
    if (!response.candidates || response.candidates.length === 0) {
      return {
        success: false,
        error: "No response generated from Gemini API",
      };
    }

    // Extract transcribed text from response
    const parts = response.candidates[0].content.parts;

    for (const part of parts) {
      if (part.text) {
        const transcribedText = part.text.trim();

        console.log("Transcription successful, length:", transcribedText.length);

        return {
          success: true,
          text: transcribedText,
        };
      }
    }

    return {
      success: false,
      error: "No text found in Gemini response",
    };

  } catch (error) {
    console.error("Gemini API error during transcription:", error);

    // Provide more helpful error messages
    let errorMessage = error.message;

    if (error.message.includes("API key")) {
      errorMessage = "Invalid API key. Please check your GEMINI_API_KEY in .env file.";
    } else if (error.message.includes("quota")) {
      errorMessage = "API quota exceeded. Please check your Google AI Studio quota.";
    } else if (error.message.includes("permission")) {
      errorMessage = "API permission denied. Make sure your API key has access to Gemini API.";
    } else if (error.message.includes("unsupported")) {
      errorMessage = "Unsupported audio format. Please try a different audio format.";
    }

    return {
      success: false,
      error: errorMessage,
    };
  }
}

module.exports = {
  transcribeAudio,
};
