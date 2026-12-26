const jwt = require('jsonwebtoken');

// Reads "Authorization: Bearer <token>" and attaches the user to the request
module.exports = function auth(req, res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) return res.status(401).json({ message: 'Please log in' });
  try {
    const { id, username } = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id, username };
    next();
  } catch {
    res.status(401).json({ message: 'Session expired, please log in again' });
  }
};
