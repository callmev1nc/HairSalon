import { useEffect, useState } from 'react';
import './ProgressBar.css';

function ProgressBar({ steps }) {
    const [currentStepIndex, setCurrentStepIndex] = useState(0);

    useEffect(() => {
        // Auto-advance through steps
        const intervals = steps.map((step, index) => {
            if (step.status === 'pending') {
                return setTimeout(() => {
                    setCurrentStepIndex(index);
                }, index * 1500); // Each step takes 1.5 seconds
            }
            return null;
        }).filter(Boolean);

        return () => intervals.forEach(clearTimeout);
    }, [steps]);

    const progressPercentage = ((currentStepIndex + 1) / steps.length) * 100;

    return (
        <div className="progress-container">
            <div className="progress-bar">
                <div
                    className="progress-fill"
                    style={{ width: `${progressPercentage}%` }}
                />
            </div>

            <div className="progress-steps">
                {steps.map((step, index) => {
                    let statusClass = 'pending';
                    let icon = '○';

                    if (index < currentStepIndex) {
                        statusClass = 'complete';
                        icon = '✓';
                    } else if (index === currentStepIndex) {
                        statusClass = 'active';
                        icon = '◉';
                    }

                    return (
                        <div
                            key={index}
                            className={`progress-step ${statusClass}`}
                        >
                            <div className="step-icon">{icon}</div>
                            <div className="step-label">{step.label}</div>
                        </div>
                    );
                })}
            </div>

            <div className="progress-message">
                {steps[currentStepIndex]?.label}
            </div>
        </div>
    );
}

export default ProgressBar;
