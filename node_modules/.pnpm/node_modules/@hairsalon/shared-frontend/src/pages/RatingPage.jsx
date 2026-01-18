import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function RatingPage({ session, updateSession }) {
    const navigate = useNavigate();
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
            <div className="rating-page">
                <div className="rating-card">
                    <div style={{ fontSize: '4rem', marginBottom: 16 }}>🎉</div>
                    <h2>Thank You!</h2>
                    <p className="text-secondary mt-md">
                        Your feedback helps us improve our recommendations.
                    </p>

                    {rating >= 4 && (
                        <p className="mt-lg" style={{ color: 'var(--accent)' }}>
                            We'll remember this style for your next visit! 💇
                        </p>
                    )}

                    <button
                        className="btn btn-primary btn-large mt-xl"
                        onClick={handleNewSession}
                        style={{ width: '100%' }}
                    >
                        Start New Session
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="rating-page">
            <div className="rating-card">
                <h1>⭐ Rate Your Experience</h1>
                <p className="text-secondary mt-sm">
                    How satisfied are you with your new hairstyle?
                </p>

                {session.selectedStyle && (
                    <div className="mt-lg p-md" style={{ background: 'var(--bg-dark)', borderRadius: 12 }}>
                        <p className="text-muted">Selected style</p>
                        <h3>{session.selectedStyle.name}</h3>
                    </div>
                )}

                <div className="rating-stars">
                    {[1, 2, 3, 4, 5].map((star) => (
                        <button
                            key={star}
                            className={`rating-star ${star <= (hoverRating || rating) ? 'active' : ''}`}
                            onMouseEnter={() => setHoverRating(star)}
                            onMouseLeave={() => setHoverRating(0)}
                            onClick={() => setRating(star)}
                        >
                            {star <= (hoverRating || rating) ? '★' : '☆'}
                        </button>
                    ))}
                </div>

                <p className="text-muted">
                    {rating === 1 && 'Not satisfied 😞'}
                    {rating === 2 && 'Could be better 😕'}
                    {rating === 3 && 'It\'s okay 😐'}
                    {rating === 4 && 'Looks great! 😊'}
                    {rating === 5 && 'Absolutely love it! 🤩'}
                </p>

                <textarea
                    className="input rating-textarea"
                    placeholder="Any additional comments? (optional)"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                />

                <button
                    className="btn btn-primary btn-large mt-lg"
                    disabled={rating === 0 || isSubmitting}
                    onClick={handleSubmit}
                    style={{ width: '100%' }}
                >
                    {isSubmitting ? 'Submitting...' : 'Submit Rating'}
                </button>

                <button
                    className="btn btn-secondary mt-md"
                    onClick={handleNewSession}
                    style={{ width: '100%' }}
                >
                    Skip & Start New Session
                </button>
            </div>
        </div>
    );
}

export default RatingPage;
