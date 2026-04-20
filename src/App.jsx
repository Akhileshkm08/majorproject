import { useState } from 'react';
import './App.css';
import Header from './components/Header/Header';
import PromptInput from './components/PromptInput/PromptInput';
import ResultsView from './components/ResultsView/ResultsView';
import ParticleBackground from './components/ParticleBackground/ParticleBackground';
import { refinePrompt } from './services/promptService';

function App() {
  const [originalPrompt, setOriginalPrompt] = useState('');
  const [refinedPrompt, setRefinedPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showResults, setShowResults] = useState(false);

  const handleSubmit = async (prompt) => {
    setIsLoading(true);
    setError(null);
    setOriginalPrompt(prompt);
    setShowResults(false);

    try {
      const refined = await refinePrompt(prompt);
      setRefinedPrompt(refined);
      setShowResults(true);
    } catch (err) {
      setError('Failed to refine prompt. Please try again.');
      console.error('Refinement error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCloseResults = () => {
    setShowResults(false);
    setOriginalPrompt('');
    setRefinedPrompt('');
  };

  return (
    <div className="app">
      {/* Particle Background */}
      <ParticleBackground isLoading={isLoading} />

      <Header />

      {/* Fixed Input at Bottom - Hide during loading and results */}
      {!showResults && !isLoading && (
        <PromptInput onSubmit={handleSubmit} isLoading={isLoading} />
      )}

      {/* Error Display */}
      {error && (
        <div className="error-overlay">
          <div className="error-message animate-fade-in">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
              <path d="M15 9L9 15M9 9L15 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <span>{error}</span>
            <button onClick={() => setError(null)} className="error-close">Dismiss</button>
          </div>
        </div>
      )}

      {/* Results View - Full Screen Overlay */}
      {showResults && !isLoading && (
        <ResultsView
          original={originalPrompt}
          refined={refinedPrompt}
          onClose={handleCloseResults}
        />
      )}
    </div>
  );
}

export default App;
