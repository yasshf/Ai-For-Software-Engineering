import React, { useState } from 'react';
import './App.css';
import QuestionForm from './components/QuestionForm';
import QuestionList from './components/QuestionList';
import { generateQuestions } from './services/api';
import { Routes, Route, useNavigate } from 'react-router-dom';
import NavBar from './components/NavBar';
import About from './pages/About';
import SignIn from './pages/SignIn';
import SignUp from './pages/SignUp';
import Features from './pages/Features';
import Pricing from './pages/Pricing';
import FAQ from './pages/FAQ';
import Contact from './pages/Contact';
import NotFound from './pages/NotFound';
import Footer from './components/Footer';
import Questions from './pages/Questions';
import Jobs from './pages/Jobs';
import AnswerAnalysis from './pages/AnswerAnalysis';

function App() {
  const [response, setResponse] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleGenerateQuestions = async (jobTitle) => {
    setIsLoading(true);
    setError(null);
    setResponse(null);

    try {
      const data = await generateQuestions(jobTitle);
      setResponse(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const Home = () => {
    const navigate = useNavigate();
    const handleSubmit = (jobTitle, language) => {
      // Navigate to dedicated Questions page with job and language in query
      navigate(`/questions?job=${encodeURIComponent(jobTitle)}&lang=${language}`);
    };
    return (
      <div className="home-hero">
        <div className="home-card">
          <header className="app-header">
            <h1 className="app-title">InterviewPrep AI 💼</h1>
            <p className="app-subtitle">
              Generate personalized interview questions for any job title
            </p>
          </header>
          <QuestionForm 
            onSubmit={handleSubmit}
            isLoading={false}
          />
        </div>
      </div>
    );
  };

  return (
    <div className="App">
      <div className="app-container">
        <NavBar />
        <main className="app-main">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/questions" element={<Questions />} />
            <Route path="/jobs" element={<Jobs />} />
            <Route path="/answer-analysis" element={<AnswerAnalysis />} />
            <Route path="/about" element={<About />} />
            <Route path="/features" element={<Features />} />
            <Route path="/pricing" element={<Pricing />} />
            <Route path="/faq" element={<FAQ />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/signin" element={<SignIn />} />
            <Route path="/signup" element={<SignUp />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </div>
  );
}

export default App;
