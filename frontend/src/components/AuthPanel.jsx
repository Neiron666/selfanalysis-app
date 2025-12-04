// src/components/AuthPanel.jsx
import { useState } from "react";

export default function AuthPanel({
    user,
    onLogin,
    onRegister,
    onLogout,
    onBuyPremium,
}) {
    const [mode, setMode] = useState("login"); // "login" | "register"
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);
        try {
            if (mode === "login") {
                await onLogin(email, password);
            } else {
                await onRegister(email, password);
            }
            setEmail("");
            setPassword("");
        } catch (err) {
            setError(err.message || "Ошибка");
        } finally {
            setLoading(false);
        }
    };

    // Пользователь уже вошёл
    if (user) {
        const isPremium = !!user.premium;

        return (
            <div
                style={{
                    background: "#222",
                    color: "#fff",
                    padding: "10px 16px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "12px",
                    fontSize: "0.9rem",
                }}
            >
                <div>
                    <div>
                        <strong>Аккаунт</strong>
                    </div>
                    <div>Email: {user.email}</div>
                    <div>
                        Статус:{" "}
                        <span
                            style={{
                                color: isPremium ? "#4caf50" : "#ffeb3b",
                                fontWeight: "bold",
                            }}
                        >
                            {isPremium
                                ? "Полный доступ (Premium)"
                                : "Бесплатный доступ"}
                        </span>
                    </div>
                </div>

                <div style={{ display: "flex", gap: "8px" }}>
                    {!isPremium && (
                        <button
                            type="button"
                            onClick={onBuyPremium}
                            style={{
                                background: "#4caf50",
                                borderRadius: "4px",
                                padding: "6px 10px",
                                cursor: "pointer",
                            }}
                        >
                            Купить полный доступ
                        </button>
                    )}

                    <button
                        type="button"
                        onClick={onLogout}
                        style={{
                            background: "#666",
                            borderRadius: "4px",
                            padding: "6px 10px",
                            cursor: "pointer",
                        }}
                    >
                        Выйти
                    </button>
                </div>
            </div>
        );
    }

    // Форма логина / регистрации
    return (
        <div
            style={{
                background: "#222",
                color: "#fff",
                padding: "10px 16px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "12px",
                fontSize: "0.9rem",
            }}
        >
            <form
                onSubmit={handleSubmit}
                style={{ display: "flex", gap: "8px", alignItems: "center" }}
            >
                <input
                    type="email"
                    required
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    style={{ padding: "4px 6px" }}
                />
                <input
                    type="password"
                    required
                    placeholder="Пароль"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    style={{ padding: "4px 6px" }}
                />
                <button
                    type="submit"
                    disabled={loading}
                    style={{
                        background: "#4caf50",
                        borderRadius: "4px",
                        padding: "6px 10px",
                        cursor: "pointer",
                    }}
                >
                    {loading
                        ? "..."
                        : mode === "login"
                        ? "Войти"
                        : "Зарегистрироваться"}
                </button>
            </form>

            <div>
                <button
                    type="button"
                    onClick={() =>
                        setMode((m) => (m === "login" ? "register" : "login"))
                    }
                    style={{
                        background: "#555",
                        borderRadius: "4px",
                        padding: "6px 10px",
                        cursor: "pointer",
                    }}
                >
                    {mode === "login"
                        ? "Регистрация"
                        : "У меня уже есть аккаунт"}
                </button>
                {error && (
                    <div style={{ color: "#ff8080", marginTop: "4px" }}>
                        {error}
                    </div>
                )}
            </div>
        </div>
    );
}
