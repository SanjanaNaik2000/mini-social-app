const User = require('./models/User');

const FIRST_POST_POINTS = 100;
const ENGAGEMENT_POINTS = 5;
const DAILY_ENGAGEMENT_LIMIT = 15;

const today = () => new Date().toISOString().slice(0, 10);

const snapshot = (user) => ({
  points: user.points,
  firstPostRewarded: user.dailyFirstPostRewarded,
  completedPosts: user.dailyRewardedPosts.length,
  engagementLimit: DAILY_ENGAGEMENT_LIMIT,
  pointsRemaining:
    (user.dailyFirstPostRewarded ? 0 : FIRST_POST_POINTS) +
    (DAILY_ENGAGEMENT_LIMIT - user.dailyRewardedPosts.length) * ENGAGEMENT_POINTS,
});

async function resetIfNewDay(userId, date) {
  await User.updateOne(
    { _id: userId, dailyRewardDate: { $ne: date } },
    [
      {
        $set: {
        points: { $ifNull: ['$points', 50] },
        dailyRewardDate: date,
        dailyFirstPostRewarded: false,
        dailyLikedPosts: [],
        dailyCommentedPosts: [],
        dailyRewardedPosts: [],
        },
      },
    ],
    { updatePipeline: true }
  );
}

async function getDailyRewards(userId) {
  await resetIfNewDay(userId, today());
  const user = await User.findById(userId).select(
    'points dailyFirstPostRewarded dailyRewardedPosts'
  );
  return user ? snapshot(user) : null;
}

async function awardFirstPost(userId) {
  const date = today();
  await resetIfNewDay(userId, date);
  const updated = await User.findOneAndUpdate(
    { _id: userId, dailyRewardDate: date, dailyFirstPostRewarded: false },
    { $set: { dailyFirstPostRewarded: true }, $inc: { points: FIRST_POST_POINTS } },
    { new: true }
  ).select('points dailyFirstPostRewarded dailyRewardedPosts');
  return updated ? snapshot(updated) : getDailyRewards(userId);
}

async function recordEngagement(userId, postId, action) {
  const date = today();
  await resetIfNewDay(userId, date);

  const likedPosts = {
    $setUnion: [{ $ifNull: ['$dailyLikedPosts', []] }, action === 'like' ? [postId] : []],
  };
  const commentedPosts = {
    $setUnion: [{ $ifNull: ['$dailyCommentedPosts', []] }, action === 'comment' ? [postId] : []],
  };
  const alreadyRewarded = { $in: [postId, { $ifNull: ['$dailyRewardedPosts', []] }] };
  const eligible = {
    $and: [
      { $in: [postId, likedPosts] },
      { $in: [postId, commentedPosts] },
      { $not: [alreadyRewarded] },
      { $lt: [{ $size: { $ifNull: ['$dailyRewardedPosts', []] } }, DAILY_ENGAGEMENT_LIMIT] },
    ],
  };

  const updated = await User.findByIdAndUpdate(
    userId,
    [
      { $set: { dailyLikedPosts: likedPosts, dailyCommentedPosts: commentedPosts } },
      {
        $set: {
          dailyRewardedPosts: {
            $cond: [
              eligible,
              { $concatArrays: [{ $ifNull: ['$dailyRewardedPosts', []] }, [postId]] },
              { $ifNull: ['$dailyRewardedPosts', []] },
            ],
          },
          points: {
            $add: [
              { $ifNull: ['$points', 50] },
              { $cond: [eligible, ENGAGEMENT_POINTS, 0] },
            ],
          },
        },
      },
    ],
    { new: true, updatePipeline: true }
  ).select('points dailyFirstPostRewarded dailyRewardedPosts');

  return updated ? snapshot(updated) : null;
}

module.exports = { awardFirstPost, getDailyRewards, recordEngagement };