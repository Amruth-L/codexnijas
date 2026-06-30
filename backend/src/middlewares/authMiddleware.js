import pool from '../utils/db.js';
import jwt from 'jsonwebtoken';

export const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'supersecretjwtkey_for_hackathon');

      const result = await pool.query('SELECT id, name, email, life_score FROM public.users WHERE id = $1', [decoded.id]);
      req.user = result.rows[0];
      req.user._id = req.user.id; // Compatibility

      next();
    } catch (error) {
      console.error(error);
      res.status(401).json({ message: 'Not authorized, token failed' });
    }
  }

  if (!token) {
    res.status(401).json({ message: 'Not authorized, no token' });
  }
};
