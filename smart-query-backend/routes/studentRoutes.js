// routes/studentRoutes.js
const express = require('express');
const router = express.Router();
const {
  askQuestion,
  getSimilarAnswer,
  requestNotes
} = require('../controllers/studentController');

// Student asks a question
router.post('/ask-question', askQuestion);

// Search for similar answer
router.get('/search-answer', getSimilarAnswer);

// Request for notes
router.post('/request-notes', requestNotes);

router.get('/semantic-search', getSimilarAnswer);

module.exports = router;
