# API Endpoints Summary

## ✅ All Endpoints Updated

All API endpoints now use the `/answer-analysis/*` prefix:

### 1. **Analyze Answer**
```
POST /answer-analysis/analyze
```
**Request Body:**
```json
{
  "question": "Tell me about your experience with React",
  "answer": "I have 3 years of experience..."
}
```

**Response:**
```json
{
  "success": true,
  "analysis": {
    "score": {
      "overall": 75,
      "relevance": 80,
      "completeness": 70,
      "clarity": 75,
      "technicalAccuracy": 70,
      "communication": 80
    },
    "redFlags": ["Réponse trop courte"],
    "strengths": ["Utilisation d'exemples concrets"],
    "weaknesses": ["Manque de détails techniques"],
    "recommendations": ["Ajouter des métriques quantifiables"],
    "verdict": "good"
  }
}
```

---

### 2. **Improve Answer**
```
POST /answer-analysis/improve-answer
```
**Request Body:**
```json
{
  "question": "Tell me about your experience with React",
  "answer": "I have 3 years of experience..."
}
```

**Response:**
```json
{
  "success": true,
  "improvedAnswer": "I have 3 years of professional experience with React, during which I've built 15+ production applications..."
}
```

---

### 3. **Detect Red Flags** (Optional)
```
POST /answer-analysis/detect-red-flags
```

---

### 4. **Suggest Improvements** (Optional)
```
POST /answer-analysis/suggest-improvements
```

---

### 5. **Compare Answers** (Optional)
```
POST /answer-analysis/compare-answers
```

---

## 🎯 Required Endpoints

Your backend **must** implement these two endpoints:
1. ✅ `/answer-analysis/analyze`
2. ✅ `/answer-analysis/improve-answer`

The other endpoints are optional and not currently used by the UI.

---

## 🔧 Base URL

Default base URL is set in `src/services/api.js`:
```javascript
const API_BASE_URL = 'http://localhost:5000';
```

Full endpoint URLs:
- `http://localhost:5000/answer-analysis/analyze`
- `http://localhost:5000/answer-analysis/improve-answer`
