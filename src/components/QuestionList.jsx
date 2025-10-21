import React, { useState } from 'react';
import { Eye, EyeOff, TrendingUp, CheckCircle, XCircle, AlertTriangle, Lightbulb, Copy, Check, Volume2, VolumeX } from 'lucide-react';
import { analyzeAnswer, improveAnswer } from '../services/answerAnalysisApi';
import useTextToSpeech from '../hooks/useTextToSpeech';
import './QuestionList.css';

const QuestionList = ({ response, error }) => {
  const [questionStates, setQuestionStates] = useState({});
  const [currentSpeakingId, setCurrentSpeakingId] = useState(null);
  const { speak, stop, isSpeaking, isSupported } = useTextToSpeech();

  const toggleAnswer = (questionId) => {
    setQuestionStates(prev => ({
      ...prev,
      [questionId]: {
        ...prev[questionId],
        showAnswer: !prev[questionId]?.showAnswer
      }
    }));
  };

  const handleUserAnswerChange = (questionId, value) => {
    setQuestionStates(prev => ({
      ...prev,
      [questionId]: {
        ...prev[questionId],
        userAnswer: value
      }
    }));
  };

  const handleAnalyze = async (questionId, questionText) => {
    const userAnswer = questionStates[questionId]?.userAnswer;
    if (!userAnswer?.trim()) return;

    setQuestionStates(prev => ({
      ...prev,
      [questionId]: {
        ...prev[questionId],
        isAnalyzing: true,
        analysisError: null
      }
    }));

    try {
      const result = await analyzeAnswer(questionText, userAnswer);
      if (result.success) {
        setQuestionStates(prev => ({
          ...prev,
          [questionId]: {
            ...prev[questionId],
            analysis: result.analysis,
            isAnalyzing: false
          }
        }));
      } else {
        setQuestionStates(prev => ({
          ...prev,
          [questionId]: {
            ...prev[questionId],
            analysisError: result.message || 'Échec de l\'analyse',
            isAnalyzing: false
          }
        }));
      }
    } catch (err) {
      setQuestionStates(prev => ({
        ...prev,
        [questionId]: {
          ...prev[questionId],
          analysisError: err.message || 'Une erreur est survenue',
          isAnalyzing: false
        }
      }));
    }
  };

  const handleImprove = async (questionId, questionText) => {
    const userAnswer = questionStates[questionId]?.userAnswer;
    if (!userAnswer?.trim()) return;

    setQuestionStates(prev => ({
      ...prev,
      [questionId]: {
        ...prev[questionId],
        isImproving: true
      }
    }));

    try {
      const result = await improveAnswer(questionText, userAnswer);
      if (result.success) {
        setQuestionStates(prev => ({
          ...prev,
          [questionId]: {
            ...prev[questionId],
            improvedAnswer: result.improvedAnswer,
            isImproving: false
          }
        }));
      }
    } catch (err) {
      setQuestionStates(prev => ({
        ...prev,
        [questionId]: {
          ...prev[questionId],
          isImproving: false
        }
      }));
    }
  };

  const handleCopy = async (questionId, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setQuestionStates(prev => ({
        ...prev,
        [questionId]: {
          ...prev[questionId],
          copied: true
        }
      }));
      setTimeout(() => {
        setQuestionStates(prev => ({
          ...prev,
          [questionId]: {
            ...prev[questionId],
            copied: false
          }
        }));
      }, 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleSpeak = (questionId, questionText) => {
    if (currentSpeakingId === questionId && isSpeaking) {
      // Stop if already speaking this question
      stop();
      setCurrentSpeakingId(null);
    } else {
      // Get language from response if available
      const language = response?.language || 'en';
      // Speak the question
      speak(questionText, language);
      setCurrentSpeakingId(questionId);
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

  const wordCount = (text) => {
    return text?.trim().split(/\s+/).filter(word => word.length > 0).length || 0;
  };

  // Calculate overall statistics
  const calculateStats = () => {
    const analyzedQuestions = Object.entries(questionStates).filter(
      ([_, state]) => state.analysis
    );

    if (analyzedQuestions.length === 0) {
      return null;
    }

    const totalScore = analyzedQuestions.reduce(
      (sum, [_, state]) => sum + (state.analysis.score?.overall || 0),
      0
    );
    const averageScore = Math.round(totalScore / analyzedQuestions.length);

    const verdictCounts = {
      excellent: 0,
      good: 0,
      acceptable: 0,
      poor: 0,
      unacceptable: 0
    };

    analyzedQuestions.forEach(([_, state]) => {
      const verdict = state.analysis.verdict?.toLowerCase();
      if (verdictCounts.hasOwnProperty(verdict)) {
        verdictCounts[verdict]++;
      }
    });

    const totalRedFlags = analyzedQuestions.reduce(
      (sum, [_, state]) => sum + (state.analysis.redFlags?.length || 0),
      0
    );

    const totalStrengths = analyzedQuestions.reduce(
      (sum, [_, state]) => sum + (state.analysis.strengths?.length || 0),
      0
    );

    const totalWeaknesses = analyzedQuestions.reduce(
      (sum, [_, state]) => sum + (state.analysis.weaknesses?.length || 0),
      0
    );

    return {
      totalAnalyzed: analyzedQuestions.length,
      averageScore,
      verdictCounts,
      totalRedFlags,
      totalStrengths,
      totalWeaknesses,
      analyzedQuestions
    };
  };

  const stats = calculateStats();

  if (error) {
    return (
      <div className="error-container">
        <div className="error-message">
          <h3>❌ Error</h3>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  if (!response) {
    return null;
  }

  // Parse markdown-like content from response.reply
  const parseMarkdownContent = (content) => {
    if (!content) return null;

    const lines = content.split('\n');
    const allQuestions = [];
    let currentQuestion = null;
    let questionCounter = 0;
    let currentSection = 'General';

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      
      // Section headers - update current section for upcoming questions
      if (line.startsWith('## ')) {
        currentSection = line.substring(3).trim() || 'General';
        continue;
      }

      // Detect question starts in multiple formats
      const isHashQ = /^###\s+Q\d+[\.:)]?\s*/.test(line); // ### Q1. or ### Q1:
      const isPlainQ = /^Q\d+[\.:)]\s+/.test(line);       // Q1. or Q1)
      const isNumbered = /^\d+\)\s+|^\d+\.\s+/.test(line); // 1) or 1.
      const isQuestionKeyword = /^(Question\s*\d*[:.)-]|^\*\*?Question:?\*\*?)/i.test(line);

      if (isHashQ || isPlainQ || isNumbered || isQuestionKeyword) {
        // Save previous question if exists
        if (currentQuestion) {
          allQuestions.push(currentQuestion);
        }
        
        questionCounter++;
        // Normalize the question text
        let questionText = line
          .replace(/^###\s+/, '')
          .replace(/^Q\d+[\.:)]\s*/, '')
          .replace(/^\d+\)\s+|^\d+\.\s+/, '')
          .replace(/^\**Question\s*\d*[:.)-]?\**\s*/i, '')
          .replace(/\*\*/g, '')
          .trim();
        
        currentQuestion = {
          id: questionCounter,
          text: questionText,
          answer: '',
          code: null,
          section: currentSection
        };
        continue;
      }

      // Answer starts: lines starting with Answer: or - Answer:
      if (currentQuestion && /^(?:-\s*)?Answer\s*[:\-]/i.test(line)) {
        const text = line.replace(/^(?:-\s*)?Answer\s*[:\-]\s*/i, '').trim();
        if (text) currentQuestion.answer = text;
        continue;
      }

      // Regular text lines that aren't empty - treat as answer content (until next question)
      if (line && currentQuestion && !line.startsWith('```') && !line.startsWith('###')) {
        if (currentQuestion.answer) {
          currentQuestion.answer += ' ' + line;
        } else {
          currentQuestion.answer = line;
        }
        continue;
      }

      // Code blocks
      if (line.startsWith('```')) {
        if (currentQuestion) {
          const language = line.substring(3);
          let codeContent = '';
          i++; // Move to next line
          while (i < lines.length && !lines[i].trim().startsWith('```')) {
            codeContent += lines[i] + '\n';
            i++;
          }
          currentQuestion.code = {
            language: language,
            content: codeContent.trim()
          };
        }
        continue;
      }
    }

    // Add the last question
    if (currentQuestion) {
      allQuestions.push(currentQuestion);
    }

    return allQuestions;
  };

  // Handle different response formats
  if (response.reply) {
    const parsedQuestions = parseMarkdownContent(response.reply);
    
    console.log('Parsed questions:', parsedQuestions);
    console.log('Response reply:', response.reply);
    
    if (parsedQuestions && parsedQuestions.length > 0) {
      return (
        <div className="interview-questions fullpage">
          <h2 className="questions-title">Generated Interview Questions</h2>
          <div className="questions-container-with-sidebar">
            {/* Summary Sidebar */}
            {stats && (
              <div className="summary-sidebar">
                <div className="sidebar-header">
                  <h3>📊 Résumé Global</h3>
                </div>
                
                <div className="sidebar-stat-card">
                  <div className="stat-label">Questions Analysées</div>
                  <div className="stat-value-large">{stats.totalAnalyzed}</div>
                </div>

                <div className="sidebar-stat-card highlight">
                  <div className="stat-label">Score Moyen</div>
                  <div className="stat-value-large">{stats.averageScore}/100</div>
                  <div className="stat-bar">
                    <div 
                      className="stat-bar-fill"
                      style={{
                        width: `${stats.averageScore}%`,
                        backgroundColor: getVerdictColor(
                          stats.averageScore >= 80 ? 'excellent' :
                          stats.averageScore >= 70 ? 'good' :
                          stats.averageScore >= 60 ? 'acceptable' :
                          stats.averageScore >= 50 ? 'poor' : 'unacceptable'
                        )
                      }}
                    ></div>
                  </div>
                </div>

                <div className="sidebar-section">
                  <h4>Verdicts</h4>
                  {stats.verdictCounts.excellent > 0 && (
                    <div className="verdict-stat">
                      <span className="verdict-dot excellent"></span>
                      <span>Excellent: {stats.verdictCounts.excellent}</span>
                    </div>
                  )}
                  {stats.verdictCounts.good > 0 && (
                    <div className="verdict-stat">
                      <span className="verdict-dot good"></span>
                      <span>Bien: {stats.verdictCounts.good}</span>
                    </div>
                  )}
                  {stats.verdictCounts.acceptable > 0 && (
                    <div className="verdict-stat">
                      <span className="verdict-dot acceptable"></span>
                      <span>Acceptable: {stats.verdictCounts.acceptable}</span>
                    </div>
                  )}
                  {stats.verdictCounts.poor > 0 && (
                    <div className="verdict-stat">
                      <span className="verdict-dot poor"></span>
                      <span>Faible: {stats.verdictCounts.poor}</span>
                    </div>
                  )}
                  {stats.verdictCounts.unacceptable > 0 && (
                    <div className="verdict-stat">
                      <span className="verdict-dot unacceptable"></span>
                      <span>Inacceptable: {stats.verdictCounts.unacceptable}</span>
                    </div>
                  )}
                </div>

                <div className="sidebar-section">
                  <h4>Détails</h4>
                  <div className="detail-stat">
                    <CheckCircle size={16} className="icon-green" />
                    <span>{stats.totalStrengths} Points forts</span>
                  </div>
                  <div className="detail-stat">
                    <XCircle size={16} className="icon-red" />
                    <span>{stats.totalWeaknesses} Points faibles</span>
                  </div>
                  {stats.totalRedFlags > 0 && (
                    <div className="detail-stat">
                      <AlertTriangle size={16} className="icon-orange" />
                      <span>{stats.totalRedFlags} Signaux d'alerte</span>
                    </div>
                  )}
                </div>

                <div className="sidebar-section">
                  <h4>Par Question</h4>
                  <div className="question-scores-list">
                    {stats.analyzedQuestions.map(([questionId, state], idx) => (
                      <div key={questionId} className="question-score-item">
                        <span className="q-number">Q{questionId.replace('item-', '')}</span>
                        <div className="q-score-mini">
                          <div 
                            className="q-score-bar-mini"
                            style={{
                              width: `${state.analysis.score?.overall || 0}%`,
                              backgroundColor: getVerdictColor(state.analysis.verdict)
                            }}
                          ></div>
                        </div>
                        <span className="q-score-value">{state.analysis.score?.overall || 0}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div className="questions-plain">
            {parsedQuestions.map((question) => (
              <section key={question.id} className="question-block">
                <div className="question-header">
                  <span className="question-number">Q{question.id}</span>
                  <div className="question-content">
                    <span className="question-section">{question.section}</span>
                    <h4 className="question-text">{question.text}</h4>
                  </div>
                  {isSupported && (
                    <button
                      onClick={() => handleSpeak(question.id, question.text)}
                      className="speak-btn"
                      title={currentSpeakingId === question.id && isSpeaking ? "Stop speaking" : "Listen to question"}
                    >
                      {currentSpeakingId === question.id && isSpeaking ? (
                        <VolumeX size={20} />
                      ) : (
                        <Volume2 size={20} />
                      )}
                    </button>
                  )}
                </div>

                {/* User Answer Input */}
                <div className="user-answer-section">
                  <div className="user-answer-header">
                    <label>Votre réponse</label>
                    <span className="word-count-badge">
                      {wordCount(questionStates[question.id]?.userAnswer)} mots
                    </span>
                  </div>
                  <textarea
                    value={questionStates[question.id]?.userAnswer || ''}
                    onChange={(e) => handleUserAnswerChange(question.id, e.target.value)}
                    placeholder="Écrivez votre réponse ici..."
                    rows="4"
                    className="user-answer-input"
                  />
                  <div className="answer-actions">
                    <button
                      onClick={() => handleAnalyze(question.id, question.text)}
                      disabled={!questionStates[question.id]?.userAnswer?.trim() || questionStates[question.id]?.isAnalyzing}
                      className="analyze-btn"
                    >
                      {questionStates[question.id]?.isAnalyzing ? (
                        <>
                          <div className="btn-spinner"></div>
                          Analyse...
                        </>
                      ) : (
                        <>
                          <TrendingUp size={16} />
                          Analyser ma réponse
                        </>
                      )}
                    </button>
                    {question.answer && (
                      <button
                        onClick={() => toggleAnswer(question.id)}
                        className="toggle-answer-btn"
                      >
                        {questionStates[question.id]?.showAnswer ? (
                          <>
                            <EyeOff size={16} />
                            Masquer la réponse
                          </>
                        ) : (
                          <>
                            <Eye size={16} />
                            Voir la réponse
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>

                {/* Analysis Error */}
                {questionStates[question.id]?.analysisError && (
                  <div className="inline-error">
                    <AlertTriangle size={16} />
                    {questionStates[question.id].analysisError}
                  </div>
                )}

                {/* Analysis Results */}
                {questionStates[question.id]?.analysis && (
                  <div className="inline-analysis">
                    <div className="analysis-score">
                      <div className="score-display-inline">
                        <span className="score-number-inline">
                          {questionStates[question.id].analysis.score?.overall || 0}/100
                        </span>
                        <div className="score-bar-inline">
                          <div
                            className="score-fill-inline"
                            style={{
                              width: `${questionStates[question.id].analysis.score?.overall || 0}%`,
                              backgroundColor: getVerdictColor(questionStates[question.id].analysis.verdict)
                            }}
                          ></div>
                        </div>
                        <span
                          className="verdict-badge-inline"
                          style={{ backgroundColor: getVerdictColor(questionStates[question.id].analysis.verdict) }}
                        >
                          {getVerdictLabel(questionStates[question.id].analysis.verdict)}
                        </span>
                      </div>
                    </div>

                    {questionStates[question.id].analysis.redFlags?.length > 0 && (
                      <div className="analysis-section red-flags">
                        <h6><AlertTriangle size={14} /> Signaux d'alerte</h6>
                        <ul>
                          {questionStates[question.id].analysis.redFlags.map((flag, idx) => (
                            <li key={idx}><XCircle size={12} /> {flag}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {questionStates[question.id].analysis.strengths?.length > 0 && (
                      <div className="analysis-section strengths">
                        <h6><CheckCircle size={14} /> Points forts</h6>
                        <ul>
                          {questionStates[question.id].analysis.strengths.map((strength, idx) => (
                            <li key={idx}><CheckCircle size={12} /> {strength}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {questionStates[question.id].analysis.weaknesses?.length > 0 && (
                      <div className="analysis-section weaknesses">
                        <h6><XCircle size={14} /> Points faibles</h6>
                        <ul>
                          {questionStates[question.id].analysis.weaknesses.map((weakness, idx) => (
                            <li key={idx}><XCircle size={12} /> {weakness}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {questionStates[question.id].analysis.recommendations?.length > 0 && (
                      <div className="analysis-section recommendations">
                        <h6><Lightbulb size={14} /> Recommandations</h6>
                        <ul>
                          {questionStates[question.id].analysis.recommendations.map((rec, idx) => (
                            <li key={idx}><Lightbulb size={12} /> {rec}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <button
                      onClick={() => handleImprove(question.id, question.text)}
                      disabled={questionStates[question.id]?.isImproving}
                      className="improve-btn-inline"
                    >
                      {questionStates[question.id]?.isImproving ? (
                        <>
                          <div className="btn-spinner"></div>
                          Amélioration...
                        </>
                      ) : (
                        <>
                          <TrendingUp size={16} />
                          Améliorer ma réponse
                        </>
                      )}
                    </button>
                  </div>
                )}

                {/* Improved Answer */}
                {questionStates[question.id]?.improvedAnswer && (
                  <div className="improved-answer-inline">
                    <div className="improved-header-inline">
                      <h6>Réponse Améliorée</h6>
                      <button
                        onClick={() => handleCopy(question.id, questionStates[question.id].improvedAnswer)}
                        className="copy-btn-inline"
                      >
                        {questionStates[question.id]?.copied ? <Check size={14} /> : <Copy size={14} />}
                        {questionStates[question.id]?.copied ? 'Copié!' : 'Copier'}
                      </button>
                    </div>
                    <div className="improved-text">
                      {questionStates[question.id].improvedAnswer}
                    </div>
                  </div>
                )}

                {/* Real Answer (Show/Hide) */}
                {question.answer && questionStates[question.id]?.showAnswer && (
                  <div className="answer-section">
                    <h5 className="answer-label">Réponse Modèle:</h5>
                    <p className="answer-text">{question.answer}</p>
                  </div>
                )}
                {question.code && questionStates[question.id]?.showAnswer && (
                  <div className="code-section">
                    <h5 className="code-label">Code Example:</h5>
                    <div className="code-block">
                      <div className="code-header">
                        <span className="code-language">{question.code.language}</span>
                      </div>
                      <pre className="code-content">
                        <code>{question.code.content}</code>
                      </pre>
                    </div>
                  </div>
                )}
              </section>
            ))}
            </div>
          </div>
        </div>
      );
    }

    // Fallback to simple text display with debug info
    return (
      <div className="response-container">
        <h2 className="response-title">AI Response (Debug Mode)</h2>
        <div className="response-card">
          <p><strong>Parsed Questions Count:</strong> {parsedQuestions ? parsedQuestions.length : 0}</p>
          <p><strong>Raw Response:</strong></p>
          <pre className="response-text">{response.reply}</pre>
        </div>
      </div>
    );
  }

  if (response.items && Array.isArray(response.items)) {
    // Backend returns { "items": [...] }
    return (
      <div className="question-list fullpage">
        <h2 className="questions-title">Generated Interview Questions</h2>
        <div className="questions-container-with-sidebar">
          {/* Summary Sidebar */}
          {stats && (
            <div className="summary-sidebar">
              <div className="sidebar-header">
                <h3>📊 Résumé Global</h3>
              </div>
              
              <div className="sidebar-stat-card">
                <div className="stat-label">Questions Analysées</div>
                <div className="stat-value-large">{stats.totalAnalyzed}</div>
              </div>

              <div className="sidebar-stat-card highlight">
                <div className="stat-label">Score Moyen</div>
                <div className="stat-value-large">{stats.averageScore}/100</div>
                <div className="stat-bar">
                  <div 
                    className="stat-bar-fill"
                    style={{
                      width: `${stats.averageScore}%`,
                      backgroundColor: getVerdictColor(
                        stats.averageScore >= 80 ? 'excellent' :
                        stats.averageScore >= 70 ? 'good' :
                        stats.averageScore >= 60 ? 'acceptable' :
                        stats.averageScore >= 50 ? 'poor' : 'unacceptable'
                      )
                    }}
                  ></div>
                </div>
              </div>

              <div className="sidebar-section">
                <h4>Verdicts</h4>
                {stats.verdictCounts.excellent > 0 && (
                  <div className="verdict-stat">
                    <span className="verdict-dot excellent"></span>
                    <span>Excellent: {stats.verdictCounts.excellent}</span>
                  </div>
                )}
                {stats.verdictCounts.good > 0 && (
                  <div className="verdict-stat">
                    <span className="verdict-dot good"></span>
                    <span>Bien: {stats.verdictCounts.good}</span>
                  </div>
                )}
                {stats.verdictCounts.acceptable > 0 && (
                  <div className="verdict-stat">
                    <span className="verdict-dot acceptable"></span>
                    <span>Acceptable: {stats.verdictCounts.acceptable}</span>
                  </div>
                )}
                {stats.verdictCounts.poor > 0 && (
                  <div className="verdict-stat">
                    <span className="verdict-dot poor"></span>
                    <span>Faible: {stats.verdictCounts.poor}</span>
                  </div>
                )}
                {stats.verdictCounts.unacceptable > 0 && (
                  <div className="verdict-stat">
                    <span className="verdict-dot unacceptable"></span>
                    <span>Inacceptable: {stats.verdictCounts.unacceptable}</span>
                  </div>
                )}
              </div>

              <div className="sidebar-section">
                <h4>Détails</h4>
                <div className="detail-stat">
                  <CheckCircle size={16} className="icon-green" />
                  <span>{stats.totalStrengths} Points forts</span>
                </div>
                <div className="detail-stat">
                  <XCircle size={16} className="icon-red" />
                  <span>{stats.totalWeaknesses} Points faibles</span>
                </div>
                {stats.totalRedFlags > 0 && (
                  <div className="detail-stat">
                    <AlertTriangle size={16} className="icon-orange" />
                    <span>{stats.totalRedFlags} Signaux d'alerte</span>
                  </div>
                )}
              </div>

              <div className="sidebar-section">
                <h4>Par Question</h4>
                <div className="question-scores-list">
                  {stats.analyzedQuestions.map(([questionId, state], idx) => (
                    <div key={questionId} className="question-score-item">
                      <span className="q-number">Q{questionId.replace('item-', '')}</span>
                      <div className="q-score-mini">
                        <div 
                          className="q-score-bar-mini"
                          style={{
                            width: `${state.analysis.score?.overall || 0}%`,
                            backgroundColor: getVerdictColor(state.analysis.verdict)
                          }}
                        ></div>
                      </div>
                      <span className="q-score-value">{state.analysis.score?.overall || 0}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="questions-plain">
          {response.items.map((item, index) => {
            const questionId = `item-${index}`;
            return (
              <section key={index} className="question-block">
                <div className="question-header">
                  <span className="question-number">Q{index + 1}</span>
                  <div className="question-content">
                    {item.type && <span className="question-section">{item.type}</span>}
                    <h3 className="question-text">{item.question}</h3>
                  </div>
                  {isSupported && (
                    <button
                      onClick={() => handleSpeak(questionId, item.question)}
                      className="speak-btn"
                      title={currentSpeakingId === questionId && isSpeaking ? "Stop speaking" : "Listen to question"}
                    >
                      {currentSpeakingId === questionId && isSpeaking ? (
                        <VolumeX size={20} />
                      ) : (
                        <Volume2 size={20} />
                      )}
                    </button>
                  )}
                </div>

                {/* User Answer Input */}
                <div className="user-answer-section">
                  <div className="user-answer-header">
                    <label>Votre réponse</label>
                    <span className="word-count-badge">
                      {wordCount(questionStates[questionId]?.userAnswer)} mots
                    </span>
                  </div>
                  <textarea
                    value={questionStates[questionId]?.userAnswer || ''}
                    onChange={(e) => handleUserAnswerChange(questionId, e.target.value)}
                    placeholder="Écrivez votre réponse ici..."
                    rows="4"
                    className="user-answer-input"
                  />
                  <div className="answer-actions">
                    <button
                      onClick={() => handleAnalyze(questionId, item.question)}
                      disabled={!questionStates[questionId]?.userAnswer?.trim() || questionStates[questionId]?.isAnalyzing}
                      className="analyze-btn"
                    >
                      {questionStates[questionId]?.isAnalyzing ? (
                        <>
                          <div className="btn-spinner"></div>
                          Analyse...
                        </>
                      ) : (
                        <>
                          <TrendingUp size={16} />
                          Analyser ma réponse
                        </>
                      )}
                    </button>
                    {item.answer && (
                      <button
                        onClick={() => toggleAnswer(questionId)}
                        className="toggle-answer-btn"
                      >
                        {questionStates[questionId]?.showAnswer ? (
                          <>
                            <EyeOff size={16} />
                            Masquer la réponse
                          </>
                        ) : (
                          <>
                            <Eye size={16} />
                            Voir la réponse
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>

                {/* Analysis Error */}
                {questionStates[questionId]?.analysisError && (
                  <div className="inline-error">
                    <AlertTriangle size={16} />
                    {questionStates[questionId].analysisError}
                  </div>
                )}

                {/* Analysis Results */}
                {questionStates[questionId]?.analysis && (
                  <div className="inline-analysis">
                    <div className="analysis-score">
                      <div className="score-display-inline">
                        <span className="score-number-inline">
                          {questionStates[questionId].analysis.score?.overall || 0}/100
                        </span>
                        <div className="score-bar-inline">
                          <div
                            className="score-fill-inline"
                            style={{
                              width: `${questionStates[questionId].analysis.score?.overall || 0}%`,
                              backgroundColor: getVerdictColor(questionStates[questionId].analysis.verdict)
                            }}
                          ></div>
                        </div>
                        <span
                          className="verdict-badge-inline"
                          style={{ backgroundColor: getVerdictColor(questionStates[questionId].analysis.verdict) }}
                        >
                          {getVerdictLabel(questionStates[questionId].analysis.verdict)}
                        </span>
                      </div>
                    </div>

                    {questionStates[questionId].analysis.redFlags?.length > 0 && (
                      <div className="analysis-section red-flags">
                        <h6><AlertTriangle size={14} /> Signaux d'alerte</h6>
                        <ul>
                          {questionStates[questionId].analysis.redFlags.map((flag, idx) => (
                            <li key={idx}><XCircle size={12} /> {flag}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {questionStates[questionId].analysis.strengths?.length > 0 && (
                      <div className="analysis-section strengths">
                        <h6><CheckCircle size={14} /> Points forts</h6>
                        <ul>
                          {questionStates[questionId].analysis.strengths.map((strength, idx) => (
                            <li key={idx}><CheckCircle size={12} /> {strength}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {questionStates[questionId].analysis.weaknesses?.length > 0 && (
                      <div className="analysis-section weaknesses">
                        <h6><XCircle size={14} /> Points faibles</h6>
                        <ul>
                          {questionStates[questionId].analysis.weaknesses.map((weakness, idx) => (
                            <li key={idx}><XCircle size={12} /> {weakness}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {questionStates[questionId].analysis.recommendations?.length > 0 && (
                      <div className="analysis-section recommendations">
                        <h6><Lightbulb size={14} /> Recommandations</h6>
                        <ul>
                          {questionStates[questionId].analysis.recommendations.map((rec, idx) => (
                            <li key={idx}><Lightbulb size={12} /> {rec}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <button
                      onClick={() => handleImprove(questionId, item.question)}
                      disabled={questionStates[questionId]?.isImproving}
                      className="improve-btn-inline"
                    >
                      {questionStates[questionId]?.isImproving ? (
                        <>
                          <div className="btn-spinner"></div>
                          Amélioration...
                        </>
                      ) : (
                        <>
                          <TrendingUp size={16} />
                          Améliorer ma réponse
                        </>
                      )}
                    </button>
                  </div>
                )}

                {/* Improved Answer */}
                {questionStates[questionId]?.improvedAnswer && (
                  <div className="improved-answer-inline">
                    <div className="improved-header-inline">
                      <h6>Réponse Améliorée</h6>
                      <button
                        onClick={() => handleCopy(questionId, questionStates[questionId].improvedAnswer)}
                        className="copy-btn-inline"
                      >
                        {questionStates[questionId]?.copied ? <Check size={14} /> : <Copy size={14} />}
                        {questionStates[questionId]?.copied ? 'Copié!' : 'Copier'}
                      </button>
                    </div>
                    <div className="improved-text">
                      {questionStates[questionId].improvedAnswer}
                    </div>
                  </div>
                )}

                {/* Real Answer (Show/Hide) */}
                {item.answer && questionStates[questionId]?.showAnswer && (
                  <div className="answer-section">
                    <h4 className="answer-label">Réponse Modèle:</h4>
                    <p className="answer-text">{item.answer}</p>
                  </div>
                )}
                {item.codeExample && questionStates[questionId]?.showAnswer && (
                  <div className="code-section">
                    <h5 className="code-label">Code Example:</h5>
                    <div className="code-block">
                      {item.language && (
                        <div className="code-header">
                          <span className="code-language">{item.language}</span>
                        </div>
                      )}
                      <pre className="code-content"><code>{item.codeExample}</code></pre>
                    </div>
                  </div>
                )}
              </section>
            );
          })}
          </div>
        </div>
      </div>
    );
  }

  // Fallback for any other response format
  return (
    <div className="response-container">
      <h2 className="response-title">AI Response</h2>
      <div className="response-card">
        <pre className="response-text">{JSON.stringify(response, null, 2)}</pre>
      </div>
    </div>
  );
};

export default QuestionList;

