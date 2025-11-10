'use strict';
const { FoodCategory } = require('../models');

// Corregí los nombres para que coincidan con tu seeder -02- (ej. 'Fruits' -> 'Frutas')
const CATEGORY_NAMES = [
  'General',
  'Frutas',
  'Vegetales',
  'Granos y Legumbres',
  'Carnes y Aves',
  'Pescados y Mariscos',
  'Lácteos y Huevos',
  'Bebidas',
  'Snacks y Dulces',
  'Personalizados',
  'Restaurante / Procesado',
];

const DEFAULT_CATEGORY_NAME = CATEGORY_NAMES[0];

// Palabras clave asociadas a cada categoría
const CATEGORY_KEYWORDS = {
  'Restaurante / Procesado': ['mcdonald', 'starbucks', 'kellogg', 'lay', 'kraft', 'nestle', 'coca-cola', 'pepsi', 'subway', 'pizza hut', 'burger king'],
  'Frutas': ['apple', 'banana', 'orange', 'strawberry', 'grape', 'peach', 'mango', 'pineapple', 'fruit'],
  'Vegetales': ['carrot', 'broccoli', 'spinach', 'potato', 'tomato', 'cucumber', 'lettuce', 'onion', 'vegetable'],
  'Granos y Legumbres': ['bean', 'rice', 'lentil', 'oat', 'bread', 'pasta', 'cereal', 'flour', 'quinoa', 'corn'],
  'Carnes y Aves': ['beef', 'chicken', 'pork', 'turkey', 'lamb', 'steak', 'sausage'],
  'Pescados y Mariscos': ['salmon', 'tuna', 'shrimp', 'cod', 'fish', 'crab', 'lobster'],
  'Lácteos y Huevos': ['milk', 'cheese', 'yogurt', 'butter', 'egg'],
  'Bebidas': ['juice', 'water', 'soda', 'tea', 'coffee', 'drink'],
  'Snacks y Dulces': ['chips', 'cookie', 'cake', 'candy', 'chocolate', 'cracker', 'popcorn'],
};

// Caché del mapa (comienza vacío)
let categoryMapCache = null;

/**
 * Función interna que carga el mapa de categorías DESDE LA BASE DE DATOS.
 * Se asegura de que las categorías del seeder -02- existan.
 */
async function loadCategories() {
  // Si el mapa ya está cargado, lo devuelve
  if (categoryMapCache) {
    return categoryMapCache;
  }

  console.log("Category Mapper: Mapa vacío, cargando categorías desde la base de datos...");
  const categories = await FoodCategory.findAll();
  
  if (!categories || categories.length === 0) {
    // Este es el error.
    throw new Error("Category map is empty. El Seeder '-02-create-default-category' debe ejecutarse primero.");
  }

  const tempMap = {};
  categories.forEach(cat => {
    // Solo añade al mapa las categorías que conocemos
    if (CATEGORY_NAMES.includes(cat.name)) {
      tempMap[cat.name] = cat.id;
    }
  });
  
  console.log("Category Mapper: Mapa de categorías cargado exitosamente.");
  categoryMapCache = tempMap; // Guardar en caché
  return categoryMapCache;
}

// Exportamos la función de carga para que el seeder la llame
module.exports.loadCategories = loadCategories;

/**
 * Función principal que obtiene el ID de la categoría.
 * AHORA ES SÍNCRONA, pero asume que 'loadCategories' ya fue llamado.
 */
exports.getCategoryIdByDescription = (description) => {
  // Si el caché no se ha cargado, lanza el error.
  if (!categoryMapCache || Object.keys(categoryMapCache).length === 0) {
    throw new Error('Category map is empty. Llama a loadCategories() primero.');
  }
  
  const categoryDefaultId = categoryMapCache[DEFAULT_CATEGORY_NAME];
  if (!description) return categoryDefaultId;
  
  const lowerCaseDescription = description.toLowerCase();

  // Prioridad: Restaurant / Processed
  const restaurantId = categoryMapCache['Restaurante / Procesado'];
  if (restaurantId && CATEGORY_KEYWORDS['Restaurante / Procesado'].some(keyword => lowerCaseDescription.includes(keyword))) {
    return restaurantId;
  }

  // Resto de categorías
  for (const [name, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    if (keywords.some(keyword => lowerCaseDescription.includes(keyword))) {
      const categoryId = categoryMapCache[name];
      if (categoryId) {
        return categoryId;
      }
    }
  }
  
  // Si no coincide, General
  return categoryDefaultId;
};