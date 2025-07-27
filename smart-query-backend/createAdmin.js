// // createAdmin.js
// const mongoose = require("mongoose");
// const dotenv = require("dotenv");
// const bcrypt = require("bcryptjs");
// const Admin = require("./models/Admin");

// dotenv.config();

// mongoose.connect(process.env.MONGO_URI)
//   .then(async () => {
//     const hashedPassword = await bcrypt.hash("admin123", 10); // You can change password here
//     const admin = new Admin({ username: "admin", password: hashedPassword });
//     await admin.save();
//     console.log("✅ Admin created successfully");
//     process.exit();
//   })
//   .catch(err => {
//     console.error("❌ Error creating admin:", err);
//     process.exit();
//   });





// Updated createAdmin.js
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");
const Admin = require("./models/Admin");

dotenv.config();

// Exit with proper error code on unhandled rejections
process.on('unhandledRejection', (err) => {
  console.error('❌ Unhandled rejection:', err);
  process.exit(1);
});

// Updated MongoDB connection options
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(async () => {
  try {
    console.log("🔗 Connected to MongoDB");
    
    // Check if admin already exists
    const existingAdmin = await Admin.findOne({ 
      $or: [
        { email: "anur22aiml@cmrit.ac.in" },
        { username: "admin" }
      ]
    });

    if (existingAdmin) {
      console.log("ℹ️ Admin already exists:");
      console.log(`Email: ${existingAdmin.email}`);
      console.log(`Username: ${existingAdmin.username}`);
      process.exit(0);
    }

    // Create new admin
    const hashedPassword = await bcrypt.hash("admin123", 12);
    const admin = new Admin({ 
      email: "anur22aiml@cmrit.ac.in",
      username: "admin", 
      password: hashedPassword,
      createdAt: new Date()
    });

    await admin.save();
    console.log("✅ Admin created successfully");
    console.log(`📧 Email: ${admin.email}`);
    console.log(`👤 Username: admin`);
    console.log(`🔑 Password: admin123`);
    console.log(`🆔 ID: ${admin._id}`);
    
    process.exit(0);
  } catch (err) {
    console.error("❌ Error creating admin:", err);
    process.exit(1);
  }
})
.catch(err => {
  console.error("❌ MongoDB connection error:", err);
  process.exit(1);
});