import React from 'react';
import './Pages.css';

const plans = [
  { name: 'Free', price: '$0', features: ['Generate questions', 'Basic parsing', 'Community support'] },
  { name: 'Pro', price: '$9/mo', features: ['All Free features', 'Advanced parsing', 'Priority support'] },
  { name: 'Team', price: '$29/mo', features: ['All Pro features', 'Team seats (5)', 'Shared libraries'] },
];

const Pricing = () => {
  return (
    <div className="page-container">
      <div className="page-card">
        <h2 className="page-title">Pricing</h2>
        <p className="page-text">Simple plans that grow with you.</p>
        <div className="features-list">
          {plans.map((p) => (
            <div key={p.name} className="feature-item" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong>{p.name}</strong>
                <span>{p.price}</span>
              </div>
              <ul style={{ margin: 0, paddingLeft: '1.25rem' }}>
                {p.features.map((f) => (
                  <li key={f} style={{ lineHeight: 1.6 }}>{f}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Pricing;
