import mammoth from 'mammoth';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Use dynamic import for pdf-parse to avoid initialization issues
let pdfParse;

const initPdfParse = async () => {
  if (!pdfParse) {
    const module = await import('pdf-parse/lib/pdf-parse.js');
    pdfParse = module.default;
  }
  return pdfParse;
};

// Initialize Google Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

// Extract text from PDF
const extractPDFText = async (buffer) => {
  try {
    const parser = await initPdfParse();
    const data = await parser(buffer);
    return data.text;
  } catch (error) {
    console.error('PDF parsing error:', error);
    throw new Error('Failed to parse PDF');
  }
};

// Extract text from DOCX
const extractDOCXText = async (buffer) => {
  try {
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  } catch (error) {
    console.error('DOCX parsing error:', error);
    throw new Error('Failed to parse DOCX');
  }
};

// Extract contact information using regex
const extractContactInfo = (text) => {
  const nameMatch = text.match(/^([A-Z][a-z]+(?: [A-Z][a-z]+)+)/m);
  const emailMatch = text.match(/([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9_-]+)/);
  const phoneMatch = text.match(/(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/);

  return {
    name: nameMatch ? nameMatch[1] : '',
    email: emailMatch ? emailMatch[1] : '',
    phone: phoneMatch ? phoneMatch[0] : ''
  };
};

// Upload and parse resume
export const uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const fileBuffer = req.file.buffer;
    const mimeType = req.file.mimetype;

    let text = '';

    if (mimeType === 'application/pdf') {
      text = await extractPDFText(fileBuffer);
    } else if (mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      text = await extractDOCXText(fileBuffer);
    } else {
      return res.status(400).json({ error: 'Unsupported file type' });
    }

    const contactInfo = extractContactInfo(text);

    res.json({
      ...contactInfo,
      text: text.substring(0, 2000) // Limit text length
    });
  } catch (error) {
    console.error('Resume upload error:', error);
    res.status(500).json({ error: 'Failed to process resume', message: error.message });
  }
};

// Generate interview question
export const generateQuestion = async (req, res) => {
  try {
    const { questionNumber, difficulty, previousQA, candidateInfo } = req.body;

    const prompt = `You are an expert technical interviewer for a Full Stack Developer position (React/Node.js).

Candidate Background: ${candidateInfo.resumeText ? candidateInfo.resumeText.substring(0, 500) : 'No resume provided'}

Previous Questions & Answers:
${previousQA.map((qa, i) => `Q${i + 1}: ${qa.question}\nA${i + 1}: ${qa.answer}`).join('\n\n')}

Generate question #${questionNumber} with difficulty: ${difficulty}

Requirements:
- Focus on Full Stack Development (React, Node.js, JavaScript, databases, APIs)
- Make it practical and scenario-based
- Difficulty level: ${difficulty}
  - Easy: Basic concepts, syntax, common patterns
  - Medium: Problem-solving, debugging, architecture decisions
  - Hard: Complex scenarios, optimization, system design
- Question should be clear and answerable in 1-3 paragraphs
- Don't repeat topics from previous questions

Return ONLY the question text, nothing else.`;

    const result = await model.generateContent(prompt);
    const question = result.response.text().trim();

    res.json({ question });
  } catch (error) {
    console.error('Question generation error:', error);
    res.status(500).json({ error: 'Failed to generate question', message: error.message });
  }
};

// Evaluate answer
export const evaluateAnswer = async (req, res) => {
  try {
    const { question, answer, difficulty } = req.body;

    const maxPoints = difficulty === 'Easy' ? 10 : difficulty === 'Medium' ? 20 : 30;

    const prompt = `As a technical interviewer, evaluate this candidate's answer:

Question (${difficulty}): ${question}

Answer: ${answer}

Provide:
1. A score out of ${maxPoints} points
2. Brief feedback (1-2 sentences)

Scoring criteria:
- Correctness and accuracy
- Completeness of answer
- Technical depth
- Clarity of explanation

Format your response EXACTLY as:
Score: X/${maxPoints}
Feedback: [Your feedback here]`;

    const result = await model.generateContent(prompt);
    const response = result.response.text();
    
    // Parse score and feedback
    const scoreMatch = response.match(/Score:\s*(\d+)/);
    const feedbackMatch = response.match(/Feedback:\s*(.+)/s);

    const score = scoreMatch ? parseInt(scoreMatch[1]) : Math.floor(maxPoints * 0.5);
    const feedback = feedbackMatch ? feedbackMatch[1].trim() : 'Answer evaluated.';

    res.json({ 
      score: Math.min(score, maxPoints),
      feedback 
    });
  } catch (error) {
    console.error('Answer evaluation error:', error);
    res.status(500).json({ error: 'Failed to evaluate answer', message: error.message });
  }
};

// Generate candidate summary
export const generateSummary = async (req, res) => {
  try {
    const { candidate } = req.body;

    const prompt = `Create a brief interview summary for this candidate:

Name: ${candidate.name}
Total Score: ${candidate.score}/120

Questions & Performance:
${candidate.questions.map((q, i) => `
Q${i + 1} (${q.difficulty}): ${q.text}
Answer: ${candidate.answers[i]?.text || 'No answer'}
Score: ${candidate.answers[i]?.score || 0}/${q.points}
`).join('\n')}

Provide a 2-3 sentence summary highlighting:
- Overall performance level
- Key strengths
- Areas for improvement

Keep it professional and concise.`;

    const result = await model.generateContent(prompt);
    const summary = result.response.text().trim();

    res.json({ summary });
  } catch (error) {
    console.error('Summary generation error:', error);
    res.status(500).json({ 
      error: 'Failed to generate summary', 
      message: error.message,
      summary: 'Summary generation failed.'
    });
  }
};