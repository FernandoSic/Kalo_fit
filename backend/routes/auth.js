const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

router.post('/register', authController.register);
router.get('/confirm', authController.confirmEmail);

module.exports = router;
