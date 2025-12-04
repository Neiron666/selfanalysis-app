// backend/src/controllers/authController.js
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

// подписываем JWT
function signToken(user) {
    return jwt.sign(
        {
            id: user._id,
            email: user.email,
            premium: user.premium,
        },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
    );
}

// POST /api/auth/register
export async function registerUser(req, res) {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: "Нужны email и пароль" });
        }

        // есть ли уже такой email?
        const existing = await User.findOne({ email }).lean();
        if (existing) {
            return res
                .status(400)
                .json({ message: "Пользователь с таким email уже существует" });
        }

        const passwordHash = await bcrypt.hash(password, 10);

        const user = await User.create({
            email,
            passwordHash,
            premium: false,
        });

        const token = signToken(user);

        return res.status(201).json({
            message: "Регистрация успешна",
            token,
        });
    } catch (err) {
        console.error("register error:", err);
        return res
            .status(500)
            .json({ message: "Ошибка сервера при регистрации" });
    }
}

// POST /api/auth/login
export async function loginUser(req, res) {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: "Нужны email и пароль" });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res
                .status(401)
                .json({ message: "Неверный email или пароль" });
        }

        // именно passwordHash
        const ok = await bcrypt.compare(password, user.passwordHash);
        if (!ok) {
            return res
                .status(401)
                .json({ message: "Неверный email или пароль" });
        }

        const token = signToken(user);

        return res.json({ token });
    } catch (err) {
        console.error("login error:", err);
        return res.status(500).json({ message: "Ошибка сервера при входе" });
    }
}

// ===== DEV-МЕТОДЫ — только для локальной разработки =====

// POST /api/auth/dev-make-premium
export async function devMakePremium(req, res) {
    try {
        const authHeader = req.headers.authorization || "";
        const token = authHeader.startsWith("Bearer ")
            ? authHeader.slice(7)
            : null;

        if (!token) {
            return res.status(401).json({ message: "Нет токена" });
        }

        const payload = jwt.verify(token, process.env.JWT_SECRET);

        const user = await User.findByIdAndUpdate(
            payload.id,
            { premium: true },
            { new: true }
        );

        if (!user) {
            return res.status(404).json({ message: "Пользователь не найден" });
        }

        // выдаём новый токен с premium: true
        const newToken = signToken(user);

        return res.json({
            message: "Пользователь теперь premium",
            premium: user.premium,
            token: newToken,
        });
    } catch (err) {
        console.error("dev-make-premium error:", err);
        return res
            .status(500)
            .json({ message: "Ошибка сервера в dev-make-premium" });
    }
}

// GET /api/auth/dev-users — посмотреть, какие пользователи есть
export async function devListUsers(req, res) {
    try {
        const users = await User.find({}, "email premium createdAt updatedAt");
        return res.json(users);
    } catch (err) {
        console.error("dev-users error:", err);
        return res
            .status(500)
            .json({ message: "Ошибка сервера при чтении пользователей" });
    }
}

// DELETE /api/auth/dev-users — удалить всех пользователей (dev!)
export async function devDropUsers(req, res) {
    try {
        const result = await User.deleteMany({});
        return res.json({
            message: "Все пользователи удалены (DEV only)",
            deletedCount: result.deletedCount,
        });
    } catch (err) {
        console.error("dev-drop-users error:", err);
        return res
            .status(500)
            .json({ message: "Ошибка сервера при удалении пользователей" });
    }
}
