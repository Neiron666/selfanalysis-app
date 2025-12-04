// backend/src/routes/listRoutes.js
import { Router } from "express";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const router = Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Папка со списками
const LISTS_DIR = path.resolve(__dirname, "../../lists");

// Бесплатные файлы
const FREE_FILES = ["general-cases.json"]; // можно потом расширить

// Вытаскиваем пользователя из токена
async function getUserFromRequest(req) {
    const authHeader = req.headers.authorization || "";
    const [, token] = authHeader.split(" ");

    if (!token) return null;

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id).lean();
        return user || null;
    } catch (err) {
        return null;
    }
}

// GET /api/lists/index — отдаем index.json
router.get("/index", async (req, res) => {
    try {
        const indexPath = path.join(LISTS_DIR, "index.json");
        const raw = await fs.readFile(indexPath, "utf-8");
        const data = JSON.parse(raw);
        res.json(data);
    } catch (err) {
        console.error("Ошибка чтения index.json:", err);
        res.status(500).json({
            message: "Ошибка сервера при чтении index.json",
        });
    }
});

// GET /api/lists/:filename — конкретный список
router.get("/:filename", async (req, res) => {
    const { filename } = req.params;

    try {
        const isFree = FREE_FILES.includes(filename);

        // если не free → нужна авторизация
        if (!isFree) {
            const user = await getUserFromRequest(req);

            if (!user) {
                return res.status(401).json({
                    message: "Нужна авторизация, чтобы открыть этот список.",
                });
            }

            if (!user.premium) {
                return res.status(403).json({
                    message:
                        "Этот список доступен только после оплаты (premium-аккаунт).",
                });
            }
        }

        const filePath = path.join(LISTS_DIR, filename);
        const raw = await fs.readFile(filePath, "utf-8");
        const data = JSON.parse(raw);

        res.json(data);
    } catch (err) {
        console.error("Ошибка чтения списка:", filename, err);
        res.status(500).json({ message: "Ошибка сервера при чтении списка." });
    }
});

export default router;
