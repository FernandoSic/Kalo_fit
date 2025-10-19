const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const transporter = require('../config/mailer');
const { User, PasswordReset } = require('../models');

const {
  issueTokenPair,
  rotateRefresh,
  verifyRefresh,
  refreshStore,
  refreshCookieOpts,
} = require("../utils/tokens");

const {
  generateNumericCode,
  hashCode,
  CODE_TTL_MS,
  MAX_ATTEMPTS,
  sendResetCode,
} = require("../utils/passwordReset");
const logger = require('../config/logger');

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
    logger.error({ message: "Error in /auth/register", error: err.message, stack: err.stack });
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
    logger.error({ message: "Error in /auth/verify/:token", error: err.message, stack: err.stack });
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
    logger.error({ message: "Error in /auth/login", error: err.message, stack: err.stack });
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

    return res.json({ accessToken: access });
  } catch (err) {
    logger.error({ message: "Error in /auth/refresh", error: err.message, stack: err.stack });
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

/**
 * POST /auth/forgot
 * Body: { email }
 * Envía un código numérico si la cuenta existe.
 */
router.post("/forgot-password", async (req, res, next) => {
  try {
    const { email } = req.body || {};

    if (!email || typeof email !== "string") {
      return res.status(400).json({ message: "El email es requerido" });
    }

    // Mensaje neutro para no revelar si el correo existe
    const NEUTRAL = {
      message: "Si el correo existe, hemos enviado un código de verificación.",
    };

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.json(NEUTRAL);
    }

    const code = generateNumericCode();

    await PasswordReset.create({
      userId: user.id,
      codeHash: hashCode(code),
      expiresAt: new Date(Date.now() + CODE_TTL_MS),
      attempts: 0,
      consumed: false,
      ip: req.ip,
      userAgent: req.get("user-agent") || "",
    });

    await sendResetCode(user.email, code);

    return res.json(NEUTRAL);
  } catch (err) {
    logger.error({
      message: "Error en /auth/forgot",
      error: err.message,
      stack: err.stack,
    });
    next(err);
  }
});


/**
 * POST /auth/reset
 * Body: { email, code, password, confirmPassword }
 * Verifica el código, cambia la contraseña y marca el código como usado.
 */
router.post("/reset-password", async (req, res, next) => {
  try {
    const { email, code, password, confirmPassword } = req.body || {};

    if (!email || !code || !password || !confirmPassword) {
      return res
        .status(400)
        .json({ message: "Todos los campos son requeridos" });
    }
    if (password !== confirmPassword) {
      return res.status(400).json({ message: "Las contraseñas no coinciden" });
    }
    if (!/^\d{6}$/.test(code)) {
      return res
        .status(400)
        .json({ message: "El código debe tener 6 dígitos numéricos" });
    }

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(400).json({ message: "Código inválido o expirado" });
    }

    const reset = await PasswordReset.findOne({
      where: { userId: user.id, consumed: false },
      order: [["createdAt", "DESC"]],
    });

    if (!reset) {
      return res.status(400).json({ message: "Código inválido o expirado" });
    }

    if (new Date(reset.expiresAt).getTime() < Date.now()) {
      return res.status(400).json({ message: "Código expirado" });
    }

    if (reset.attempts >= MAX_ATTEMPTS) {
      return res
        .status(400)
        .json({ message: "Demasiados intentos. Solicita un nuevo código." });
    }

    reset.attempts += 1;
    const valid = hashCode(code) === reset.codeHash;

    if (!valid) {
      await reset.save();
      return res.status(400).json({ message: "Código inválido o expirado" });
    }

    reset.consumed = true;
    await reset.save();

    user.hashPassword = await bcrypt.hash(password, 10);
    await user.save();

    return res.json({ message: "Contraseña actualizada correctamente" });
  } catch (err) {
    logger.error({
      message: "Error en /auth/reset",
      error: err.message,
      stack: err.stack,
    });
    next(err);
  }
});

module.exports = router;
