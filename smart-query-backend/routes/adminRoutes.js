// // routes/adminRoutes.js
// const express = require('express');
// const router = express.Router();
// const {
//   adminLogin,
//   getUnansweredQuestions,
//   answerQuestion,
//   uploadNotes,
//    getAnsweredQuestions
// } = require('../controllers/adminController');

// const { verifyToken } = require('../middleware/auth');
// const multer = require('multer');

// // Setup multer for file upload
// const storage = multer.diskStorage({
//   destination: (req, file, cb) => cb(null, 'uploads/'),
//   filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
// });
// const upload = multer({ storage });

// // Admin login
// router.post('/login', adminLogin);

// // Get all unanswered questions
// router.get('/questions', verifyToken, getUnansweredQuestions);

// // Answer a question
// router.post('/answer', verifyToken, answerQuestion);

// // Upload notes (with or without file)
// router.post('/upload-notes', verifyToken, upload.single('file'), uploadNotes);

// // Get only unanswered questions (already exists as /questions)
// router.get('/questions/unanswered', verifyToken, getUnansweredQuestions);

// // Get only answered questions
// // const { getAnsweredQuestions } = require('../controllers/adminController');


// router.get('/questions/answered', verifyToken, getAnsweredQuestions);


// module.exports = router;


// const express = require('express');
// const router = express.Router();
// const {
//   adminLogin,
//   getUnansweredQuestions,
//   answerQuestion,
//   uploadNotes,
//   getAnsweredQuestions
// } = require('../controllers/adminController');

// const { verifyToken, isAdmin } = require('../middleware/auth');
// const multer = require('multer');
// const path = require('path');

// // Configure multer for file uploads
// const storage = multer.diskStorage({
//   destination: (req, file, cb) => {
//     cb(null, 'uploads/');
//   },
//   filename: (req, file, cb) => {
//     const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
//     cb(null, uniqueSuffix + path.extname(file.originalname));
//   }
// });

// const fileFilter = (req, file, cb) => {
//   const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
//   if (allowedTypes.includes(file.mimetype)) {
//     cb(null, true);
//   } else {
//     cb(new Error('Invalid file type. Only PDF and Word documents are allowed.'), false);
//   }
// };

// const upload = multer({
//   storage,
//   fileFilter,
//   limits: {
//     fileSize: 10 * 1024 * 1024 // 10MB limit
//   }
// });

// // Admin authentication routes
// router.post('/login', adminLogin);

// // Question management routes (protected and admin-only)
// router.get('/questions/unanswered', verifyToken, isAdmin, getUnansweredQuestions);
// router.get('/questions/answered', verifyToken, isAdmin, getAnsweredQuestions);
// router.post('/answer', verifyToken, isAdmin, answerQuestion);

// // Notes management routes (protected and admin-only)
// router.post('/upload-notes', 
//   verifyToken, 
//   isAdmin, 
//   upload.single('file'), 
//   uploadNotes
// );

// // Legacy route (keep for backward compatibility)
// router.get('/questions', verifyToken, isAdmin, getUnansweredQuestions);

// module.exports = router;





const express = require('express');
const router = express.Router();
const {
  adminLogin,
  getUnansweredQuestions,
  answerQuestion,
  uploadNotes,
  getAnsweredQuestions
} = require('../controllers/adminController');

const { verifyToken, isAdmin } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');

// Enhanced Multer configuration with better error handling
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const fileExt = path.extname(file.originalname);
    const fileName = `${Date.now()}-${Math.round(Math.random() * 1E9)}${fileExt}`;
    cb(null, fileName);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ];
  
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only PDF and Word documents (max 10MB) are allowed.'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  }
});

// Error handling wrapper for async routes
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// ==================== ADMIN AUTHENTICATION ====================
router.post('/login', asyncHandler(adminLogin));

// ==================== QUESTION MANAGEMENT ====================
router.get('/questions/unanswered', 
  verifyToken, 
  isAdmin, 
  asyncHandler(getUnansweredQuestions)
);

router.get('/questions/answered', 
  verifyToken, 
  isAdmin, 
  asyncHandler(getAnsweredQuestions)
);

router.post('/answer', 
  verifyToken, 
  isAdmin, 
  asyncHandler(answerQuestion)
);

// ==================== NOTES MANAGEMENT ====================
router.post('/upload-notes', 
  verifyToken, 
  isAdmin, 
  upload.single('file'),
  asyncHandler(uploadNotes)
);

// ==================== TEST ROUTES (Safe to remove in production) ====================
router.get('/auth-test', 
  verifyToken, 
  isAdmin, 
  asyncHandler(async (req, res) => {
    res.json({
      success: true,
      message: 'Admin authentication test successful',
      user: {
        id: req.user._id,
        type: req.userType,
        details: req.user
      }
    });
  })
);

router.get('/file-upload-test', 
  verifyToken, 
  isAdmin, 
  asyncHandler(async (req, res) => {
    res.json({
      success: true,
      message: 'This endpoint is ready for file uploads',
      instructions: 'POST to /upload-notes with file, subject, and unit'
    });
  })
);

// ==================== LEGACY ROUTES ====================
router.get('/questions', 
  verifyToken, 
  isAdmin, 
  asyncHandler(getUnansweredQuestions)
);

// Central error handling for upload errors
router.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({
      success: false,
      error: 'File upload error',
      details: err.message
    });
  }
  next(err);
});

module.exports = router;