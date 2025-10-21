const express = require("express");
const { Op } = require("sequelize");
const { FoodLog, Food } = require("../models");
const router = express.Router();

const resolveUserId = (req) => req.user?.id || 1;

router.post("/", async (req, res, next) => {
  try {
    const userId = resolveUserId(req);
    let { foodId, grams, calories} = req.body;

    if (!grams) {
      return res.status(400).json({ message: "grams y loggedAt son requeridos" });
    }

    if (!calories && foodId) {
      const food = await Food.findByPk(foodId, { attributes: ["id", "name", "caloriesPerGram"] });
      if (!food) {
        return res.status(400).json({ message: "Food no encontrado" });
      }
      if (food.caloriesPerGram == null) {
        return res.status(400).json({ message: "El food no tiene caloriesPerGram definido" });
      }
      calories = Number(grams) * Number(food.caloriesPerGram);
    }

    if (!calories) {
      return res.status(400).json({ message: "Envía calories o un foodId válido para calcularlas" });
    }

    const entry = await FoodLog.create({
      userId,
      foodId: foodId || null,
      grams,
      totalCalories,
      consumedAt: new Date(),
    });

    res.status(201).json(entry);
  } catch (err) {
    // logger.error(err);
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
    const userId = resolveUserId(req);
    const { from, to } = req.query;

    const where = { userId };
    if (from && to) {
      where.consumedAt = { [Op.between]: [new Date(from), new Date(to)] };
    }

    const entries = await FoodLog.findAll({
      where,
      order: [
        ["consumedAt", "ASC"],
        ["id", "ASC"],
      ],
    });

    res.json(entries);
  } catch (e) {
    next(e);
  }
});

module.exports = router;
