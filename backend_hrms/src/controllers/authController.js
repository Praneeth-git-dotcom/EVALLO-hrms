// controllers/auth.js
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Organisation, User, Log, sequelize } = require('../models');
require('dotenv').config();

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  console.error('FATAL: JWT_SECRET is not set in environment!');
  // do not throw here so app can start in dev if you prefer — but it's good to know.
}

function sanitizeUser(userInstance) {
  if (!userInstance) return null;
  const { id, email, name, organisation_id, createdAt, updatedAt } = userInstance;
  return { id, email, name, organisation_id, createdAt, updatedAt };
}

exports.register = async (req, res) => {
  try {
    const { orgName, adminName, email, password } = req.body ?? {};

    // Basic validation
    if (!orgName || !adminName || !email || !password) {
      return res.status(400).json({ message: 'orgName, adminName, email and password are required' });
    }

    // Prevent duplicate email
    const existing = await User.findOne({ where: { email } });
    if (existing) return res.status(409).json({ message: 'Email already in use' });

    // Use a transaction so org + admin are created atomically
    const result = await sequelize.transaction(async (tx) => {
      const org = await Organisation.create({ name: orgName }, { transaction: tx });

      const password_hash = await bcrypt.hash(password, 10);

      const user = await User.create({
        organisation_id: org.id,
        email,
        password_hash,
        name: adminName
      }, { transaction: tx });

      await Log.create({
        organisation_id: org.id,
        user_id: user.id,
        action: 'organisation_created',
        meta: { orgName }
      }, { transaction: tx });

      // return both to outer scope
      return { org, user };
    });

    const { org, user } = result;

    // Ensure JWT secret exists
    if (!JWT_SECRET) {
      console.warn('JWT_SECRET not set — issuing unsigned token (NOT RECOMMENDED)');
    }

    const token = jwt.sign(
      { userId: user.id, orgId: org.id },
      JWT_SECRET || 'dev-secret', // use fallback for dev, but set env in production
      { expiresIn: '8h' }
    );

    res.status(201).json({
      token,
      user: sanitizeUser(user),
      organisation: { id: org.id, name: org.name }
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ message: 'Registration failed' });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body ?? {};
    if (!email || !password) return res.status(400).json({ message: 'Email and password are required' });

    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) return res.status(401).json({ message: 'Invalid credentials' });

    if (!JWT_SECRET) console.warn('JWT_SECRET not set — using fallback secret; set JWT_SECRET for production');

    const token = jwt.sign(
      { userId: user.id, orgId: user.organisation_id },
      JWT_SECRET || 'dev-secret',
      { expiresIn: '8h' }
    );

    await Log.create({
      organisation_id: user.organisation_id,
      user_id: user.id,
      action: 'login',
      meta: { email }
    }).catch((e) => console.warn('Failed to write login log:', e));

    res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Login failed' });
  }
};
