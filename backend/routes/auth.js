const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const transporter = require('../config/mailer');
const { User } = require('../models');

const {
  issueTokenPair,
  rotateRefresh,
  verifyRefresh,
  refreshStore,
  refreshCookieOpts,
} = require("../utils/tokens");

const {
  APP_ORIGIN = "http://localhost:3000",      // dónde vive tu frontend
  EMAIL_TOKEN_SECRET = process.env.JWT_SECRET // compatibilidad con tu config actual
} = process.env;



/**
 * Helper: construye la URL de verificación para el frontend.
 * @param {string} token
 * @returns {string}
 */
function buildVerifyUrl(token) {
  // ej: https://app.tu-dominio.com/verify-email/<token>
  return `${APP_ORIGIN.replace(/\/+$/, "")}/verify-email/${token}`;
}

const router = express.Router();

// Temporary in-memory store for tokens
const verificationTokens = new Map();

/**
 * POST /auth/register
 * Crea usuario y envía un email con link de verificación.
 */
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, confirmPassword } = req.body;
    if (!name?.trim()) return res.status(422).json({ message: "Name is required" });
    if (!email?.trim()) return res.status(422).json({ message: "Email is required" });
    if (!password?.trim() || !confirmPassword?.trim()) {
      return res.status(422).json({ message: "Passwords are required" });
    }
    if (password !== confirmPassword) {
      return res.status(422).json({ message: "Passwords do not match" });
    }
    // Prevent duplicates
    const existing = await User.findOne({ where: { email } });
    if (existing) return res.status(422).json({ message: 'Email already registered' });

    const hashPassword = await bcrypt.hash(password, 10);
    const newUser = await User.create({
      name,
      email,
      hashPassword,
      isConfirmed: false
    });

    // Generate verification token
    const token = jwt.sign({ email }, EMAIL_TOKEN_SECRET, { expiresIn: '1h' });
    verificationTokens.set(email, token);


    // Send email
    const verifyUrl = buildVerifyUrl(token);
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

/**
 * GET /auth/verify/:token
 * Verifica email. Mantiene compatibilidad con tu enfoque original.
 */
router.get('/verify/:token', async (req, res) => {
  try {
    const token = req.params.token;
    const decoded = jwt.verify(token, EMAIL_TOKEN_SECRET);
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

/**
 * POST /auth/login
 * Emite **access token** (JSON) y **refresh token** (cookie HttpOnly).
 */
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

   // 4) Emitir tokens con nuestras utilidades centralizadas
    const safeUser = { id: String(user.id), role: user.role || "user" };
    const { access, refresh } = issueTokenPair(safeUser);

    res.cookie("refresh_token", refresh, refreshCookieOpts)
    return res.json({ accessToken: access, message: 'Login successful' });
  } catch (err) {
    console.error({ err });
    res.status(500).json({ message: 'Error logging in', error: err.message });
  }
});

/**
 * POST /auth/refresh
 * Usa la **cookie** `refresh_token` para:
 *  - verificar y validar contra `refreshStore`
 *  - **rotar** el refresh token
 *  - emitir un nuevo **access token**
 */
router.post("/refresh", async (req, res) => {
  const token = req.cookies?.refresh_token;
  if (!token) return res.status(401).json({ error: "No refresh token cookie" });

  try {
    const payload = verifyRefresh(token); // { sub, jti, iat, exp }
    const record = refreshStore.get(payload.jti);

    if (!record || record.revoked)
      return res.status(403).json({ error: "Refresh invalid or revoked" });

    // Recupera al usuario (mínimo id/role). Aquí basta con payload.sub + role por defecto,
    // o puedes consultarlo realmente en tu DB si quieres forzar "estado fresco".
    const user = await User.findByPk(payload.sub);
    if (!user) return res.status(404).json({ error: "User not found" });

    const safeUser = { id: String(user.id), role: user.role || "user" };

    const { access, refresh } = rotateRefresh(payload.jti, safeUser);

    // Regraba la cookie con el nuevo refresh
    res.cookie("refresh_token", refresh, refreshCookieOpts);

    return res.json({ access_token: access });
  } catch (err) {
    return res.status(401).json({ error: "Refresh invalid or expired" });
  }
});


/**
 * POST /auth/logout
 * Revoca el refresh token actual (si existe) y limpia la cookie.
 */
router.post("/logout", (req, res) => {
  const token = req.cookies?.refresh_token;
  if (token) {
    try {
      const payload = verifyRefresh(token);
      const entry = refreshStore.get(payload.jti);
      if (entry) entry.revoked = true;
    } catch {
      // token inválido/expirado: lo ignoramos
    }
  }
  res.clearCookie("refresh_token", refreshCookieOpts);
  return res.json({ message: "Logout successful" });
});


module.exports = router;
