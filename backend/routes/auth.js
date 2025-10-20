const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const transporter = require('../config/mailer');
<<<<<<< HEAD
const { User } = require('../models');
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';
=======
const { User, PasswordReset, EmailVerification } = require('../models');
 const { sha256, signEmailVerification, verifyEmailVerification } = require('../utils/emailVerificationToken');
 const crypto = require('crypto');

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
>>>>>>> GRUP-6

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
    console.log({ newUser });
    // Generate verification token
    const { token, jti, expiresAt } = signEmailVerification({ sub: newUser.id, email });
    await EmailVerification.create({
      userId: newUser.id,
      jtiHash: sha256(jti),
      expiresAt,
      consumed: false
    });

    // Send email
<<<<<<< HEAD
    const verifyUrl = `${FRONTEND_URL}/verify/${token}`;
=======
    const verifyUrl = buildVerifyUrl(token);
>>>>>>> GRUP-6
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
    console.log({
      err
    });
    logger.error({ message: "Error in /auth/register", error: err.message, stack: err.stack });
    res.status(500).json({ message: 'Error registering user', error: err.message });
  }
});


/**
 * POST /auth/resend-verification
 * Body: { email }
 * - Respuesta neutra SIEMPRE.
 * - Si el usuario existe y NO está confirmado:
 *   - invalida (consume) enlaces previos,
 *   - genera un nuevo JWT con jti,
 *   - guarda el hash del jti en DB,
 *   - envía el correo con el nuevo link.
 * - Tiene un cooldown suave (ej. 2 min) para evitar spam sin revelar nada.
 */
router.post('/resend-verification', async (req, res) => {
  try {
    const { email } = req.body || {};
    if (!email || typeof email !== 'string') {
      return res.status(400).json({ message: 'El email es requerido' });
    }

    // Mensaje neutro (no exponemos existencia)
    const NEUTRAL = { message: 'Si la cuenta requiere verificación, hemos enviado un nuevo enlace.' };

    // Buscar usuario
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.json(NEUTRAL);
    }
    if (user.isConfirmed) {
      // Ya verificada → también respuesta neutra
      return res.json(NEUTRAL);
    }

    // Cooldown suave: si hay un registro reciente sin consumir (o no expirado), no enviamos otro
    // sin decirle al cliente (respuesta neutra). Ajusta el intervalo si quieres.
    const COOLDOWN_MS = 2 * 60 * 1000; // 2 minutos
    const now = Date.now();

    const last = await EmailVerification.findOne({
      where: { userId: user.id, consumed: false },
      order: [['createdAt', 'DESC']],
    });

    if (last) {
      const lastCreated = new Date(last.createdAt).getTime();
      if (now - lastCreated < COOLDOWN_MS) {
        // Demasiado pronto para volver a mandar → devolvemos neutro sin enviar
        return res.json(NEUTRAL);
      }
    }

    // Invalida (consume) registros previos no consumidos para que sólo el último quede válido
    await EmailVerification.update(
      { consumed: true },
      { where: { userId: user.id, consumed: false } }
    );

    // Generar nuevo token + registrar en DB
    const { token, jti, expiresAt } = signEmailVerification({
      sub: String(user.id),
      email: user.email,
      ttl: '1h',
    });

    await EmailVerification.create({
      userId: user.id,
      jtiHash: sha256(jti),
      expiresAt,
      consumed: false,
    });

    // Enviar email
    const verifyUrl = buildVerifyUrl(token);
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: user.email,
      subject: 'Confirma tu correo (reenviado)',
      html: `
        <h3>Hola ${user.name || ''}</h3>
        <p>Usa este enlace para confirmar tu correo:</p>
        <p><a href="${verifyUrl}" target="_blank" rel="noopener noreferrer">${verifyUrl}</a></p>
        <p>Este enlace expira en 1 hora.</p>
      `,
    });

    return res.json(NEUTRAL);
  } catch (err) {
    logger.error({ message: 'Error en /auth/resend-verification', error: err.message, stack: err.stack });
    return res.status(500).json({ message: 'No se pudo reenviar el enlace' });
  }
});


