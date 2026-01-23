import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from '../hooks/useTranslation';
import Icon from '../components/icons/Icon';

function WelcomePage({ session, updateSession }) {
    const navigate = useNavigate();
    const { t } = useTranslation();
    const [selectedGender, setSelectedGender] = useState(session.gender || null);
    const [showGenderSelection, setShowGenderSelection] = useState(false);

    const languages = [
        { code: 'en', name: 'English', flag: '🇺🇸' },
        { code: 'zh', name: '中文', flag: '🇨🇳' },
        { code: 'vi', name: 'Tiếng Việt', flag: '🇻🇳' }
    ];

    const handleLanguageSelect = (langCode) => {
        updateSession({ language: langCode });
        localStorage.setItem('preferredLanguage', langCode);
        setShowGenderSelection(true);
    };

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
        <div className="welcome-page welcome-page-premium fade-in">
            {!showGenderSelection ? (
                // Language Selection Screen
                <div className="welcome-card card-premium" style={{ maxWidth: 600 }}>
                    <h1 className="welcome-title" style={{ textAlign: 'center', marginBottom: 16 }}>
                        <span className="text-gradient" style={{ fontFamily: 'var(--font-display)' }}>Select Language / 选择语言</span>
                    </h1>
                    <p className="welcome-subtitle" style={{ marginBottom: 32, textAlign: 'center', color: 'var(--text-secondary)' }}>
                        Choose your preferred language / 选择您的语言
                    </p>

                    <div className="language-selector" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        {languages.map(lang => (
                            <button
                                key={lang.code}
                                className="language-card-premium"
                                onClick={() => handleLanguageSelect(lang.code)}
                            >
                                <span className="flag">{lang.flag}</span>
                                <span className="lang-name">{lang.name}</span>
                            </button>
                        ))}
                    </div>
                </div>
            ) : (
                // Gender Selection Screen (after language is chosen)
                <div className="welcome-card card-premium" style={{ maxWidth: 500 }}>
                    <button
                        onClick={() => setShowGenderSelection(false)}
                        style={{
                            background: 'none',
                            border: 'none',
                            color: 'var(--text-secondary)',
                            cursor: 'pointer',
                            fontSize: '0.9rem',
                            marginBottom: '16px',
                            padding: 0,
                            fontFamily: 'var(--font-body)'
                        }}
                    >
                        ← Change Language
                    </button>

                    <h1 className="welcome-title" style={{ textAlign: 'center', marginBottom: 16 }}>
                        <span className="text-gradient">{t('welcome')}</span>
                    </h1>
                    <p className="welcome-subtitle" style={{ textAlign: 'center', marginBottom: 32, color: 'var(--text-secondary)' }}>
                        {t('subtitle')}
                    </p>

                    <h3 className="mb-md" style={{ textAlign: 'center', marginBottom: 24, fontFamily: 'var(--font-display)' }}>{t('selectGender')}</h3>
                    <div className="gender-selector" style={{ display: 'flex', gap: 16 }}>
                        <button
                            className={`gender-card-premium ${selectedGender === 'male' ? 'selected' : ''}`}
                            onClick={() => handleGenderSelect('male')}
                        >
                            <div className="gender-icon"><Icon name="male" size={64} color="var(--primary)" /></div>
                            <div className="gender-label" style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem' }}>{t('male')}</div>
                        </button>
                        <button
                            className={`gender-card-premium ${selectedGender === 'female' ? 'selected' : ''}`}
                            onClick={() => handleGenderSelect('female')}
                        >
                            <div className="gender-icon"><Icon name="female" size={64} color="var(--primary)" /></div>
                            <div className="gender-label" style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem' }}>{t('female')}</div>
                        </button>
                    </div>

                    <button
                        className="btn btn-primary btn-large btn-premium btn-premium-primary"
                        disabled={!selectedGender}
                        onClick={handleContinue}
                        style={{ width: '100%', marginTop: 16 }}
                    >
                        {t('continueToCamera')}
                    </button>
                </div>
            )}
        </div>
    );
}

export default WelcomePage;
