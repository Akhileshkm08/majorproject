import { useState, useRef, useEffect } from 'react';
import './PromptInput.css';

export default function PromptInput({ onSubmit, isLoading }) {
    const [prompt, setPrompt] = useState('');
    const textareaRef = useRef(null);
    const maxChars = 5000;

    const handleSubmit = (e) => {
        e.preventDefault();
        if (prompt.trim() && !isLoading) {
            onSubmit(prompt);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && e.ctrlKey) {
            handleSubmit(e);
        }
    };

    // Auto-resize textarea
    const adjustTextareaHeight = () => {
        const textarea = textareaRef.current;
        if (textarea) {
            textarea.style.height = 'auto';
            const newHeight = Math.min(Math.max(textarea.scrollHeight, 56), 200);
            textarea.style.height = `${newHeight}px`;
        }
    };

    useEffect(() => {
        adjustTextareaHeight();
    }, [prompt]);

    const handleChange = (e) => {
        setPrompt(e.target.value.slice(0, maxChars));
    };

    return (
        <section className="prompt-input-section">
            <form onSubmit={handleSubmit} className="prompt-form">
                <div className="input-row glass-card">
                    <textarea
                        ref={textareaRef}
                        className="prompt-textarea"
                        value={prompt}
                        onChange={handleChange}
                        onKeyDown={handleKeyDown}
                        placeholder="Enter your prompt here..."
                        disabled={isLoading}
                        rows={2}
                    />
                    <button
                        type="submit"
                        className={`submit-btn btn-primary ${isLoading ? 'loading' : ''}`}
                        disabled={!prompt.trim() || isLoading}
                    >
                        {isLoading ? (
                            <span className="btn-spinner"></span>
                        ) : (
                            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M22 2L11 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                <path d="M22 2L15 22L11 13L2 9L22 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        )}
                    </button>
                </div>
                <div className="input-footer">
                    <span className="char-counter">
                        <span className={prompt.length > maxChars * 0.9 ? 'warning' : ''}>
                            {prompt.length}
                        </span>
                        <span className="char-max">/ {maxChars}</span>
                    </span>
                    <span className="keyboard-hint">
                        <kbd>Enter</kbd> to submit
                    </span>
                </div>
            </form>
        </section>
    );
}

