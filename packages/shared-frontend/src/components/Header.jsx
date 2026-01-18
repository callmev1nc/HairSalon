import { Link, useLocation } from 'react-router-dom';

const steps = [
    { path: '/', label: 'Welcome', number: 1 },
    { path: '/camera', label: 'Camera', number: 2 },
    { path: '/styles', label: 'Styles', number: 3 },
    { path: '/preview', label: 'Preview', number: 4 },
    { path: '/rating', label: 'Rating', number: 5 }
];

function Header({ platform }) {
    const location = useLocation();
    const currentIndex = steps.findIndex(s => s.path === location.pathname);

    return (
        <header className="header">
            <div className="header-content">
                <Link to="/" className="logo">
                    <span className="logo-icon">💇</span>
                    <span>Smart Hair Salon</span>
                    {platform && (
                        <span className="platform-badge">
                            {platform === 'desktop' ? '💻' : '🌐'}
                        </span>
                    )}
                </Link>

                <nav className="nav-steps">
                    {location.pathname !== '/' && (
                        <Link to="/" className="btn-header-back" title="Change Gender / Start Over">
                            ↺ <span className="hide-mobile">Change Gender</span>
                        </Link>
                    )}
                    {steps.map((step, index) => (
                        <div
                            key={step.path}
                            className={`nav-step ${index === currentIndex ? 'active' : ''} ${index < currentIndex ? 'completed' : ''}`}
                        >
                            <span className="step-number">
                                {index < currentIndex ? '✓' : step.number}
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
