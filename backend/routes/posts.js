const router = require('express').Router();
const { isValidObjectId, Types } = require('mongoose');
const Post = require('../models/Post');
const auth = require('../middleware/auth');
const { awardFirstPost, getDailyRewards, recordEngagement } = require('../rewards');

const PAGE_SIZE = 8;
const SORT_FIELDS = { latest: null, liked: 'likeCount', commented: 'commentCount' };
const IMAGE_PATTERN = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

router.param('id', (req, res, next, id) =>
  isValidObjectId(id) ? next() : res.status(404).json({ message: 'Post not found' })
);

/**
 * Public feed with cursor pagination. Unlike skip/limit, a cursor stays fast on
 * deep pages and doesn't repeat posts when new ones arrive.
 * Cursor: "<id>" for latest, "<count>_<id>" for popularity sorts.
 */
router.get('/', async (req, res) => {
  const { sort = 'latest', cursor, search } = req.query;
  const field = Object.hasOwn(SORT_FIELDS, sort) ? SORT_FIELDS[sort] : null;
  const filters = [];

  if (typeof search === 'string' && search.trim()) {
    const rx = new RegExp(escapeRegex(search.trim().slice(0, 50)), 'i');
    filters.push({ $or: [{ text: rx }, { username: rx }] });
  }

  if (typeof cursor === 'string' && cursor) {
    const parts = cursor.split('_');
    const id = parts.pop();
    if (!Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'Bad cursor' });
    if (field) {
      const count = Number(parts[0]) || 0;
      filters.push({ $or: [{ [field]: { $lt: count } }, { [field]: count, _id: { $lt: id } }] });
    } else {
      filters.push({ _id: { $lt: id } });
    }
  }

  // Fetch one extra post to know whether another page exists
  const docs = await Post.find(filters.length ? { $and: filters } : {})
    .sort(field ? { [field]: -1, _id: -1 } : { _id: -1 })
    .limit(PAGE_SIZE + 1)
    .lean();

  const posts = docs.slice(0, PAGE_SIZE);
  const last = posts[posts.length - 1];
  const nextCursor = docs.length > PAGE_SIZE ? (field ? `${last[field]}_${last._id}` : String(last._id)) : null;
  res.json({ posts, nextCursor });
});

// Create a post: text, image, or both
router.post('/', auth, async (req, res) => {
  const text = typeof req.body.text === 'string' ? req.body.text.trim() : '';
  const image = typeof req.body.image === 'string' ? req.body.image : '';

  if (!text && !image) return res.status(400).json({ message: 'Add some text or an image' });
  if (text.length > 2000) return res.status(400).json({ message: 'Text is limited to 2000 characters' });
  if (image && !IMAGE_PATTERN.test(image)) return res.status(400).json({ message: 'Unsupported image' });

  const post = await Post.create({ author: req.user.id, username: req.user.username, text, image });
  const rewards = await awardFirstPost(req.user.id);
  if (!rewards) return res.status(404).json({ message: 'Account not found' });
  res.status(201).json({ post, rewards });
});

// Toggle like. Each update is atomic, so double taps can't corrupt the count.
router.post('/:id/like', auth, async (req, res) => {
  const { id } = req.params;
  const { id: userId, username } = req.user;

  let wasLiked = true;
  let post = await Post.findOneAndUpdate(
    { _id: id, 'likes.user': { $ne: userId } },
    { $push: { likes: { user: userId, username } }, $inc: { likeCount: 1 } },
    { returnDocument: 'after' }
  );
  if (!post) {
    wasLiked = false;
    post = await Post.findOneAndUpdate(
      { _id: id, 'likes.user': userId },
      { $pull: { likes: { user: userId } }, $inc: { likeCount: -1 } },
      { returnDocument: 'after' }
    );
  }
  if (!post) return res.status(404).json({ message: 'Post not found' });
  const rewards = wasLiked
    ? await recordEngagement(userId, id, 'like')
    : await getDailyRewards(userId);
  if (!rewards) return res.status(404).json({ message: 'Account not found' });
  res.json({ post, rewards });
});

router.post('/:id/comments', auth, async (req, res) => {
  const text = typeof req.body.text === 'string' ? req.body.text.trim() : '';
  if (!text || text.length > 500) return res.status(400).json({ message: 'Comment must be 1-500 characters' });

  const post = await Post.findByIdAndUpdate(
    req.params.id,
    { $push: { comments: { user: req.user.id, username: req.user.username, text } }, $inc: { commentCount: 1 } },
    { returnDocument: 'after' }
  );
  if (!post) return res.status(404).json({ message: 'Post not found' });
  const rewards = await recordEngagement(req.user.id, req.params.id, 'comment');
  if (!rewards) return res.status(404).json({ message: 'Account not found' });
  res.status(201).json({ post, rewards });
});

module.exports = router;
