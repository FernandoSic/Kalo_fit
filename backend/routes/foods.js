var express = require("express");
var router = express.Router();
const { Food } = require("../models");

// POST NEW FOOD
router.post("/", async (req, res) => {
  const { name, caloriesPerGram, foodCategoryId, createdBy, isCustom } = req.body;

  try {
    const newFood = await Food.create({
      name,
      caloriesPerGram,
      foodCategoryId,
      createdBy,
      isCustom,
    });

    res.status(201).json({ food: newFood });
  } catch (error) {
    console.error("Error saving food:", error);
    res.status(500).json({ error: "Error saving food" });
  }
});

// GET all foods
router.get("/", async (req, res) => {
  try {
    const allFoods = await Food.findAll();
    res.json(allFoods);
  } catch (error) {
    console.error("Error fetching foods:", error);
    res.status(500).json({ error: "Error fetching foods" });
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

// DELETE FOOD by ID
router.delete("/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const deleted = await Food.destroy({ where: { id } });
    if (!deleted) return res.status(404).json({ error: "Food not found" });

    res.json({ message: "Food deleted successfully" });
  } catch (error) {
    console.error("Error deleting food:", error);
    res.status(500).json({ error: "Error deleting food" });
  }
});

module.exports = router;
