var express = require("express");
var path = require("path");
var cookieParser = require("cookie-parser");
var morgan = require("morgan");
const logger = require("./config/logger");
const cors = require("cors");
require("dotenv").config();

var indexRouter = require("./routes/index");
var usersRouter = require("./routes/users");
var foodsRouter = require("./routes/foods"); // 👈 importa una sola vez

const sequelize = require("./config/database");

const startDatabase = async () => {
  try {
    await sequelize.authenticate();
    logger.info("Connection to the database has been established successfully.");
  } catch (error) {
    logger.error("Unable to connect to the database:", error);
  }

  try {
    await sequelize.sync();
  } catch (error) {
    logger.error("Error syncing database:", error);
  }
};

startDatabase();

var app = express();

app.use(
  cors({
    origin: process.env.APP_URL || "http://localhost:3000",
  })
);
app.use(
  morgan("combined", {
    stream: { write: (message) => logger.info(message.trim()) },
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));

app.use("/", indexRouter);
app.use("/users", usersRouter);
app.use("/foods", foodsRouter); // 👈 usa el router aquí

module.exports = app;
