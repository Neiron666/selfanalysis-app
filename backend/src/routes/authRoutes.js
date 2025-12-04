// backend/src/routes/authRoutes.js
import express from "express";
import {
    registerUser,
    loginUser,
    devMakePremium,
    devListUsers,
    devDropUsers,
} from "../controllers/authController.js";

const router = express.Router();

// базовые эндпоинты
router.post("/register", registerUser);
router.post("/login", loginUser);

// DEV-эндпоинты (не забудь удалить на проде)
router.post("/dev-make-premium", devMakePremium);
router.get("/dev-users", devListUsers);
router.delete("/dev-users", devDropUsers);

export default router;
