import { useState } from 'react';
import './ShareButton.css';

function ShareButton({ imageData, hairstyleName, hairColor }) {
    const [showMenu, setShowMenu] = useState(false);
    const [copied, setCopied] = useState(false);

    const handleDownload = () => {
        if (!imageData) return;

        // Create download link
        const link = document.createElement('a');
        link.href = imageData;
        link.download = `hairstyle-preview-${Date.now()}.jpg`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setShowMenu(false);
    };

    const handleCopyLink = async () => {
        // In a real app, you would upload the image and get a shareable URL
        // For now, we'll just copy a placeholder message
        try {
            await navigator.clipboard.writeText(
                `Check out my ${hairstyleName} hairstyle preview!`
            );
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (error) {
            console.error('Failed to copy:', error);
        }
    };

    const handleSocialShare = (platform) => {
        const text = encodeURIComponent(`Check out my ${hairstyleName} hairstyle preview!`);
        const url = encodeURIComponent(window.location.href);

        let shareUrl = '';
        switch (platform) {
            case 'twitter':
                shareUrl = `https://twitter.com/intent/tweet?text=${text}&url=${url}`;
                break;
            case 'facebook':
                shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${url}`;
                break;
            case 'pinterest':
                shareUrl = `https://pinterest.com/pin/create/button/?url=${url}&description=${text}`;
                break;
            default:
                return;
        }

        window.open(shareUrl, '_blank', 'width=600,height=400');
        setShowMenu(false);
    };

    return (
        <div className="share-button-container">
            <button
                className="share-button"
                onClick={() => setShowMenu(!showMenu)}
                title="Share preview"
            >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="18" cy="5" r="3"/>
                    <circle cx="6" cy="12" r="3"/>
                    <circle cx="18" cy="19" r="3"/>
                    <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/>
                    <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
                </svg>
                Share
            </button>

            {showMenu && (
                <div className="share-menu">
                    <div className="share-menu-header">
                        <h4>Share Your Look</h4>
                        <button
                            className="close-btn"
                            onClick={() => setShowMenu(false)}
                        >
                            ✕
                        </button>
                    </div>

                    <div className="share-menu-content">
                        <button
                            className="share-option download"
                            onClick={handleDownload}
                        >
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                                <polyline points="7 10 12 15 17 10"/>
                                <line x1="12" y1="15" x2="12" y2="3"/>
                            </svg>
                            Download Image
                        </button>

                        <button
                            className={`share-option copy ${copied ? 'copied' : ''}`}
                            onClick={handleCopyLink}
                        >
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                            </svg>
                            {copied ? 'Copied!' : 'Copy Link'}
                        </button>

                        <div className="share-divider">
                            <span>Share to social</span>
                        </div>

                        <button
                            className="share-option twitter"
                            onClick={() => handleSocialShare('twitter')}
                        >
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z"/>
                            </svg>
                            Twitter
                        </button>

                        <button
                            className="share-option facebook"
                            onClick={() => handleSocialShare('facebook')}
                        >
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
                            </svg>
                            Facebook
                        </button>

                        <button
                            className="share-option pinterest"
                            onClick={() => handleSocialShare('pinterest')}
                        >
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M12 2a10 10 0 0 0-10 10c0 4.5 2.5 8.5 6 10.5-.1-.5-.1-1.2 0-1.8l.8-3.4s.2-.5.2-1.2c0-1.1-.6-1.9-1.4-1.9-.7 0-1.1.5-1.1 1.2 0 .4.1.9.3 1.3l.6 2.5c-.3 1.3-.6 2.5-.6 2.5-.2 1-.2 1.7-.1 2.2-2.2-1.2-3.7-3.5-3.7-6.2a10 10 0 0 1 20 0c0 4.1-2.5 7.6-6 9 .1-.3.2-.7.2-1.1 0-1.3-.7-2.3-1.5-2.3-.8 0-1.2.6-1.2 1.3 0 .8.5 1.9.8 3 .2.7.1 1.3-.1 1.8 3.5-2 6-5.5 6-9.5A10 10 0 0 0 12 2z"/>
                            </svg>
                            Pinterest
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

export default ShareButton;
