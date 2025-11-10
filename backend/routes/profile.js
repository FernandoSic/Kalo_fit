const express = require("express");
const router = express.Router();
const { requireAuth } = require("../middlewares/requireAuth");
const profileController = require("../controllers/profileController");
const uploadImage = require("../middlewares/uploadImage");

// Apply requireAuth to all routes
router.use(requireAuth);

router.get("/", profileController.getProfile);
// Usar uploadImage.single('photo') para aceptar imagen
router.put("/", uploadImage.single('photo'), profileController.updateProfile);

module.exports = router;