/**
 * GET /auth/verify/:token
 * Verifica email. Mantiene compatibilidad con tu enfoque original.
 */
router.get('/verify/:token', async (req, res) => {
  try {
<<<<<<< HEAD
    const { token } = req.params;
    if (!token) {
      console.log('Verification attempted with no token');
      return res.status(400).json({ message: 'No verification token provided' });
=======
    const token = req.params.token;
    const payload = verifyEmailVerification(token);
    const {sub, email,jti } = payload;

    const emailVerification = await EmailVerification.findOne({
      where: { userId: sub, jtiHash: sha256(jti), consumed: false },
      order: [['createdAt', 'DESC']],
    });
    if (!emailVerification) {
      return res.status(400).json({ message: 'Invalid or expired link' });
>>>>>>> GRUP-6
    }
   // Chequear expiración (extra a la de JWT)
   if (new Date(emailVerification.expiresAt).getTime() < Date.now()) {
     return res.status(400).json({ message: 'Invalid or expired link' });
   }

    // decode token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const email = decoded.email;

    // check temporary store if you still use it
    if (!verificationTokens.has(email)) {
      console.log(`Verification failed: token not found for ${email}`);
      // Redirect to frontend with failure state (uses fallback)
      return res.redirect(`${FRONTEND_URL}/verify?status=failed`);
    }

    // find user and mark confirmed
    const user = await User.findOne({ where: { email } });
<<<<<<< HEAD
    if (!user) {
      console.log(`Verification failed: user not found for ${email}`);
      return res.redirect(`${FRONTEND_URL}/verify?status=failed`);
    }
=======
    if (!user) return res.status(404).json({ message: 'Invalid verification link' });
>>>>>>> GRUP-6

    user.isConfirmed = true;
    await user.save();

<<<<<<< HEAD
    // Log to backend console
    console.log(`User verified successfully: ${email}`);

    // Remove the token
    verificationTokens.delete(email);

    // Respond with JSON *and* redirect to frontend success page
    // (the redirect ensures UX in browser; JSON is useful for API clients)
    if (req.headers.accept && req.headers.accept.includes('application/json')) {
      return res.status(200).json({ message: 'User verified successfully' });
    } else {
      return res.redirect(`${FRONTEND_URL}/verify?status=success`);
    }
  } catch (err) {
    console.error('Confirm email error:', err);
    return res.redirect(`${FRONTEND_URL}/verify?status=failed`);
  }
});


// Login route
=======
    emailVerification.consumed = true;
    await emailVerification.save();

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
>>>>>>> GRUP-6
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

<<<<<<< HEAD
// Resend verification email
router.post('/resend-verification', async (req, res) => {
  try {
    const { email } = req.body;


    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.isConfirmed) {
      return res.status(400).json({ message: 'User is already verified' });
    }

    // Generate a new verification token
    const token = jwt.sign({ email }, process.env.JWT_SECRET, { expiresIn: '1h' });
    verificationTokens.set(email, token);
    console.log(`New verification token for ${email}: ${token}`);

    const verifyUrl = `${FRONTEND_URL}/verify/${token}`;

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Resend: Confirm your email',
      html: `
        <h3>Hello ${user.name},</h3>
        <p>You requested a new verification email. Click below to confirm your account:</p>
        <a href="${verifyUrl}">${verifyUrl}</a>
        <p>This link expires in 1 hour.</p>
      `
    });

    res.status(200).json({ message: 'Verification email resent successfully' });
  } catch (err) {
    console.error('Resend verification error:', err);
    res.status(500).json({ message: 'Error resending verification email', error: err.message });
=======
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
>>>>>>> GRUP-6
  }
});


<<<<<<< HEAD
=======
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

>>>>>>> GRUP-6
module.exports = router;
