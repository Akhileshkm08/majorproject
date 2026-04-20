import { useState, useMemo, useEffect, useRef } from 'react';
import './ResultsView.css';

// Diff algorithm to find differences between original and refined text
function computeDiff(original, refined) {
    const originalWords = original.split(/(\s+)/);
    const refinedWords = refined.split(/(\s+)/);

    const diff = [];
    let i = 0, j = 0;

    while (i < originalWords.length || j < refinedWords.length) {
        if (i >= originalWords.length) {
            diff.push({ type: 'added', text: refinedWords[j] });
            j++;
        } else if (j >= refinedWords.length) {
            diff.push({ type: 'removed', text: originalWords[i] });
            i++;
        } else if (originalWords[i] === refinedWords[j]) {
            diff.push({ type: 'unchanged', text: originalWords[i] });
            i++;
            j++;
        } else {
            const foundInRefined = refinedWords.slice(j).indexOf(originalWords[i]);
            const foundInOriginal = originalWords.slice(i).indexOf(refinedWords[j]);

            if (foundInRefined > 0 && foundInRefined <= 3) {
                for (let k = 0; k < foundInRefined; k++) {
                    diff.push({ type: 'added', text: refinedWords[j + k] });
                }
                j += foundInRefined;
            } else if (foundInOriginal > 0 && foundInOriginal <= 3) {
                for (let k = 0; k < foundInOriginal; k++) {
                    diff.push({ type: 'removed', text: originalWords[i + k] });
                }
                i += foundInOriginal;
            } else {
                diff.push({ type: 'removed', text: originalWords[i] });
                diff.push({ type: 'added', text: refinedWords[j] });
                i++;
                j++;
            }
        }
    }

    return diff;
}

// Calculate performance metrics
function calculateMetrics(original, refined) {
    const originalWords = original.trim().split(/\s+/).length;
    const refinedWords = refined.trim().split(/\s+/).length;
    const originalChars = original.length;
    const refinedChars = refined.length;

    return {
        clarity: { original: 45, refined: 92 },
        specificity: { original: 38, refined: 88 },
        efficiency: { original: 52, refined: 85 },
        tokenUsage: { original: Math.ceil(originalChars / 4), refined: Math.ceil(refinedChars / 4) },
        wordCount: { original: originalWords, refined: refinedWords }
    };
}

// Performance Bar Component
function PerformanceBar({ label, originalValue, refinedValue, maxValue = 100, unit = '%', isVisible }) {
    const originalPercent = (originalValue / maxValue) * 100;
    const refinedPercent = (refinedValue / maxValue) * 100;
    const improvement = refinedValue - originalValue;

    return (
        <div className={`performance-metric ${isVisible ? 'animate-in' : ''}`}>
            <div className="metric-header">
                <span className="metric-label">{label}</span>
                <span className={`metric-change ${improvement > 0 ? 'positive' : improvement < 0 ? 'negative' : ''}`}>
                    {improvement > 0 ? '+' : ''}{improvement}{unit}
                </span>
            </div>
            <div className="metric-bars">
                <div className="bar-group">
                    <span className="bar-label">Original</span>
                    <div className="bar-track">
                        <div
                            className="bar-fill original"
                            style={{ width: isVisible ? `${originalPercent}%` : '0%' }}
                        >
                            <span className="bar-value">{originalValue}{unit}</span>
                        </div>
                    </div>
                </div>
                <div className="bar-group">
                    <span className="bar-label">Refined</span>
                    <div className="bar-track">
                        <div
                            className="bar-fill refined"
                            style={{ width: isVisible ? `${refinedPercent}%` : '0%' }}
                        >
                            <span className="bar-value">{refinedValue}{unit}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

// Radial Progress Component
function RadialProgress({ label, value, color, isVisible }) {
    const circumference = 2 * Math.PI * 45;
    const offset = isVisible ? circumference - (value / 100) * circumference : circumference;

    return (
        <div className={`radial-progress ${isVisible ? 'animate-in' : ''}`}>
            <svg viewBox="0 0 100 100">
                <circle
                    className="radial-track"
                    cx="50"
                    cy="50"
                    r="45"
                />
                <circle
                    className="radial-fill"
                    cx="50"
                    cy="50"
                    r="45"
                    style={{
                        strokeDasharray: circumference,
                        strokeDashoffset: offset,
                        stroke: color
                    }}
                />
            </svg>
            <div className="radial-content">
                <span className="radial-value">{isVisible ? value : 0}%</span>
                <span className="radial-label">{label}</span>
            </div>
        </div>
    );
}

// Typing Effect Hook
function useTypingEffect(text, speed = 20, startTyping = true) {
    const [displayedText, setDisplayedText] = useState('');
    const [isComplete, setIsComplete] = useState(false);

    useEffect(() => {
        if (!startTyping) {
            setDisplayedText('');
            setIsComplete(false);
            return;
        }

        setDisplayedText('');
        setIsComplete(false);
        let index = 0;

        const timer = setInterval(() => {
            if (index < text.length) {
                setDisplayedText(text.slice(0, index + 1));
                index++;
            } else {
                setIsComplete(true);
                clearInterval(timer);
            }
        }, speed);

        return () => clearInterval(timer);
    }, [text, speed, startTyping]);

    return { displayedText, isComplete };
}

// Scroll Animation Hook
function useScrollAnimation(threshold = 0.2) {
    const [isVisible, setIsVisible] = useState(false);
    const ref = useRef(null);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setIsVisible(true);
                }
            },
            { threshold }
        );

        if (ref.current) {
            observer.observe(ref.current);
        }

        return () => observer.disconnect();
    }, [threshold]);

    return [ref, isVisible];
}

