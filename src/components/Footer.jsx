import React from 'react';
import './Footer.css';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <span className="brand-icon">💼</span>
          <span className="brand-text">InterviewPrep AI</span>
        </div>
        <nav className="footer-links">
          <Link to="/features" className="footer-link">Features</Link>
          <Link to="/pricing" className="footer-link">Pricing</Link>
          <Link to="/faq" className="footer-link">FAQ</Link>
          <Link to="/contact" className="footer-link">Contact</Link>
        </nav>
        <div className="footer-copy">© {new Date().getFullYear()} InterviewPrep AI</div>
      </div>
    </footer>
  );
};

export default Footer;
