import axios from 'axios';

// Point to your backend server running on port 8000
const API_BASE_URL = 'http://localhost:8000/api';

export const uploadResume = async (file) => {
  const formData = new FormData();
  formData.append('resume', file);
  
  const response = await axios.post(`${API_BASE_URL}/upload-resume`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
  
  return response.data;
};

export const generateQuestion = async (questionNumber, difficulty, previousQA, candidateInfo) => {
  const response = await axios.post(`${API_BASE_URL}/generate-question`, {
    questionNumber,
    difficulty,
    previousQA,
    candidateInfo
  });
  
  return response.data;
};

export const evaluateAnswer = async (question, answer, difficulty) => {
  const response = await axios.post(`${API_BASE_URL}/evaluate-answer`, {
    question,
    answer,
    difficulty
  });
  
  return response.data;
};

export const generateSummary = async (candidate) => {
  const response = await axios.post(`${API_BASE_URL}/generate-summary`, {
    candidate
  });
  
  return response.data;
};