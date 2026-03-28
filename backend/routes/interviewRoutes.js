const express = require('express');
const router = express.Router();
const { generateQuestions, submitAnswer, getHistory } = require('../controllers/interviewController');
const { protect } = require('../middleware/auth');

// Generate interview questions
router.post('/generate-questions', protect, generateQuestions);

// Submit answer
router.post('/submit-answer/:sessionId', protect, submitAnswer);

// Get interview history
router.get('/history', protect, getHistory);

module.exports = router;

