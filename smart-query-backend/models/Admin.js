// const mongoose = require('mongoose');

// const adminSchema = new mongoose.Schema({
//   username: { type: String, required: true },
//   password: { type: String, required: true } // will be hashed
// });

// module.exports = mongoose.model("Admin", adminSchema);

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const adminSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true
  },
  username: {
    type: String,
    required: true,
    unique: true
  },
  // Keep any existing fields
}, { timestamps: true });

// Password hashing
adminSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

module.exports = mongoose.model('Admin', adminSchema);