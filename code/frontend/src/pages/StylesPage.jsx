import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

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
    const [hairstyles, setHairstyles] = useState([]);
    const [recommendations, setRecommendations] = useState([]);
    const [selectedStyle, setSelectedStyle] = useState(session.selectedStyle);
    const [selectedColor, setSelectedColor] = useState(session.selectedColor || '#1C1C1C');
    const [showCustomColorPicker, setShowCustomColorPicker] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    // Fetch hairstyles from API
    useEffect(() => {
        async function fetchHairstyles() {
            try {
                // Get hairstyles by gender
                const response = await fetch(`/api/hairstyles/gender/${session.gender || 'unisex'}`);
                const styles = await response.json();
                setHairstyles(styles);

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
                    const recs = await recResponse.json();
                    setRecommendations(recs);
                }
            } catch (error) {
                console.log('Using demo hairstyles');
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

    const handleContinue = () => {
        if (!selectedStyle) return;
        navigate('/preview');
    };

    // Display styles - prioritize recommendations
    const displayStyles = recommendations.length > 0 ? recommendations : hairstyles;

    return (
        <div className="styles-page page">
            <div className="page-title">
                <h1>✨ Choose Your Style</h1>
                <p>
                    {session.faceShape && (
                        <>We found great styles for your <strong>{session.faceShape}</strong> face shape</>
                    )}
                </p>
            </div>

            {isLoading ? (
                <div className="flex justify-center items-center" style={{ minHeight: 300 }}>
                    <div className="loading-spinner"></div>
                </div>
            ) : (
                <>
                    {/* Recommendations section */}
                    {recommendations.length > 0 && (
                        <div className="mb-lg">
                            <h3 className="mb-md">🌟 Recommended for You</h3>
                        </div>
                    )}

                    {/* Hairstyles Grid */}
                    <div className="styles-grid">
                        {displayStyles.map((style) => (
                            <div
                                key={style.styleId}
                                className={`style-card ${selectedStyle?.styleId === style.styleId ? 'selected' : ''}`}
                                onClick={() => handleStyleSelect(style)}
                            >
                                <img
                                    src={style.assetPath || `/assets/hair/placeholder.png`}
                                    alt={style.name}
                                    className="style-image"
                                    onError={(e) => {
                                        e.target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect fill="%231a1a2e" width="100" height="100"/><text x="50" y="55" text-anchor="middle" fill="%236366f1" font-size="40">💇</text></svg>';
                                    }}
                                />
                                <div className="style-info">
                                    <div className="style-name">{style.name}</div>
                                    <div className="style-tags">
                                        {style.reasons?.map((reason, i) => (
                                            <span key={i} className="style-tag">{reason}</span>
                                        ))}
                                        {style.compatibleFaceShapes?.includes(session.faceShape) && (
                                            <span className="style-tag">✓ Perfect fit</span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Color Selection - Professional Card Design */}
                    <div className="color-section-card">
                        {/* Header with current selection */}
                        <div className="color-header">
                            <h3>🎨 Hair Color</h3>
                            <div className="current-color-display">
                                <div
                                    className="color-preview-large"
                                    style={{ backgroundColor: selectedColor }}
                                />
                                <div className="color-info">
                                    <div className="color-name">
                                        {HAIR_COLORS.find(c => c.hex === selectedColor)?.name || 'Custom'}
                                    </div>
                                    <div className="color-hex">{selectedColor.toUpperCase()}</div>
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
                                ✨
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
                    <div className="description-section-card" style={{ maxWidth: 800, margin: '24px auto' }}>
                        <div className="description-header">
                            <h3>✏️ Custom Instructions (Optional)</h3>
                            <div className="description-hint">
                                Add specific requests for your hairstyle
                            </div>
                        </div>

                        <textarea
                            className="description-textarea"
                            placeholder="E.g., Make it wavier, add more volume on top, side swept bangs, make it look more natural, etc."
                            value={session.customDescription || ''}
                            onChange={(e) => {
                                const description = e.target.value;
                                updateSession({ customDescription: description });
                            }}
                            rows={3}
                            maxLength={500}
                        />

                        <div className="description-footer">
                            <span className="char-count">
                                {(session.customDescription || '').length} / 500 characters
                            </span>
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

                    {/* Continue Button */}
                    <div className="flex justify-center mt-xl">
                        <button
                            className="btn btn-primary btn-large"
                            disabled={!selectedStyle}
                            onClick={handleContinue}
                        >
                            Generate Preview with AI ✨
                        </button>
                    </div>
                </>
            )}
        </div>
    );
}

// Demo hairstyles for development/offline mode
function getDemoHairstyles(gender) {
    const maleStyles = [
        { styleId: 'M01', name: 'Classic Fade', genderType: 'male', compatibleFaceShapes: ['oval', 'square'], assetPath: '/assets/hair/male/fade.png' },
        { styleId: 'M02', name: 'Undercut', genderType: 'male', compatibleFaceShapes: ['oval', 'heart'], assetPath: '/assets/hair/male/undercut.png' },
        { styleId: 'M03', name: 'Pompadour', genderType: 'male', compatibleFaceShapes: ['round', 'oval'], assetPath: '/assets/hair/male/pompadour.png' },
        { styleId: 'M04', name: 'Crew Cut', genderType: 'male', compatibleFaceShapes: ['oval', 'square'], assetPath: '/assets/hair/male/crew.png' },
        { styleId: 'M05', name: 'Textured Quiff', genderType: 'male', compatibleFaceShapes: ['round', 'diamond'], assetPath: '/assets/hair/male/quiff.png' },
    ];

    const femaleStyles = [
        { styleId: 'F01', name: 'Long Layers', genderType: 'female', compatibleFaceShapes: ['round', 'oval'], assetPath: '/assets/hair/female/layers.png' },
        { styleId: 'F02', name: 'Bob Cut', genderType: 'female', compatibleFaceShapes: ['oval', 'heart'], assetPath: '/assets/hair/female/bob.png' },
        { styleId: 'F03', name: 'Pixie', genderType: 'female', compatibleFaceShapes: ['oval', 'heart'], assetPath: '/assets/hair/female/pixie.png' },
        { styleId: 'F04', name: 'Beach Waves', genderType: 'female', compatibleFaceShapes: ['round', 'square'], assetPath: '/assets/hair/female/waves.png' },
        { styleId: 'F05', name: 'Sleek Straight', genderType: 'female', compatibleFaceShapes: ['oval', 'diamond'], assetPath: '/assets/hair/female/straight.png' },
    ];

    const unisexStyles = [
        { styleId: 'U01', name: 'Textured Crop', genderType: 'unisex', compatibleFaceShapes: ['oval', 'square', 'round'], assetPath: '/assets/hair/unisex/crop.png' },
    ];

    if (gender === 'male') return [...maleStyles, ...unisexStyles];
    if (gender === 'female') return [...femaleStyles, ...unisexStyles];
    return [...maleStyles, ...femaleStyles, ...unisexStyles];
}

export default StylesPage;
