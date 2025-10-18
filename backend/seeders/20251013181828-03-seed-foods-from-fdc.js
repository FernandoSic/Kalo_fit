'use strict';
const fdcService = require('../services/fdc.service');
// ¡Importamos nuestro nuevo mapeador!
const { getCategoryIdByDescription } = require('../utils/category.mapper');

module.exports = {
  async up(queryInterface, Sequelize) {
    try {
      console.log('Iniciando precarga de alimentos desde FDC...');
      const DEFAULT_USER_ID = 1;

      const randomPage = Math.floor(Math.random() * 200) + 1;
      console.log(`Paso 1: Obteniendo la lista de alimentos (página ${randomPage})...`);
      
      const foodList = await fdcService.listFoods(randomPage, 100);

      console.log(`Paso 2: Obteniendo detalles completos para ${foodList.length} alimentos...`);
      const detailPromises = foodList.map(food => fdcService.foodById(food.fdcId));
      const detailedFoods = await Promise.all(detailPromises);

      const foodsToInsert = detailedFoods.map(food => {
        const calorieNutrient = food.foodNutrients.find(n => n.nutrient && n.nutrient.id === 1008);
        const caloriesPerGram = calorieNutrient ? (calorieNutrient.amount / 100) : 0;
        
        // ¡Aquí ocurre la magia! Usamos el mapeador para obtener el ID de la categoría
        const foodCategoryId = getCategoryIdByDescription(food.description);

        return {
          name: food.description,
          caloriesPerGram: caloriesPerGram.toFixed(2),
          foodCategoryId: foodCategoryId, // Asignamos el ID dinámico
          createdBy: DEFAULT_USER_ID,
          isCustom: false,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
      }).filter(food => food.caloriesPerGram > 0);

      if (foodsToInsert.length > 0) {
        await queryInterface.bulkInsert('Food', foodsToInsert, {});
        console.log(`✅ ¡Éxito! ${foodsToInsert.length} alimentos con detalles y categorías han sido insertados.`);
      } else {
        console.log('⚠️ No se encontraron alimentos con datos de calorías en esta página. Intenta de nuevo.');
      }

    } catch (error) {
      console.error('❌ Error al insertar los alimentos desde FDC:', error.message);
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Food', { isCustom: false }, {});
  }
};