import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from '../hooks/useTranslation';
import Icon from '../components/icons/Icon';

// Hair color options
const HAIR_COLORS = [
    { id: 'black', hex: '#1C1C1C', name: 'Natural Black' },
    { id: 'darkBrown', hex: '#3D2314', name: 'Dark Brown' },
    { id: 'brown', hex: '#5C4033', name: 'Medium Brown' },
    { id: 'chestnut', hex: '#8B4513', name: 'Chestnut' },
    { id: 'auburn', hex: '#A0522D', name: 'Auburn' },
    { id: 'caramel', hex: '#CD853F', name: 'Caramel' },
    { id: 'blonde', hex: '#DAA520', name: 'Golden Blonde' },
    { id: 'platinum', hex: '#F5DEB3', name: 'Platinum Blonde' },
    { id: 'burgundy', hex: '#722F37', name: 'Burgundy' },
    { id: 'copper', hex: '#B87333', name: 'Copper' },
    { id: 'silver', hex: '#C0C0C0', name: 'Silver' },
    { id: 'pink', hex: '#FF69B4', name: 'Pink' }
];

function StylesPage({ session, updateSession }) {
    const navigate = useNavigate();
    const { t } = useTranslation();
    const [hairstyles, setHairstyles] = useState([]);
    const [recommendations, setRecommendations] = useState([]);
    const [selectedStyle, setSelectedStyle] = useState(session.selectedStyle);
    const [selectedColor, setSelectedColor] = useState(session.selectedColor || '#1C1C1C');
    const [showCustomColorPicker, setShowCustomColorPicker] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    // Voice recording state
    const [isRecording, setIsRecording] = useState(false);
    const [isTranscribing, setIsTranscribing] = useState(false);

    // Modal state for preview
    const [showPreviewModal, setShowPreviewModal] = useState(false);
    const [generatedPreview, setGeneratedPreview] = useState(null);
    const [isGenerating, setIsGenerating] = useState(false);
    const [generateError, setGenerateError] = useState(null);

    // Fetch hairstyles from API
    useEffect(() => {
        async function fetchHairstyles() {
            try {
                // Get hairstyles by gender
                const response = await fetch(`/api/hairstyles/gender/${session.gender || 'unisex'}`);

                if (!response.ok) {
                    throw new Error(`API request failed: ${response.status}`);
                }

                const styles = await response.json();

                // Ensure we got an array
                if (!Array.isArray(styles)) {
                    throw new Error('API did not return an array');
                }

                // Check if array is empty
                if (styles.length === 0) {
                    console.log('No hairstyles from API, using demo hairstyles');
                    setHairstyles(getDemoHairstyles(session.gender));
                } else {
                    setHairstyles(styles);
                }

                // Get recommendations
                if (session.faceShape) {
                    const recResponse = await fetch('/api/hairstyles/recommend', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            customerId: session.customerId,
                            faceShape: session.faceShape,
                            gender: session.gender
                        })
                    });

                    if (recResponse.ok) {
                        const recs = await recResponse.json();
                        if (Array.isArray(recs) && recs.length > 0) {
                            setRecommendations(recs);
                        }
                    } else {
                        console.log('Recommendations failed, using all hairstyles');
                    }
                }
            } catch (error) {
                console.log('Error fetching hairstyles, using demo hairstyles:', error.message);
                // Demo hairstyles for offline/development
                setHairstyles(getDemoHairstyles(session.gender));
            } finally {
                setIsLoading(false);
            }
        }

        fetchHairstyles();
    }, [session.gender, session.faceShape, session.customerId]);

    const handleStyleSelect = (style) => {
        setSelectedStyle(style);
        updateSession({ selectedStyle: style });
    };

    const handleColorSelect = (hex) => {
        setSelectedColor(hex);
        updateSession({ selectedColor: hex });
        setShowCustomColorPicker(false);
    };

    const handleCustomColorChange = (e) => {
        const color = e.target.value;
        setSelectedColor(color);
        updateSession({ selectedColor: color });
    };

    // Voice recording functions
    const startRecording = async () => {
        try {
            // Check if browser supports MediaRecorder API
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                alert('Your browser does not support voice recording. Please use Chrome, Firefox, or Safari.');
                return;
            }

            // Request microphone access
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

            // Create MediaRecorder
            const mimeType = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : 'audio/mp4';
            const mediaRecorder = new MediaRecorder(stream, { mimeType });

            let audioChunks = [];

            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    audioChunks.push(event.data);
                }
            };

            mediaRecorder.onstop = async () => {
                const audioBlob = new Blob(audioChunks, { type: mimeType });
                const reader = new FileReader();

                reader.onloadend = async () => {
                    const arrayBuffer = reader.result;
                    // Convert to base64
                    const base64Audio = btoa(String.fromCharCode(...new Uint8Array(arrayBuffer)));

                    setIsTranscribing(true);

                    try {
                        // Send to backend for transcription
                        const response = await fetch('/api/voice-to-text/transcribe', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                audioData: base64Audio,
                                mimeType: mimeType
                            })
                        });

                        const result = await response.json();

                        if (result.success && result.text) {
                            // Append transcribed text to existing description
                            const existingText = session.customDescription || '';
                            const newText = existingText
                                ? `${existingText} ${result.text}`
                                : result.text;

                            // Enforce 500 character limit
                            const truncatedText = newText.substring(0, 500);
                            updateSession({ customDescription: truncatedText });
                        } else {
                            alert(`Transcription failed: ${result.error || 'Unknown error'}`);
                        }
                    } catch (error) {
                        console.error('Transcription error:', error);
                        alert('Failed to transcribe audio. Please try again.');
                    } finally {
                        setIsTranscribing(false);

                        // Stop all tracks to release microphone
                        stream.getTracks().forEach(track => track.stop());
                    }
                };

                reader.readAsArrayBuffer(audioBlob);
            };

            // Start recording
            mediaRecorder.start();
            setIsRecording(true);

            // Store recorder instance to stop it later
            window.currentMediaRecorder = mediaRecorder;

            // Auto-stop after 60 seconds
            setTimeout(() => {
                if (isRecording) {
                    stopRecording();
                }
            }, 60000);

        } catch (error) {
            console.error('Error starting recording:', error);
            if (error.name === 'NotAllowedError') {
                alert('Microphone access denied. Please allow microphone access in your browser settings.');
            } else {
                alert('Failed to start recording. Please check your microphone.');
            }
        }
    };

    const stopRecording = () => {
        const recorder = window.currentMediaRecorder;
        if (recorder && recorder.state !== 'inactive') {
            recorder.stop();
        }
        setIsRecording(false);
    };

    // Generate preview using Gemini API
    const generatePreview = async () => {
        if (!selectedStyle || !session.capturedPhoto) {
            setGenerateError(t('selectHairstyleFirst'));
            return;
        }

        setIsGenerating(true);
        setGenerateError(null);

        try {
            const response = await fetch('/api/generate/preview', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    customerPhoto: session.capturedPhoto,
                    styleId: selectedStyle.styleId,
                    hairstyleName: selectedStyle.name,
                    hairColor: selectedColor,
                    customerId: session.customerId,
                    customDescription: session.customDescription || '',
                }),
            });

            if (!response.ok) {
                throw new Error(`Server error: ${response.status}`);
            }

            const data = await response.json();

            if (data.previewImage) {
                setGeneratedPreview(data.previewImage);
                setShowPreviewModal(true);
            } else {
                throw new Error(data.error || 'Failed to generate preview');
            }
        } catch (err) {
            console.error('Preview generation error:', err);
            setGenerateError(err.message || 'Failed to generate preview. Please try again.');
        } finally {
            setIsGenerating(false);
        }
    };

    const closeModal = () => {
        setShowPreviewModal(false);
        setGenerateError(null);
    };

    // Display styles - prioritize recommendations
    const displayStyles = recommendations.length > 0 ? recommendations : hairstyles;

    return (
        <div className="styles-page page fade-in">
            <div className="page-title">
                <h1 style={{ fontFamily: 'var(--font-display)', marginBottom: 8 }}>{t('chooseYourStyle')}</h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>
                    {session.faceShape && (
                        <>{t('recommendedForYou')} <strong style={{ color: 'var(--primary)' }}>{session.faceShape}</strong> {t('faceShape')}</>
                    )}
                </p>
            </div>

            {isLoading ? (
                <div className="flex justify-center items-center" style={{ minHeight: 300 }}>
                    <div className="loading-spinner-premium"></div>
                </div>
            ) : (
                <>
                    {/* Recommendations section */}
                    {recommendations.length > 0 && (
                        <div className="mb-lg" style={{ textAlign: 'center', marginBottom: 32 }}>
                            <h3 className="recommendation-badge" style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 8,
                                padding: '12px 24px',
                                background: 'linear-gradient(135deg, rgba(212, 175, 55, 0.15) 0%, rgba(212, 175, 55, 0.08) 100%)',
                                border: '1px solid rgba(212, 175, 55, 0.3)',
                                borderRadius: 24,
                                fontSize: '1.1rem',
                                fontWeight: 600,
                                color: 'var(--gold-dark)',
                                fontFamily: 'var(--font-display)'
                            }}>
                                <Icon name="sparkle" size={20} color="var(--gold-dark)" /> {t('recommendedForYou')}
                            </h3>
                        </div>
                    )}

                    {/* Hairstyles Grid - Premium */}
                    <div className="hairstyles-grid hairstyles-grid-premium">
                        {displayStyles.map((style) => (
                            <div
                                key={style.styleId}
                                className={`hairstyle-option hairstyle-card-premium ${selectedStyle?.styleId === style.styleId ? 'selected' : ''}`}
                                onClick={() => handleStyleSelect(style)}
                            >
                                <div className="hairstyle-icon hairstyle-icon-premium">
                                    {style.previewImagePath ? (
                                        <img
                                            src={style.previewImagePath}
                                            alt={style.name}
                                            className="hairstyle-preview-image"
                                            loading="lazy"
                                            onError={(e) => {
                                                // Fallback to icon if image fails to load
                                                e.target.style.display = 'none';
                                                e.target.nextSibling.style.display = 'block';
                                            }}
                                        />
                                    ) : null}
                                    <Icon
                                        name={session.gender === 'female' ? 'haircutFemale' : session.gender === 'male' ? 'haircutMale' : 'user'}
                                        size={48}
                                        color="var(--primary)"
                                        style={{ display: style.previewImagePath ? 'none' : 'block' }}
                                    />
                                </div>
                                <div className="hairstyle-name hairstyle-name-premium">{style.name}</div>
                                {style.reasons?.length > 0 && (
                                    <div className="hairstyle-recommendation" style={{
                                        fontSize: '0.8rem',
                                        color: 'var(--gold-dark)',
                                        fontWeight: 600,
                                        marginTop: 4,
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 4,
                                        justifyContent: 'center'
                                    }}>
                                        <Icon name="checkmark" size={12} color="var(--gold-dark)" /> Recommended
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>

                    {/* Color Selection - Professional Card Design */}
                    <div className="color-section-card card-premium" style={{ marginTop: 48 }}>
                        {/* Header with current selection */}
                        <div className="color-header">
                            <h3 style={{ fontFamily: 'var(--font-display)' }}>{t('hairColor')}</h3>
                            <div className="current-color-display">
                                <div
                                    className="color-preview-large"
                                    style={{ backgroundColor: selectedColor }}
                                />
                                <div className="color-info">
                                    <div className="color-name" style={{ fontWeight: 600 }}>
                                        {HAIR_COLORS.find(c => c.hex === selectedColor)?.name || 'Custom'}
                                    </div>
                                    <div className="color-hex" style={{ color: 'var(--primary)' }}>{selectedColor.toUpperCase()}</div>
                                </div>
                            </div>
                        </div>

                        {/* Preset colors row */}
                        <div className="preset-colors-row">
                            {HAIR_COLORS.map((color) => (
                                <button
                                    key={color.id}
                                    className={`hair-color ${selectedColor === color.hex ? 'selected' : ''}`}
                                    style={{ backgroundColor: color.hex }}
                                    onClick={() => handleColorSelect(color.hex)}
                                    title={color.name}
                                />
                            ))}
                            {/* Custom Color Button */}
                            <button
                                className={`custom-color-btn ${!HAIR_COLORS.find(c => c.hex === selectedColor) ? 'selected' : ''}`}
                                onClick={() => setShowCustomColorPicker(!showCustomColorPicker)}
                                title="Custom Color"
                            >
                                <Icon name="sparkle" size={20} color="var(--text-secondary)" />
                            </button>
                        </div>

                        {/* Inline Custom Color Picker Panel */}
                        {showCustomColorPicker && (
                            <div className="custom-color-panel">
                                <div className="custom-color-content">
                                    <input
                                        type="color"
                                        value={selectedColor}
                                        onChange={handleCustomColorChange}
                                    />
                                    <input
                                        type="text"
                                        value={selectedColor}
                                        onChange={(e) => {
                                            const color = e.target.value;
                                            if (/^#[0-9A-Fa-f]{6}$/.test(color)) {
                                                setSelectedColor(color);
                                                updateSession({ selectedColor: color });
                                            }
                                        }}
                                        placeholder="#000000"
                                    />
                                    <div
                                        className="custom-color-preview"
                                        style={{ backgroundColor: selectedColor }}
                                    />
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Custom Description Section */}
                    <div className="description-section-card card-premium" style={{ maxWidth: 800, margin: '32px auto' }}>
                        <div className="description-header">
                            <h3 style={{ fontFamily: 'var(--font-display)', color: 'var(--primary-dark)' }}>{t('customInstructions')}</h3>
                            <div className="description-hint" style={{ color: 'var(--text-muted)' }}>
                                {t('customInstructionsHint')}
                            </div>
                        </div>

                        <div className="textarea-wrapper">
                            <textarea
                                className="description-textarea input-premium"
                                placeholder="E.g., Make it wavier, add more volume on top, side swept bangs, make it look more natural, etc."
                                value={session.customDescription || ''}
                                onChange={(e) => {
                                    const description = e.target.value;
                                    updateSession({ customDescription: description });
                                }}
                                rows={3}
                                maxLength={500}
                                disabled={isTranscribing}
                            />

                            {/* Microphone button - positioned inside textarea */}
                            <button
                                className={`mic-button ${isRecording ? 'recording' : ''} ${isTranscribing ? 'transcribing' : ''}`}
                                onClick={isRecording ? stopRecording : startRecording}
                                disabled={isTranscribing}
                                title={isRecording ? "Stop recording" : "Start recording"}
                                type="button"
                            >
                                <Icon name="microphone" size={20} color={isRecording ? "#ef4444" : "var(--text-secondary)"} />
                            </button>
                        </div>

                        <div className="description-footer">
                            <span className="char-count" style={{ color: 'var(--text-muted)' }}>
                                {(session.customDescription || '').length} / 500 characters
                            </span>
                            {isTranscribing && <span className="transcribing-text">Transcribing...</span>}
                            {session.customDescription && (
                                <button
                                    className="clear-btn"
                                    onClick={() => updateSession({ customDescription: '' })}
                                >
                                    Clear
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Generate Preview Button */}
                    <div className="flex justify-center mt-xl" style={{ marginTop: 48 }}>
                        <button
                            className="btn btn-premium btn-premium-primary btn-large"
                            disabled={!selectedStyle || isGenerating}
                            onClick={generatePreview}
                            style={{ fontSize: '1.1rem', padding: '20px 48px' }}
                        >
                            {isGenerating ? t('generating') : t('generatePreview')}
                        </button>
                    </div>

                    {/* Error Message */}
                    {generateError && (
                        <div className="card" style={{
                            marginTop: 24,
                            background: 'rgba(239, 68, 68, 0.1)',
                            borderColor: '#ef4444',
                            maxWidth: 600,
                            marginLeft: 'auto',
                            marginRight: 'auto',
                            borderRadius: 16,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 8
                        }}>
                            <Icon name="warning" size={20} color="#ef4444" /> <p style={{ color: '#ef4444', textAlign: 'center', fontSize: '1rem' }}>{generateError}</p>
                        </div>
                    )}
                </>
            )}

            {/* Preview Modal */}
            {showPreviewModal && generatedPreview && (
                <div className="preview-modal-overlay" onClick={closeModal}>
                    <div className="preview-modal-content card-premium" onClick={e => e.stopPropagation()} style={{ maxWidth: '900px' }}>
                        <button className="modal-close-btn" onClick={closeModal} style={{
                            position: 'absolute',
                            top: 16,
                            right: 16,
                            background: 'rgba(0, 0, 0, 0.6)',
                            border: 'none',
                            borderRadius: '50%',
                            width: 40,
                            height: 40,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            transition: 'all 0.2s ease',
                            zIndex: 10
                        }}>
                            <Icon name="close" size={20} color="white" />
                        </button>

                        {/* Before/After Comparison */}
                        <div className="comparison-container" style={{ display: 'flex', gap: 0 }}>
                            <div className="comparison-side before" style={{ flex: 1 }}>
                                <div className="comparison-label" style={{
                                    position: 'absolute',
                                    top: 12,
                                    left: '50%',
                                    transform: 'translateX(-50%)',
                                    background: 'rgba(0, 0, 0, 0.7)',
                                    color: 'white',
                                    padding: '6px 16px',
                                    borderRadius: 16,
                                    fontSize: '0.9rem',
                                    fontWeight: 600,
                                    zIndex: 5,
                                    pointerEvents: 'none'
                                }}>{t('before')}</div>
                                <img
                                    src={session.capturedPhoto}
                                    alt="Original photo"
                                    className="comparison-image"
                                    style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: 16 }}
                                />
                            </div>
                            <div className="comparison-divider" style={{ width: 2, background: 'linear-gradient(to bottom, transparent, var(--primary) 20%, var(--primary) 80%, transparent)', margin: '0 16px' }}></div>
                            <div className="comparison-side after" style={{ flex: 1 }}>
                                <div className="comparison-label" style={{
                                    position: 'absolute',
                                    top: 12,
                                    left: '50%',
                                    transform: 'translateX(-50%)',
                                    background: 'rgba(183, 110, 121, 0.9)',
                                    color: 'white',
                                    padding: '6px 16px',
                                    borderRadius: 16,
                                    fontSize: '0.9rem',
                                    fontWeight: 600,
                                    zIndex: 5,
                                    pointerEvents: 'none'
                                }}>{t('after')}</div>
                                <img
                                    src={generatedPreview}
                                    alt="AI Generated Preview"
                                    className="comparison-image"
                                    style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: 16 }}
                                />
                            </div>
                        </div>

                        <div className="modal-actions" style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
                            <button className="btn btn-premium btn-premium-primary" style={{ minWidth: 180 }} onClick={() => {
                                closeModal();
                                navigate('/rating');
                            }}>
                                {t('confirmThisStyle')}
                            </button>
                            <button className="btn btn-premium btn-premium-secondary" style={{ minWidth: 180 }} onClick={closeModal}>
                                {t('tryDifferentStyle')}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

// Demo hairstyles for development/offline mode
function getDemoHairstyles(gender) {
    const maleStyles = [
        { styleId: 'M01', name: 'Classic Fade', genderType: 'male', compatibleFaceShapes: ['oval', 'square'], assetPath: '/assets/hair/male/fade.svg' },
        { styleId: 'M02', name: 'Undercut', genderType: 'male', compatibleFaceShapes: ['oval', 'heart'], assetPath: '/assets/hair/male/undercut.svg' },
        { styleId: 'M03', name: 'Pompadour', genderType: 'male', compatibleFaceShapes: ['round', 'oval'], assetPath: '/assets/hair/male/pompadour.svg' },
        { styleId: 'M04', name: 'Crew Cut', genderType: 'male', compatibleFaceShapes: ['oval', 'square'], assetPath: '/assets/hair/male/crew.svg' },
        { styleId: 'M05', name: 'Textured Quiff', genderType: 'male', compatibleFaceShapes: ['round', 'diamond'], assetPath: '/assets/hair/male/quiff.svg' },
    ];

    const femaleStyles = [
        { styleId: 'F01', name: 'Long Layers', genderType: 'female', compatibleFaceShapes: ['round', 'oval'], assetPath: '/assets/hair/female/layers.svg' },
        { styleId: 'F02', name: 'Bob Cut', genderType: 'female', compatibleFaceShapes: ['oval', 'heart'], assetPath: '/assets/hair/female/bob.svg' },
        { styleId: 'F03', name: 'Pixie', genderType: 'female', compatibleFaceShapes: ['oval', 'heart'], assetPath: '/assets/hair/female/pixie.svg' },
        { styleId: 'F04', name: 'Beach Waves', genderType: 'female', compatibleFaceShapes: ['round', 'square'], assetPath: '/assets/hair/female/waves.svg' },
        { styleId: 'F05', name: 'Sleek Straight', genderType: 'female', compatibleFaceShapes: ['oval', 'diamond'], assetPath: '/assets/hair/female/straight.svg' },
    ];

    const unisexStyles = [
        { styleId: 'U01', name: 'Textured Crop', genderType: 'unisex', compatibleFaceShapes: ['oval', 'square', 'round'], assetPath: '/assets/hair/unisex/crop.svg' },
    ];

    if (gender === 'male') return [...maleStyles, ...unisexStyles];
    if (gender === 'female') return [...femaleStyles, ...unisexStyles];
    return [...maleStyles, ...femaleStyles, ...unisexStyles];
}

export default StylesPage;
