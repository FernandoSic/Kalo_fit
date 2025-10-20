'use strict';
const { ProductCategory } = require('../models');
module.exports = {
  async up (queryInterface, Sequelize) {
    // Suponiendo que la tabla se llama 'Products'
    const defaultCategory = await ProductCategory.findOne({ where: { name: 'Suplementos' } });
    await queryInterface.bulkInsert('Products', [
      {
        name: 'Proteína Whey Isolate',
        description: 'Proteína de alta calidad para recuperación muscular.',
        price: 49.99,
        stock: 100,
        productCategoryId: defaultCategory.id, // ID de la categoría 'Suplementos'
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'Creatina Monohidratada',
        description: 'Mejora el rendimiento y la fuerza.',
        price: 24.99,
        stock: 150,
        productCategoryId: defaultCategory.id, // ID de la categoría 'Suplementos'
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'Camiseta Técnica Transpirable',
        description: 'Ideal para entrenamientos intensos.',
        price: 29.99,
        stock: 200,
        productCategoryId: defaultCategory.id, // ID de la categoría 'Ropa Deportiva'
        createdAt: new Date(),
        updatedAt: new Date()
      }
  ], {});
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Products', null, {});
  }
};
