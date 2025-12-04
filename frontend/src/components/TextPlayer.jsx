// src/components/TextPlayer.jsx
import { useEffect, useMemo, useState } from "react";

const API_BASE = "http://localhost:5000/api";

// Дефолтные формулировки, если нет своих в prompts.json
const DEFAULT_PROMPTS = {
    main: "Вспомните случай, который произошел: {{item}}",
    earlier: "Вспомните более ранний случай, который произошел: {{item}}",
    earliest: "Вспомните самый ранний случай, который произошел: {{item}}",
};

// Статический список восприятий (как в старом коде)
const PERCEPTIONS = [
    "Зрительное восприятие",
    "Запах",
    "Осязание",
    "Цвет",
    "Тембр",
    "Внешнее движение",
    "Эмоция",
    "Громкость",
    "Положение тела",
    "Звук",
    "Вес",
    "Собственное движение",
];

// Фразы подтверждения
const CONFIRMATION_MESSAGES = ["Хорошо", "Отлично", "Спасибо"];

// Шаги завершения сессии
const SESSION_END_STEPS = [
    "Быстро просмотрите мысленно сессию, которую вы только что закончили.",
    "Мысленно просмотрите ещё раз — то, что вы делали, обращая особое внимание на то, как вы сидели.",
    "Мысленно пройдитесь по сессии от начала до конца, обращая внимание только на то, что вы делали руками, и на вещи в окружающем мире, звуки которых вы слышали во время сессии.",
    "Задержите ваше внимание на каком-нибудь приятном предмете, находящемся сейчас около вас.",
    "Теперь переходите в начало списка Завершение сессии и начинайте снова.",
];

// Простой шаблонизатор {{item}}
function tpl(str, item) {
    return (str || "").replace(/\{\{\s*item\s*\}\}/g, item);
}

// Безопасный вызов responsiveVoice
function speak(text, voice = "Russian Female") {
    if (window.responsiveVoice && text) {
        window.responsiveVoice.speak(text, voice);
    } else {
        console.warn("responsiveVoice не доступен или текст пустой");
    }
}

function pauseSpeech() {
    if (window.responsiveVoice) {
        window.responsiveVoice.pause();
    }
}

