// middleware/auth.js
// const jwt = require('jsonwebtoken');

// const verifyToken = (req, res, next) => {
//   const authHeader = req.headers.authorization;

//   if (!authHeader || !authHeader.startsWith("Bearer "))
//     return res.status(403).json({ error: "Access denied" });

//   const token = authHeader.split(" ")[1];

//   try {
//     const decoded = jwt.verify(token, process.env.JWT_SECRET);
//     req.user = decoded;
//     next();
//   } catch (err) {
//     return res.status(401).json({ error: "Invalid token" });
//   }
// };

// module.exports = { verifyToken };



// const jwt = require('jsonwebtoken');
// const Admin = require('../models/Admin');
// const Student = require('../models/student');

// const verifyToken = async (req, res, next) => {
//   const authHeader = req.headers.authorization;

//   if (!authHeader || !authHeader.startsWith("Bearer ")) {
//     return res.status(403).json({ error: "Access denied. Token required." });
//   }

//   const token = authHeader.split(" ")[1];

//   try {
//     const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
//     // Check if user exists in either admin or student collection
//     let user = await Admin.findById(decoded.id).select('-password');
//     let userType = 'admin';
    
//     if (!user) {
//       user = await Student.findById(decoded.id).select('-password');
//       userType = 'student';
//       if (!user) {
//         return res.status(404).json({ error: "User not found" });
//       }
//     }

//     // Attach user and role information to request
//     req.user = user;
//     req.userType = userType;
//     req.token = token;
    
//     next();
//   } catch (err) {
//     console.error('Token verification error:', err);
//     return res.status(401).json({ error: "Invalid or expired token" });
//   }
// };

// const isAdmin = (req, res, next) => {
//   if (req.userType !== 'admin') {
//     return res.status(403).json({ 
//       error: "Access forbidden. Admin privileges required." 
//     });
//   }
//   next();
// };

// const isStudent = (req, res, next) => {
//   if (req.userType !== 'student') {
//     return res.status(403).json({ 
//       error: "Access forbidden. Student account required." 
//     });
//   }
//   next();
// };

// module.exports = {
//   verifyToken,
//   isAdmin,
//   isStudent
// };



const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const Student = require('../models/student');

const verifyToken = async (req, res, next) => {
  // Debug: Log incoming request details
  console.log(`[${new Date().toISOString()}] Auth middleware triggered for:`, {
    method: req.method,
    path: req.path,
    headers: req.headers
  });

  // 1. Extract token from header
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    console.warn('Authorization header missing or malformed');
    return res.status(403).json({ 
      success: false,
      error: "Access denied. Token required in format: Bearer <token>" 
    });
  }

  const token = authHeader.split(" ")[1];
  if (!token) {
    console.warn('Token not found in authorization header');
    return res.status(403).json({ 
      success: false,
      error: "Access denied. Token not provided" 
    });
  }

  try {
    // 2. Verify JWT token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (!decoded?.id) {
      console.warn('Token decoded but missing ID:', decoded);
      return res.status(401).json({ 
        success: false,
        error: "Invalid token structure" 
      });
    }

    console.log('Token successfully decoded for ID:', decoded.id);

    // 3. Find user in database
    let user = await Admin.findById(decoded.id).select('-password').lean();
    let userType = 'admin';
    
    if (!user) {
      console.log('Admin not found, checking student collection...');
      user = await Student.findById(decoded.id).select('-password').lean();
      userType = 'student';
      
      if (!user) {
        console.warn('User not found in any collection for ID:', decoded.id);
        return res.status(404).json({ 
          success: false,
          error: "User account not found" 
        });
      }
    }

    console.log(`Authenticated as ${userType}:`, { 
      id: user._id,
      email: user.email || user.username 
    });

    // 4. Attach user to request
    req.user = user;
    req.userType = userType;
    req.token = token;
    
    next();
  } catch (err) {
    // Handle specific JWT errors
    let errorMessage = "Authentication failed";
    if (err.name === 'TokenExpiredError') {
      errorMessage = "Token expired";
      console.warn('Expired token attempt');
    } else if (err.name === 'JsonWebTokenError') {
      errorMessage = "Invalid token";
      console.warn('Invalid token attempt:', err.message);
    } else {
      console.error('Unexpected auth error:', err);
    }

    return res.status(401).json({ 
      success: false,
      error: errorMessage,
      details: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

const isAdmin = (req, res, next) => {
  if (req.userType !== 'admin') {
    console.warn(`Admin access denied for ${req.userType} user:`, req.user._id);
    return res.status(403).json({ 
      success: false,
      error: "Access forbidden. Admin privileges required." 
    });
  }
  console.log('Admin access granted for:', req.user._id);
  next();
};

const isStudent = (req, res, next) => {
  if (req.userType !== 'student') {
    console.warn(`Student access denied for ${req.userType} user:`, req.user._id);
    return res.status(403).json({ 
      success: false,
      error: "Access forbidden. Student account required." 
    });
  }
  console.log('Student access granted for:', req.user._id);
  next();
};

module.exports = {
  verifyToken,
  isAdmin,
  isStudent
};