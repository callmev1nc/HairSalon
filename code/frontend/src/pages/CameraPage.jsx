import { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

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
        return 'round';
    } else if (heightWidthRatio > 1.3 && jawForeheadRatio > 0.9) {
        return 'oval';
    } else if (jawFaceRatio > 0.9 && heightWidthRatio < 1.2) {
        return 'square';
    } else if (jawForeheadRatio < 0.75) {
        return 'heart';
    } else if (jawForeheadRatio > 0.8 && jawFaceRatio < 0.8) {
        return 'diamond';
    }

    return 'oval'; // Default
}

const FACE_SHAPE_ICONS = {
    round: '🔵',
    oval: '🥚',
    square: '🟦',
    heart: '💜',
    diamond: '💎'
};

function CameraPage({ session, updateSession }) {
    const navigate = useNavigate();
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

        async function initCamera() {
            try {
                stream = await navigator.mediaDevices.getUserMedia({
                    video: {
                        width: { ideal: 640 },
                        height: { ideal: 480 },
                        facingMode: 'user'
                    }
                });

                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                    await videoRef.current.play();
                    setIsLoading(false);
                }
            } catch (error) {
                console.error('Camera error:', error);
                setCameraError('Unable to access camera. Please grant permission and try again.');
                setIsLoading(false);
            }
        }

        initCamera();

        return () => {
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
            }
        };
    }, []);

    // Initialize MediaPipe FaceMesh
    useEffect(() => {
        async function loadFaceMesh() {
            try {
                // Dynamic import of MediaPipe
                const FaceMesh = window.FaceMesh || (await import('@mediapipe/face_mesh')).FaceMesh;

                const mesh = new FaceMesh({
                    locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`
                });

                mesh.setOptions({
                    maxNumFaces: 1,
                    refineLandmarks: true,
                    minDetectionConfidence: 0.5,
                    minTrackingConfidence: 0.5
                });

                mesh.onResults(onFaceResults);
                setFaceMesh(mesh);
            } catch (error) {
                console.error('FaceMesh loading error:', error);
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

        const ctx = canvas.getContext('2d');
        // Mirror the image for selfie view
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(video, 0, 0);

        const photoData = canvas.toDataURL('image/jpeg', 0.9);

        updateSession({
            capturedPhoto: photoData,
            faceShape: faceShape || 'oval',
            landmarks: currentLandmarks
        });

        navigate('/styles');
    };

    return (
        <div className="camera-page page">
            <div className="page-title">
                <h1>📷 Capture Your Photo</h1>
                <p>Position your face in the frame for best results</p>
            </div>

            <div className="camera-layout">
                <div className="camera-main">
                    <div className="camera-container">
                        {isLoading && (
                            <div className="camera-overlay">
                                <div className="loading-spinner"></div>
                                <p>Initializing camera...</p>
                            </div>
                        )}

                        {cameraError && (
                            <div className="camera-overlay">
                                <p style={{ color: '#ef4444' }}>⚠️ {cameraError}</p>
                            </div>
                        )}

                        <video
                            ref={videoRef}
                            style={{ transform: 'scaleX(-1)' }}
                            playsInline
                            muted
                        />
                        <canvas ref={canvasRef} style={{ display: 'none' }} />

                        {faceDetected && (
                            <div style={{
                                position: 'absolute',
                                top: 16,
                                right: 16,
                                background: 'rgba(20, 184, 166, 0.9)',
                                padding: '8px 16px',
                                borderRadius: 8,
                                color: 'white',
                                fontWeight: 500
                            }}>
                                ✓ Face Detected
                            </div>
                        )}
                    </div>

                    <button
                        className="btn btn-primary btn-large"
                        onClick={capturePhoto}
                        disabled={isLoading || cameraError}
                    >
                        📸 Capture Photo
                    </button>
                </div>

                <div className="camera-sidebar">
                    <div className="info-card">
                        <h3>🎯 Face Shape</h3>
                        {faceShape ? (
                            <div className="face-shape-display">
                                <div className="face-shape-icon">{FACE_SHAPE_ICONS[faceShape]}</div>
                                <div className="face-shape-name">{faceShape.charAt(0).toUpperCase() + faceShape.slice(1)}</div>
                                <p className="text-muted mt-sm">Detected from your facial features</p>
                            </div>
                        ) : (
                            <div className="face-shape-display">
                                <div className="face-shape-icon">👤</div>
                                <p className="text-muted">Position your face in the frame</p>
                            </div>
                        )}
                    </div>

                    <div className="info-card">
                        <h3>💡 Tips</h3>
                        <ul style={{ color: 'var(--text-secondary)', paddingLeft: 20 }}>
                            <li>Face the camera directly</li>
                            <li>Ensure good lighting</li>
                            <li>Keep hair away from face</li>
                            <li>Neutral expression works best</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default CameraPage;
