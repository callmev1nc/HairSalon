import { Component } from 'react';
import './ErrorBoundary.css';

class ErrorBoundary extends Component {
    constructor(props) {
        super(props);
        this.state = {
            hasError: false,
            error: null,
            errorInfo: null
        };
    }

    static getDerivedStateFromError(error) {
        return {
            hasError: true,
            error
        };
    }

    componentDidCatch(error, errorInfo) {
        console.error('Error caught by boundary:', error, errorInfo);
        this.setState({
            errorInfo
        });

        // Log to error reporting service in production
        if (process.env.NODE_ENV === 'production') {
            // Example: logErrorToService(error, errorInfo);
        }
    }

    handleReset = () => {
        this.setState({
            hasError: false,
            error: null,
            errorInfo: null
        });

        // Reload the page or navigate home
        window.location.href = '/';
    };

    handleGoBack = () => {
        window.history.back();
    };

    render() {
        if (this.state.hasError) {
            return (
                <div className="error-boundary">
                    <div className="error-container">
                        <div className="error-icon">
                            😵
                        </div>

                        <h1 className="error-title">
                            Oops! Something went wrong
                        </h1>

                        <p className="error-message">
                            We're sorry for the inconvenience. An unexpected error has occurred.
                        </p>

                        {process.env.NODE_ENV === 'development' && this.state.error && (
                            <details className="error-details">
                                <summary>Error Details (Development Only)</summary>
                                <div className="error-stack">
                                    <strong>Error:</strong>
                                    <pre>{this.state.error.toString()}</pre>

                                    {this.state.errorInfo && (
                                        <>
                                            <strong>Component Stack:</strong>
                                            <pre>{this.state.errorInfo.componentStack}</pre>
                                        </>
                                    )}
                                </div>
                            </details>
                        )}

                        <div className="error-actions">
                            <button
                                className="btn btn-primary"
                                onClick={this.handleReset}
                            >
                                Go to Home
                            </button>

                            <button
                                className="btn btn-secondary"
                                onClick={this.handleGoBack}
                            >
                                Go Back
                            </button>
                        </div>

                        <div className="error-tips">
                            <h4>What you can do:</h4>
                            <ul>
                                <li>Try refreshing the page</li>
                                <li>Check your internet connection</li>
                                <li>Clear your browser cache</li>
                                <li>Try a different browser</li>
                            </ul>
                        </div>

                        <div className="error-contact">
                            <p>
                                If the problem persists, please contact support with the error details above.
                            </p>
                        </div>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
