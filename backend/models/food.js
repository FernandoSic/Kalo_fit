"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class Food extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      Food.belongsTo(models.FoodCategory, {
        foreignKey: "foodCategoryId",
        as: "category",
      });
      Food.belongsTo(models.User, {
        foreignKey: "createdBy",
        as: "creator",
      });
    }
  }
  Food.init(
    {
      name: DataTypes.STRING,
      caloriesPerGram: DataTypes.DECIMAL,
      foodCategoryId: DataTypes.BIGINT,
      createdBy: DataTypes.BIGINT,
      isCustom: DataTypes.BOOLEAN,
    },
    {
      sequelize,
      modelName: "Food",
    }
  );
  return Food;
};
