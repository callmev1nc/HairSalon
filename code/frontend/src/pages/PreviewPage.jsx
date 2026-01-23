import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "../hooks/useTranslation";
import Icon from "../components/icons/Icon";

function PreviewPage({ session, updateSession }) {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [isLoading, setIsLoading] = useState(true);
  const [previewImage, setPreviewImage] = useState(null);
  const [error, setError] = useState(null);

  const canvasRef = useRef(null);
  const [isLocalPreview, setIsLocalPreview] = useState(false);

  // Before/After slider state
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const sliderRef = useRef(null);

  // Render local preview using landmarks
  const renderLocalOverlay = async () => {
    if (
      !session.capturedPhoto ||
      !session.selectedStyle ||
      !session.landmarks
    ) {
      setPreviewImage(session.capturedPhoto);
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) {
      console.error("Canvas ref is null");
      setPreviewImage(session.capturedPhoto);
      setError("Could not generate preview");
      return;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      console.error("Could not get canvas context");
      setPreviewImage(session.capturedPhoto);
      setError("Could not generate preview");
      return;
    }
    const img = new Image();
    img.src = session.capturedPhoto;

    await new Promise((resolve) => (img.onload = resolve));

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
    hairImg.src =
      session.selectedStyle.assetPath || "/assets/hair/placeholder.png";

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
      const x = centerX - hairWidth / 2;
      const y = topY - hairHeight * 0.4;

      // Handle color tinting (basic)
      const tempCanvas = document.createElement("canvas");
      tempCanvas.width = hairImg.width;
      tempCanvas.height = hairImg.height;
      const tempCtx = tempCanvas.getContext("2d");
      tempCtx.drawImage(hairImg, 0, 0);

      // Apply color overlay
      tempCtx.globalCompositeOperation = "source-in";
      tempCtx.fillStyle = session.selectedColor;
      tempCtx.globalAlpha = 0.5; // Tint strength
      tempCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);

      ctx.drawImage(hairImg, x, y, hairWidth, hairHeight);

      // Draw tint
      ctx.save();
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 0.6;
      ctx.drawImage(tempCanvas, x, y, hairWidth, hairHeight);
      ctx.restore();

      setPreviewImage(canvas.toDataURL("image/jpeg"));
      setIsLocalPreview(true);
      setError(null);
    } catch (e) {
      console.error("Failed to load hair asset", e);
      setPreviewImage(session.capturedPhoto);
      setError("Could not generate preview. Please try again.");
    }
  };

  // Generate preview using Gemini API
  useEffect(() => {
    async function generatePreview() {
      console.log("🔍 Debug - Session data:", {
        hasPhoto: !!session.capturedPhoto,
        photoLength: session.capturedPhoto?.length,
        hasStyle: !!session.selectedStyle,
        style: session.selectedStyle,
        hasColor: !!session.selectedColor,
        color: session.selectedColor
      });

      if (!session.capturedPhoto || !session.selectedStyle) {
        setError("Missing photo or style selection");
        setIsLoading(false);
        return;
      }

      try {
        const response = await fetch("/api/generate/preview", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            customerPhoto: session.capturedPhoto,
            styleId: session.selectedStyle.styleId,
            hairstyleName: session.selectedStyle.name,
            hairColor: session.selectedColor,
            customerId: session.customerId,
            customDescription: session.customDescription || '',
          }),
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
          throw new Error(data.error || "Failed to generate preview");
        }
      } catch (err) {
        console.error("Preview generation error:", err);

        if (session.landmarks) {
          console.log("Falling back to local preview");
          setError(
            "Offline mode: Using local preview (AI generation unavailable)",
          );
          // Wait for canvas to be mounted before rendering
          setTimeout(async () => {
            await renderLocalOverlay();
            setIsLoading(false);
          }, 100);
          return; // Don't call setIsLoading again
        } else {
          setError(err.message);
          setPreviewImage(session.capturedPhoto);
        }
      } finally {
        // Only set loading to false if we haven't already deferred it
        if (!session.landmarks) {
          setIsLoading(false);
        }
      }
    }

    generatePreview();
  }, [
    session.capturedPhoto,
    session.selectedStyle,
    session.selectedColor,
    session.customerId,
  ]);

  const handleConfirm = async () => {
    // Record the confirmed selection
    try {
      await fetch("/api/generate/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ visitId: session.visitId }),
      });
    } catch (err) {
      console.log("Confirmation saved locally");
    }

    navigate("/rating");
  };

  const handleTryAnother = () => {
    navigate("/styles");
  };

  const handleRetakePhoto = () => {
    navigate("/camera");
  };

  // Get color name
  const getColorName = (hex) => {
    if (!hex) return "Unknown";

    const colors = {
      "#1C1C1C": "Natural Black",
      "#3D2314": "Dark Brown",
      "#5C4033": "Medium Brown",
      "#8B4513": "Chestnut",
      "#A0522D": "Auburn",
      "#CD853F": "Caramel",
      "#DAA520": "Golden Blonde",
      "#F5DEB3": "Platinum Blonde",
      "#722F37": "Burgundy",
      "#B87333": "Copper",
      "#C0C0C0": "Silver",
      "#FF69B4": "Pink",
    };
    return colors[hex] || hex;
  };

  // Drag handlers for before/after slider
  const startDrag = (e) => {
    setIsDragging(true);
    e.preventDefault();
  };

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!isDragging || !sliderRef.current) return;
      const rect = sliderRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const percentage = (x / rect.width) * 100;
      setSliderPosition(Math.max(0, Math.min(100, percentage)));
    };

    const handleMouseUp = () => setIsDragging(false);

    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging]);

  return (
    <div className="preview-page page fade-in">
      <div className="page-title">
        <h1 style={{ fontFamily: 'var(--font-display)', marginBottom: 8 }}>{t('yourNewLook')}</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>{t('previewSubtitle')}</p>
      </div>

      {isLoading ? (
        <div
          className="loading-overlay"
          style={{ position: "relative", minHeight: 400 }}
        >
          <div className="loading-spinner-premium"></div>
          <p className="loading-text" style={{ color: 'var(--text-secondary)', marginTop: 24, fontSize: '1.2rem' }}>{t('aiGenerating')}</p>
          <p className="text-muted" style={{ color: 'var(--text-muted)' }}>{t('thisMayTake')}</p>
        </div>
      ) : (
        <div className="preview-layout" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 48, maxWidth: 1200, margin: '0 auto' }}>
          <div>
            {/* Interactive Before/After Slider */}
            <div
              className="comparison-slider-premium"
              ref={sliderRef}
              style={{
                position: 'relative',
                width: '100%',
                aspectRatio: '3/4',
                borderRadius: 32,
                overflow: 'hidden',
                boxShadow: '0 24px 80px rgba(0, 0, 0, 0.2)',
                marginBottom: 24,
                border: '4px solid rgba(183, 110, 121, 0.2)'
              }}
            >
              {/* Before Image */}
              <div
                className="comparison-image-container comparison-before"
                style={{
                  position: 'absolute',
                  inset: 0,
                  overflow: 'hidden',
                  zIndex: 1
                }}
              >
                <img
                  src={session.capturedPhoto}
                  alt="Before"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover'
                  }}
                />
                <div
                  className="comparison-label-premium"
                  style={{
                    position: 'absolute',
                    bottom: 24,
                    left: 24,
                    padding: '12px 24px',
                    background: 'rgba(0, 0, 0, 0.7)',
                    backdropFilter: 'blur(10px)',
                    color: 'white',
                    fontFamily: 'var(--font-body)',
                    fontWeight: 600,
                    fontSize: '1rem',
                    borderRadius: 12,
                    zIndex: 5
                  }}
                >
                  {t('before')}
                </div>
              </div>

              {/* After Image (clipped by slider position) */}
              <div
                className="comparison-image-container comparison-after"
                style={{
                  position: 'absolute',
                  inset: 0,
                  overflow: 'hidden',
                  zIndex: 2,
                  clipPath: `inset(0 ${100 - sliderPosition}% 0 0)`
                }}
              >
                <img
                  src={previewImage || session.capturedPhoto}
                  alt="After"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover'
                  }}
                />
                <div
                  className="comparison-label-premium"
                  style={{
                    position: 'absolute',
                    bottom: 24,
                    right: 24,
                    padding: '12px 24px',
                    background: 'rgba(183, 110, 121, 0.85)',
                    backdropFilter: 'blur(10px)',
                    color: 'white',
                    fontFamily: 'var(--font-body)',
                    fontWeight: 600,
                    fontSize: '1rem',
                    borderRadius: 12
                  }}
                >
                  {t('after')}
                </div>
              </div>

              {/* Slider Handle */}
              <div
                onMouseDown={startDrag}
                onTouchStart={startDrag}
                style={{
                  position: 'absolute',
                  top: 0,
                  bottom: 0,
                  left: `${sliderPosition}%`,
                  width: 6,
                  background: 'white',
                  cursor: 'ew-resize',
                  zIndex: 10,
                  transform: 'translateX(-50%)',
                  boxShadow: '0 0 20px rgba(0, 0, 0, 0.5)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <div style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  width: 60,
                  height: 60,
                  background: 'white',
                  borderRadius: '50%',
                  boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <Icon name="slider" size={32} color="var(--primary)" />
                </div>
              </div>
            </div>

            {error && (
              <div
                className="card card-premium"
                style={{
                  background: "rgba(239, 68, 68, 0.1)",
                  borderColor: "#ef4444",
                  borderRadius: 16,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8
                }}
              >
                <p style={{ color: "#ef4444", display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Icon name="warning" size={20} color="#ef4444" /> {error}
                </p>
                <p className="text-muted mt-sm" style={{ color: 'var(--text-muted)' }}>
                  Showing original photo. The AI preview requires an internet
                  connection and valid API key.
                </p>
              </div>
            )}

            {isLocalPreview && !error && (
              <div
                className="card card-premium"
                style={{
                  background: "rgba(59, 130, 246, 0.1)",
                  borderColor: "#3b82f6",
                  borderRadius: 16
                }}
              >
                <p style={{ color: "#3b82f6" }}>{t('localPreviewMode')}</p>
                <p className="text-muted mt-sm" style={{ color: 'var(--text-muted)' }}>
                  {t('localPreviewHint')}
                </p>
              </div>
            )}
          </div>

          <div className="preview-actions" style={{ display: 'flex', flexDirection: 'column', gap: 24, justifyContent: 'center' }}>
            <div className="preview-info card-premium" style={{
              background: 'var(--bg-card)',
              borderRadius: 24,
              padding: 32
            }}>
              <h2 style={{ fontFamily: 'var(--font-display)', marginBottom: 24, color: 'var(--primary-dark)' }}>{t('selectedStyle')}</h2>
              <div className="preview-detail" style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '12px 0',
                borderBottom: '1px solid var(--border-color)'
              }}>
                <span style={{ color: 'var(--text-secondary)' }}>Hairstyle</span>
                <strong style={{ fontFamily: 'var(--font-display)' }}>{session.selectedStyle?.name || "Unknown"}</strong>
              </div>
              <div className="preview-detail" style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '12px 0',
                borderBottom: '1px solid var(--border-color)'
              }}>
                <span style={{ color: 'var(--text-secondary)' }}>{t('hairColor')}</span>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: "50%",
                      background: session.selectedColor,
                      border: "3px solid white",
                      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.2)'
                    }}
                  />
                  <strong style={{ fontFamily: 'var(--font-body)' }}>{getColorName(session.selectedColor)}</strong>
                </div>
              </div>
              <div className="preview-detail" style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '12px 0',
                borderBottom: 'none'
              }}>
                <span style={{ color: 'var(--text-secondary)' }}>{t('faceShapeLabel')}</span>
                <strong style={{ fontFamily: 'var(--font-display)' }}>
                  {session.faceShape
                    ? session.faceShape.charAt(0).toUpperCase() +
                      session.faceShape.slice(1)
                    : "Not detected"}
                </strong>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <button
                className="btn btn-premium btn-premium-primary btn-large"
                onClick={handleConfirm}
                style={{ fontSize: '1.1rem', padding: '20px 32px' }}
              >
                {t('confirmThisStyle')}
              </button>

              <button className="btn btn-premium btn-premium-secondary" onClick={handleTryAnother} style={{ fontSize: '1rem', padding: '16px 32px' }}>
                {t('tryDifferentStyle')}
              </button>

              <button className="btn btn-premium btn-premium-secondary" onClick={handleRetakePhoto} style={{ fontSize: '1rem', padding: '16px 32px' }}>
                {t('retakePhoto')}
              </button>
              <canvas ref={canvasRef} style={{ display: "none" }} />
            </div>

            <div className="info-card card-premium" style={{ padding: 24 }}>
              <h4 style={{ fontFamily: 'var(--font-display)', marginBottom: 8, color: 'var(--primary-dark)' }}>{t('forHairstylist')}</h4>
              <p className="text-muted" style={{ color: 'var(--text-muted)', lineHeight: 1.6 }}>
                {t('forHairstylistHint')}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default PreviewPage;
