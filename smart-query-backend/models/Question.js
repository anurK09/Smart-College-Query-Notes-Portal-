const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  questionText: { type: String, required: true },
  answer: { type: String, default: "" },
  type: { type: String, enum: ['general', 'notes'], default: 'general' },
  status: { type: String, enum: ['answered', 'unanswered'], default: 'unanswered' },
  createdAt: { type: Date, default: Date.now },
  isAnswered: { type: Boolean, default: false }, // ✅ include this

});

module.exports = mongoose.model("Question", questionSchema);
