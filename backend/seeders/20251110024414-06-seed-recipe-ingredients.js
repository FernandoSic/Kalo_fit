'use strict';
const fdcService = require('../services/fdc.service'); 
const { Food } = require('../models');

module.exports = {
  async up(queryInterface, Sequelize) {
    const { getCategoryIdByDescription, loadCategories } = require('../utils/category.mapper');
    console.log('--- Iniciando Seeder de Ingredientes Específicos (Receta) ---');
    await loadCategories();
    
    const DEFAULT_USER_ID = 1;

    // --- TÉRMINOS DE BÚSQUEDA MEJORADOS ---
    const ingredientsToFind = [
      'Yogurt, plain, whole milk', // Más específico para asegurar calorías
      'Lemon, raw', 
      'Cilantro, raw', // 'fresh' a veces falla, 'raw' es más confiable
      'Spices, pepper, black', // Término oficial de la API
      'Salt, table'             // Término oficial de la API
    ];
    
    let insertedCount = 0;

    for (const searchTerm of ingredientsToFind) {
      try {
        console.log(`Buscando ingrediente: "${searchTerm}"...`);
        const searchResult = await fdcService.searchFoods(searchTerm, 1, 1);
        
        if (!searchResult || !searchResult.foods || searchResult.foods.length === 0) {
          console.log(`⚠️ No se encontró resultado de API para "${searchTerm}".`);
          continue;
        }
        
        const fdcId = searchResult.foods[0].fdcId;
        const food = await fdcService.foodById(fdcId);
        
        const existingFood = await Food.findOne({ where: { name: food.description } });
        if (existingFood) {
          console.log(`👍 Ingrediente "${food.description}" ya existe en la BD. Saltando.`);
          continue;
        }
        
        const calorieNutrient = food.foodNutrients?.find(n => n.nutrient && n.nutrient.id === 1008);
        const caloriesPerGram = calorieNutrient ? (calorieNutrient.amount / 100) : 0;
        
        // --- CAMBIO DE LÓGICA ---
        // Permitimos ingredientes con 0 calorías (como sal, pimienta)
        // pero evitamos los que tienen calorías NULAS (datos incompletos).
        if (caloriesPerGram == null) { // '==' captura 'null' y 'undefined'
           console.log(`⚠️ Ingrediente "${searchTerm}" no tiene datos de calorías (null). Saltando.`);
          continue;
        }
        // --- FIN DEL CAMBIO ---

        const foodCategoryId = await getCategoryIdByDescription(food.description);

        const foodPayload = {
          name: food.description,
          caloriesPerGram: caloriesPerGram.toFixed(2),
          foodCategoryId: foodCategoryId,
          createdBy: DEFAULT_USER_ID,
          isCustom: false,
          createdAt: new Date(),
          updatedAt: new Date(),
        };

        await queryInterface.bulkInsert('Food', [foodPayload], {});
        console.log(`✅ Ingrediente "${food.description}" insertado.`);
        insertedCount++;

      } catch (error) {
        console.error(`❌ Error procesando "${searchTerm}": ${error.message}`);
      }
    }
    console.log(`🎉 Seeder de ingredientes de receta completado. ${insertedCount} nuevos ingredientes insertados.`);
  },

  async down(queryInterface, Sequelize) {
    // No es necesario un 'down' específico, 
    // el seeder -03- (que borra isCustom: false) limpiará estos también.
  }
};