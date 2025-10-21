import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import './NavBar.css';

const NavBar = () => {
  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          <span className="brand-icon">💼</span>
          <span className="brand-text">InterviewPrep AI</span>
        </Link>
        <div className="nav-links">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>Home</NavLink>
          <NavLink to="/jobs" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>Jobs</NavLink>
          <NavLink to="/answer-analysis" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>Answer Analyzer</NavLink>
          <NavLink to="/features" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>Features</NavLink>
          <NavLink to="/pricing" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>Pricing</NavLink>
          <NavLink to="/faq" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>FAQ</NavLink>
          <NavLink to="/contact" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>Contact</NavLink>
          <NavLink to="/about" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>About</NavLink>
        </div>
        <div className="nav-actions">
          <NavLink to="/signin" className={({ isActive }) => `button ghost ${isActive ? 'active' : ''}`}>Sign In</NavLink>
          <NavLink to="/signup" className="button solid">Sign Up</NavLink>
        </div>
      </div>
    </nav>
  );
};

export default NavBar;
