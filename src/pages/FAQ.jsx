import React from 'react';
import './Pages.css';

const faqs = [
  { q: 'How does InterviewPrep AI work?', a: 'Enter a job title on the Home page. We send it to your backend AI, then parse and display questions with guidance.' },
  { q: 'Can I customize the backend URL?', a: 'Yes. Update API_BASE_URL in src/services/api.js.' },
  { q: 'Why do I see one big card sometimes?', a: 'AI replies vary. Our parser supports multiple formats, but if your model uses a unique format, we can tune the rules.' },
];

const FAQ = () => {
  return (
    <div className="page-container">
      <div className="page-card">
        <h2 className="page-title">FAQ</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {faqs.map((item, idx) => (
            <div key={idx} className="feature-item" style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              <strong>{item.q}</strong>
              <span style={{ color: '#374151' }}>{item.a}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FAQ;
