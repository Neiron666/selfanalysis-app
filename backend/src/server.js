// backend/src/server.js
import dotenv from "dotenv";
dotenv.config();
import billingRoutes from "./routes/billingRoutes.js";

import express from "express";
import cors from "cors";

import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import listRoutes from "./routes/listRoutes.js";

const app = express();

// Подключаем БД
connectDB();

// CORS
app.use(
    cors({
        origin: "*",
        methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization"],
    })
);

// JSON парсер
app.use(express.json());

// Маршруты
app.use("/api/auth", authRoutes);
app.use("/api/lists", listRoutes);
app.use("/api/billing", billingRoutes);
// Простейший маршрут для проверки работоспособности сервера

app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Backend server running on http://localhost:${PORT}`);
});
