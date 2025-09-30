import React, { useState, useEffect, useRef } from 'react';
import { Card, Input, Button, Progress, Tag, Space } from 'antd';
import { Send, Clock } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import {
  addChatMessage,
  submitAnswer,
  addQuestion,
  updateCandidateInfo,
  startQuestions
} from '../store/interviewSlice';
import { generateQuestion, evaluateAnswer } from '../services/api';

const { TextArea } = Input;

const ChatInterface = ({ onComplete }) => {
  const dispatch = useDispatch();
  const currentCandidate = useSelector(state => state.interview.currentCandidate);
  const [inputValue, setInputValue] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [timeLeft, setTimeLeft] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const chatEndRef = useRef(null);
  const timerRef = useRef(null);

  const questionConfig = [
    { difficulty: 'Easy', time: 20, points: 10 },
    { difficulty: 'Easy', time: 20, points: 10 },
    { difficulty: 'Medium', time: 60, points: 20 },
    { difficulty: 'Medium', time: 60, points: 20 },
    { difficulty: 'Hard', time: 120, points: 30 },
    { difficulty: 'Hard', time: 120, points: 30 }
  ];

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentCandidate?.chatHistory]);

  useEffect(() => {
    if (currentCandidate?.status === 'collecting_info') {
      checkMissingInfo();
    } else if (currentCandidate?.status === 'in_progress') {
      loadNextQuestion();
    }
  }, [currentCandidate?.status]);

  useEffect(() => {
    if (timeLeft !== null && timeLeft > 0) {
      timerRef.current = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
    } else if (timeLeft === 0) handleTimeUp();

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [timeLeft]);

  const checkMissingInfo = () => {
    const missing = [];
    if (!currentCandidate.name) missing.push('name');
    if (!currentCandidate.email) missing.push('email');
    if (!currentCandidate.phone) missing.push('phone');

    if (missing.length > 0) {
      const field = missing[0];
      dispatch(addChatMessage({
        role: 'assistant',
        content: `Hi! I need some information before we start. Please provide your ${field}:`
      }));
    } else {
      dispatch(addChatMessage({
        role: 'assistant',
        content: `Great! All information collected. Let's begin your Full Stack Developer interview. You'll have 6 questions: 2 Easy, 2 Medium, and 2 Hard. Ready?`
      }));
    }
  };

  const loadNextQuestion = async () => {
    if (currentCandidate.currentQuestionIndex >= 6) {
      await completeInterview();
      return;
    }

    const qIndex = currentCandidate.currentQuestionIndex;
    const config = questionConfig[qIndex];
    setIsProcessing(true);

    try {
      const previousQA = currentCandidate.questions.map((q, i) => ({
        question: q.text,
        answer: currentCandidate.answers[i]?.text || 'No answer'
      }));

      const result = await generateQuestion(
        qIndex + 1,
        config.difficulty,
        previousQA,
        { name: currentCandidate.name, resumeText: currentCandidate.resumeText }
      );

      const question = {
        id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        text: result.question,
        difficulty: config.difficulty,
        timeLimit: config.time,
        points: config.points
      };

      dispatch(addQuestion(question));
      dispatch(addChatMessage({
        role: 'assistant',
        content: `**Question ${qIndex + 1} (${config.difficulty}):**\n\n${result.question}\n\nTime limit: ${config.time} seconds`
      }));

      setCurrentQuestion(question);
      setTimeLeft(config.time);
    } catch (error) {
      console.error('Error generating question:', error);
      dispatch(addChatMessage({
        role: 'assistant',
        content: 'Sorry, there was an error generating the question. Please try again.'
      }));
    } finally {
      setIsProcessing(false);
    }
  };

  const handleTimeUp = async () => {
    if (currentQuestion) await handleSubmitAnswer('');
  };

  const handleSubmitAnswer = async (answerText) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setIsProcessing(true);

    try {
      const evaluation = await evaluateAnswer(
        currentQuestion.text,
        answerText || 'No answer provided',
        currentQuestion.difficulty
      );

      dispatch(submitAnswer({
        questionId: currentQuestion.id,
        text: answerText || 'No answer provided (time expired)',
        score: evaluation.score,
        feedback: evaluation.feedback,
        timestamp: new Date().toISOString()
      }));

      dispatch(addChatMessage({
        role: 'user',
        content: answerText || '(No answer - time expired)'
      }));

      dispatch(addChatMessage({
        role: 'assistant',
        content: `Score: ${evaluation.score}/${currentQuestion.points}\n${evaluation.feedback}`
      }));

      setInputValue('');
      setTimeLeft(null);
      setCurrentQuestion(null);

      setTimeout(() => loadNextQuestion(), 2000);
    } catch (error) {
      console.error('Error evaluating answer:', error);
      dispatch(addChatMessage({
        role: 'assistant',
        content: 'Error evaluating answer. Moving to next question.'
      }));

      setTimeout(() => loadNextQuestion(), 2000);
    } finally {
      setIsProcessing(false);
    }
  };

  const completeInterview = async () => {
    setIsProcessing(true);

    const totalScore = currentCandidate.answers.reduce((sum, ans) => sum + (ans.score || 0), 0);
    const maxScore = questionConfig.reduce((sum, q) => sum + q.points, 0);
    const percentage = Math.round((totalScore / maxScore) * 100);

    dispatch(addChatMessage({
      role: 'assistant',
      content: `🎉 Interview Complete!\n\nYour Score: ${totalScore}/${maxScore} (${percentage}%)\n\nThank you for participating!`
    }));

    setTimeout(() => {
      onComplete({
        score: totalScore,
        percentage,
        summary: `Candidate scored ${totalScore}/${maxScore} (${percentage}%). ${
          percentage >= 70 ? 'Strong performance.' : percentage >= 50 ? 'Average performance.' : 'Needs improvement.'
        }`
      });
    }, 2000);

    setIsProcessing(false);
  };

  const handleSend = () => {
    if (!inputValue.trim() || isProcessing) return;

    dispatch(addChatMessage({ role: 'user', content: inputValue }));

    if (currentCandidate.status === 'collecting_info') {
      handleInfoCollection(inputValue);
    } else if (currentQuestion) {
      handleSubmitAnswer(inputValue);
    }

    setInputValue('');
  };

  const handleInfoCollection = (value) => {
    const missing = [];
    if (!currentCandidate.name) missing.push('name');
    if (!currentCandidate.email) missing.push('email');
    if (!currentCandidate.phone) missing.push('phone');

    if (missing.length > 0) {
      const field = missing[0];
      dispatch(updateCandidateInfo({ [field]: value }));

      if (missing.length > 1) {
        const nextField = missing[1];
        dispatch(addChatMessage({
          role: 'assistant',
          content: `Thanks! Now, please provide your ${nextField}:`
        }));
      } else {
        dispatch(startQuestions());
      }
    }
  };

  const progress = currentCandidate
    ? Math.round((currentCandidate.currentQuestionIndex / 6) * 100)
    : 0;

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      {currentCandidate?.status === 'in_progress' && (
        <Card style={{ margin: 10 }}>
          <Space direction="vertical" style={{ width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Question {currentCandidate.currentQuestionIndex + 1} of 6</span>
              {timeLeft !== null && (
                <Tag color={timeLeft < 10 ? 'red' : 'blue'} icon={<Clock size={14} />}>
                  {timeLeft}s remaining
                </Tag>
              )}
            </div>
            <Progress percent={progress} status="active" />
          </Space>
        </Card>
      )}

      <div style={{ flex: 1, overflow: 'auto', padding: 20, backgroundColor: '#f5f5f5' }}>
        {currentCandidate?.chatHistory.map(msg => (
          <div
            key={msg.id} // ✅ unique key
            style={{
              display: 'flex',
              justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
              marginBottom: 10
            }}
          >
            <Card
              style={{
                maxWidth: '70%',
                backgroundColor: msg.role === 'user' ? '#1890ff' : '#fff',
                color: msg.role === 'user' ? '#fff' : '#000'
              }}
              styles={{ body: { padding: 12 } }}
            >
              <div style={{ whiteSpace: 'pre-wrap' }}>{msg.content}</div>
            </Card>
          </div>
        ))}
        <div ref={chatEndRef} />
      </div>

      <Card style={{ margin: 10, marginTop: 0 }}>
        <Space.Compact style={{ width: '100%' }}>
          <TextArea
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onPressEnter={(e) => {
              if (!e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Type your answer..."
            autoSize={{ minRows: 1, maxRows: 4 }}
            disabled={isProcessing || !currentCandidate}
          />
          <Button
            type="primary"
            icon={<Send size={16} />}
            onClick={handleSend}
            loading={isProcessing}
            disabled={!inputValue.trim() || isProcessing}
          >
            Send
          </Button>
        </Space.Compact>
      </Card>
    </div>
  );
};

export default ChatInterface;
