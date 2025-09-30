import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { startInterview, completeInterview } from '../store/interviewSlice';
import ResumeUpload from './ResumeUpload';
import ChatInterface from './ChatInterface';

const IntervieweeTab = () => {
  const dispatch = useDispatch();
  const currentCandidate = useSelector(state => state.interview.currentCandidate);

  const handleUploadSuccess = (data) => {
    dispatch(startInterview({
      name: data.name,
      email: data.email,
      phone: data.phone,
      resumeText: data.text
    }));
  };

  const handleComplete = (results) => {
    dispatch(completeInterview({
      score: results.score,
      summary: results.summary
    }));
  };

  if (!currentCandidate) {
    return <ResumeUpload onUploadSuccess={handleUploadSuccess} />;
  }

  if (currentCandidate.status === 'completed') {
    return (
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        height: '100vh',
        flexDirection: 'column',
        padding: 20
      }}>
        <h1>🎉 Interview Completed!</h1>
        <p>Thank you for participating. Your results have been recorded.</p>
        <p>Score: {currentCandidate.score}/120</p>
      </div>
    );
  }

  return <ChatInterface onComplete={handleComplete} />;
};

export default IntervieweeTab;