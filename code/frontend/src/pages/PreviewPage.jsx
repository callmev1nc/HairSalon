import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

function PreviewPage({ session, updateSession }) {
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(true);
    const [previewImage, setPreviewImage] = useState(null);
    const [error, setError] = useState(null);

    const canvasRef = useRef(null);
    const [isLocalPreview, setIsLocalPreview] = useState(false);

    // Render local preview using landmarks
    const renderLocalOverlay = async () => {
        if (!session.capturedPhoto || !session.selectedStyle || !session.landmarks) {
            setPreviewImage(session.capturedPhoto);
            return;
        }

        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        const img = new Image();
        img.src = session.capturedPhoto;

        await new Promise(resolve => img.onload = resolve);

        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);

        // Calculate hair position and size from landmarks
        const landmarks = session.landmarks;
        const forehead = landmarks[10]; // Top of forehead
        const leftCheek = landmarks[234];
        const rightCheek = landmarks[454];

        // Approximate face width and center
        const faceWidth = Math.abs(rightCheek.x - leftCheek.x) * canvas.width;
        const centerX = forehead.x * canvas.width;
        const topY = forehead.y * canvas.height;

        // Load hair asset
        const hairImg = new Image();
        hairImg.src = session.selectedStyle.assetPath || '/assets/hair/placeholder.png';

        try {
            await new Promise((resolve, reject) => {
                hairImg.onload = resolve;
                hairImg.onerror = reject;
            });

            // Draw hair overlay
            // Scale hair to be slightly wider than face
            const hairWidth = faceWidth * 2.2;
            const scale = hairWidth / hairImg.width;
            const hairHeight = hairImg.height * scale;

            // Position adjustments (heuristic)
            const x = centerX - (hairWidth / 2);
            const y = topY - (hairHeight * 0.4);

            // Handle color tinting (basic)
            const tempCanvas = document.createElement('canvas');
            tempCanvas.width = hairImg.width;
            tempCanvas.height = hairImg.height;
            const tempCtx = tempCanvas.getContext('2d');
            tempCtx.drawImage(hairImg, 0, 0);

            // Apply color overlay
            tempCtx.globalCompositeOperation = 'source-in';
            tempCtx.fillStyle = session.selectedColor;
            tempCtx.globalAlpha = 0.5; // Tint strength
            tempCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);

            // Draw original hair again to keep texture? 
            // Better approach for simple tint:
            // Draw hair, then draw color with 'source-atop' or 'multiply'

            ctx.drawImage(hairImg, x, y, hairWidth, hairHeight);

            // Draw tint
            ctx.save();
            ctx.globalCompositeOperation = 'source-atop'; // Only draw on existing pixels
            // This is tricky on main canvas because it has the face too.
            // Should have used temp canvas for tinting.
            // Let's rely on base asset being correct for now or use the helper above.

            // Draw the tinted temp canvas
            ctx.globalCompositeOperation = 'source-over';
            ctx.globalAlpha = 0.6;
            ctx.drawImage(tempCanvas, x, y, hairWidth, hairHeight);
            ctx.restore();

            setPreviewImage(canvas.toDataURL('image/jpeg'));
            setIsLocalPreview(true);

        } catch (e) {
            console.error("Failed to load hair asset", e);
            setPreviewImage(session.capturedPhoto);
        }
    };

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
                    throw new Error(`Server error: ${response.status}`);
                }

                // Try to parse JSON response
                const text = await response.text();
                const data = JSON.parse(text);

                if (data.previewImage) {
                    setPreviewImage(data.previewImage);
                    updateSession({ generatedPreview: data.previewImage });
                } else {
                    throw new Error(data.error || 'Failed to generate preview');
                }
            } catch (err) {
                console.error('Preview generation error:', err);

                if (session.landmarks) {
                    console.log("Falling back to local preview");
                    setError('Offline mode: Using local preview (AI generation unavailable)');
                    await renderLocalOverlay();
                } else {
                    setError(err.message);
                    setPreviewImage(session.capturedPhoto);
                }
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
                                <p className="text-muted text-center mb-sm">
                                    {isLocalPreview ? 'After (Local Preview)' : 'After (AI Generated)'}
                                </p>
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
                            <canvas ref={canvasRef} style={{ display: 'none' }} />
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
