import { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "../hooks/useTranslation";
import Icon from "../components/icons/Icon";

// Face shape detection based on MediaPipe landmarks
function detectFaceShape(landmarks) {
  if (!landmarks || landmarks.length < 468) return null;

  // Key landmark indices
  const foreheadTop = landmarks[10];
  const chin = landmarks[152];
  const leftCheek = landmarks[234];
  const rightCheek = landmarks[454];
  const leftJaw = landmarks[172];
  const rightJaw = landmarks[397];
  const leftTemple = landmarks[70];
  const rightTemple = landmarks[300];

  // Calculate face dimensions
  const faceHeight = Math.abs(chin.y - foreheadTop.y);
  const faceWidth = Math.abs(rightCheek.x - leftCheek.x);
  const jawWidth = Math.abs(rightJaw.x - leftJaw.x);
  const foreheadWidth = Math.abs(rightTemple.x - leftTemple.x);

  // Calculate ratios
  const heightWidthRatio = faceHeight / faceWidth;
  const jawForeheadRatio = jawWidth / foreheadWidth;
  const jawFaceRatio = jawWidth / faceWidth;

  // Classify face shape based on ratios
  if (heightWidthRatio < 1.1 && jawFaceRatio > 0.85) {
    return "round";
  } else if (heightWidthRatio > 1.3 && jawForeheadRatio > 0.9) {
    return "oval";
  } else if (jawFaceRatio > 0.9 && heightWidthRatio < 1.2) {
    return "square";
  } else if (jawForeheadRatio < 0.75) {
    return "heart";
  } else if (jawForeheadRatio > 0.8 && jawFaceRatio < 0.8) {
    return "diamond";
  }

  return "oval"; // Default
}

function CameraPage({ session, updateSession }) {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [isLoading, setIsLoading] = useState(true);
  const [cameraError, setCameraError] = useState(null);
  const [faceShape, setFaceShape] = useState(null);
  const [faceDetected, setFaceDetected] = useState(false);
  const [faceMesh, setFaceMesh] = useState(null);

  // Initialize camera
  useEffect(() => {
    let stream = null;
    let mounted = true;

    async function initCamera() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 640 },
            height: { ideal: 480 },
            facingMode: "user",
          },
        });

        if (videoRef.current && mounted) {
          videoRef.current.srcObject = stream;
          // Wait for video to be ready before playing
          videoRef.current.onloadedmetadata = async () => {
            if (mounted && videoRef.current) {
              try {
                await videoRef.current.play();
                setIsLoading(false);
              } catch (playError) {
                // Ignore AbortError from play() interruption
                if (playError.name !== "AbortError") {
                  console.error("Play error:", playError);
                }
              }
            }
          };
        }
      } catch (error) {
        console.error("Camera error:", error);
        if (mounted) {
          setCameraError(t('cameraError'));
          setIsLoading(false);
        }
      }
    }

    initCamera();

    return () => {
      mounted = false;
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  // Initialize MediaPipe FaceMesh
  useEffect(() => {
    async function loadFaceMesh() {
      try {
        // Dynamic import of MediaPipe
        const FaceMesh =
          window.FaceMesh || (await import("@mediapipe/face_mesh")).FaceMesh;

        const mesh = new FaceMesh({
          locateFile: (file) =>
            `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`,
        });

        mesh.setOptions({
          maxNumFaces: 1,
          refineLandmarks: true,
          minDetectionConfidence: 0.5,
          minTrackingConfidence: 0.5,
        });

        mesh.onResults(onFaceResults);
        setFaceMesh(mesh);
      } catch (error) {
        console.error("FaceMesh loading error:", error);
        // Continue without face mesh - use simple detection
      }
    }

    loadFaceMesh();
  }, []);

  const [currentLandmarks, setCurrentLandmarks] = useState(null);

  const onFaceResults = useCallback((results) => {
    if (results.multiFaceLandmarks && results.multiFaceLandmarks.length > 0) {
      setFaceDetected(true);
      const landmarks = results.multiFaceLandmarks[0];
      setCurrentLandmarks(landmarks);
      const shape = detectFaceShape(landmarks);
      setFaceShape(shape);
    } else {
      setFaceDetected(false);
      setCurrentLandmarks(null);
    }
  }, []);

  // Process video frames
  useEffect(() => {
    if (!faceMesh || !videoRef.current) return;

    let animationId;

    async function processFrame() {
      if (videoRef.current && videoRef.current.readyState === 4) {
        await faceMesh.send({ image: videoRef.current });
      }
      animationId = requestAnimationFrame(processFrame);
    }

    processFrame();

    return () => {
      if (animationId) cancelAnimationFrame(animationId);
    };
  }, [faceMesh]);

  const capturePhoto = () => {
    if (!videoRef.current) return;

    const canvas = canvasRef.current;
    const video = videoRef.current;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext("2d");
    // Mirror the image for selfie view
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0);

    const photoData = canvas.toDataURL("image/jpeg", 0.9);

    updateSession({
      capturedPhoto: photoData,
      faceShape: faceShape || "oval",
      landmarks: currentLandmarks,
    });

    navigate("/styles");
  };

  return (
    <div className="camera-page page fade-in">
      <div className="page-title">
        <h1 style={{ fontFamily: 'var(--font-display)' }}>{t('capturePhoto')}</h1>
        <p style={{ color: 'var(--text-secondary)' }}>{t('positionFace')}</p>
      </div>

      <div className="camera-layout">
        <div className="camera-main">
          <div className="camera-container camera-container-premium">
            {faceDetected && (
              <div className="face-detection-overlay"></div>
            )}

            {isLoading && (
              <div className="camera-overlay">
                <div className="loading-spinner-premium"></div>
                <p style={{ color: 'var(--text-secondary)', marginTop: 16 }}>{t('initializingCamera')}</p>
              </div>
            )}

            {cameraError && (
              <div className="camera-overlay">
                <p style={{ color: "#ef4444", fontSize: '1.1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                  <Icon name="warning" size={20} color="#ef4444" /> {cameraError}
                </p>
              </div>
            )}

            <video
              ref={videoRef}
              style={{ transform: "scaleX(-1)" }}
              playsInline
              muted
            />
            <canvas ref={canvasRef} style={{ display: "none" }} />

            {faceDetected && (
              <div
                style={{
                  position: "absolute",
                  top: 20,
                  right: 20,
                  background: "linear-gradient(135deg, rgba(141, 163, 153, 0.95) 0%, rgba(141, 163, 153, 0.85) 100%)",
                  backdropFilter: 'blur(10px)',
                  padding: "10px 20px",
                  borderRadius: 20,
                  color: "white",
                  fontWeight: 600,
                  fontFamily: 'var(--font-body)',
                  boxShadow: '0 4px 16px rgba(141, 163, 153, 0.3)',
                }}
              >
                {t('faceDetected')}
              </div>
            )}
          </div>

          <button
            className="capture-button-premium"
            onClick={capturePhoto}
            disabled={isLoading || cameraError}
            style={{ marginTop: 32 }}
          >
            {t('captureButton')}
          </button>
        </div>

        <div className="camera-sidebar">
          <div className="info-card card-premium">
            <h3 style={{ fontFamily: 'var(--font-display)', color: 'var(--primary-dark)' }}>{t('faceShape')}</h3>
            {faceShape ? (
              <div className="face-shape-display">
                <div className="face-shape-icon">
                  <Icon name={faceShape} size={64} color="var(--primary)" />
                </div>
                <div className="face-shape-name" style={{ color: 'var(--primary)' }}>
                  {faceShape.charAt(0).toUpperCase() + faceShape.slice(1)}
                </div>
                <p className="text-muted mt-sm" style={{ color: 'var(--text-muted)' }}>
                  {t('detectedFromFeatures')}
                </p>
              </div>
            ) : (
              <div className="face-shape-display">
                <div className="face-shape-icon"><Icon name="user" size={64} color="var(--text-muted)" /></div>
                <p className="text-muted" style={{ color: 'var(--text-muted)' }}>{t('positionFace')}</p>
              </div>
            )}
          </div>

          <div className="info-card card-premium">
            <h3 style={{ fontFamily: 'var(--font-display)', color: 'var(--primary-dark)' }}>{t('tips')}</h3>
            <ul style={{ color: "var(--text-secondary)", paddingLeft: 24, lineHeight: 1.8 }}>
              <li>{t('tip2')}</li>
              <li>{t('tip1')}</li>
              <li>{t('tip4')}</li>
              <li>{t('tip3')}</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CameraPage;
