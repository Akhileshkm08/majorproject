import { useState, useMemo } from 'react';
import './PromptComparison.css';

// Diff algorithm to find differences between original and refined text
function computeDiff(original, refined) {
    const originalWords = original.split(/(\s+)/);
    const refinedWords = refined.split(/(\s+)/);

    const diff = [];
    let i = 0, j = 0;

    // Simple LCS-based diffing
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
            // Check if word was added or removed
            const foundInRefined = refinedWords.slice(j).indexOf(originalWords[i]);
            const foundInOriginal = originalWords.slice(i).indexOf(refinedWords[j]);

            if (foundInRefined > 0 && foundInRefined <= 3) {
                // Words were added
                for (let k = 0; k < foundInRefined; k++) {
                    diff.push({ type: 'added', text: refinedWords[j + k] });
                }
                j += foundInRefined;
            } else if (foundInOriginal > 0 && foundInOriginal <= 3) {
                // Words were removed
                for (let k = 0; k < foundInOriginal; k++) {
                    diff.push({ type: 'removed', text: originalWords[i + k] });
                }
                i += foundInOriginal;
            } else {
                // Word was changed
                diff.push({ type: 'removed', text: originalWords[i] });
                diff.push({ type: 'added', text: refinedWords[j] });
                i++;
                j++;
            }
        }
    }

    return diff;
}

export default function PromptComparison({ original, refined }) {
    const [viewMode, setViewMode] = useState('side-by-side');
    const [copiedOriginal, setCopiedOriginal] = useState(false);
    const [copiedRefined, setCopiedRefined] = useState(false);

    const diff = useMemo(() => computeDiff(original, refined), [original, refined]);

    const copyToClipboard = async (text, type) => {
        try {
            await navigator.clipboard.writeText(text);
            if (type === 'original') {
                setCopiedOriginal(true);
                setTimeout(() => setCopiedOriginal(false), 2000);
            } else {
                setCopiedRefined(true);
                setTimeout(() => setCopiedRefined(false), 2000);
            }
        } catch (err) {
            console.error('Failed to copy:', err);
        }
    };

    const renderDiffView = () => {
        return (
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
        );
    };

    return (
        <section className="comparison-section animate-slide-up">
            <div className="comparison-header">
                <div className="section-header">
                    <div className="section-icon comparison-icon">
                        <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M16 3H5C3.89543 3 3 3.89543 3 5V16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            <rect x="8" y="8" width="13" height="13" rx="2" stroke="currentColor" strokeWidth="2" />
                        </svg>
                    </div>
                    <div className="section-title-wrapper">
                        <h2 className="section-title">Prompt Comparison</h2>
                        <p className="section-subtitle">See the improvements made to your prompt</p>
                    </div>
                </div>

                <div className="view-toggle">
                    <button
                        className={`toggle-btn ${viewMode === 'side-by-side' ? 'active' : ''}`}
                        onClick={() => setViewMode('side-by-side')}
                    >
                        <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <rect x="3" y="3" width="7" height="18" rx="1" stroke="currentColor" strokeWidth="2" />
                            <rect x="14" y="3" width="7" height="18" rx="1" stroke="currentColor" strokeWidth="2" />
                        </svg>
                        Side by Side
                    </button>
                    <button
                        className={`toggle-btn ${viewMode === 'diff' ? 'active' : ''}`}
                        onClick={() => setViewMode('diff')}
                    >
                        <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M12 5V19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                            <path d="M5 12H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                        </svg>
                        Unified Diff
                    </button>
                </div>
            </div>

            {viewMode === 'side-by-side' ? (
                <div className="comparison-grid">
                    <div className="prompt-panel glass-card original-panel">
                        <div className="panel-header">
                            <div className="panel-title">
                                <span className="panel-badge original-badge">Original</span>
                                <span className="panel-label">Your input prompt</span>
                            </div>
                            <button
                                className="copy-btn btn-secondary"
                                onClick={() => copyToClipboard(original, 'original')}
                            >
                                {copiedOriginal ? (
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
                        </div>
                        <div className="panel-content">
                            <p className="prompt-text">{original}</p>
                        </div>
                    </div>

                    <div className="comparison-arrow">
                        <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M5 12H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            <path d="M12 5L19 12L12 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    </div>

                    <div className="prompt-panel glass-card refined-panel">
                        <div className="panel-header">
                            <div className="panel-title">
                                <span className="panel-badge refined-badge">Refined</span>
                                <span className="panel-label">AI-enhanced prompt</span>
                            </div>
                            <button
                                className="copy-btn btn-secondary"
                                onClick={() => copyToClipboard(refined, 'refined')}
                            >
                                {copiedRefined ? (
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
                        </div>
                        <div className="panel-content">
                            <p className="prompt-text refined-text">{refined}</p>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="diff-panel glass-card">
                    <div className="panel-header">
                        <div className="panel-title">
                            <span className="panel-badge diff-badge">Changes</span>
                            <span className="panel-label">Highlighted differences</span>
                        </div>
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
                    <div className="panel-content">
                        {renderDiffView()}
                    </div>
                </div>
            )}
        </section>
    );
}
