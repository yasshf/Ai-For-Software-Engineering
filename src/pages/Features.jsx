import React from 'react';
import './Pages.css';

const Features = () => {
  return (
    <div className="page-container">
      <div className="page-card">
        <h2 className="page-title">Features</h2>
        <p className="page-text">Everything you need to prepare confidently for interviews.</p>
        <div className="features-list">
          <div className="feature-item">🧠 AI-generated, role-specific questions</div>
          <div className="feature-item">📚 Structured sections (General, Technical, Behavioral)</div>
          <div className="feature-item">📝 Answer guidance with talking points</div>
          <div className="feature-item">💻 Optional code samples for technical topics</div>
          <div className="feature-item">⚡ Clean, responsive, fast UI</div>
          <div className="feature-item">🔎 Flexible parsing to handle diverse AI formats</div>
        </div>
      </div>
    </div>
  );
};

export default Features;
