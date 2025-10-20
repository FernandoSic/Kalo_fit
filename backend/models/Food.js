const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Food = sequelize.define(
  'Food',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    user: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    caloriesPerGram: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    category: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    personal: {
      type: DataTypes.BOOLEAN,
      defaultValue: true, // siempre true si es creado por el usuario
    },
  },
  {
    tableName: 'foods',
    timestamps: true,
  }
);

module.exports = Food;
