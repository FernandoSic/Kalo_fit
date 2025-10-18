'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // Usamos el ID=1 para el usuario "System" que creamos en el primer seeder
    const defaultUserId = 1;

    await queryInterface.bulkInsert('FoodCategories', [
      { id: 1, name: 'General', createdBy: defaultUserId, createdAt: new Date(), updatedAt: new Date() },
      { id: 2, name: 'Frutas', createdBy: defaultUserId, createdAt: new Date(), updatedAt: new Date() },
      { id: 3, name: 'Vegetales', createdBy: defaultUserId, createdAt: new Date(), updatedAt: new Date() },
      { id: 4, name: 'Granos y Legumbres', createdBy: defaultUserId, createdAt: new Date(), updatedAt: new Date() },
      { id: 5, name: 'Carnes y Aves', createdBy: defaultUserId, createdAt: new Date(), updatedAt: new Date() },
      { id: 6, name: 'Pescados y Mariscos', createdBy: defaultUserId, createdAt: new Date(), updatedAt: new Date() },
      { id: 7, name: 'Lácteos y Huevos', createdBy: defaultUserId, createdAt: new Date(), updatedAt: new Date() },
      { id: 8, name: 'Bebidas', createdBy: defaultUserId, createdAt: new Date(), updatedAt: new Date() },
      { id: 9, name: 'Snacks y Dulces', createdBy: defaultUserId, createdAt: new Date(), updatedAt: new Date() },
      { id: 10, name: 'Personalizados', createdBy: defaultUserId, createdAt: new Date(), updatedAt: new Date() },
      { id: 11, name: 'Restaurante / Procesado', createdBy: defaultUserId, createdAt: new Date(), updatedAt: new Date() }
    ], {});
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('FoodCategories', null, {});
  }
};