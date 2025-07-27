const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema({
  subject: { type: String, required: true },
  unit: { type: String, required: true },
  fileLink: { type: String }, // optional
  filePath: { type: String }, // can be file path or Google Drive link
  uploadedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Note", noteSchema);
