const cron = require('node-cron');
const { Op } = require('sequelize');
const { Reminder, User, Profile } = require('../models'); // Asumo que tienes un modelo Profile
const emailService = require('../services/emailService');
const logger = require('../config/logger');
const dayjs = require('dayjs'); // Necesitarás 'dayjs'
const utc = require('dayjs/plugin/utc');
const timezone = require('dayjs/plugin/timezone');
dayjs.extend(utc);
dayjs.extend(timezone);

/**
 * ¡El reto más grande es la zona horaria!
 * El servidor corre en UTC. Un usuario en Nueva York (GMT-4) que pide un
 * recordatorio a las "12:30" lo quiere a las 12:30 en SU HORA, no a las 12:30 UTC.
 *
 * Esta solución asume que has guardado la zona horaria del usuario
 * (ej: 'America/New_York') en su modelo `Profile`.
 * Si no lo has hecho, ¡DEBES HACERLO! Es la única forma de hacer esto bien.
 *
 * Solución Simple (Temporal) si NO tienes zonas horarias:
 * const now = dayjs().format('HH:mm:00'); // Hora del SERVIDOR
 */

async function checkAndSendReminders() {
  logger.info('CRON: Checking for reminders to send...');

  // 1. Obtener todas las zonas horarias distintas de nuestros usuarios
  //    (Asumiendo que está en Profile.timezone)
  const usersWithTimezone = await Profile.findAll({
    attributes: ['timezone'],
    group: ['timezone'],
    where: {
      timezone: { [Op.not]: null }
    }
  });
  const timezones = usersWithTimezone.map(p => p.timezone);

  // Si no hay usuarios con zona horaria, no podemos hacer nada.
  if (!timezones.length) {
    logger.warn('CRON: No users found with a timezone. Skipping reminder job.');
    return;
  }

  // 2. Por cada zona horaria, ver qué hora es y buscar recordatorios
  for (const tz of timezones) {
    try {
      // 3. Calcular la hora actual EN ESA ZONA HORARIA
      // dayjs().tz('America/New_York') -> '2025-10-29T12:30:01-04:00'
      // .format('HH:mm:00') -> '12:30:00'
      const nowInZone = dayjs().tz(tz).format('HH:mm:00');

      // 4. Buscar todos los recordatorios habilitados para esa hora
      //    que pertenezcan a usuarios DE ESA ZONA HORARIA
      const reminders = await Reminder.findAll({
        where: {
          time: nowInZone,
          isEnabled: true,
        },
        include: {
          model: User,
          as: 'user',
          required: true,
          attributes: ['name', 'email'],
          include: {
            model: Profile,
            as: 'profile',
            required: true,
            where: { timezone: tz }
          }
        }
      });

      // 5. Enviar los correos
      if (reminders.length > 0) {
        logger.info(`CRON: Found ${reminders.length} reminders for ${tz} at ${nowInZone}`);
        for (const reminder of reminders) {
          await emailService.sendFoodReminder(
            reminder.user.email,
            reminder.user.name,
            reminder.name
          );
        }
      }
    } catch (e) {
      logger.error(`CRON: Failed to process timezone ${tz}: ${e.message}`);
    }
  }
}

module.exports = {
  // Tarea que se ejecuta cada minuto de cada día
  startReminderJob() {
    logger.info('Starting reminder job. Will run every minute.');
    // '* * * * *' = cada minuto
    cron.schedule('* * * * *', checkAndSendReminders);
  }
};