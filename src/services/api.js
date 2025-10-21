import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const generateQuestions = async (jobTitle, language = 'en') => {
  try {
    console.log('Sending request to backend:', { prompt: jobTitle, language });
    const response = await api.post('/ai/generate', {
      prompt: jobTitle,
      language,
    });
    console.log('Backend response:', response.data);
    return response.data;
  } catch (error) {
    console.error('API Error:', error);
    console.error('Response:', error.response?.data);
    throw new Error(error.response?.data?.message || error.message || 'Failed to generate questions');
  }
};

export default api;

