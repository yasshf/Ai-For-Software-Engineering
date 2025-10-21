# InterviewPrep AI Frontend 💼

A React frontend application that connects to a NestJS backend to generate personalized interview questions for any job title.

## Features

- 🎯 **Job Title Input**: Enter any job title to generate relevant interview questions
- 🤖 **AI-Powered**: Connects to your NestJS backend for intelligent question generation
- 💫 **Modern UI**: Clean, responsive design with loading states and error handling
- 📱 **Mobile Friendly**: Fully responsive design that works on all devices
- ⚡ **Fast & Smooth**: Optimized performance with proper loading states

## Prerequisites

- Node.js (v14 or higher)
- Your NestJS backend running on `http://localhost:5000`

## Installation & Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the development server:**
   ```bash
   npm start
   ```

3. **Open your browser:**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Project Structure

```
src/
├── components/
│   ├── QuestionForm.jsx      # Input form with job title and generate button
│   ├── QuestionForm.css      # Styling for the form component
│   ├── QuestionList.jsx      # Displays generated questions and answers
│   └── QuestionList.css      # Styling for the questions display
├── services/
│   └── api.js               # API service for backend communication
├── App.js                   # Main application component
├── App.css                  # Main application styling
└── index.js                 # Application entry point
```

## API Integration

The application connects to your NestJS backend at `http://localhost:5000/ai/generate` with the following:

**Request:**
```json
{
  "jobTitle": "Frontend Developer"
}
```

**Response:**
```json
{
  "items": [
    {
      "question": "What experience do you have with Frontend Developer?",
      "answer": "I have relevant experience..."
    }
  ]
}
```

## Available Scripts

- `npm start` - Runs the app in development mode
- `npm test` - Launches the test runner
- `npm run build` - Builds the app for production
- `npm run eject` - Ejects from Create React App (one-way operation)

## Technologies Used

- **React 19** - Frontend framework
- **Axios** - HTTP client for API requests
- **CSS3** - Modern styling with gradients and animations
- **Create React App** - Development environment

## Customization

To modify the backend URL, update the `API_BASE_URL` in `src/services/api.js`:

```javascript
const API_BASE_URL = 'http://your-backend-url:port';
```

## Troubleshooting

- **Connection Error**: Ensure your NestJS backend is running on `http://localhost:5000`
- **CORS Issues**: Make sure your backend has CORS enabled for `http://localhost:3000`
- **Build Issues**: Try deleting `node_modules` and running `npm install` again