const express = require("express");
const { Op } = require("sequelize");
const router = express.Router();

const models = require("../models");

const Food = models.Food || models.food;

const FoodCategory = models.FoodCategory || models.FoodCategories || models.foodcategory || models.food_category || models.foodcategories;

const User = models.User || models.Users || models.user;

router.use((req, res, next) => {
  const missing = [];
  if (!Food) missing.push("Food");
  if (!FoodCategory) missing.push("FoodCategory");
  if (!User) missing.push("User");

  if (missing.length) {
    return res.status(500).json({
      message: "Model binding error: faltan modelos",
      missing,
      haveModels: Object.keys(models),
      hint: "Revisa models/index.js y asegúrate de exportar esos modelos con esos nombres.",
    });
  }

  if (typeof FoodCategory.findByPk !== "function" || typeof User.findByPk !== "function") {
    return res.status(500).json({
      message: "Model binding error: el modelo no tiene findByPk",
      details: {
        FoodCategoryHasFindByPk: typeof FoodCategory.findByPk === "function",
        UserHasFindByPk: typeof User.findByPk === "function",
      },
      haveModels: Object.keys(models),
    });
  }
  next();
});

router.post("/", async (req, res) => {
  try {
    const { name, caloriesPerGram, foodCategoryId, createdBy, isCustom = false } = req.body;

    if (!name || caloriesPerGram == null || !foodCategoryId || !createdBy) {
      return res.status(400).json({
        message: "name, caloriesPerGram, foodCategoryId y createdBy son requeridos",
      });
    }

    const cpg = Number(caloriesPerGram);
    if (!Number.isFinite(cpg) || cpg <= 0) {
      return res.status(400).json({ message: "caloriesPerGram debe ser un número > 0" });
    }

    const [category, user] = await Promise.all([FoodCategory.findByPk(foodCategoryId), User.findByPk(createdBy)]);

    if (!category) return res.status(400).json({ message: "Categoría no encontrada" });
    if (!user) return res.status(400).json({ message: "Usuario (createdBy) no encontrado" });

    const food = await Food.create({
      name,
      caloriesPerGram: cpg,
      foodCategoryId,
      createdBy,
      isCustom: !!isCustom,
    });

    return res.status(201).json(food);
  } catch (err) {
    const pg = err?.parent || {};
    return res.status(400).json({
      message: err.message,
      code: pg.code,
      detail: pg.detail,
      constraint: pg.constraint,
    });
  }
});

router.get("/", async (req, res, next) => {
  try {
    const { createdBy, foodCategoryId, q } = req.query;

    const where = {};
    if (createdBy) where.createdBy = createdBy;
    if (foodCategoryId) where.foodCategoryId = foodCategoryId;
    if (q) where.name = { [Op.iLike]: `%${q}%` };

    const foods = await Food.findAll({ where, order: [["name", "ASC"]] });
    res.json(foods);
  } catch (e) {
    next(e);
  }
});

module.exports = router;
