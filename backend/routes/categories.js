const express = require("express");
const router = express.Router();

const { FoodCategory, User } = require("../models");
const { or } = require("sequelize");

const resolveUserId = (req) => req.user?.id || 1;

router.post("/", async (req, res) => {
  try {
    const { name, isPublic, createdBy } = req.body || {};
    if (!name) return res.status(400).json({ message: "name is required" });

    const userId = createdBy ?? resolveUserId(req);

    const userExists = await User.findByPk(userId);
    if (!userExists) return res.status(400).json({ message: "Invalid user" });

    const exists = await FoodCategory.findOne({ where: { name: String(name).trim(), createdBy: userId } });
    if (exists) return res.status(409).json({ message: "There is an existing category with that name for this user" });

    const category = await FoodCategory.create({
      name: String(name).trim(),
      createdBy: userId,
      isPublic: isPublic === true || isPublic === 'true'
    });

    return res.status(201).json(category);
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
//categorias por usuario
router.get("/", async (req, res) => {
  const userId = resolveUserId(req);
  const categories = await FoodCategory.findAll({
    where: {createdBy: userId},
    attributes: ['id', 'name', 'isPublic', 'createdBy', 'createdAt', 'updatedAt'],
    include: [{model: User, as: 'creator', attributes: ['name']}],
    order: [['id', 'ASC']],
  });

  res.json(categories);
});
//categorias publicas
router.get("/public", async (req, res) => {
  try {
  const publicCategories = await FoodCategory.findAll({
    where: {isPublic: true},
    attributes: ['id', 'name', 'isPublic', 'createdBy', 'createdAt', 'updatedAt'],
    include: [{model: User, as: 'creator', attributes: ['name']}],
    order: [['id', 'ASC']],
  });
  
  res.json(publicCategories);
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
});
//categorias por id
router.get("/:id", async (req, res) => {
  const { id } = req.params;
  const category = await FoodCategory.findByPk(id, {
    include: [{model: User, as: 'creator', attributes: ['name']}],
  });
  if (!category) return res.status(404).json({ message: "Category not found" });
  if (category.createdBy !== userId && !category.isPublic) {
    return res.status(403).json({ message: "Access denied to this category" });
  }
  res.json(category);
}
);
//Actualizar categoria por dueño
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const category = await FoodCategory.findByPk(id);
    if (!category) return res.status(404).json({ message: "Category not found" });
    if (category.createdBy !== resolveUserId(req)) {
      return res.status(403).json({ message: "You do not have permission to update this category" });
    }
    const { name, isPublic } = req.body;
    if (!name) return res.status(400).json({ message: "name is required" });
    await category.update({ name, isPublic: isPublic === true || isPublic === 'true' });
    res.json(category);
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
//Eliminar categoria por dueño
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const category = await FoodCategory.findByPk(id);
    if (!category) return res.status(404).json({ message: "Category not found" });
    if (category.createdBy !== resolveUserId(req)) {
      return res.status(403).json({ message: "You do not have permission to delete this category" });
    }
    await category.destroy(); //asegurar eliminacion en cascada en modelo
    res.json({ message: "Category deleted successfully" });
  } catch (err) {
    return res.status(500).json({ message: "Error deleting category " });    
  }
});



module.exports = router;
