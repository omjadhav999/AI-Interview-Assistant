import express from 'express';
import { 
  uploadResume, 
  generateQuestion, 
  evaluateAnswer, 
  generateSummary 
} from '../controllers/interviewController.js';

const router = express.Router();

export default (upload) => {
  router.post('/upload-resume', upload.single('resume'), uploadResume);
  router.post('/generate-question', generateQuestion);
  router.post('/evaluate-answer', evaluateAnswer);
  router.post('/generate-summary', generateSummary);

  return router;
};