import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Analyze code completely with anomaly detection and suggestions
 */
export const analyzeCode = async (code, language = 'javascript') => {
  try {
    const response = await api.post('/code-analysis/analyze', {
      code,
      language,
    });
    return response.data;
  } catch (error) {
    console.error('Code analysis error:', error);
    throw new Error(error.response?.data?.message || 'Failed to analyze code');
  }
};

/**
 * Detect anomalies in code
 */
export const detectAnomalies = async (code, language = 'javascript') => {
  try {
    const response = await api.post('/code-analysis/detect-anomalies', {
      code,
      language,
    });
    return response.data;
  } catch (error) {
    console.error('Anomaly detection error:', error);
    throw new Error(error.response?.data?.message || 'Failed to detect anomalies');
  }
};

/**
 * Get refactoring suggestions
 */
export const suggestRefactoring = async (code, language = 'javascript') => {
  try {
    const response = await api.post('/code-analysis/suggest-refactoring', {
      code,
      language,
    });
    return response.data;
  } catch (error) {
    console.error('Refactoring suggestion error:', error);
    throw new Error(error.response?.data?.message || 'Failed to get refactoring suggestions');
  }
};

/**
 * Refactor code
 */
export const refactorCode = async (code, language = 'javascript') => {
  try {
    const response = await api.post('/code-analysis/refactor', {
      code,
      language,
    });
    return response.data;
  } catch (error) {
    console.error('Code refactoring error:', error);
    throw new Error(error.response?.data?.message || 'Failed to refactor code');
  }
};

/**
 * Get code quality score
 */
export const getQualityScore = async (code, language = 'javascript') => {
  try {
    const response = await api.post('/code-analysis/quality-score', {
      code,
      language,
    });
    return response.data;
  } catch (error) {
    console.error('Quality score error:', error);
    throw new Error(error.response?.data?.message || 'Failed to get quality score');
  }
};

export default api;
