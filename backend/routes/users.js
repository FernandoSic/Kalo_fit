var express = require('express');
const logger = require('../config/logger');
var router = express.Router();
const { User } = require('../models');

/* GET users listing. */
router.get('/', function(req, res, next) {
  logger.info({ ip: req.clientIp, reqId: req.id });
  res.send('respond with a resource');
});


router.get('/me', async function(req, res, next) {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['hashPassword'] },
    });
     logger.info({ ip: req.clientIp, reqId: req.id, userId: req.user.id });
    res.json({ user });
  } catch (error) {
    console.log(error);
    logger.error({ ip: req.clientIp, reqId: req.id, error });
    res.status(500).json({ error: 'Error fetching user data' });
  }
});

module.exports = router;
