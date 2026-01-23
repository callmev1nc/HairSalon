import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from '../hooks/useTranslation';
import Icon from './icons/Icon';

const stepKeys = ['welcome', 'camera', 'styles', 'preview', 'rating'];

function Header() {
    const location = useLocation();
    const { t } = useTranslation();
    const currentIndex = stepKeys.findIndex((_, i) =>
        ['/', '/camera', '/styles', '/preview', '/rating'][i] === location.pathname
    );

    const steps = [
        { path: '/', label: t('welcome'), number: 1 },
        { path: '/camera', label: t('camera'), number: 2 },
        { path: '/styles', label: t('styles'), number: 3 },
        { path: '/preview', label: t('preview'), number: 4 },
        { path: '/rating', label: t('rating'), number: 5 }
    ];

    return (
        <header className="header">
            <div className="header-content">
                <Link to="/" className="logo">
                    <Icon name="logo" size={28} color="var(--primary)" className="logo-icon" />
                    <span>{t('smartHairSalon')}</span>
                </Link>

                <nav className="nav-steps">
                    {location.pathname !== '/' && (
                        <Link to="/" className="btn-header-back" title="Change Gender / Start Over">
                            <Icon name="refresh" size={16} color="var(--primary)" />
                            <span className="hide-mobile">{t('changeGender')}</span>
                        </Link>
                    )}
                    {steps.map((step, index) => (
                        <div
                            key={step.path}
                            className={`nav-step ${index === currentIndex ? 'active' : ''} ${index < currentIndex ? 'completed' : ''}`}
                        >
                            <span className="step-number">
                                {index < currentIndex ? (
                                    <Icon name="checkmark" size={14} color="var(--accent)" />
                                ) : (
                                    step.number
                                )}
                            </span>
                            <span className="step-label">{step.label}</span>
                        </div>
                    ))}
                </nav>
            </div>
        </header>
    );
}

export default Header;
