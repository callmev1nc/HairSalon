import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function PreviewPage({ session, updateSession }) {
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(true);
    const [previewImage, setPreviewImage] = useState(null);
    const [error, setError] = useState(null);

    // Generate preview using Gemini API
    useEffect(() => {
        async function generatePreview() {
            if (!session.capturedPhoto || !session.selectedStyle) {
                setError('Missing photo or style selection');
                setIsLoading(false);
                return;
            }

            try {
                const response = await fetch('/api/generate/preview', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        customerPhoto: session.capturedPhoto,
                        styleId: session.selectedStyle.styleId,
                        hairColor: session.selectedColor,
                        customerId: session.customerId
                    })
                });

                // Check if response is OK
                if (!response.ok) {
                    const errorText = await response.text();
                    try {
                        const errorJson = JSON.parse(errorText);
                        throw new Error(errorJson.error || `Server error: ${response.status}`);
                    } catch {
                        throw new Error(`Server error: ${response.status} - ${errorText || 'Backend may not be running'}`);
                    }
                }

                // Try to parse JSON response
                const text = await response.text();
                if (!text) {
                    throw new Error('Empty response from server - make sure backend is running on port 3001');
                }

                let data;
                try {
                    data = JSON.parse(text);
                } catch {
                    throw new Error('Invalid JSON response from server');
                }

                if (data.previewImage) {
                    setPreviewImage(data.previewImage);
                    updateSession({ generatedPreview: data.previewImage });
                } else {
                    throw new Error(data.error || 'Failed to generate preview');
                }
            } catch (err) {
                console.error('Preview generation error:', err);
                // Provide more helpful error messages
                if (err.message.includes('Failed to fetch') || err.message.includes('NetworkError')) {
                    setError('Cannot connect to server. Please ensure the backend is running on port 3001.');
                } else {
                    setError(err.message);
                }
                // Fallback: show original photo with overlay message
                setPreviewImage(session.capturedPhoto);
            } finally {
                setIsLoading(false);
            }
        }

        generatePreview();
    }, [session.capturedPhoto, session.selectedStyle, session.selectedColor, session.customerId]);

    const handleConfirm = async () => {
        // Record the confirmed selection
        try {
            await fetch('/api/generate/confirm', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ visitId: session.visitId })
            });
        } catch (err) {
            console.log('Confirmation saved locally');
        }

        navigate('/rating');
    };

    const handleTryAnother = () => {
        navigate('/styles');
    };

    const handleRetakePhoto = () => {
        navigate('/camera');
    };

    // Get color name
    const getColorName = (hex) => {
        const colors = {
            '#1C1C1C': 'Natural Black',
            '#3D2314': 'Dark Brown',
            '#5C4033': 'Medium Brown',
            '#8B4513': 'Chestnut',
            '#A0522D': 'Auburn',
            '#CD853F': 'Caramel',
            '#DAA520': 'Golden Blonde',
            '#F5DEB3': 'Platinum Blonde',
            '#722F37': 'Burgundy',
            '#B87333': 'Copper',
            '#C0C0C0': 'Silver',
            '#FF69B4': 'Pink'
        };
        return colors[hex] || hex;
    };

    return (
        <div className="preview-page page">
            <div className="page-title">
                <h1>🪄 Your New Look</h1>
                <p>Here's how you'll look with your selected hairstyle</p>
            </div>

            {isLoading ? (
                <div className="loading-overlay" style={{ position: 'relative', minHeight: 400 }}>
                    <div className="loading-spinner" style={{ width: 60, height: 60 }}></div>
                    <p className="loading-text">AI is generating your preview...</p>
                    <p className="text-muted">This may take a few seconds</p>
                </div>
            ) : (
                <div className="preview-layout">
                    <div>
                        {/* Before/After comparison */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                            <div>
                                <p className="text-muted text-center mb-sm">Before</p>
                                <img
                                    src={session.capturedPhoto}
                                    alt="Original"
                                    className="preview-image"
                                    style={{ aspectRatio: '3/4' }}
                                />
                            </div>
                            <div>
                                <p className="text-muted text-center mb-sm">After (AI Generated)</p>
                                <img
                                    src={previewImage || session.capturedPhoto}
                                    alt="Preview"
                                    className="preview-image"
                                    style={{ aspectRatio: '3/4', border: '2px solid var(--primary)' }}
                                />
                            </div>
                        </div>

                        {error && (
                            <div className="card" style={{ background: 'rgba(239, 68, 68, 0.1)', borderColor: '#ef4444' }}>
                                <p style={{ color: '#ef4444' }}>⚠️ {error}</p>
                                <p className="text-muted mt-sm">Showing original photo. The AI preview requires an internet connection and valid API key.</p>
                            </div>
                        )}
                    </div>

                    <div className="preview-actions">
                        <div className="preview-info">
                            <h2>Selected Style</h2>
                            <div className="preview-detail">
                                <span>Hairstyle</span>
                                <strong>{session.selectedStyle?.name}</strong>
                            </div>
                            <div className="preview-detail">
                                <span>Hair Color</span>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                    <div style={{
                                        width: 20,
                                        height: 20,
                                        borderRadius: '50%',
                                        background: session.selectedColor,
                                        border: '2px solid white'
                                    }} />
                                    <strong>{getColorName(session.selectedColor)}</strong>
                                </div>
                            </div>
                            <div className="preview-detail">
                                <span>Face Shape</span>
                                <strong>{session.faceShape?.charAt(0).toUpperCase() + session.faceShape?.slice(1)}</strong>
                            </div>
                        </div>

                        <div className="flex flex-col gap-md">
                            <button
                                className="btn btn-primary btn-large"
                                onClick={handleConfirm}
                            >
                                ✅ Confirm This Style
                            </button>

                            <button
                                className="btn btn-secondary"
                                onClick={handleTryAnother}
                            >
                                Try Different Style
                            </button>

                            <button
                                className="btn btn-secondary"
                                onClick={handleRetakePhoto}
                            >
                                📷 Retake Photo
                            </button>
                        </div>

                        <div className="info-card">
                            <h4>💡 For Hairstylist</h4>
                            <p className="text-muted">
                                Show this preview to your hairstylist for reference during the haircut.
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default PreviewPage;
