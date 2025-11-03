const { DateTime } = require('luxon');

function parseFlexibleDate(value) {
  if (!value) return DateTime.now();

  let date;

  // Si es un objeto Date de JavaScript
  if (value instanceof Date) {
    date = DateTime.fromJSDate(value);
  }
  // Si es un string, intentar diferentes formatos
  else if (typeof value === 'string') {
    // Intentar formato ISO primero
    date = DateTime.fromISO(value);

    // Si no funciona, intentar formato YYYY-MM-DD
    if (!date.isValid) {
      date = DateTime.fromFormat(value, 'yyyy-MM-dd');
    }

    // Si aún no funciona, intentar formato DD/MM/YYYY
    if (!date.isValid) {
      date = DateTime.fromFormat(value, 'dd/MM/yyyy');
    }

    // Si aún no funciona, intentar formato MM/DD/YYYY
    if (!date.isValid) {
      date = DateTime.fromFormat(value, 'MM/dd/yyyy');
    }
  }

  // Si no se pudo parsear, devolver fecha actual
  return date && date.isValid ? date : DateTime.now();
}

console.log('Testing date parsing:');
console.log('ISO:', parseFlexibleDate('2024-01-15T10:30:00').toISO());
console.log('YYYY-MM-DD:', parseFlexibleDate('2024-01-15').toISO());
console.log('DD/MM/YYYY:', parseFlexibleDate('15/01/2024').toISO());
console.log('MM/DD/YYYY:', parseFlexibleDate('01/15/2024').toISO());
console.log('Invalid:', parseFlexibleDate('invalid-date').toISO());