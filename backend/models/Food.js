const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Food = sequelize.define(
  "Food",
  {
    name: { type: DataTypes.STRING, allowNull: false },
    grams: { type: DataTypes.INTEGER, allowNull: false },
    tags: { type: DataTypes.STRING },
    time: { type: DataTypes.TIME, allowNull: false },
  },
  {
    tableName: "foods",
    timestamps: true,
  }
);

module.exports = Food;
