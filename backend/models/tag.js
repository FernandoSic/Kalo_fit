'use strict';
const { Model } = require('sequelize');
module.exports = (sequelize, DataTypes) => {
    class Tag extends Model {
        static associate(models) {
            Tag.belongsTo(models.User, {
                foreignKey: 'UserId',
                as: 'user',
            });
        }
    }
    Tag.init(
        {
            name: { type: DataTypes.STRING },
            createdAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
            updatedAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
        },
        {
            sequelize,
            modelName: 'Tag',
            tableName: 'Tags',
        }
    );
    return Tag;
};
            