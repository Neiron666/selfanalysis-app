// src/App.jsx
import { useEffect, useState } from "react";
import TextPlayer from "./components/TextPlayer";
import AuthPanel from "./components/AuthPanel";

const LISTS_API = "http://localhost:5000/api/lists/";
const AUTH_API = "http://localhost:5000/api/auth";
const BILLING_API = "http://localhost:5000/api/billing";

// простая функция декодирования payload из JWT
function parseToken(token) {
    try {
        const [, payload] = token.split(".");
        const json = atob(payload);
        return JSON.parse(json);
    } catch (e) {
        console.error("Не удалось распарсить токен", e);
        return null;
    }
}

export default function App() {
    const [indexList, setIndexList] = useState([]); // данные из index.json
    const [currentList, setCurrentList] = useState(null); // { title, items }
    const [currentEntry, setCurrentEntry] = useState(null); // объект из index.json

    const [token, setToken] = useState(() => {
        return localStorage.getItem("sa_token") || null;
    });
    const [user, setUser] = useState(() => {
        const t = localStorage.getItem("sa_token");
        return t ? parseToken(t) : null;
    });

    // ====== загрузка index.json ======
    useEffect(() => {
        const loadIndex = async () => {
            try {
                const res = await fetch(`${LISTS_API}index`);
                if (!res.ok) throw new Error("Не удалось загрузить index.json");

                const data = await res.json();
                const lists = Array.isArray(data) ? data : data.lists || [];
                setIndexList(lists);

                // Автоматически подгружаем первый список (обычно general-cases.json — free)
                if (lists[0]?.file) {
                    await loadList(lists[0], token);
                }
            } catch (err) {
                console.error(err);
                alert("Ошибка загрузки списка index.json");
            }
        };

        loadIndex();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // ====== загрузка конкретного списка ======
    const loadList = async (entry, currentToken = token) => {
        if (!entry?.file) return;

        try {
            const headers = {};
            if (currentToken) {
                headers["Authorization"] = `Bearer ${currentToken}`;
            }

            const res = await fetch(`${LISTS_API}${entry.file}`, { headers });

            if (!res.ok) {
                let data = null;
                try {
                    data = await res.json();
                } catch {
                    // ignore
                }

                if (res.status === 401) {
                    alert(
                        data?.message ||
                            "Нужна авторизация, чтобы открыть этот список."
                    );
                    return;
                }

                if (res.status === 403) {
                    alert(
                        data?.message ||
                            "Этот список доступен только для premium-аккаунтов."
                    );
                    return;
                }

                throw new Error(
                    data?.message || `Не удалось загрузить ${entry.file}`
                );
            }

            const data = await res.json();
            setCurrentList(data);
            setCurrentEntry(entry);
        } catch (err) {
            console.error(err);
            alert("Ошибка загрузки списка: " + (err?.message || err));
        }
    };

    // ====== обработчики auth ======

    const handleLogin = async (email, password) => {
        const res = await fetch(`${AUTH_API}/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password }),
        });

        let data;
        try {
            data = await res.json();
        } catch {
            data = null;
        }

        if (!res.ok) {
            throw new Error(data?.message || "Ошибка входа");
        }

        const receivedToken = data.token;
        if (!receivedToken) {
            throw new Error("Токен не получен от сервера");
        }

        localStorage.setItem("sa_token", receivedToken);
        setToken(receivedToken);
        const payload = parseToken(receivedToken);
        setUser(payload);
    };

    const handleRegister = async (email, password) => {
        const res = await fetch(`${AUTH_API}/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password }),
        });

        let data;
        try {
            data = await res.json();
        } catch {
            data = null;
        }

        if (!res.ok) {
            throw new Error(data?.message || "Ошибка регистрации");
        }

        // после успешной регистрации сразу логиним
        await handleLogin(email, password);
    };

    const handleLogout = () => {
        localStorage.removeItem("sa_token");
        setToken(null);
        setUser(null);
    };

    // ====== покупка премиум-доступа (Stripe) ======
    const handleBuyPremium = async () => {
        if (!token) {
            alert("Сначала войдите в аккаунт.");
            return;
        }

        try {
            const res = await fetch(`${BILLING_API}/create-checkout-session`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
            });

            let data;
            try {
                data = await res.json();
            } catch {
                data = null;
            }

            if (!res.ok) {
                throw new Error(
                    data?.message ||
                        "Ошибка при создании платежной сессии (Stripe)."
                );
            }

            if (!data?.url) {
                throw new Error(
                    "Сервер не вернул URL платежной сессии Stripe."
                );
            }

            // Редирект на Stripe Checkout
            window.location.href = data.url;
        } catch (err) {
            console.error(err);
            alert(err.message || "Не удалось открыть оплату.");
        }
    };

    return (
        <>
            {/* Панель авторизации + кнопка покупки премиума */}
            <AuthPanel
                user={user}
                onLogin={handleLogin}
                onRegister={handleRegister}
                onLogout={handleLogout}
                onBuyPremium={handleBuyPremium}
            />

            {/* Кнопка-открывалка дровера со списками */}
            <button
                className="drawer-toggle"
                onClick={() => {
                    const drawer = document.getElementById("listsDrawer");
                    if (drawer) drawer.classList.add("open");
                }}
            >
                📚 Списки
            </button>

            {/* Дровер со списками (используем уже существующий CSS) */}
            <aside
                className="drawer"
                id="listsDrawer"
                aria-hidden="true"
                onClick={(e) => {
                    // клик по фону закрывает, по содержимому — нет
                    if (e.target.id === "listsDrawer") {
                        e.currentTarget.classList.remove("open");
                    }
                }}
            >
                <div className="drawer__header">
                    <div className="drawer__title">Списки вопросов</div>
                    <button
                        className="drawer__close"
                        onClick={() => {
                            const drawer =
                                document.getElementById("listsDrawer");
                            if (drawer) drawer.classList.remove("open");
                        }}
                    >
                        ✕
                    </button>
                </div>

                <div className="drawer__list">
                    {indexList.map((entry) => {
                        const isActive = currentEntry?.file === entry.file;
                        const isFree = entry.file === "general-cases.json";

                        return (
                            <div
                                key={entry.file}
                                className={
                                    "drawer__item" + (isActive ? " active" : "")
                                }
                                onClick={() => loadList(entry)}
                            >
                                <div className="drawer__item-title">
                                    {entry.title}
                                </div>
                                <div className="drawer__item-desc">
                                    {entry.description || ""}
                                    {!isFree && (
                                        <>
                                            <br />
                                            <strong>Premium</strong>
                                        </>
                                    )}
                                </div>
                            </div>
                        );
                    })}

                    {indexList.length === 0 && (
                        <div style={{ color: "#f88" }}>
                            Списки не загружены.
                        </div>
                    )}
                </div>
            </aside>

            {/* Основной интерфейс списков */}
            <div className="site-wrapper">
                <TextPlayer
                    currentList={currentList}
                    currentEntry={currentEntry}
                />
            </div>
        </>
    );
}