export default function TextPlayer({ currentList, currentEntry }) {
    const [texts, setTexts] = useState([]); // вопросы текущего списка
    const [currentIndex, setCurrentIndex] = useState(0);
    const [voice, setVoice] = useState("Russian Female");

    const [promptsById, setPromptsById] = useState({});
    const [currentPrompts, setCurrentPrompts] = useState(DEFAULT_PROMPTS);

    const [sessionEndIndex, setSessionEndIndex] = useState(0);
    const [showPerceptions, setShowPerceptions] = useState(true);

    // Загружаем prompts.json один раз из публичной папки `/lists`.
    // Раньше был некорректный путь `${API_BASE}/prompts.json`, который приводил
    // к 404 и использованию дефолтных формулировок. Теперь читаем из
    // `public/lists/prompts.json`, доступного у frontend-сервера.
    useEffect(() => {
        const loadPrompts = async () => {
            try {
                const res = await fetch(`/lists/prompts.json`);
                if (!res.ok) {
                    console.warn(
                        "/lists/prompts.json не найден, будут дефолтные формулировки"
                    );
                    return;
                }
                const data = await res.json();
                setPromptsById(data || {});
            } catch (err) {
                console.warn(
                    "Ошибка загрузки /lists/prompts.json, будут дефолтные формулировки",
                    err
                );
            }
        };

        loadPrompts();
    }, []);

    // Когда меняется выбранный список — обновляем вопросы
    useEffect(() => {
        if (currentList && Array.isArray(currentList.items)) {
            setTexts(currentList.items.slice());
            setCurrentIndex(0);
        } else {
            setTexts([]);
            setCurrentIndex(0);
        }
    }, [currentList]);

    // Подбор формулировок для текущего списка по его id (из index.json)
    useEffect(() => {
        const id = currentEntry?.id;
        if (id && promptsById[id]) {
            setCurrentPrompts({
                ...DEFAULT_PROMPTS,
                ...promptsById[id],
            });
        } else {
            setCurrentPrompts(DEFAULT_PROMPTS);
        }
    }, [currentEntry, promptsById]);

    // Текущий вопрос
    const currentItem = texts[currentIndex] || "";

    // Для подсветки восприятия справа
    const perceptionIndex = useMemo(() => {
        if (!texts.length) return 0;
        return currentIndex % PERCEPTIONS.length;
    }, [currentIndex, texts.length]);

    // Прогресс (просто доля пройденных вопросов)
    const progressPercent = useMemo(() => {
        if (!texts.length) return 0;
        return ((currentIndex + 1) / texts.length) * 100;
    }, [currentIndex, texts.length]);

    // Рендер строк в жёлтых блоках
    const mainLine = tpl(currentPrompts.main, currentItem);
    const earlierLine = tpl(currentPrompts.earlier, currentItem);
    const earliestLine = tpl(currentPrompts.earliest, currentItem);

    // --- обработчики ---

    const handleSelectQuestion = (index) => {
        setCurrentIndex(index);
    };

    const handlePlayMain = () => {
        if (!texts.length) return;
        speak(mainLine, voice);
    };

    const handlePlayEarlier = () => {
        if (!texts.length) return;
        speak(earlierLine, voice);
    };

    const handlePlayEarliest = () => {
        if (!texts.length) return;
        speak(earliestLine, voice);
    };

    const handleNext = () => {
        if (!texts.length) return;
        setCurrentIndex((prev) => {
            const next = (prev + 1) % texts.length;
            return next;
        });
    };

    const handlePrev = () => {
        if (!texts.length) return;
        setCurrentIndex((prev) => {
            const next = (prev - 1 + texts.length) % texts.length;
            return next;
        });
    };

    const handleConfirm = () => {
        const msg =
            CONFIRMATION_MESSAGES[
                Math.floor(Math.random() * CONFIRMATION_MESSAGES.length)
            ];
        speak(msg, voice);
    };

    const handlePlayPerception = () => {
        const p = PERCEPTIONS[perceptionIndex];
        speak("Сосредоточьтесь на восприятии — " + p, "Russian Female");
    };

    const handlePlaySessionEnd = () => {
        speak(SESSION_END_STEPS[sessionEndIndex], voice);
    };

    const handleNextSessionEnd = () => {
        setSessionEndIndex((prev) => (prev + 1) % SESSION_END_STEPS.length);
    };

    // --- JSX ---

    return (
        <>
            {/* Левая колонка с вопросами списка */}
            <aside className="sidebar-left">
                <h2>
                    Меню{" "}
                    {currentList?.title && (
                        <span
                            id="currentListBadge"
                            className="current-list-badge"
                        >
                            {currentList.title}
                        </span>
                    )}
                </h2>

                <ul id="menu">
                    {texts.map((text, idx) => (
                        <li
                            key={idx}
                            data-index={idx + 1}
                            className={idx === currentIndex ? "active" : ""}
                            onClick={() => handleSelectQuestion(idx)}
                        >
                            {text}
                        </li>
                    ))}

                    {!texts.length && (
                        <li
                            style={{
                                background: "transparent",
                                cursor: "default",
                            }}
                        >
                            (выберите список в «📚 Списки»)
                        </li>
                    )}
                </ul>
            </aside>

            {/* Центральная часть — три жёлтых блока + голос + подтверждение + прогресс + завершение сессии */}
            <div className="main-wrapper">
                <div className="main-content">
                    <div className="text-box" id="textDisplay">
                        <span id="textMainLine">
                            {texts.length
                                ? mainLine
                                : "(выберите список в «📚 Списки»)"}
                        </span>
                        <div>
                            <button onClick={handlePrev}>⏮ Previous</button>
                            <button onClick={handlePlayMain}>▶ Play</button>
                            <button onClick={pauseSpeech}>⏸ Pause</button>
                            <button onClick={handleNext}>⏭ Next</button>
                        </div>
                    </div>

                    <div className="text-box" id="textEarlier">
                        <span id="textEarlierLine">
                            {texts.length ? earlierLine : "(выберите список)"}
                        </span>
                        <div>
                            <button onClick={handlePlayEarlier}>▶ Play</button>
                        </div>
                    </div>

                    <div className="text-box" id="textEarliest">
                        <span id="textEarliestLine">
                            {texts.length ? earliestLine : "(выберите список)"}
                        </span>
                        <div>
                            <button onClick={handlePlayEarliest}>▶ Play</button>
                        </div>
                    </div>

                    <div>
                        <select
                            value={voice}
                            onChange={(e) => setVoice(e.target.value)}
                        >
                            <option value="Russian Female">
                                Женский русский голос
                            </option>
                            <option value="Russian Male">
                                Мужской русский голос
                            </option>
                        </select>
                    </div>

                    <div className="center-button">
                        <button onClick={handleConfirm}>Подтверждение</button>
                    </div>

                    <div className="progress-bar">
                        <div
                            className="progress"
                            id="progress"
                            style={{ width: `${progressPercent}%` }}
                        ></div>
                    </div>
                </div>

                {/* Блок завершения сессии */}
                <div className="main-content" id="sessionEndSection">
                    <div className="text-box" id="sessionEndDisplay">
                        {SESSION_END_STEPS[sessionEndIndex]}
                    </div>
                    <div>
                        <button onClick={handlePlaySessionEnd}>▶ Play</button>
                        <button onClick={handleNextSessionEnd}>⏭ Next</button>
                    </div>
                </div>
            </div>

            {/* Правая колонка — список восприятий */}
            <aside className="sidebar-right">
                <h2>Список восприятий</h2>

                <button
                    id="listPerceptionButton"
                    onClick={() => setShowPerceptions((v) => !v)}
                >
                    Список восприятий
                </button>

                {showPerceptions && (
                    <div className="dynamic-list" id="perceptionList">
                        <ul>
                            {PERCEPTIONS.map((p, idx) => (
                                <li
                                    key={idx}
                                    data-index={idx + 1}
                                    className={
                                        idx === perceptionIndex ? "active" : ""
                                    }
                                >
                                    {p}
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                <button
                    id="perceptionButton"
                    onClick={handlePlayPerception}
                    style={{ marginTop: "10px" }}
                >
                    Озвучить восприятие
                </button>
            </aside>
        </>
    );
}
