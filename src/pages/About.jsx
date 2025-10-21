import React from 'react';
import './Pages.css';

const About = () => {
  return (
    <div className="page-container">
      <div className="page-card">
        <h2 className="page-title">About InterviewPrep AI</h2>
        <p className="page-text">
          InterviewPrep AI helps you generate personalized interview questions and answer guides for any job title. 
          Enter a role on the Home page to get structured questions by section, enhanced with tips and optional code samples.
        </p>
        <div className="features-list">
          <div className="feature-item">🎯 Tailored questions by job title</div>
          <div className="feature-item">🤖 AI-assisted answer guidance</div>
          <div className="feature-item">💻 Code examples when relevant</div>
          <div className="feature-item">📱 Clean, responsive interface</div>
        </div>
      </div>
    </div>
  );
};

export default About;
