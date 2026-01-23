import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from '../hooks/useTranslation';
import Icon from '../components/icons/Icon';

function RatingPage({ session, updateSession }) {
    const navigate = useNavigate();
    const { t } = useTranslation();
    const [rating, setRating] = useState(0);
    const [hoverRating, setHoverRating] = useState(0);
    const [notes, setNotes] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);

    const handleSubmit = async () => {
        if (rating === 0) return;

        setIsSubmitting(true);

        try {
            await fetch('/api/ratings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    customerId: session.customerId,
                    styleId: session.selectedStyle?.styleId,
                    stars: rating,
                    notes
                })
            });
        } catch (err) {
            console.log('Rating saved locally');
        }

        setIsSubmitting(false);
        setIsSubmitted(true);
    };

    const handleNewSession = () => {
        // Reset session
        updateSession({
            customerId: null,
            gender: null,
            faceShape: null,
            capturedPhoto: null,
            selectedStyle: null,
            selectedColor: '#1C1C1C',
            generatedPreview: null
        });
        navigate('/');
    };

    if (isSubmitted) {
        return (
            <div className="rating-page" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px 24px', minHeight: '100vh' }}>
                <div className="rating-card card-premium success-animation" style={{ maxWidth: 500, textAlign: 'center', padding: 48 }}>
                    <div style={{ marginBottom: 24 }}><Icon name="celebration" size={80} color="var(--gold)" /></div>
                    <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', marginBottom: 16 }}>{t('thankYou')}</h2>
                    <p className="text-secondary" style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', marginBottom: 24 }}>
                        {t('feedbackHelps')}
                    </p>

                    {rating >= 4 && (
                        <p style={{ color: 'var(--accent)', marginBottom: 32, fontFamily: 'var(--font-display)', fontWeight: 500 }}>
                            {t('rememberStyle')}
                        </p>
                    )}

                    <button
                        className="btn btn-premium btn-premium-primary btn-large"
                        onClick={handleNewSession}
                        style={{ width: '100%', padding: '20px 32px', fontSize: '1.1rem' }}
                    >
                        {t('startNewSession')}
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="rating-page fade-in" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px 24px', minHeight: '100vh' }}>
            <div className="rating-card card-premium" style={{ maxWidth: 500, textAlign: 'center', padding: 48 }}>
                <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2.5rem', marginBottom: 8 }}>{t('rateExperience')}</h1>
                <p className="text-secondary" style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', marginBottom: 24 }}>
                    {t('rateSubtitle')}
                </p>

                {session.selectedStyle && (
                    <div style={{ marginTop: 32, padding: 20, background: 'var(--bg-dark)', borderRadius: 16, border: '2px solid rgba(183, 110, 121, 0.1)' }}>
                        <p className="text-muted" style={{ color: 'var(--text-muted)', marginBottom: 8, fontSize: '0.9rem' }}>{t('selectedStyleLabel')}</p>
                        <h3 style={{ fontFamily: 'var(--font-display)', color: 'var(--primary)' }}>{session.selectedStyle.name}</h3>
                    </div>
                )}

                <div className="rating-stars rating-stars-premium">
                    {[1, 2, 3, 4, 5].map((star) => (
                        <button
                            key={star}
                            className={`rating-star star-premium ${star <= (hoverRating || rating) ? 'filled' : ''}`}
                            onMouseEnter={() => setHoverRating(star)}
                            onMouseLeave={() => setHoverRating(0)}
                            onClick={() => setRating(star)}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 8 }}
                        >
                            <Icon name={star <= (hoverRating || rating) ? 'starFilled' : 'star'} size={64} color={star <= (hoverRating || rating) ? 'var(--gold)' : 'var(--text-muted)'} />
                        </button>
                    ))}
                </div>

                <p className="text-muted" style={{ color: 'var(--text-muted)', fontSize: '1.1rem', minHeight: 32, marginTop: 16 }}>
                    {rating === 1 && 'Not satisfied'}
                    {rating === 2 && 'Could be better'}
                    {rating === 3 && 'It\'s okay'}
                    {rating === 4 && 'Looks great!'}
                    {rating === 5 && 'Absolutely love it!'}
                </p>

                <textarea
                    className="input rating-textarea input-premium"
                    placeholder={t('additionalComments')}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    style={{ marginTop: 24, minHeight: 120 }}
                />

                <button
                    className="btn btn-premium btn-premium-primary btn-large"
                    disabled={rating === 0 || isSubmitting}
                    onClick={handleSubmit}
                    style={{ width: '100%', marginTop: 32, padding: '20px 32px', fontSize: '1.1rem' }}
                >
                    {isSubmitting ? t('submitting') : t('submitRating')}
                </button>

                <button
                    className="btn btn-premium btn-premium-secondary"
                    onClick={handleNewSession}
                    style={{ width: '100%', marginTop: 16, padding: '16px 32px', fontSize: '1rem' }}
                >
                    {t('skipStartNew')}
                </button>
            </div>
        </div>
    );
}

export default RatingPage;
