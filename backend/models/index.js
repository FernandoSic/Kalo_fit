// models/index.js

const fs = require('fs');
const path = require('path');
const Sequelize = require('sequelize');
const basename = path.basename(__filename);
const db = {};

// 1. Crear la instancia de Sequelize usando la URL de la base de datos
const sequelize = new Sequelize(process.env.DATABASE_URL, {
  dialect: 'postgres', // Especificamos que usamos PostgreSQL
  // Puedes añadir más opciones de configuración de ser necesario
});

// 2. Cargar todos los archivos de modelo de la carpeta actual
fs
  .readdirSync(__dirname)
  .filter(file => {
    return (
      file.indexOf('.') !== 0 &&
      file !== basename &&
      file.slice(-3) === '.js' &&
      file.indexOf('.test.js') === -1
    );
  })
  .forEach(file => {
    const model = require(path.join(__dirname, file))(sequelize, Sequelize.DataTypes);
    db[model.name] = model;
  });

// 3. Crear las asociaciones entre los modelos si existen
Object.keys(db).forEach(modelName => {
  if (db[modelName].associate) {
    db[modelName].associate(db);
  }
});

// 4. Exportar la conexión y los modelos
db.sequelize = sequelize;
db.Sequelize = Sequelize;

module.exports = db;