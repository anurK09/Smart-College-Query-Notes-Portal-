// controllers/studentController.js
const Question = require('../models/Question');
const Note = require('../models/Note');

// Ask a new question
const askQuestion = async (req, res) => {
  try {
    const { questionText, type } = req.body;

    const newQuestion = new Question({
      questionText,
      type: type || 'general',
      status: 'unanswered'
    });

    await newQuestion.save();
    res.status(201).json({ message: "Question submitted. We'll get back soon!" });

  } catch (error) {
     console.log("❌ Ask question error:", error);
    res.status(500).json({ error: "Something went wrong" });
  }
};

// Get similar answer (basic matching)
// At top of file
// At top of file
const natural = require('natural');
const TfIdf = natural.TfIdf;
const tokenizer = new natural.WordTokenizer();

const getSimilarAnswer = async (req, res) => {
  try {
    let query = req.query.q;
    if (!query) return res.status(400).json({ error: "Query is required" });
    
    // Enhanced query preprocessing
    query = query.toLowerCase()
      .replace(/[^\w\s]|_/g, '') // Remove punctuation and underscores
      .replace(/\s+/g, ' ')      // Collapse multiple spaces
      .trim();
    
    const answeredQuestions = await Question.find({ answer: { $ne: null } });
    
    if (answeredQuestions.length === 0) {
      return res.json({ message: "No answered questions yet." });
    }

    const tfidf = new TfIdf();
    const questionTexts = answeredQuestions.map(q => {
      // Preprocess stored questions the same way
      return q.questionText.toLowerCase()
        .replace(/[^\w\s]|_/g, '')
        .replace(/\s+/g, ' ')
        .trim();
    });

    questionTexts.forEach(doc => tfidf.addDocument(doc));

    let bestScore = 0;
    let bestIndex = -1;

    tfidf.tfidfs(query, (i, score) => {
      if (score > bestScore) {
        bestScore = score;
        bestIndex = i;
      }
    });

    // Additional check for meaningful word overlap
    const queryWords = new Set(tokenizer.tokenize(query));
    const bestQuestionWords = new Set(tokenizer.tokenize(questionTexts[bestIndex] || ''));
    
    // Count overlapping words
    let overlap = 0;
    queryWords.forEach(word => {
      if (bestQuestionWords.has(word)) overlap++;
    });

    // Higher threshold and require at least 2 matching words
    if (bestScore > 0.3 && overlap >= 2) {
      return res.json({ answer: answeredQuestions[bestIndex].answer });
    } else {
      return res.json({ message: "No similar question found. Please wait for admin to respond." });
    }

  } catch (error) {
    console.error("Semantic search error:", error);
    res.status(500).json({ error: "Search failed" });
  }
};

// Request for notes
const requestNotes = async (req, res) => {
  try {
    const { subject, unit } = req.body;

    // ✅ Normalize inputs
    const normalizedSubject = subject.trim().toLowerCase();
    const normalizedUnit = unit.trim().toLowerCase();

    const existing = await Note.findOne({
      subject: normalizedSubject,
      unit: normalizedUnit
    });

    if (existing) {
      const noteURL = existing.fileLink || existing.filePath;
      res.json({ noteLink: noteURL });
    } else {
      // Save request as a question for admin to notice
      const noteReq = new Question({
        questionText: `Need notes for ${subject} Unit ${unit}`,
        type: 'notes',
        status: 'unanswered'
      });

      await noteReq.save();
      res.status(201).json({ message: "Note request submitted!" });
    }

  } catch (error) {
    console.log("❌ Notes request error:", error); // helpful for debugging
    res.status(500).json({ error: "Failed to request notes" });
  }
};

module.exports = {
  askQuestion,
  getSimilarAnswer,
  requestNotes
};
