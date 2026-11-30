import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { env } from '../config/env.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ok } from '../utils/apiResponse.js';

function signToken(user) {
  return jwt.sign({ id: user._id, role: user.role }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
}

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+passwordHash');

  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ success: false, message: 'Invalid email or password' });
  }

  if (user.status !== 'Active') {
    return res.status(403).json({ success: false, message: 'User is inactive' });
  }

  const safeUser = await User.findById(user._id).select('-passwordHash').populate('hub employee');
  return ok(res, { token: signToken(user), user: safeUser }, 'Login successful');
});

export const me = asyncHandler(async (req, res) => ok(res, { user: req.user }));

