'use strict';
// Usamos el servicio que ya tienes
const fdcService = require('../services/fdc.service');

module.exports = {
  async up(queryInterface, Sequelize) {
    try {
      console.log('Iniciando precarga de alimentos desde FDC...');
      const DEFAULT_USER_ID = 1;
      const DEFAULT_CATEGORY_ID = 1;

      const randomPage = Math.floor(Math.random() * 200) + 1;
      console.log(`Paso 1: Obteniendo la lista de alimentos (página ${randomPage})...`);
      
      // Obtenemos la lista resumida de alimentos
      const foodList = await fdcService.listFoods(randomPage, 100); // Pedimos 100 para evitar timeouts

      console.log(`Paso 2: Obteniendo detalles completos para cada uno de los ${foodList.length} alimentos...`);

      // Creamos un array de promesas para pedir los detalles de cada alimento en paralelo
      const detailPromises = foodList.map(food => fdcService.foodById(food.fdcId));
      
      // Esperamos a que todas las peticiones de detalles se completen
      const detailedFoods = await Promise.all(detailPromises);

      const foodsToInsert = detailedFoods.map(food => {
        // Buscamos las calorías (ID 1008) en los datos detallados
        const calorieNutrient = food.foodNutrients.find(n => n.nutrient && n.nutrient.id === 1008);
        
        // La API da el valor por 100g, lo dividimos. Si no existe, es 0.
        const caloriesPerGram = calorieNutrient ? (calorieNutrient.amount / 100) : 0;

        return {
          name: food.description,
          caloriesPerGram: caloriesPerGram.toFixed(2), // Guardamos con 2 decimales
          foodCategoryId: DEFAULT_CATEGORY_ID,
          createdBy: DEFAULT_USER_ID,
          isCustom: false,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
      }).filter(food => food.caloriesPerGram > 0); // Opcional: solo insertamos alimentos con calorías

      if (foodsToInsert.length > 0) {
        await queryInterface.bulkInsert('Food', foodsToInsert, {});
        console.log(`✅ ¡Éxito! ${foodsToInsert.length} alimentos con detalles han sido insertados.`);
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