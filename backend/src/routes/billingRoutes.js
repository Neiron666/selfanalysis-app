// backend/src/routes/billingRoutes.js
import express from "express";
import jwt from "jsonwebtoken";
import { stripe } from "../config/stripe.js";
import User from "../models/User.js";

const router = express.Router();

/**
 * Вспомогательная функция — достаём пользователя из Authorization: Bearer <token>
 */
async function getUserFromRequest(req) {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;

    if (!token) return null;

    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(payload.id);
        return user || null;
    } catch (err) {
        return null;
    }
}

/**
 * POST /api/billing/create-checkout-session
 * Создаёт Stripe Checkout Session для апгрейда до premium
 */
router.post("/create-checkout-session", async (req, res) => {
    try {
        if (!stripe) {
            return res.status(500).json({
                message:
                    "Stripe не сконфигурирован на сервере (нет STRIPE_SECRET_KEY)",
            });
        }

        const user = await getUserFromRequest(req);
        if (!user) {
            return res
                .status(401)
                .json({ message: "Нужна авторизация для создания платежа" });
        }

        if (!process.env.STRIPE_PRICE_ID) {
            return res.status(500).json({
                message: "Stripe не сконфигурирован (нет STRIPE_PRICE_ID)",
            });
        }

        const session = await stripe.checkout.sessions.create({
            mode: "subscription", // или "payment"
            customer_email: user.email,
            line_items: [
                {
                    price: process.env.STRIPE_PRICE_ID,
                    quantity: 1,
                },
            ],
            success_url: process.env.STRIPE_SUCCESS_URL,
            cancel_url: process.env.STRIPE_CANCEL_URL,
            metadata: {
                userId: user._id.toString(),
            },
        });

        return res.json({ url: session.url });
    } catch (err) {
        console.error("create-checkout-session error:", err);
        return res.status(500).json({
            message: "Ошибка сервера при создании платежной сессии",
        });
    }
});

export default router;
