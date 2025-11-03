const express = require("express");
const router = express.Router();
const { Recipe, RecipeIngredient, Food, sequelize } = require("../models");

// --- GET /api/recipes: list recipes for the authenticated user ---
router.get("/", async (req, res) => {
  const userId = req.user.id;

  try {
    const recipes = await Recipe.findAll({
      where: {
        userId: userId,
      },
      include: [
        {
          model: RecipeIngredient,
          as: "ingredients",
          attributes: ["quantity", "grams", "foodId", "unitId"],
          required: false,
          include: [
            {
              model: Food,
              as: "food",
              attributes: ["id", "name", "caloriesPerGram"],
              required: false,
              on: {
                id: sequelize.where(sequelize.col('ingredients.foodId'), '=', sequelize.col('ingredients->food.id'))
              }
            },
            {
              model: sequelize.models.Unit,
              as: "unit",
              attributes: ["id", "name"],
              required: false,
              on: {
                id: sequelize.where(sequelize.col('ingredients.unitId'), '=', sequelize.col('ingredients->unit.id'))
              }
            },
          ],
        },
      ],

      attributes: ["id", "name", "servings", "totalCalories", "createdAt"],
    });

    res.json(recipes);
  } catch (error) {
    console.error("Error fetching recipes:", error);
    res.status(500).json({ error: "Error fetching recipes." });
  }
});

// --- POST /api/recipes
router.post("/", async (req, res) => {
  const { name, instructions, servings, ingredients } = req.body;
  const userId = req.user.id;
  console.log("User id:", userId);

  if (!name || !ingredients || ingredients.length === 0) {
    return res.status(400).json({ error: "Recipe name and ingredients are required." });
  }

  const t = await sequelize.transaction();

  try {
    let totalCalories = 0;
    let totalGrams = 0;

    const foodIds = ingredients.map((ing) => ing.foodId);
    const foods = await Food.findAll(
      {
        where: { id: foodIds },
        attributes: ["id", "caloriesPerGram"],
      },
      { transaction: t }
    );

    const foodMap = foods.reduce((map, food) => {
      map[food.id] = parseFloat(food.caloriesPerGram);
      return map;
    }, {});

    const ingredientRecordsToCreate = [];

    ingredients.forEach((ing) => {
      const caloriesPerGram = foodMap[ing.foodId];
      const ingredientGrams = parseFloat(ing.grams || ing.quantity);

      if (caloriesPerGram !== undefined && ingredientGrams) {
        totalGrams += ingredientGrams;
        totalCalories += caloriesPerGram * ingredientGrams;

        ingredientRecordsToCreate.push({
          recipeId: null,
          foodId: ing.foodId,
          quantity: parseFloat(ing.quantity),
          unitId: ing.unitId,
          grams: ingredientGrams.toFixed(2),
          createdBy: userId,
        });
      }
    });

    const newRecipe = await Recipe.create(
      {
        name,
        instructions: instructions || null,
        servings: parseInt(servings) || 1,
        totalGrams: totalGrams.toFixed(2),
        totalCalories: totalCalories.toFixed(2),
        userId,
      },
      { transaction: t }
    );

    const finalIngredientRecords = ingredientRecordsToCreate.map((record) => ({
      ...record,
      recipeId: newRecipe.id,
    }));

    await RecipeIngredient.bulkCreate(finalIngredientRecords, { transaction: t });

    await t.commit();

    res.status(201).json({
      recipe: newRecipe,
      caloriesPerServing: totalCalories / (parseInt(servings) || 1),
      message: "Recipe created successfully!",
    });
  } catch (error) {
    await t.rollback();
    console.error("Error creating recipe:", error);
    res.status(500).json({ error: error.message || "Error creating recipe." });
  }
});

module.exports = router;
