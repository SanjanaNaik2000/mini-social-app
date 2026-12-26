const mongoose = require('mongoose');

// Collection 1 of 2: users
const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, trim: true, lowercase: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    password: { type: String, required: true, select: false }, // bcrypt hash
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
