import api from './api';

/**
 * Analyze an answer to an interview question
 * @param {string} question - The interview question
 * @param {string} answer - The user's answer
 * @returns {Promise<Object>} Analysis results with score, strengths, weaknesses, etc.
 */
export const analyzeAnswer = async (question, answer) => {
  try {
    console.log('Analyzing answer:', { question, answer });
    const response = await api.post('/answer-analysis/analyze', {
      question,
      answer,
    });
    console.log('Analysis response:', response.data);
    return response.data;
  } catch (error) {
    console.error('API Error (analyzeAnswer):', error);
    console.error('Response:', error.response?.data);
    throw new Error(
      error.response?.data?.message || 
      error.message || 
      'Failed to analyze answer'
    );
  }
};

/**
 * Detect red flags in an answer
 * @param {string} question - The interview question
 * @param {string} answer - The user's answer
 * @returns {Promise<Object>} Red flags detected
 */
export const detectRedFlags = async (question, answer) => {
  try {
    console.log('Detecting red flags:', { question, answer });
    const response = await api.post('/answer-analysis/detect-red-flags', {
      question,
      answer,
    });
    console.log('Red flags response:', response.data);
    return response.data;
  } catch (error) {
    console.error('API Error (detectRedFlags):', error);
    console.error('Response:', error.response?.data);
    throw new Error(
      error.response?.data?.message || 
      error.message || 
      'Failed to detect red flags'
    );
  }
};

/**
 * Get improvement suggestions for an answer
 * @param {string} question - The interview question
 * @param {string} answer - The user's answer
 * @returns {Promise<Object>} Improvement suggestions
 */
export const suggestImprovements = async (question, answer) => {
  try {
    console.log('Getting improvement suggestions:', { question, answer });
    const response = await api.post('/answer-analysis/suggest-improvements', {
      question,
      answer,
    });
    console.log('Suggestions response:', response.data);
    return response.data;
  } catch (error) {
    console.error('API Error (suggestImprovements):', error);
    console.error('Response:', error.response?.data);
    throw new Error(
      error.response?.data?.message || 
      error.message || 
      'Failed to get improvement suggestions'
    );
  }
};

/**
 * Generate an improved version of the answer
 * @param {string} question - The interview question
 * @param {string} answer - The user's original answer
 * @returns {Promise<Object>} Improved answer
 */
export const improveAnswer = async (question, answer) => {
  try {
    console.log('Improving answer:', { question, answer });
    const response = await api.post('/answer-analysis/improve-answer', {
      question,
      answer,
    });
    console.log('Improved answer response:', response.data);
    return response.data;
  } catch (error) {
    console.error('API Error (improveAnswer):', error);
    console.error('Response:', error.response?.data);
    throw new Error(
      error.response?.data?.message || 
      error.message || 
      'Failed to improve answer'
    );
  }
};

/**
 * Compare two answers to the same question
 * @param {string} question - The interview question
 * @param {string} answer1 - First answer
 * @param {string} answer2 - Second answer
 * @returns {Promise<Object>} Comparison results
 */
export const compareAnswers = async (question, answer1, answer2) => {
  try {
    console.log('Comparing answers:', { question, answer1, answer2 });
    const response = await api.post('/answer-analysis/compare-answers', {
      question,
      answer1,
      answer2,
    });
    console.log('Comparison response:', response.data);
    return response.data;
  } catch (error) {
    console.error('API Error (compareAnswers):', error);
    console.error('Response:', error.response?.data);
    throw new Error(
      error.response?.data?.message || 
      error.message || 
      'Failed to compare answers'
    );
  }
};
