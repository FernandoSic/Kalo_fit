'use strict';
const fdcService = require('../services/fdc.service');

// Pequeña utilidad para pausar entre lotes
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

module.exports = {
  async up(queryInterface, Sequelize) {
    // 1. Importamos las funciones DENTRO de 'up'
    const { getCategoryIdByDescription, loadCategories } = require('../utils/category.mapper');

    console.log('Iniciando precarga de alimentos desde FDC...');

    // --- ¡PASO CRÍTICO! ---
    // 2. Carga el mapa AHORA, después de que el seeder -02- corrió.
    try {
      await loadCategories();
    } catch (loadError) {
      console.error(`❌ Error fatal: No se pudo cargar el mapa de categorías.`, loadError.message);
      // Detiene la ejecución si el mapa no se puede cargar
      throw loadError;
    }
    // --- FIN DEL PASO CRÍTICO ---

    const DEFAULT_USER_ID = 1;
    const TOTAL_BATCHES = 20;
    const FOODS_PER_BATCH = 50;
    const MAX_API_PAGE = 200;
    let totalFoodsInserted = 0;

    try {
      for (let i = 0; i < TOTAL_BATCHES; i++) {
        console.log(`--- Iniciando Lote ${i + 1} de ${TOTAL_BATCHES} ---`);

        const randomPage = Math.floor(Math.random() * MAX_API_PAGE) + 1;
        console.log(`Paso 1: Obteniendo ${FOODS_PER_BATCH} alimentos (página ${randomPage})...`);
        
        const foodList = await fdcService.listFoods(randomPage, FOODS_PER_BATCH);

        console.log(`Paso 2: Obteniendo detalles completos para ${foodList.length} alimentos...`);
        const detailPromises = foodList.map(food => fdcService.foodById(food.fdcId));
        const results = await Promise.allSettled(detailPromises);

        const detailedFoods = results
          .filter(res => res.status === 'fulfilled')
          .map(res => res.value);
        
        const failedCount = results.filter(res => res.status === 'rejected').length;
        if (failedCount > 0) {
          console.log(`⚠️  ${failedCount} alimentos no se pudieron obtener (API 404) y fueron omitidos.`);
        }

        // 3. Mapeamos (ahora es síncrono y más fácil)
        const foodsToInsert = detailedFoods.map(food => {
          const calorieNutrient = food.foodNutrients?.find(n => n.nutrient && n.nutrient.id === 1008);
          const caloriesPerGram = calorieNutrient ? (calorieNutrient.amount / 100) : 0;
          
          // ¡Llamada síncrona! No necesita 'await'
          const foodCategoryId = getCategoryIdByDescription(food.description); 

          return {
            name: food.description,
            caloriesPerGram: caloriesPerGram.toFixed(2),
            foodCategoryId: foodCategoryId,
            createdBy: DEFAULT_USER_ID,
            isCustom: false,
            createdAt: new Date(),
            updatedAt: new Date(),
            caloriesPerGramValue: caloriesPerGram // Columna temporal para filtrar
          };
        }).filter(food => food.caloriesPerGramValue > 0); // Filtramos por calorías

        // (Opcional) Eliminamos la columna temporal antes de insertar
        foodsToInsert.forEach(food => delete food.caloriesPerGramValue);

        if (foodsToInsert.length > 0) {
          await queryInterface.bulkInsert('Food', foodsToInsert, {});
          totalFoodsInserted += foodsToInsert.length;
          console.log(`✅ Lote ${i + 1} insertado con ${foodsToInsert.length} alimentos.`);
        } else {
          console.log(`⚠️ Lote ${i + 1} no arrojó alimentos con calorías. Saltando.`);
        }

        if (i < TOTAL_BATCHES - 1) {
          console.log('...Pausando 1 segundo para evitar límite de API...');
          await sleep(1000);
        }
      }

      console.log(`🎉 ¡Éxito! Proceso completado. Total de alimentos insertados: ${totalFoodsInserted}.`);

    } catch (error) {
      console.error(`❌ Error durante el proceso de seeding: ${error.message}`);
      console.log(`Parcialmente completado. ${totalFoodsInserted} alimentos fueron insertados antes del error.`);
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Food', { isCustom: false }, {});
  }
};