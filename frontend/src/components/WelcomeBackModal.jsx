import React from 'react';
import { Modal, Button, Space } from 'antd';
import { useDispatch, useSelector } from 'react-redux';
import { resumeInterview, clearCurrentCandidate } from '../store/interviewSlice';

const WelcomeBackModal = () => {
  const dispatch = useDispatch();
  const isResuming = useSelector(state => state.interview.isResuming);
  const currentCandidate = useSelector(state => state.interview.currentCandidate);

  const handleResume = () => {
    dispatch(resumeInterview());
  };

  const handleStartNew = () => {
    dispatch(clearCurrentCandidate());
  };

  return (
    <Modal
      title="Welcome Back!"
      open={isResuming}
      closable={false}
      footer={null}
    >
      <p>You have an unfinished interview session.</p>
      <p><strong>Candidate:</strong> {currentCandidate?.name || 'Unknown'}</p>
      <p><strong>Progress:</strong> {currentCandidate?.currentQuestionIndex || 0}/6 questions completed</p>
      
      <Space style={{ marginTop: 20, width: '100%', justifyContent: 'flex-end' }}>
        <Button onClick={handleStartNew}>
          Start New Interview
        </Button>
        <Button type="primary" onClick={handleResume}>
          Resume Interview
        </Button>
      </Space>
    </Modal>
  );
};

export default WelcomeBackModal;