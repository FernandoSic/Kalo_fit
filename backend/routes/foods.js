var express = require("express");
var router = express.Router();
const Food = require("../models/Food");

// POST /foods - crear un nuevo food
router.post("/", async (req, res) => {
  const { user, name, caloriesPerGram, category } = req.body;

  try {
    const newFood = await Food.create({
      user,
      name,
      caloriesPerGram,
      category,
      // personal se pone true automáticamente
    });

    res.status(201).json({ food: newFood });
  } catch (error) {
    console.error("Error saving food:", error);
    res.status(500).json({ error: "Error saving food" });
  }
});

// GET /foods - obtener todos los foods
router.get("/", async (req, res) => {
  try {
    const allFoods = await Food.findAll();
    res.json(allFoods);
  } catch (error) {
    console.error("Error fetching foods:", error);
    res.status(500).json({ error: "Error fetching foods" });
  }
});

// GET /foods/:id - obtener food por id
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

// DELETE /foods/:id - eliminar food por id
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
