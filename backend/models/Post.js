const mongoose = require('mongoose');

// Collection 2 of 2: posts. Likes and comments are embedded here,
// so no extra collections are needed.
const likeSchema = new mongoose.Schema(
  { user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, username: String },
  { _id: false }
);

const commentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    username: String,
    text: { type: String, required: true, maxlength: 500 },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const postSchema = new mongoose.Schema(
  {
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    username: { type: String, required: true },
    text: { type: String, default: '', maxlength: 2000 },
    image: { type: String, default: '' }, // compressed data URL
    likes: [likeSchema],
    comments: [commentSchema],
    // Stored counts let the database sort by popularity using an index
    likeCount: { type: Number, default: 0 },
    commentCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

postSchema.index({ likeCount: -1, _id: -1 });
postSchema.index({ commentCount: -1, _id: -1 });

module.exports = mongoose.model('Post', postSchema);
