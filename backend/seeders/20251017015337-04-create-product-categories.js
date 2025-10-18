'use strict';

module.exports = {
  async up (queryInterface, Sequelize) {
    // Suponiendo que la tabla se llama 'ProductCategories'
    await queryInterface.bulkInsert('ProductCategories', [
      {
        id: 1, // Usamos IDs fijos para poder referenciarlos fácilmente
        name: 'Suplementos',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 2,
        name: 'Ropa Deportiva',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 3,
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