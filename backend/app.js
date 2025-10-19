var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var morgan = require('morgan');
const logger = require('./config/logger');
const cors = require('cors')
require('dotenv').config();

var indexRouter = require('./routes/index');
var usersRouter = require('./routes/users');

const sequelize = require('./config/database');
const alimentosRouter = require('./routes/alimentos');

const startDatabase = async () => {
  try {
    await sequelize.authenticate();
    logger.info('Connection to the database has been established successfully.');
  } catch (error) {
    logger.error('Unable to connect to the database:', error);
  }
}

startDatabase();

var app = express();


app.use(cors({
  origin: process.env.APP_URL || 'http://localhost:3000',
}));
app.use(morgan('combined', {
  stream: { write: message => logger.info(message.trim()) }
}));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', indexRouter);
app.use('/users', usersRouter);
app.use('/api/alimentos', alimentosRouter);

module.exports = app;
