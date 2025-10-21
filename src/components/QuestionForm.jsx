import React, { useState } from 'react';
import './QuestionForm.css';

const QuestionForm = ({ onSubmit, isLoading }) => {
  const [jobTitle, setJobTitle] = useState('');
  const [language, setLanguage] = useState('en');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (jobTitle.trim()) {
      onSubmit(jobTitle.trim(), language);
    }
  };

  return (
    <form className="question-form" onSubmit={handleSubmit}>
      <div className="form-group">
        <input
          type="text"
          value={jobTitle}
          onChange={(e) => setJobTitle(e.target.value)}
          placeholder="Enter a job title, e.g. Frontend Developer"
          className="job-title-input"
          disabled={isLoading}
        />
      </div>
      <div className="form-group language-selector-group">
        <label htmlFor="language-select" className="language-label">
          Language:
        </label>
        <select
          id="language-select"
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="language-select"
          disabled={isLoading}
        >
          <option value="en">🇬🇧 English</option>
          <option value="fr">🇫🇷 Français</option>
        </select>
      </div>
      <button 
        type="submit" 
        className="generate-button"
        disabled={isLoading || !jobTitle.trim()}
      >
        {isLoading ? (
          <div className="loading-spinner">
            <div className="spinner"></div>
            Generating...
          </div>
        ) : (
          'Generate Questions'
        )}
      </button>
    </form>
  );
};

export default QuestionForm;



