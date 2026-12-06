import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import hpp from "hpp";
import helmet from "helmet";

dotenv.config({ path: "./.env" });

import httpError from "./middlewares/httpError.js";
import connectDB from "./config/DB.js";
import { rateLimiter } from "./middlewares/rateLimit.js";

import UserRouter from "./routes/user.route.js";
import adminRouter from "./routes/admin.route.js";
import restaurantRouter from "./routes/restaurant.route.js";
import providerRoute from "./routes/provider.route.js";
import foodRoute from "./routes/food.route.js";
import categoryRoute from "./routes/category.route.js";
import orderRouter from "./routes/order.route.js";
import couponRouter from "./routes/coupon.route.js";
import reviewRouter from "./routes/review.route.js";
import paymentRouter from "./routes/payment.route.js";
import notificationRouter from "./routes/notification.route.js";

const app = express();

app.set("trust proxy", 1);

const envOrigins = (process.env.FRONTEND_URL || "")
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

const allowedOrigins = [
  "http://localhost:5173",
  "https://tastygo-project.vercel.app",
  ...envOrigins,
];

app.use(
  cors({
    origin: (origin, callback) => {
      const normalizedOrigin = origin ? origin.replace(/\/+$/, "") : "";
      if (
        !origin ||
        allowedOrigins.includes(normalizedOrigin) ||
        origin.startsWith("http://localhost:") ||
        origin.startsWith("http://127.0.0.1:")
      ) {
        return callback(null, true);
      }
      return callback(new httpError("Not allowed by CORS", 403));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

app.use(rateLimiter);
app.use(hpp());

app.use("/user", UserRouter);
app.use("/admin", adminRouter);
app.use("/restaurant", restaurantRouter);
app.use("/provider", providerRoute);
app.use("/food", foodRoute);
app.use("/category", categoryRoute);
app.use("/order", orderRouter);
app.use("/coupon", couponRouter);
app.use("/review", reviewRouter);
app.use("/payment", paymentRouter);
app.use("/notification", notificationRouter);

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "TastyGo API Server is running",
    version: "2.0.0",
  });
});

app.get("/health", (req, res) => {
  res.status(200).json({ success: true, status: "ok" });
});

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Requested route not found",
  });
});

app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  let statusCode = error.statusCode || 500;
  let message = error.message || "Internal server error";

  if (error.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(error.errors)
      .map((val) => val.message)
      .join(", ");
  } else if (error.code === 11000) {
    statusCode = 400;
    const field = Object.keys(error.keyPattern || {})[0] || "field";
    message = `${field} already exists`;
  } else if (error.name === "CastError") {
    statusCode = 400;
    message = `Invalid ${error.path || "ID"} format`;
  } else if (error.name === "MulterError") {
    statusCode = 400;
    message = error.message;
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
});

const port = process.env.PORT || 5000;

async function startServer() {
  try {
    const connect = await connectDB();
    if (!connect) {
      console.error("DB connection failed");
      process.exit(1);
    }

    app.listen(port, () => {
      console.log(`Server running on port ${port}`);
    });
  } catch (error) {
    console.error("Startup error:", error.message);
    process.exit(1);
  }
}

startServer();
