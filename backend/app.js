var express = require("express");
var path = require("path");
var cookieParser = require("cookie-parser");
var morgan = require("morgan");
const logger = require("./config/logger");
const cors = require("cors");
const crypto = require("crypto");
require("dotenv").config();

const indexRouter = require("./routes/index");
const apiUsersRouter = require("./routes/users");
const categoriesRouter = require("./routes/categories");
const foodsRouter = require("./routes/foods");
const entriesRouter = require("./routes/entries");
const summaryRouter = require("./routes/summary");

const sequelize = require("./config/database");

const startDatabase = async () => {
  try {
    await sequelize.authenticate();
    logger.info("Connection to the database has been established successfully.");
  } catch (error) {
    logger.error("Unable to connect to the database:", error);
  }
};
startDatabase();

const app = express();

app.set("trust proxy", true);
app.use(express.json());
app.use(
  cors({
    origin: [process.env.APP_URL || "http://localhost:3000", "http://localhost:5173"],
    credentials: true, // si en algún momento usas cookies/autenticación
  })
);

// request id + ip
app.use((req, res, next) => {
  req.id = crypto.randomUUID();
  const rawIp = (req.ip || req.connection?.remoteAddress || "").toString();
  req.clientIp = rawIp;
  next();
});

// morgan -> winston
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
app.use(express.static(path.join(__dirname, "public")));

// Rutas
app.use("/", indexRouter);
app.use("/api/users", apiUsersRouter);
app.use("/api/categories", categoriesRouter);
app.use("/api/foods", foodsRouter);
app.use("/api/entries", entriesRouter);
app.use("/api/summary", summaryRouter);

module.exports = app;
