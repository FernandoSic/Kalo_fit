"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class Profile extends Model {
    static associate(models) {
      Profile.belongsTo(models.User, {
        foreignKey: "userId",
        as: "user",
      });
    }
  }
  Profile.init(
    {
      userId: {
        type: DataTypes.BIGINT,
        allowNull: false,
      },
      dailyKcalGoal: DataTypes.INTEGER,
      birthDate: DataTypes.DATE,
      weight: DataTypes.DECIMAL,
      height: DataTypes.DECIMAL,
      gender: DataTypes.STRING,
      activityLevel: DataTypes.STRING,
    },
    {
      sequelize,
      modelName: "Profile",
    }
  );
  return Profile;
};
