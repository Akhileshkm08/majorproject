import './LoadingSpinner.css';

const loadingMessages = [
    "Analyzing prompt structure...",
    "Identifying improvement areas...",
    "Enhancing clarity and specificity...",
    "Optimizing for AI understanding...",
    "Refining language patterns...",
    "Finalizing enhancements..."
];

export default function LoadingSpinner({ message }) {
    const displayMessage = message || loadingMessages[Math.floor(Math.random() * loadingMessages.length)];

    return (
        <div className="loading-container animate-fade-in">
            <div className="loading-spinner-wrapper">
                <div className="loading-ring">
                    <div className="ring ring-1"></div>
                    <div className="ring ring-2"></div>
                    <div className="ring ring-3"></div>
                    <div className="loading-core"></div>
                </div>
            </div>
            <div className="loading-text">
                <p className="loading-title">Refining Your Prompt</p>
                <p className="loading-message">{displayMessage}</p>
            </div>
            <div className="loading-progress">
                <div className="progress-bar">
                    <div className="progress-fill"></div>
                </div>
            </div>
        </div>
    );
}
