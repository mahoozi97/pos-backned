const express = require("express");
const mongoose = require("mongoose");
const startServer = require("./config/database");
const morgan = require("morgan");
const helmet = require("helmet");
const cors = require("cors");
const globalErrorHandler = require("./middleware/globalErrorHandler");
const createHttpError = require("http-errors");
const cookieParser = require("cookie-parser");

// import routes
const authRoutes = require("./routes/auth.route");
const orderRoutes = require("./routes/order.route");
const tableRoutes = require("./routes/table.route");
const paymentRoutes = require("./routes/payment.route");
const categoryRoutes = require("./routes/category.route");
const itemRouters = require("./routes/item.route");

const app = express();
app.use(helmet());
app.use(express.json());
app.use(cookieParser());
app.use(morgan("dev"));

// The credentials must be true to accept the cookie from Axios
app.use(cors({ credentials: true, origin: ["http://localhost:5173"] }));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/tables", tableRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/items", itemRouters);

app.get("/", (req, res) => {
  res.send(`${mongoose.connection.name.toUpperCase()} Server is Running`);
});

app.use((req, res, next) => {
  res.status(404).send("Sorry can't find that!");
});
app.use(globalErrorHandler); // Global Error Handler
startServer(app);
