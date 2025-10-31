var express = require("express");
var router = express.Router();
const { Food, FoodCategory, FoodUnit, sequelize, Op } = require("../models");
const { requireAuth } = require("../middlewares/requireAuth");

router.use(requireAuth);

// POST NEW FOOD
router.post("/", async (req, res) => {
  const { name, caloriesPerGram, foodCategoryId } = req.body;
  const userId = req.user.id;
  try {
    const category = await FoodCategory.findByPk(foodCategoryId);

    if (!category) return res.status(400).json({ message: "Categoría no encontrada" });

    const newFood = await Food.create({
      name,
      caloriesPerGram,
      foodCategoryId,
      createdBy: userId,
      isCustom: true,
    });

    res.status(201).json({ food: newFood });
  } catch (error) {
    console.error("Error saving food:", error);
    res.status(500).json({ error: "Error saving food" });
  }
});

//  GET all foods
router.get("/", async (req, res) => {
  try {
    const userId = req.user.id;

    const allFoods = await Food.findAll({
      where: {
        // filter logic: includes preloaded foods and custom
        [Op.or]: [
          {
            isCustom: {
              [Op.or]: [false, null],
            },
          },
          {
            isCustom: true,
            createdBy: userId,
          },
        ],
      },

      // trying to comment to eliminte 500
      /*
      include: [
        {
          model: FoodUnit, 
          as: "units",
          attributes: ["id", "unitId", "gramsPerUnit"],
        },
      ],
      */

      attributes: ["id", "name", "caloriesPerGram", "isCustom", "foodCategoryId"],
    });

    res.json(allFoods);
  } catch (error) {
    console.error("Error FATAL fetching eligible foods (500 likely due to include):", error);
    // Devolvemos 500 para notificar al frontend.
    res.status(500).json({ error: "Error interno del servidor al cargar alimentos. Verifique la asociación FoodUnit." });
  }
});

// route /all
router.get("/all", async (req, res) => {
  try {
    const allFoods = await Food.findAll({
      include: [{ model: FoodCategory, as: "category", attributes: ["id", "name"] }],
    });
    res.json(allFoods);
  } catch (error) {
    console.error("Error fetching all foods:", error);
    res.status(500).json({ error: "Error fetching all foods" });
  }
});

// GET Food by ID
router.get("/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const food = await Food.findByPk(id);
    if (!food) return res.status(404).json({ error: "Food not found" });

    res.json(food);
  } catch (error) {
    console.error("Error fetching food:", error);
    res.status(500).json({ error: "Error fetching food" });
  }
});

// SOFT DELETE FOOD by ID
router.delete("/:id", async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  try {
    const deletedRows = await Food.destroy({
      where: {
        id: id,
        createdBy: userId, // only the creator can delete
      },
    });

    if (deletedRows === 0) {
      return res.status(404).json({ error: "Food not found or you can only delete foods you created" });
    }

    res.status(204).send();
  } catch (error) {
    console.error("Error soft-deleting food:", error);
    res.status(500).json({ error: "Error soft-deleting food" });
  }
});

// UPDATE FOOD by ID
router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const { name, caloriesPerGram, foodCategoryId } = req.body;

  console.log("PUT /foods/:id called with id =", id, "body:", req.body);

  try {
    const food = await Food.findByPk(id);
    if (!food) return res.status(404).json({ error: "Food not found" });

    food.name = name;
    food.caloriesPerGram = caloriesPerGram;
    food.foodCategoryId = foodCategoryId;

    await food.save();

    res.json({ message: "Food updated successfully", food });
  } catch (error) {
    console.error("Error updating food:", error);
    res.status(500).json({ error: "Error updating food" });
  }
});

module.exports = router;
