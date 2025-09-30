import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  candidates: [],
  currentCandidate: null,
  isResuming: false
};

const interviewSlice = createSlice({
  name: 'interview',
  initialState,
  reducers: {
    startInterview: (state, action) => {
      const candidate = {
        id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        name: action.payload.name || '',
        email: action.payload.email || '',
        phone: action.payload.phone || '',
        resumeText: action.payload.resumeText || '',
        status: 'collecting_info',
        currentQuestionIndex: 0,
        questions: [],
        answers: [],
        score: 0,
        summary: '',
        startTime: new Date().toISOString(),
        chatHistory: [],
        isPaused: false,
        timeRemaining: null
      };
      state.currentCandidate = candidate;
      state.isResuming = false;
    },

    updateCandidateInfo: (state, action) => {
      if (state.currentCandidate) {
        state.currentCandidate = {
          ...state.currentCandidate,
          ...action.payload
        };
      }
    },

    addChatMessage: (state, action) => {
      if (state.currentCandidate) {
        state.currentCandidate.chatHistory.push({
          id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`, // Unique ID
          ...action.payload,
          timestamp: new Date().toISOString()
        });
      }
    },

    startQuestions: (state) => {
      if (state.currentCandidate) {
        state.currentCandidate.status = 'in_progress';
      }
    },

    addQuestion: (state, action) => {
      if (state.currentCandidate) {
        state.currentCandidate.questions.push({
          ...action.payload,
          id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}` // Unique ID
        });
      }
    },

    submitAnswer: (state, action) => {
      if (state.currentCandidate) {
        state.currentCandidate.answers.push({
          ...action.payload,
          id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}` // Unique ID
        });
        state.currentCandidate.currentQuestionIndex += 1;
      }
    },

    pauseInterview: (state, action) => {
      if (state.currentCandidate) {
        state.currentCandidate.isPaused = true;
        state.currentCandidate.timeRemaining = action.payload.timeRemaining;
      }
    },

    resumeInterview: (state) => {
      if (state.currentCandidate) {
        state.currentCandidate.isPaused = false;
        state.isResuming = false;
      }
    },

    completeInterview: (state, action) => {
      if (state.currentCandidate) {
        state.currentCandidate.status = 'completed';
        state.currentCandidate.score = action.payload.score;
        state.currentCandidate.summary = action.payload.summary;
        state.currentCandidate.endTime = new Date().toISOString();

        const existingIndex = state.candidates.findIndex(
          c => c.id === state.currentCandidate.id
        );

        if (existingIndex >= 0) {
          state.candidates[existingIndex] = state.currentCandidate;
        } else {
          state.candidates.push(state.currentCandidate);
        }

        state.currentCandidate = null;
      }
    },

    checkForResume: (state) => {
      if (state.currentCandidate && state.currentCandidate.status !== 'completed') {
        state.isResuming = true;
      }
    },

    clearCurrentCandidate: (state) => {
      state.currentCandidate = null;
      state.isResuming = false;
    },

    setCurrentCandidate: (state, action) => {
      state.currentCandidate = action.payload;
    }
  }
});

export const {
  startInterview,
  updateCandidateInfo,
  addChatMessage,
  startQuestions,
  addQuestion,
  submitAnswer,
  pauseInterview,
  resumeInterview,
  completeInterview,
  checkForResume,
  clearCurrentCandidate,
  setCurrentCandidate
} = interviewSlice.actions;

export default interviewSlice.reducer;
