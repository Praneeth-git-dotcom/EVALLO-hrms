// src/middlewares/authMiddleware.js
const jwt = require('jsonwebtoken');
require('dotenv').config();

exports.authMiddleware = (req, res, next) => {
  try {
    const auth = req.headers.authorization || "";
    const token = (auth.split(" ")[1]) || null;
    if (!token) return res.status(401).json({ message: "No token provided" });

    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { userId: payload.userId, orgId: payload.orgId };
    return next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid token" });
  }
};
