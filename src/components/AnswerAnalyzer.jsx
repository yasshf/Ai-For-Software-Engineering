import React, { useState } from 'react';
import { 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  Lightbulb, 
  TrendingUp,
  Copy,
  Check
} from 'lucide-react';
import { analyzeAnswer, improveAnswer } from '../services/answerAnalysisApi';
import './AnswerAnalyzer.css';

const AnswerAnalyzer = () => {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [improvedAnswer, setImprovedAnswer] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isImproving, setIsImproving] = useState(false);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);

  const wordCount = answer.trim().split(/\s+/).filter(word => word.length > 0).length;

  const handleAnalyze = async () => {
    if (!question.trim() || !answer.trim()) {
      setError('Veuillez saisir une question et une réponse');
      return;
    }

    setIsAnalyzing(true);
    setError(null);
    setAnalysis(null);
    setImprovedAnswer(null);

    try {
      const result = await analyzeAnswer(question, answer);
      if (result.success) {
        setAnalysis(result.analysis);
      } else {
        setError(result.message || 'Échec de l\'analyse');
      }
    } catch (err) {
      setError(err.message || 'Une erreur est survenue lors de l\'analyse');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleImprove = async () => {
    setIsImproving(true);
    setError(null);

    try {
      const result = await improveAnswer(question, answer);
      if (result.success) {
        setImprovedAnswer(result.improvedAnswer);
      } else {
        setError(result.message || 'Échec de l\'amélioration');
      }
    } catch (err) {
      setError(err.message || 'Une erreur est survenue lors de l\'amélioration');
    } finally {
      setIsImproving(false);
    }
  };

  const handleCopy = async () => {
    if (improvedAnswer) {
      try {
        await navigator.clipboard.writeText(improvedAnswer);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (err) {
        console.error('Failed to copy:', err);
      }
    }
  };

  const getVerdictColor = (verdict) => {
    const colors = {
      excellent: '#10b981',
      good: '#3b82f6',
      acceptable: '#f59e0b',
      poor: '#ef4444',
      unacceptable: '#dc2626'
    };
    return colors[verdict?.toLowerCase()] || '#6b7280';
  };

  const getVerdictLabel = (verdict) => {
    const labels = {
      excellent: 'Excellent',
      good: 'Bien',
      acceptable: 'Acceptable',
      poor: 'Faible',
      unacceptable: 'Inacceptable'
    };
    return labels[verdict?.toLowerCase()] || verdict;
  };

  return (
    <div className="answer-analyzer">
      <div className="analyzer-header">
        <h2>Analyseur de Réponses</h2>
        <p>Analysez et améliorez vos réponses aux questions d'entretien</p>
      </div>

      <div className="analyzer-form">
        <div className="form-group">
          <label htmlFor="question">Question d'entretien</label>
          <textarea
            id="question"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ex: Parlez-moi de votre expérience en développement web..."
            rows="3"
            className="question-input"
          />
        </div>

        <div className="form-group">
          <label htmlFor="answer">
            Votre réponse
            <span className="word-count">{wordCount} mot{wordCount !== 1 ? 's' : ''}</span>
          </label>
          <textarea
            id="answer"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Saisissez votre réponse ici..."
            rows="8"
            className="answer-input"
          />
        </div>

        {error && (
          <div className="error-message">
            <AlertTriangle size={20} />
            <span>{error}</span>
          </div>
        )}

        <button
          onClick={handleAnalyze}
          disabled={isAnalyzing || !question.trim() || !answer.trim()}
          className="analyze-button"
        >
          {isAnalyzing ? (
            <>
              <div className="spinner"></div>
              Analyse en cours...
            </>
          ) : (
            <>
              <TrendingUp size={20} />
              Analyser ma réponse
            </>
          )}
        </button>
      </div>

      {analysis && (
        <div className="analysis-results fade-in">
          {/* Overall Score */}
          <div className="score-section">
            <h3>Score Global</h3>
            <div className="score-display">
              <div className="score-number">{analysis.score?.overall || 0}/100</div>
              <div className="score-bar-container">
                <div
                  className="score-bar"
                  style={{
                    width: `${analysis.score?.overall || 0}%`,
                    backgroundColor: getVerdictColor(analysis.verdict)
                  }}
                ></div>
              </div>
              <div
                className="verdict-badge"
                style={{ backgroundColor: getVerdictColor(analysis.verdict) }}
              >
                {getVerdictLabel(analysis.verdict)}
              </div>
            </div>

            {/* Detailed Scores */}
            <div className="detailed-scores">
              {analysis.score?.relevance !== undefined && (
                <div className="score-item">
                  <span>Pertinence</span>
                  <span className="score-value">{analysis.score.relevance}/100</span>
                </div>
              )}
              {analysis.score?.completeness !== undefined && (
                <div className="score-item">
                  <span>Complétude</span>
                  <span className="score-value">{analysis.score.completeness}/100</span>
                </div>
              )}
              {analysis.score?.clarity !== undefined && (
                <div className="score-item">
                  <span>Clarté</span>
                  <span className="score-value">{analysis.score.clarity}/100</span>
                </div>
              )}
              {analysis.score?.technicalAccuracy !== undefined && (
                <div className="score-item">
                  <span>Précision technique</span>
                  <span className="score-value">{analysis.score.technicalAccuracy}/100</span>
                </div>
              )}
              {analysis.score?.communication !== undefined && (
                <div className="score-item">
                  <span>Communication</span>
                  <span className="score-value">{analysis.score.communication}/100</span>
                </div>
              )}
            </div>
          </div>

          {/* Red Flags */}
          {analysis.redFlags && analysis.redFlags.length > 0 && (
            <div className="red-flags-section slide-in">
              <h3>
                <AlertTriangle size={20} />
                Signaux d'alerte
              </h3>
              <ul className="red-flags-list">
                {analysis.redFlags.map((flag, index) => (
                  <li key={index} className="red-flag-item">
                    <XCircle size={16} />
                    {flag}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Strengths */}
          {analysis.strengths && analysis.strengths.length > 0 && (
            <div className="strengths-section slide-in">
              <h3>
                <CheckCircle size={20} />
                Points forts
              </h3>
              <ul className="strengths-list">
                {analysis.strengths.map((strength, index) => (
                  <li key={index} className="strength-item">
                    <CheckCircle size={16} />
                    {strength}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Weaknesses */}
          {analysis.weaknesses && analysis.weaknesses.length > 0 && (
            <div className="weaknesses-section slide-in">
              <h3>
                <XCircle size={20} />
                Points faibles
              </h3>
              <ul className="weaknesses-list">
                {analysis.weaknesses.map((weakness, index) => (
                  <li key={index} className="weakness-item">
                    <XCircle size={16} />
                    {weakness}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Recommendations */}
          {analysis.recommendations && analysis.recommendations.length > 0 && (
            <div className="recommendations-section slide-in">
              <h3>
                <Lightbulb size={20} />
                Recommandations
              </h3>
              <ul className="recommendations-list">
                {analysis.recommendations.map((recommendation, index) => (
                  <li key={index} className="recommendation-item">
                    <Lightbulb size={16} />
                    {recommendation}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Improve Button */}
          <button
            onClick={handleImprove}
            disabled={isImproving}
            className="improve-button"
          >
            {isImproving ? (
              <>
                <div className="spinner"></div>
                Amélioration en cours...
              </>
            ) : (
              <>
                <TrendingUp size={20} />
                Améliorer ma réponse
              </>
            )}
          </button>
        </div>
      )}

      {/* Improved Answer */}
      {improvedAnswer && (
        <div className="improved-answer-section fade-in">
          <div className="improved-header">
            <h3>Réponse Améliorée</h3>
            <button
              onClick={handleCopy}
              className="copy-button"
              title="Copier la réponse"
            >
              {copied ? <Check size={18} /> : <Copy size={18} />}
              {copied ? 'Copié!' : 'Copier'}
            </button>
          </div>
          <div className="improved-answer-content">
            {improvedAnswer}
          </div>
        </div>
      )}
    </div>
  );
};

export default AnswerAnalyzer;
