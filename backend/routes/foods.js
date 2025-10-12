var express = require("express");
var router = express.Router();
const Food = require("../models/Food");

// POST NEW FOOD
router.post("/", async (req, res) => {
  const { food, grams, tags, time } = req.body;
  try {
    const newFood = await Food.create({
      name: food,
      grams,
      tags,
      time,
    });
    res.status(201).json({ food: newFood });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error saving food" });
  }
});

// GET LIST OF ALL FOODS
router.get("/", async (req, res) => {
  try {
    const allFoods = await Food.findAll();
    res.json(allFoods);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error fetching foods" });
  }
});

// GET FOOD BY ID
router.get("/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const food = await Food.findByPk(id);
    if (!food) return res.status(404).json({ error: "Food not found" });
    res.json(food);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error fetching food" });
  }
});

// DELETE FOOD BY ID
router.delete("/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const deleted = await Food.destroy({ where: { id } });
    if (!deleted) return res.status(404).json({ error: "Food not found" });
    res.json({ message: "Food deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error deleting food" });
  }
});

module.exports = router;
