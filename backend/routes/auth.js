const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const transporter = require('../config/mailer');
const { User } = require('../models');

const router = express.Router();

// Temporary in-memory store for tokens
const verificationTokens = new Map();

// Register route
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, confirmPassword } = req.body;

    if (!name || name.trim() === '') {
      return res.status(422).json({ message: 'Name is required' });
    }
    if (!email || email.trim() === '') {
      return res.status(422).json({ message: 'Email is required' });
    }
    if (!password || !confirmPassword || password.trim() === '' || confirmPassword.trim() === '') {
      return res.status(422).json({ message: 'Passwords are required' });
    }
    // Prevent duplicates
    const existing = await User.findOne({ where: { email } });
    if (existing) return res.status(422).json({ message: 'Email already registered' });

    if (password !== confirmPassword) {
      return res.status(422).json({ message: 'Passwords do not match' });
    }

    const hashPassword = await bcrypt.hash(password, 10);
    const newUser = await User.create({
      name,
      email,
      hashPassword,
      isConfirmed: false
    });

    // Generate verification token
    const token = jwt.sign({ email }, process.env.JWT_SECRET, { expiresIn: '1h' });
    verificationTokens.set(email, token);


    // Send email
    const verifyUrl = `${process.env.APP_URL}/verify-email/${token}`;
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Confirm your email',
      html: `
        <h3>Hello ${name},</h3>
        <p>Click the link below to confirm your email:</p>
        <a href="${verifyUrl}">${verifyUrl}</a>
        <p>This link expires in 1 hour.</p>
      `
    });

    res.status(201).json({ message: 'User registered. Check your email for verification link.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error registering user', error: err.message });
  }
});

// Verify route
router.get('/verify/:token', async (req, res) => {
  try {
    const token = req.params.token;
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const { email } = decoded;

    if (!verificationTokens.has(email)) {
      return res.status(400).json({ message: 'Invalid or expired link' });
    }

    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(404).json({ message: 'Invalid verification link' });

    user.isConfirmed = true;
    await user.save();

    verificationTokens.delete(email);

    res.json({ message: 'Email verified successfully' });
  } catch (err) {
    res.status(400).json({ message: 'Invalid or expired link', error: err.message });
  }
});

// Login route
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(404).json({ message: 'Email or password is incorrect' });

    if (!user.isConfirmed) {
      return res.status(403).json({ message: 'Please verify your email before logging in.' });
    }

    const validPassword = await bcrypt.compare(password, user.hashPassword);
    if (!validPassword) return res.status(400).json({ message: 'Email or password is incorrect' });

    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '1d' });
    res.json({ message: 'Login successful', token });
  } catch (err) {
    res.status(500).json({ message: 'Error logging in', error: err.message });
  }
});

module.exports = router;
