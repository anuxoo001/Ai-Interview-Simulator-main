const Interview = require('../models/Interview');

// Dummy questions by role/topic
const getDummyQuestions = (role, topic) => {
  const questionTemplates = {
    frontend: {
      react: [
        'What are React Hooks and how do you use useState and useEffect?',
        'Explain the difference between useCallback, useMemo, and useRef.',
        'How would you optimize a React app for performance?',
        'What is the Virtual DOM and how does React Reconciliation work?',
        'Describe how you would implement authentication in a React app.'
      ],
      javascript: [
        'Explain event delegation and its benefits.',
        'What is a closure and provide an example?',
        'How does prototypal inheritance work in JavaScript?',
        'What are Promises vs async/await?',
        'Explain the differences between var, let, and const.'
      ]
    },
    backend: {
      nodejs: [
        'Explain the Node.js event loop.',
        'What is middleware in Express.js?',
        'How do you handle authentication in Node.js?',
        'Explain streaming in Node.js.',
        'What is the difference between Node.js and Deno?'
      ]
    },
    // Add more...
    default: [
      'Tell me about yourself.',
      'Why do you want to work here?',
      'What are your strengths and weaknesses?',
      'Describe a challenging project you worked on.',
      'Where do you see yourself in 5 years?'
    ]
  };

  const category = questionTemplates[role] || questionTemplates[role.toLowerCase()];
  const questions = (category && category[topic]) ? category[topic].slice(0, 5) : questionTemplates.default.slice(0, 5);
  
  return questions.map((text, index) => ({
    text,
    questionIndex: index
  }));
};

// @desc    Generate interview questions
// @route   POST /api/interviews/generate-questions
// @access  Private
const generateQuestions = async (req, res) => {
  try {
    const { role, topic } = req.body;

    if (!role || !topic) {
      return res.status(400).json({
        success: false,
        error: 'Role and topic are required'
      });
    }

    const userId = req.user.id;

    // Generate questions
    const questions = getDummyQuestions(role, topic);

    // Create interview session
    const interview = await Interview.create({
      userId,
      questions,
      role,
      topic
    });

    res.status(201).json({
      success: true,
      data: {
        sessionId: interview._id,
        questions: interview.questions,
        role,
        topic
      }
    });
  } catch (error) {
    console.error('Generate questions error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error generating questions'
    });
  }
};

// @desc    Submit answer and get feedback
// @route   POST /api/interviews/submit-answer/:sessionId
// @access  Private
const submitAnswer = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { answer, questionIndex } = req.body;
    const userId = req.user.id;

    if (!answer || questionIndex === undefined) {
      return res.status(400).json({
        success: false,
        error: 'Answer and questionIndex are required'
      });
    }

    // Find and validate interview
    const interview = await Interview.findOne({ _id: sessionId, userId });
    
    if (!interview) {
      return res.status(404).json({
        success: false,
        error: 'Interview session not found or access denied'
      });
    }

    if (interview.status === 'completed') {
      return res.status(400).json({
        success: false,
        error: 'Interview session is already completed'
      });
    }

    // Add answer
    interview.answers.push({ text: answer, questionIndex: parseInt(questionIndex) });
    
    // Generate feedback
    const feedback = generateFeedback(answer, interview.questions[questionIndex]?.text || '');
    interview.feedback.push({
      ...feedback,
      questionIndex: parseInt(questionIndex)
    });

    // Check if all questions answered
    const answeredCount = interview.answers.length;
    if (answeredCount >= interview.questions.length) {
      interview.status = 'completed';
    }

    await interview.save();

    res.json({
      success: true,
      data: {
        feedback: feedback.text,
        score: feedback.score,
        completed: interview.status === 'completed',
        progress: Math.round((answeredCount / interview.questions.length) * 100)
      }
    });
  } catch (error) {
    console.error('Submit answer error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error processing answer'
    });
  }
};

const generateFeedback = (answer, question) => {
  const score = Math.min(10, Math.max(1, Math.round(
    (answer.length / 10) + 
    (answer.includes('experience') || answer.includes('project') ? 2 : 0) +
    (answer.length > 100 ? 1 : 0)
  )));

  let feedbackText;
  if (score >= 8) {
    feedbackText = 'Excellent response! Clear, detailed, and demonstrates strong understanding.';
  } else if (score >= 6) {
    feedbackText = 'Good response. Consider adding more specific examples or technical details.';
  } else if (score >= 4) {
    feedbackText = 'Fair response. Try to be more specific and use concrete examples.';
  } else {
    feedbackText = 'Needs improvement. Expand on your answer with relevant experience and examples.';
  }

  return { text: feedbackText, score };
};

const getHistory = async (req, res) => {
  try {
    const userId = req.user.id;
    const interviews = await Interview.find({ userId })
      .sort({ createdAt: -1 });

    res.json({ success: true, data: interviews });
  } catch (error) {
    console.error('Get history error:', error);
    res.status(500).json({ success: false, error: 'Server error fetching history' });
  }
};

module.exports = {
  generateQuestions,
  submitAnswer,
  getHistory
};

