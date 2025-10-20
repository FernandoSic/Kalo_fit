'use strict';
const { User } = require('../models');

module.exports = {
  async up(queryInterface, Sequelize) {
    // Usamos el ID=1 para el usuario "System" que creamos en el primer seeder
    const defaultUser = await User.findOne({ where: { email: 'system@kalo.fit' } });

    await queryInterface.bulkInsert('FoodCategories', [
      { name: 'General', createdBy: defaultUser.id, createdAt: new Date(), updatedAt: new Date() },
      { name: 'Frutas', createdBy: defaultUser.id, createdAt: new Date(), updatedAt: new Date() },
      { name: 'Vegetales', createdBy: defaultUser.id, createdAt: new Date(), updatedAt: new Date() },
      { name: 'Granos y Legumbres', createdBy: defaultUser.id, createdAt: new Date(), updatedAt: new Date() },
      { name: 'Carnes y Aves', createdBy: defaultUser.id, createdAt: new Date(), updatedAt: new Date() },
      { name: 'Pescados y Mariscos', createdBy: defaultUser.id, createdAt: new Date(), updatedAt: new Date() },
      { name: 'Lácteos y Huevos', createdBy: defaultUser.id, createdAt: new Date(), updatedAt: new Date() },
      { name: 'Bebidas', createdBy: defaultUser.id, createdAt: new Date(), updatedAt: new Date() },
      { name: 'Snacks y Dulces', createdBy: defaultUser.id, createdAt: new Date(), updatedAt: new Date() },
      { name: 'Personalizados', createdBy: defaultUser.id, createdAt: new Date(), updatedAt: new Date() },
      { name: 'Restaurante / Procesado', createdBy: defaultUser.id, createdAt: new Date(), updatedAt: new Date() }
    ], {});
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('FoodCategories', null, {});
  }
};
