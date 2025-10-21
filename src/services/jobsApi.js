// Backend API configuration
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

export const searchJobs = async ({ query, where, country, page = 1, limit = 10 }) => {
  const params = new URLSearchParams({
    query: query.trim(),
    limit: String(limit),
    page: String(page),
    country: country || 'gb'
  });
  
  if (where && where.trim()) {
    params.set('where', where.trim());
  }

  const apiUrl = `${API_BASE_URL}/jobs/search?${params.toString()}`;
  console.log('Fetching jobs from:', apiUrl);

  const response = await fetch(apiUrl);
  
  console.log('Response status:', response.status);
  console.log('Response content-type:', response.headers.get('content-type'));
  
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Backend returned ${response.status}: ${errorText.substring(0, 200)}`);
  }

  const contentType = response.headers.get('content-type');
  if (!contentType || !contentType.includes('application/json')) {
    const text = await response.text();
    console.error('Non-JSON response:', text.substring(0, 500));
    throw new Error('Backend is not returning JSON. Make sure your NestJS server is running and the /jobs/search endpoint exists.');
  }

  const data = await response.json();
  console.log('API Response:', data);
  
  return {
    count: data.count || 0,
    results: data.results || []
  };
};
