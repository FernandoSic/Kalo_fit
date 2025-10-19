// utils/passwordReset.js
const crypto = require('crypto');
const transporter = require('../config/mailer');


function generateNumericCode() {
  const n = crypto.randomInt(0, 1_000_000);        // 0..999999
  return String(n).padStart(6, '0');               // "000123"
}
function hashCode(code) {
  return crypto.createHash('sha256').update(code, 'utf8').digest('hex');
}

// 10 minutos y 5 intentos es razonable para la demo
const CODE_TTL_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 5;

// “Enviar” el código (para demo: consola; en prod: nodemailer)
async function sendResetCode(email, code) {
  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: email,
    subject: 'Código de restablecimiento de contraseña',
    html: `
      <h3>Restablecimiento de contraseña</h3>
      <p>Su código de verificación es: <strong>${code}</strong></p>
      <p>Este código es válido por 10 minutos.</p>
    `
  });
}

module.exports = { generateNumericCode, hashCode, CODE_TTL_MS, MAX_ATTEMPTS, sendResetCode };
