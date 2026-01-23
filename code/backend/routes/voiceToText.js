const express = require('express');
const router = express.Router();
const { transcribeAudio } = require('../services/voiceToTextService');

/**
 * POST /api/voice-to-text/transcribe
 * Transcribe audio to text using Gemini Flash API
 *
 * Body:
 * {
 *   "audioData": "base64-encoded-audio-data",
 *   "mimeType": "audio/webm" | "audio/mp4" | etc.
 * }
 *
 * Response:
 * {
 *   "success": true,
 *   "text": "transcribed text here",
 *   "error": "error message if failed"
 * }
 */
router.post('/transcribe', async (req, res) => {
  try {
    const { audioData, mimeType } = req.body;

    // Validate required fields
    if (!audioData) {
      return res.status(400).json({
        success: false,
        error: "Missing required field: audioData"
      });
    }

    if (!mimeType) {
      return res.status(400).json({
        success: false,
        error: "Missing required field: mimeType"
      });
    }

    // Validate MIME type
    const validMimeTypes = [
      'audio/webm',
      'audio/mp4',
      'audio/mpeg',
      'audio/wav',
      'audio/ogg'
    ];

    if (!validMimeTypes.includes(mimeType)) {
      return res.status(400).json({
        success: false,
        error: `Invalid mimeType. Supported types: ${validMimeTypes.join(', ')}`
      });
    }

    // Strip data URL prefix if present
    const cleanAudioData = audioData.replace(/^data:audio\/\w+;base64,/, '');

    // Transcribe audio
    const result = await transcribeAudio({
      audioData: cleanAudioData,
      mimeType: mimeType
    });

    if (result.success) {
      res.json(result);
    } else {
      res.status(500).json(result);
    }

  } catch (error) {
    console.error('Voice-to-text transcription error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Internal server error during transcription'
    });
  }
});

module.exports = router;
