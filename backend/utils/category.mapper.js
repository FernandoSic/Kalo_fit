'use strict';

// Diccionario para marcas. Se revisará primero para darle prioridad.
const brandKeywords = {
  // ID 11: Restaurante / Procesado
  11: ['mcdonald\'s', 'starbucks', 'kellogg\'s', 'lay\'s', 'kraft', 'nestle', 'coca-cola', 'pepsi', 'subway', 'pizza hut', 'burger king'],
};

// Diccionario para categorías generales. Se revisará después.
const generalCategoryKeywords = {
  // ID 2: Frutas
  2: ['apple', 'banana', 'orange', 'strawberry', 'grape', 'peach', 'mango', 'pineapple', 'fruit'],
  // ID 3: Vegetales
  3: ['carrot', 'broccoli', 'spinach', 'potato', 'tomato', 'cucumber', 'lettuce', 'onion', 'vegetable'],
  // ID 4: Granos y Legumbres
  4: ['bean', 'rice', 'lentil', 'oat', 'bread', 'pasta', 'cereal', 'flour', 'quinoa', 'corn'],
  // ID 5: Carnes y Aves
  5: ['beef', 'chicken', 'pork', 'turkey', 'lamb', 'steak', 'sausage'],
  // ID 6: Pescados y Mariscos
  6: ['salmon', 'tuna', 'shrimp', 'cod', 'fish', 'crab', 'lobster'],
  // ID 7: Lácteos y Huevos
  7: ['milk', 'cheese', 'yogurt', 'butter', 'egg'],
  // ID 8: Bebidas
  8: ['juice', 'water', 'soda', 'tea', 'coffee', 'drink'],
  // ID 9: Snacks y Dulces
  9: ['chips', 'cookie', 'cake', 'candy', 'chocolate', 'cracker', 'popcorn'],
};

// Esta función recibe la descripción de un alimento y devuelve el ID de la categoría correcta.
exports.getCategoryIdByDescription = (description) => {
  if (!description) return 1; // Fallback a 'General'
  const lowerCaseDescription = description.toLowerCase();

  // Paso 1: Revisar primero si es un producto de marca
  for (const categoryId in brandKeywords) {
    if (brandKeywords[categoryId].some(keyword => lowerCaseDescription.includes(keyword))) {
      return parseInt(categoryId, 10);
    }
  }

  // Paso 2: Si no es de marca, revisar las categorías generales
  for (const categoryId in generalCategoryKeywords) {
    if (generalCategoryKeywords[categoryId].some(keyword => lowerCaseDescription.includes(keyword))) {
      return parseInt(categoryId, 10);
    }
  }

  // Paso 3: Si no coincide con nada, es 'General'
  return 1;
};