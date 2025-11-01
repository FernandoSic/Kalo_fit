"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class FoodCategory extends Model {
    static associate(models) {
      FoodCategory.belongsTo(models.User, {
        foreignKey: "createdBy",
        as: "creator",
      });
      FoodCategory.hasMany(models.Food, {
        foreignKey: "foodcategoryId",
        as: "foods",
        onDelete: "CASCADE",
        hooks: true,
      });
    }
  }
  FoodCategory.init(
    {
      name: DataTypes.STRING,
      isPublic: {tyope: DataTypes.BOOLEAN, defaultValue: false}, //agregar campo isPublic para poner categorias publicas o privadas
      createdBy: DataTypes.BIGINT,
    },
    {
      sequelize,
      modelName: "FoodCategory",
    }
  );
  return FoodCategory;
};
  
