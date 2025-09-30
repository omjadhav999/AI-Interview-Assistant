## 🌟Introduction

# 🤖 AI-Powered Interview Assistant 
A full-stack React application that serves as an AI-powered interview assistant for conducting technical interviews with automated question generation, real-time evaluation, and candidate management.

## 🎯 Features

### Interviewee Tab

- Resume Upload: Accepts PDF/DOCX files
- Smart Extraction: Automatically extracts Name, Email, and Phone from resume
- Missing Info Collection: Chatbot collects any missing information before starting
- Dynamic Interview: AI generates 6 questions (2 Easy, 2 Medium, 2 Hard)
- Timed Questions:
    - Easy: 20 seconds
    - Medium: 60 seconds
    - Hard: 120 seconds
- Auto-submission: Automatically submits when time runs out
- Real-time Chat: Interactive chat interface with AI
- Progress Tracking: Visual progress bar and question counter

### Interviewer Dashboard

- Candidate List: All candidates ordered by score
- Search & Sort: Find and organize candidates
- Detailed View: View complete chat history, scores, and AI summary
- Performance Metrics: Score breakdown per question

### Data Persistence

- Local Storage: All data persists using Redux Persist
- Session Resume: "Welcome Back" modal for unfinished sessions
- State Management: Redux Toolkit for reliable state management

## 🛠️ Tech Stack
### Frontend

- React (Vite)
- Redux Toolkit + Redux Persist
- Ant Design (UI Components)
- Lucide React (Icons)
- Axios (API calls)

### Backend

- Node.js + Express
- OpenAI API (Google AI)
- pdf-parse (PDF extraction)
- mammoth (DOCX extraction)
- Multer (File uploads)

## 🎮 Usage
### For Candidates (Interviewee Tab)

- Click "Interviewee" tab
- Upload your resume (PDF or DOCX)
- Provide any missing information when prompted
- Answer 6 questions within the time limits
- View your final score

### For Interviewers (Dashboard Tab)

- Click "Interviewer Dashboard" tab
- View all candidates sorted by score
- Use search to find specific candidates
- Click "View Details" to see complete interview history
- Review AI-generated summaries and scores

## 🔑 Key Features Implementation
### Resume Parsing

- Extracts Name, Email, Phone using regex patterns
- Supports both PDF and DOCX formats
- Handles various resume layouts

### AI Question Generation

- Context-aware questions based on candidate's resume
- Difficulty progression: Easy → Medium → Hard
- Avoids repeating topics from previous questions
- Full Stack (React/Node.js) focused questions

### Real-time Evaluation

- AI scores each answer immediately
- Provides constructive feedback
- Considers difficulty level in scoring
- Score breakdown: Easy (10 pts), Medium (20 pts), Hard (30 pts)

### State Persistence

- Redux Persist with localStorage
- Preserves interview progress across page refreshes
- "Welcome Back" modal for session recovery
- Complete chat history saved

## 📸 Screenshots 

<img width="1361" height="668" alt="image" src="https://github.com/user-attachments/assets/c8ff8ad3-1d9a-4bd4-8cda-5cd20d47085c" />

<img width="1907" height="437" alt="image" src="https://github.com/user-attachments/assets/e76bffa5-8e3b-4369-809d-ab6e0ea41545" />