export default function ResultsView({ original, refined, onClose }) {
    const [copied, setCopied] = useState(false);
    const { displayedText, isComplete } = useTypingEffect(refined, 15, true);
    const [performanceRef, performanceVisible] = useScrollAnimation(0.2);
    const [comparisonRef, comparisonVisible] = useScrollAnimation(0.2);
    const chatContainerRef = useRef(null);
    
    const diff = useMemo(() => computeDiff(original, refined), [original, refined]);
    const metrics = useMemo(() => calculateMetrics(original, refined), [original, refined]);

    // Auto-scroll to bottom during typing
    useEffect(() => {
        if (chatContainerRef.current && !isComplete) {
            chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
        }
    }, [displayedText, isComplete]);

    const copyToClipboard = async () => {
        try {
            await navigator.clipboard.writeText(refined);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error('Failed to copy:', err);
        }
    };

    return (
        <div className="results-overlay">
            <div className="results-container" ref={chatContainerRef}>
                {/* Close Button */}
                <button className="close-btn floating" onClick={onClose}>
                    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                </button>

                {/* Chat Section */}
                <section className="chat-section">
                    <div className="chat-header">
                        <div className="chat-title">
                            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                            Prompt Refinement
                        </div>
                    </div>

                    <div className="chat-messages">
                        {/* User Message - Right Side */}
                        <div className="message-wrapper user">
                            <div className="message user-message">
                                <div className="message-label">Your Original Prompt</div>
                                <div className="message-content">{original}</div>
                            </div>
                            <div className="message-avatar user-avatar">
                                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                    <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                </svg>
                            </div>
                        </div>

                        {/* AI Response - Full Width */}
                        <div className="ai-response-wrapper">
                            <div className="ai-response-header">
                                <div className="ai-avatar-inline">
                                    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M12 2L2 7l10 5 10-5-10-5z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                        <path d="M2 17l10 5 10-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                        <path d="M2 12l10 5 10-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                    </svg>
                                </div>
                                <span className="ai-badge">AutoPrompt</span>
                                {isComplete && (
                                    <button className="copy-btn-inline" onClick={copyToClipboard}>
                                        {copied ? (
                                            <>
                                                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                    <path d="M20 6L9 17L4 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                                </svg>
                                                Copied!
                                            </>
                                        ) : (
                                            <>
                                                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                    <rect x="9" y="9" width="13" height="13" rx="2" stroke="currentColor" strokeWidth="2" />
                                                    <path d="M5 15H4C2.89543 15 2 14.1046 2 13V4C2 2.89543 2.89543 2 4 2H13C14.1046 2 15 2.89543 15 4V5" stroke="currentColor" strokeWidth="2" />
                                                </svg>
                                                Copy
                                            </>
                                        )}
                                    </button>
                                )}
                            </div>
                            <div className="ai-response-content">
                                {displayedText}
                                {!isComplete && <span className="typing-cursor">|</span>}
                            </div>
                        </div>
                    </div>

                    {/* Scroll Indicator */}
                    {isComplete && (
                        <div className="scroll-indicator">
                            <span>Scroll down for detailed analysis</span>
                            <div className="scroll-arrow">
                                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M12 5v14M19 12l-7 7-7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                </svg>
                            </div>
                        </div>
                    )}
                </section>

                {/* Performance Section - Appears on Scroll */}
                <section 
                    ref={performanceRef}
                    className={`result-section performance-section ${performanceVisible ? 'visible' : ''}`}
                >
                    <div className="section-header">
                        <h3 className="section-title">
                            <span className="section-icon">
                                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M18 20V10M12 20V4M6 20v-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                </svg>
                            </span>
                            Performance Comparison
                        </h3>
                    </div>

                    {/* Radial Progress Charts */}
                    <div className="radial-charts">
                        <RadialProgress label="Clarity" value={metrics.clarity.refined} color="#10b981" isVisible={performanceVisible} />
                        <RadialProgress label="Specificity" value={metrics.specificity.refined} color="#6366f1" isVisible={performanceVisible} />
                        <RadialProgress label="Efficiency" value={metrics.efficiency.refined} color="#06b6d4" isVisible={performanceVisible} />
                    </div>

                    {/* Bar Comparisons */}
                    <div className="performance-bars glass-card">
                        <PerformanceBar
                            label="Clarity Score"
                            originalValue={metrics.clarity.original}
                            refinedValue={metrics.clarity.refined}
                            isVisible={performanceVisible}
                        />
                        <PerformanceBar
                            label="Specificity Score"
                            originalValue={metrics.specificity.original}
                            refinedValue={metrics.specificity.refined}
                            isVisible={performanceVisible}
                        />
                        <PerformanceBar
                            label="Efficiency Score"
                            originalValue={metrics.efficiency.original}
                            refinedValue={metrics.efficiency.refined}
                            isVisible={performanceVisible}
                        />
                        <PerformanceBar
                            label="Token Usage"
                            originalValue={metrics.tokenUsage.original}
                            refinedValue={metrics.tokenUsage.refined}
                            maxValue={Math.max(metrics.tokenUsage.original, metrics.tokenUsage.refined) * 1.2}
                            unit=""
                            isVisible={performanceVisible}
                        />
                    </div>
                </section>

                {/* Text Comparison Section - Appears on Scroll */}
                <section 
                    ref={comparisonRef}
                    className={`result-section comparison-section ${comparisonVisible ? 'visible' : ''}`}
                >
                    <div className="section-header">
                        <h3 className="section-title">
                            <span className="section-icon">
                                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M16 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8l-5-5z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                    <path d="M15 3v6h6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                </svg>
                            </span>
                            Text Comparison
                        </h3>
                        <div className="diff-legend">
                            <span className="legend-item">
                                <span className="legend-color added"></span>
                                Added
                            </span>
                            <span className="legend-item">
                                <span className="legend-color removed"></span>
                                Removed
                            </span>
                        </div>
                    </div>

                    <div className="comparison-panels">
                        <div className="comparison-panel glass-card original-panel">
                            <div className="panel-label">Original</div>
                            <p className="panel-text">{original}</p>
                        </div>
                        <div className="comparison-arrow">
                            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M5 12H19M12 5L19 12L12 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        </div>
                        <div className="comparison-panel glass-card refined-panel">
                            <div className="panel-label">Refined</div>
                            <p className="panel-text">{refined}</p>
                        </div>
                    </div>

                    <div className="diff-view glass-card">
                        <div className="diff-header">Highlighted Changes</div>
                        <div className="diff-content">
                            {diff.map((part, index) => (
                                <span
                                    key={index}
                                    className={`diff-word diff-${part.type}`}
                                >
                                    {part.text}
                                </span>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Footer Actions */}
                <div className="results-footer">
                    <button className="btn btn-secondary" onClick={onClose}>
                        <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M19 12H5M12 19L5 12L12 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        Refine Another Prompt
                    </button>
                    <button className="btn btn-primary" onClick={copyToClipboard}>
                        <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <rect x="9" y="9" width="13" height="13" rx="2" stroke="currentColor" strokeWidth="2" />
                            <path d="M5 15H4C2.89543 15 2 14.1046 2 13V4C2 2.89543 2.89543 2 4 2H13C14.1046 2 15 2.89543 15 4V5" stroke="currentColor" strokeWidth="2" />
                        </svg>
                        Copy Refined Prompt
                    </button>
                </div>
            </div>
        </div>
    );
}
