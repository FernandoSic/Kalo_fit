'use strict';

const { FoodCategory } = require('../models');


const categoryMap = {};

const DEFAULT_CATEGORY_NAME = 'General';

// Cargar las categorías desde la base de datos al mapa
module.exports.loadCategories = async function loadCategories() {
  const categories = await FoodCategory.findAll();
  console.log(`Loaded ${categories.length} categories from database.`);
  console.log(categories.map(c => c.name));
  categories.forEach(element => {
    categoryMap[element.name] = element.id;
  });
  return categoryMap;
}

// Diccionario para marcas. Se revisará primero para darle prioridad.
const brandKeywords = {
  // ID 11: Restaurante / Procesado
  'Restaurante / Procesado': ['mcdonald\'s', 'starbucks', 'kellogg\'s', 'lay\'s', 'kraft', 'nestle', 'coca-cola', 'pepsi', 'subway', 'pizza hut', 'burger king'],
};

// Diccionario para categorías generales. Se revisará después.
const generalCategoryKeywords = {
  // ID 2: Frutas
  'Frutas': ['apple', 'banana', 'orange', 'strawberry', 'grape', 'peach', 'mango', 'pineapple', 'fruit'],
  // ID 3: Vegetales
  'Vegetales': ['carrot', 'broccoli', 'spinach', 'potato', 'tomato', 'cucumber', 'lettuce', 'onion', 'vegetable'],
  // ID 4: Granos y Legumbres
  'Granos y Legumbres': ['bean', 'rice', 'lentil', 'oat', 'bread', 'pasta', 'cereal', 'flour', 'quinoa', 'corn'],
  // ID 5: Carnes y Aves
  'Carnes y Aves': ['beef', 'chicken', 'pork', 'turkey', 'lamb', 'steak', 'sausage'],
  // ID 6: Pescados y Mariscos
  'Pescados y Mariscos': ['salmon', 'tuna', 'shrimp', 'cod', 'fish', 'crab', 'lobster'],
  // ID 7: Lácteos y Huevos
  'Lácteos y Huevos': ['milk', 'cheese', 'yogurt', 'butter', 'egg'],
  // ID 8: Bebidas
  'Bebidas': ['juice', 'water', 'soda', 'tea', 'coffee', 'drink'],
  // ID 9: Snacks y Dulces
  'Snacks y Dulces': ['chips', 'cookie', 'cake', 'candy', 'chocolate', 'cracker', 'popcorn'],
};

// Esta función recibe la descripción de un alimento y devuelve el ID de la categoría correcta.
exports.getCategoryIdByDescription = (description) => {
  if(Object.keys(categoryMap).length === 0) {
    console.log({
      message: 'Category map is empty, loading categories...',
      categoryMapLength: Object.keys(categoryMap).length,
      categoryMap
    });

    throw new Error('Category map is empty. Please load categories first.');
  }
  const categoryDefaultId = categoryMap[DEFAULT_CATEGORY_NAME];

  if (!description) return categoryDefaultId; // Fallback a 'General'
  const lowerCaseDescription = description.toLowerCase();

  // Paso 1: Revisar primero si es un producto de marca
  for (const categoryName in brandKeywords) {
    if (brandKeywords[categoryName].some(keyword => lowerCaseDescription.includes(keyword))) {
      return parseInt(categoryMap[categoryName], 10);
    }
  }

  // Paso 2: Si no es de marca, revisar las categorías generales
  for (const categoryName in generalCategoryKeywords) {
    if (generalCategoryKeywords[categoryName].some(keyword => lowerCaseDescription.includes(keyword))) {
      return parseInt(categoryMap[categoryName], 10);
    }
  }

  // Paso 3: Si no coincide con nada, es 'General'
  return categoryDefaultId;
};
