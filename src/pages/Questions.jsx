import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import QuestionList from '../components/QuestionList';
import { generateQuestions } from '../services/api';
import '../components/QuestionList.css';

const Questions = () => {
  const [searchParams] = useSearchParams();
  const jobTitle = searchParams.get('job') || '';
  const language = searchParams.get('lang') || 'en';

  const [response, setResponse] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const run = async () => {
      if (!jobTitle) return;
      setIsLoading(true);
      setError(null);
      setResponse(null);
      try {
        const data = await generateQuestions(jobTitle, language);
        setResponse(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };
    run();
  }, [jobTitle, language]);

  return (
    <div>
      <header className="app-header">
        <h1 className="app-title">Interview Questions</h1>
        <p className="app-subtitle">{jobTitle ? `For: ${jobTitle}` : 'No job title provided'}</p>
      </header>

      {isLoading && (
        <div className="response-container">
          <div className="response-card">
            <p className="response-text">Generating questions...</p>
          </div>
        </div>
      )}

      {!isLoading && <QuestionList response={response} error={error} />}
    </div>
  );
};

export default Questions;
