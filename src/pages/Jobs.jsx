import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Jobs.css';
import { searchJobs } from '../services/jobsApi';

const Jobs = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [where, setWhere] = useState('');
  const [country, setCountry] = useState('gb');
  const [jobs, setJobs] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [totalCount, setTotalCount] = useState(0);

  const handleSearch = async (e) => {
    e.preventDefault();
    
    if (!query.trim()) {
      setError('Please enter a job title or keyword');
      return;
    }

    setIsLoading(true);
    setError(null);
    setJobs([]);

    try {
      const data = await searchJobs({
        query: query.trim(),
        where: where.trim(),
        country,
        page: 1,
        limit: 10
      });
      
      setJobs(data.results);
      setTotalCount(data.count);
    } catch (err) {
      console.error('Job search error:', err);
      if (err.message.includes('Failed to fetch')) {
        setError('Cannot connect to backend. Make sure your NestJS server is running on http://localhost:5000');
      } else {
        setError(err.message || 'Failed to search jobs');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const formatSalary = (min, max) => {
    if (!min && !max) return 'Not specified';
    if (min && max) return `£${min.toLocaleString()} - £${max.toLocaleString()}`;
    if (min) return `From £${min.toLocaleString()}`;
    if (max) return `Up to £${max.toLocaleString()}`;
  };

  const handleGenerateQuestions = (job) => {
    // Navigate to questions page with job title
    navigate(`/questions?job=${encodeURIComponent(job.title)}`);
  };

  return (
    <div className="jobs-page">
      <header className="jobs-header">
        <h1 className="jobs-title">Job Search 🔍</h1>
        <p className="jobs-subtitle">Find your next opportunity</p>
      </header>

      <form className="jobs-search-form" onSubmit={handleSearch}>
        <div className="search-row">
          <div className="form-field">
            <label className="field-label">Job Title / Keywords</label>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="field-input"
              placeholder="e.g. Software Engineer"
              required
            />
          </div>
          <div className="form-field">
            <label className="field-label">Location (Optional)</label>
            <input
              type="text"
              value={where}
              onChange={(e) => setWhere(e.target.value)}
              className="field-input"
              placeholder="e.g. London"
            />
          </div>
          <div className="form-field">
            <label className="field-label">Country</label>
            <select
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="field-input"
            >
              <option value="gb">United Kingdom</option>
              <option value="us">United States</option>
              <option value="ca">Canada</option>
              <option value="au">Australia</option>
              <option value="de">Germany</option>
              <option value="fr">France</option>
              <option value="tn">Tunisia</option>
            </select>
          </div>
        </div>
        <button type="submit" className="search-button" disabled={isLoading}>
          {isLoading ? 'Searching...' : 'Search Jobs'}
        </button>
      </form>

      {error && (
        <div className="error-message">
          <p>⚠️ {error}</p>
        </div>
      )}

      {totalCount > 0 && (
        <div className="results-count">
          Found {totalCount.toLocaleString()} jobs
        </div>
      )}

      {jobs.length > 0 && (
        <div className="jobs-list">
          {jobs.map((job) => (
            <div key={job.id} className="job-card">
              <div className="job-header">
                <h3 className="job-title">{job.title}</h3>
                <span className="job-company">{job.company}</span>
              </div>
              <div className="job-meta">
                <span className="job-location">📍 {job.location}</span>
                <span className="job-salary">💰 {formatSalary(job.salary_min, job.salary_max)}</span>
              </div>
              {job.description && (
                <p className="job-description">
                  {job.description.replace(/<[^>]*>/g, '').substring(0, 200)}...
                </p>
              )}
              <div className="job-actions">
                <button
                  onClick={() => handleGenerateQuestions(job)}
                  className="questions-button"
                >
                  🎯 Generate Interview Questions
                </button>
                {job.redirect_url && (
                  <a
                    href={job.redirect_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="job-link"
                  >
                    View Job →
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {!isLoading && jobs.length === 0 && !error && query && (
        <div className="no-results">
          <p>No jobs found. Try different keywords or location.</p>
        </div>
      )}
    </div>
  );
};

export default Jobs;
