import React from 'react';
import './Pages.css';
import { Link } from 'react-router-dom';

const NotFound = () => {
  return (
    <div className="page-container">
      <div className="page-card" style={{ textAlign: 'center' }}>
        <h2 className="page-title">Page Not Found</h2>
        <p className="page-text">The page you are looking for doesn't exist or has been moved.</p>
        <Link to="/" className="submit-button" style={{ textDecoration: 'none', display: 'inline-block' }}>Back to Home</Link>
      </div>
    </div>
  );
};

export default NotFound;
