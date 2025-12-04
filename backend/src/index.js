import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

// Разрешаем запросы с фронта (Vite по умолчанию 5173)
app.use(
    cors({
        origin: ["http://localhost:5173", "http://localhost:3000"],
        credentials: true,
    })
);

app.use(express.json());

// Простой тестовый маршрут — проверка, что backend жив
app.get("/api/health", (req, res) => {
    res.json({ status: "ok", message: "Self-Analysis backend is running" });
});

// Тут позже появятся:
// - /api/access (проверка, есть ли полный доступ)
// - /api/payments/* (Stripe или другая оплата)
// - /api/lists/* (закрытые списки)

app.listen(PORT, () => {
    console.log(`✅ Backend API is running on http://localhost:${PORT}`);
});
