// backend/src/config/stripe.js
import Stripe from "stripe";

let stripe = null;

if (!process.env.STRIPE_SECRET_KEY) {
    console.warn(
        "⚠ STRIPE_SECRET_KEY не указан в .env — Stripe не будет работать (оплата отключена)"
    );
} else {
    stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
        apiVersion: "2024-06-20",
    });
}

export { stripe };
