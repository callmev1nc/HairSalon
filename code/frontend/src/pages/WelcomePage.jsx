import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function WelcomePage({ session, updateSession }) {
    const navigate = useNavigate();
    const [selectedGender, setSelectedGender] = useState(session.gender || null);

    const handleGenderSelect = (gender) => {
        setSelectedGender(gender);
        updateSession({ gender });
    };

    const handleContinue = async () => {
        if (!selectedGender) return;

        // Create a new customer session
        try {
            const response = await fetch('/api/customers', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ gender: selectedGender })
            });
            const data = await response.json();
            updateSession({ customerId: data.customerId });
        } catch (error) {
            console.log('Offline mode - continuing without customer ID');
        }

        navigate('/camera');
    };

    return (
        <div className="welcome-page">
            <div className="welcome-card card">
                <h1 className="welcome-title">
                    <span className="text-gradient">Welcome!</span>
                </h1>
                <p className="welcome-subtitle">
                    Let's find your perfect hairstyle with AI-powered visualization
                </p>

                <h3 className="mb-md">Select your gender</h3>
                <div className="gender-selector">
                    <button
                        className={`gender-option ${selectedGender === 'male' ? 'selected' : ''}`}
                        onClick={() => handleGenderSelect('male')}
                    >
                        <div className="gender-icon">👨</div>
                        <div className="gender-label">Male</div>
                    </button>
                    <button
                        className={`gender-option ${selectedGender === 'female' ? 'selected' : ''}`}
                        onClick={() => handleGenderSelect('female')}
                    >
                        <div className="gender-icon">👩</div>
                        <div className="gender-label">Female</div>
                    </button>
                    <button
                        className={`gender-option ${selectedGender === 'other' ? 'selected' : ''}`}
                        onClick={() => handleGenderSelect('other')}
                    >
                        <div className="gender-icon">🧑</div>
                        <div className="gender-label">Other</div>
                    </button>
                </div>

                <button
                    className="btn btn-primary btn-large"
                    disabled={!selectedGender}
                    onClick={handleContinue}
                    style={{ width: '100%' }}
                >
                    Continue to Camera 📷
                </button>
            </div>
        </div>
    );
}

export default WelcomePage;
