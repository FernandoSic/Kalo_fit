'use strict';

module.exports = {
  async up (queryInterface, Sequelize) {
    // Suponiendo que la tabla se llama 'ProductCategories'
    await queryInterface.bulkInsert('ProductCategories', [
      {
        name: 'Suplementos',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'Ropa Deportiva',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'Accesorios',
        createdAt: new Date(),
        updatedAt: new Date()
      }
  ], {});
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('ProductCategories', null, {});
  }
};
