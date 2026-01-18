/**
 * Enhanced Error Handler
 * Provides user-friendly error messages and recovery suggestions
 */

class AppError extends Error {
    constructor(message, code, userMessage, suggestions) {
        super(message);
        this.name = 'AppError';
        this.code = code;
        this.userMessage = userMessage;
        this.suggestions = suggestions;
        this.timestamp = new Date().toISOString();
    }
}

// Error types with user-friendly messages
const ERROR_TYPES = {
    INVALID_IMAGE: {
        code: 'INVALID_IMAGE',
        userMessage: 'We couldn\'t process your photo',
        suggestions: [
            'Make sure your face is clearly visible',
            'Ensure good lighting (avoid backlighting)',
            'Try looking directly at the camera',
            'Remove accessories that cover your face'
        ]
    },
    FACE_NOT_DETECTED: {
        code: 'FACE_NOT_DETECTED',
        userMessage: 'We couldn\'t detect your face in the photo',
        suggestions: [
            'Position your face in the center of the frame',
            'Ensure your entire face is visible',
            'Improve lighting conditions',
            'Remove glasses or hats temporarily',
            'Try a different angle or distance'
        ]
    },
    AI_GENERATION_FAILED: {
        code: 'AI_GENERATION_FAILED',
        userMessage: 'AI preview generation failed',
        suggestions: [
            'Check your internet connection',
            'Try a different hairstyle',
            'Use a clearer photo with better lighting',
            'The AI service might be busy - try again in a moment',
            'Contact support if the problem persists'
        ]
    },
    NETWORK_ERROR: {
        code: 'NETWORK_ERROR',
        userMessage: 'Network connection issue',
        suggestions: [
            'Check your internet connection',
            'Try again when you have a stable connection',
            'The service might be temporarily unavailable'
        ]
    },
    INVALID_GENDER: {
        code: 'INVALID_GENDER',
        userMessage: 'Invalid gender selection',
        suggestions: [
            'Please select either Male or Female',
            'This field is required to continue'
        ]
    },
    DATABASE_ERROR: {
        code: 'DATABASE_ERROR',
        userMessage: 'Database error occurred',
        suggestions: [
            'Try refreshing the page',
            'Close and reopen the application',
            'Contact support if the problem continues'
        ]
    },
    RATE_LIMIT_EXCEEDED: {
        code: 'RATE_LIMIT_EXCEEDED',
        userMessage: 'Too many requests',
        suggestions: [
            'Please wait a moment before trying again',
            'You can generate up to 5 previews per minute',
            'Upgrade to premium for unlimited generations'
        ]
    }
};

function createErrorResponse(errorType, customMessage = null) {
    const errorInfo = ERROR_TYPES[errorType] || ERROR_TYPES.AI_GENERATION_FAILED;

    return {
        error: {
            code: errorInfo.code,
            message: customMessage || errorInfo.userMessage,
            suggestions: errorInfo.suggestions,
            timestamp: new Date().toISOString()
        }
    };
}

function handleApiError(error) {
    console.error('API Error:', error);

    // Determine error type based on error message
    if (error.message.includes('face') || error.message.includes('detect')) {
        return createErrorResponse('FACE_NOT_DETECTED');
    }

    if (error.message.includes('network') || error.message.includes('fetch')) {
        return createErrorResponse('NETWORK_ERROR');
    }

    if (error.message.includes('rate limit') || error.message.includes('too many')) {
        return createErrorResponse('RATE_LIMIT_EXCEEDED');
    }

    if (error.message.includes('image') || error.message.includes('photo')) {
        return createErrorResponse('INVALID_IMAGE');
    }

    // Default to AI generation failed
    return createErrorResponse('AI_GENERATION_FAILED');
}

// Validation helpers
function validateImage(base64Image) {
    const errors = [];

    // If no image provided, that's OK - let other validation handle it
    if (!base64Image || typeof base64Image !== 'string') {
        return { valid: true }; // Don't validate missing images here
    }

    // Check format - be more lenient
    const isValidFormat = /^data:image\/[a-z+]+;base64,/i.test(base64Image);
    if (!isValidFormat) {
        errors.push('Image must be a valid base64 image format');
    }

    // Check size (max 10MB after base64 encoding) - be lenient
    const sizeInBytes = (base64Image.length * 3) / 4;
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (sizeInBytes > maxSize) {
        errors.push('Image size must be less than 10MB');
    }

    return {
        valid: errors.length === 0,
        errors
    };
}

function validateGender(gender) {
    const validGenders = ['male', 'female'];
    return validGenders.includes(gender);
}

function validateCustomDescription(description) {
    if (!description) return { valid: true };

    const maxLength = 500;
    if (description.length > maxLength) {
        return {
            valid: false,
            errors: [`Description must be ${maxLength} characters or less`]
        };
    }

    // Check for potentially malicious content
    const dangerousPatterns = [
        /<script/i,
        /javascript:/i,
        /on\w+\s*=/i
    ];

    for (const pattern of dangerousPatterns) {
        if (pattern.test(description)) {
            return {
                valid: false,
                errors: ['Description contains invalid characters']
            };
        }
    }

    return { valid: true };
}

module.exports = {
    AppError,
    createErrorResponse,
    handleApiError,
    validateImage,
    validateGender,
    validateCustomDescription
};
