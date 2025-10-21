var express = require("express");
var path = require("path");
var bodyParser = require('body-parser');
var cookieParser = require("cookie-parser");
var morgan = require("morgan");
const logger = require("./config/logger");
const cors = require("cors");
const crypto = require("crypto");
require("dotenv").config();

const { APP_ORIGIN = "http://localhost:3000" } = process.env;

const { requireAuth } = require("./middlewares/requireAuth");

var indexRouter = require("./routes/index");
var usersRouter = require("./routes/users");
// var foodsRouter = require("./routes/foods");
var foodCategoriesRouter = require("./routes/foodCategories");
var authRouter = require('./routes/auth');
var waterRouter = require("./routes/water");
const foodLogRouter = require("./routes/foodLogs");
const categoriesRouter = require("./routes/categories");
const foodsRouter = require("./routes/foods");
const entriesRouter = require("./routes/entries");
const summaryRouter = require("./routes/summary");
// const sequelize = require("./config/database");
const foodsApiRouter = require("./routes/foods.route");
const alimentosRouter = require("./routes/alimentos");
// const startDatabase = async () => {
// try {
// await sequelize.authenticate();
// logger.info("Connection to the database has been established successfully.");
// } catch (error) {
// logger.error("Unable to connect to the database:", error);
// }
// };

// startDatabase();


const sequelize = require('./config/database');
// const alimentosRouter = require('./routes/alimentos');

// const startDatabase = async () => {
//   try {
//     await sequelize.authenticate();
//     logger.info('Connection to the database has been established successfully.');
//   } catch (error) {
//     logger.error('Unable to connect to the database:', error);
//   }
// }

// startDatabase();

const app = express();

app.set("trust proxy", true);
app.use(express.json());
app.use(
  cors({
    origin: [process.env.APP_URL || "http://localhost:3000", "http://localhost:5173"],
    credentials: true, //implementar activacion de usuario
  })
);

app.use(cors({
  // origin: APP_ORIGIN,
  methods: ["GET","POST","PUT","PATCH","DELETE","OPTIONS"],
  credentials: true,
  allowedHeaders: ["Content-Type", "Authorization"]
}));

// Middleware para asignar reqId e IP limpia
app.use((req, res, next) => {
  req.id = crypto.randomUUID();
  const rawIp = (req.ip || req.connection?.remoteAddress || "").toString();
  req.clientIp = rawIp;
  next();
});

// Morgan personalizado en JSON -> Winston
app.use(
  morgan(
    (tokens, req, res) => {
      const logObj = {
        timestamp: new Date().toISOString(),
        level: "info",
        pid: process.pid,
        ip: req.clientIp,
        reqId: req.id,
        method: tokens.method(req, res),
        url: tokens.url(req, res),
        status: Number(tokens.status(req, res)),
        responseTime: parseFloat(tokens["response-time"](req, res)),
        userAgent: tokens["user-agent"](req, res),
      };
      return JSON.stringify(logObj);
    },
    {
      stream: {
        write: (message) => {
          // convierte el string JSON de Morgan a objeto y lo pasa a Winston
          try {
            const data = JSON.parse(message);
            logger.info(data.message || `${data.method} ${data.url} ${data.status}`, data);
          } catch {
            logger.info(message.trim());
          }
        },
      },
    }
  )
);

app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, "public")));

app.use("/", indexRouter);
app.use("/users", usersRouter);
app.use("/foods", requireAuth, foodsRouter);
app.use("/api/foods", foodsApiRouter);
app.use("/food-categories", requireAuth, foodCategoriesRouter);
app.use("/auth", authRouter);
app.use("/water",requireAuth, waterRouter);
app.use("/food-logs", requireAuth, foodLogRouter);
app.use('/api/alimentos', alimentosRouter);
app.use("/api/categories", categoriesRouter);
app.use("/api/foods", foodsRouter);
app.use("/api/entries", entriesRouter);
app.use("/api/summary", summaryRouter);
module.exports = app;
