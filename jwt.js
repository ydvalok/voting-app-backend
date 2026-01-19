const jwt = require('jsonwebtoken');

const jwtAuthMiddleware = (req, res, next) => {
  try {
    const authorization = req.headers.authorization;

    // No header
    if (!authorization) {
      return res.status(401).json({ error: 'Authorization header missing' });
    }
    // Extract token
    const token = authorization.split(' ')[1];
    if (!token) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Attach user
      req.user = decoded;
      next();
    } catch (error) {
      console.log(error);
      return res.status(401).json({ error: 'Invalid token' });
    }

  } catch (error) {
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}; 

// GENERATE TOKEN
const generateToken = (userdata) => {
  return jwt.sign(userdata, process.env.JWT_SECRET, {
    expiresIn: '1h',
  });
};

module.exports = { jwtAuthMiddleware, generateToken };
