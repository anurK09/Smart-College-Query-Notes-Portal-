// controllers/adminController.js
const Admin = require('../models/Admin');
const Question = require('../models/Question');
const Note = require('../models/Note');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Admin login
const adminLogin = async (req, res) => {
  const { username, password } = req.body;
  const admin = await Admin.findOne({ username });

  if (!admin) return res.status(401).json({ error: "Invalid credentials" });

  const isMatch = await bcrypt.compare(password, admin.password);
  if (!isMatch) return res.status(401).json({ error: "Invalid credentials" });

  const token = jwt.sign({ id: admin._id }, process.env.JWT_SECRET, { expiresIn: "2h" });
  res.json({ token });
};


const getUnansweredQuestions = async (req, res) => {
  try {
    const questions = await Question.find({ isAnswered: false });
    res.status(200).json(questions);
  } catch (error) {
    console.error('Error fetching unanswered questions:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};




// Answer a question
// make sure it's imported

const answerQuestion = async (req, res) => {
  const { questionId, answer } = req.body;

  try {
    const question = await Question.findById(questionId);
    if (!question) {
      return res.status(404).json({ message: "Question not found" });
    }

    question.answer = answer;
    question.status = 'answered'; 
question.isAnswered = true; // ✅ Mark as answered
    await question.save();

    res.status(200).json({ message: "Answer saved successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
};






// Upload Notes

const uploadNotes = async (req, res) => {
  console.log("📥 uploadNotes called", req.body, req.file);
  try {
    const { subject, unit, link } = req.body;
    const normalizedSubject = subject.trim().toLowerCase();
    const normalizedUnit = unit.trim().toLowerCase();
    if (!normalizedSubject || !normalizedUnit || (!req.file && !link)) {
      return res.status(400).json({ error: "Please provide subject, unit, and either a file or a link." });
    }

    // Check for duplicate
    const existing = await Note.findOne({ subject: normalizedSubject, unit: normalizedUnit });

    if (existing) {
      return res.status(409).json({ message: "Notes for this subject and unit already exist." });
    }

   const noteData = {
  subject: normalizedSubject,
  unit: normalizedUnit,
  fileLink: link || null,
  fileLink: `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`
};



    const newNote = new Note(noteData);
    await newNote.save();
    // ✅ Delete the question if questionId is present
    if (req.body.questionId) {
      await Question.findByIdAndDelete(req.body.questionId);
    }

    console.log("✅ Sending success response to frontend");
    res.status(201).json({ message: "Note uploaded successfully" });

  } catch (error) {
    console.error("Upload Notes Error:", error);
    res.status(500).json({ error: "Upload failed" });
  }
};
 





const getAnsweredQuestions = async (req, res) => {
  try {
    const questions = await Question.find({ isAnswered: true });
    res.json(questions);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch answered questions' });
  }
};


module.exports = {
  adminLogin,
  getUnansweredQuestions,
  answerQuestion,
  uploadNotes,
  getAnsweredQuestions // ✅ Add this here too
};




// const Admin = require('../models/Admin');
// const Question = require('../models/Question');
// const Note = require('../models/Note');
// const bcrypt = require('bcryptjs');
// const jwt = require('jsonwebtoken');

// // Admin login with email
// const transporter = require('../config/emailConfig');

// const adminLogin = async (req, res) => {
//   const { emailOrUsername, password } = req.body;

//   try {
//     // 1. Find admin
//     const admin = await Admin.findOne({
//       $or: [
//         { email: emailOrUsername },
//         { username: emailOrUsername }
//       ]
//     });

//     if (!admin) return res.status(401).json({ error: "Invalid credentials" });

//     // 2. Verify password
//     const isMatch = await bcrypt.compare(password, admin.password);
//     if (!isMatch) return res.status(401).json({ error: "Invalid credentials" });

//     // 3. Generate token
//     const token = jwt.sign({ id: admin._id }, process.env.JWT_SECRET, { expiresIn: "2h" });

//     // 4. Send login email
//     try {
//       const mailOptions = {
//         from: `"Smart Query" <${process.env.EMAIL_USER}>`,
//         to: admin.email,
//         subject: 'Successful Login Notification',
//         html: `
//           <h3>Admin Login Alert</h3>
//           <p>You successfully logged in at ${new Date().toLocaleString()}</p>
//           <p>If this wasn't you, please secure your account.</p>
//         `
//       };

//       const info = await transporter.sendMail(mailOptions);
//       console.log('📧 Email sent:', info.messageId);
//     } catch (emailError) {
//       console.error('❌ Email sending failed:', emailError);
//       // Don't fail the login if email fails, just log it
//     }

//     // ... rest of your code ...
//   } catch (error) {
//     console.error('Login error:', error);
//     res.status(500).json({ error: "Login failed" });
//   }
// };

// // Get unanswered questions
// const getUnansweredQuestions = async (req, res) => {
//   try {
//     const questions = await Question.find({ isAnswered: false });
//     res.status(200).json(questions);
//   } catch (error) {
//     console.error('Error fetching unanswered questions:', error);
//     res.status(500).json({ message: 'Internal Server Error' });
//   }
// };

// // Answer a question
// const answerQuestion = async (req, res) => {
//   const { questionId, answer } = req.body;

//   try {
//     const question = await Question.findById(questionId);
//     if (!question) {
//       return res.status(404).json({ message: "Question not found" });
//     }

//     question.answer = answer;
//     question.status = 'answered';
//     question.isAnswered = true;
//     await question.save();

//     res.status(200).json({ message: "Answer saved successfully" });
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: "Internal server error" });
//   }
// };

// // Upload Notes
// const uploadNotes = async (req, res) => {
//   console.log("📥 uploadNotes called", req.body, req.file);
//   try {
//     const { subject, unit, link } = req.body;
//     const normalizedSubject = subject.trim().toLowerCase();
//     const normalizedUnit = unit.trim().toLowerCase();
    
//     if (!normalizedSubject || !normalizedUnit || (!req.file && !link)) {
//       return res.status(400).json({ error: "Please provide subject, unit, and either a file or a link." });
//     }

//     // Check for duplicate
//     const existing = await Note.findOne({ 
//       subject: normalizedSubject, 
//       unit: normalizedUnit 
//     });

//     if (existing) {
//       return res.status(409).json({ message: "Notes for this subject and unit already exist." });
//     }

//     const noteData = {
//       subject: normalizedSubject,
//       unit: normalizedUnit,
//       fileLink: link || `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`
//     };

//     const newNote = new Note(noteData);
//     await newNote.save();
    
//     // Delete the question if questionId is present
//     if (req.body.questionId) {
//       await Question.findByIdAndDelete(req.body.questionId);
//     }

//     console.log("✅ Sending success response to frontend");
//     res.status(201).json({ message: "Note uploaded successfully" });

//   } catch (error) {
//     console.error("Upload Notes Error:", error);
//     res.status(500).json({ error: "Upload failed" });
//   }
// };

// // Get answered questions
// const getAnsweredQuestions = async (req, res) => {
//   try {
//     const questions = await Question.find({ isAnswered: true });
//     res.json(questions);
//   } catch (error) {
//     res.status(500).json({ error: 'Failed to fetch answered questions' });
//   }
// };

// module.exports = {
//   adminLogin,
//   getUnansweredQuestions,
//   answerQuestion,
//   uploadNotes,
//   getAnsweredQuestions
// };