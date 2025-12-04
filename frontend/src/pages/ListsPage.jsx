// src/pages/ListsPage.jsx
import ListItem from "../components/ListItem";
import "../styles/lists.css"; // подключаем наш CSS

function ListsPage({ lists }) {
    return (
        <main>
            <h1>Самоанализ — списки</h1>
            <p>
                Сейчас мы просто читаем ваш старый <code>index.json</code> из{" "}
                <code>/lists</code>.
            </p>

            <ul className="lists">
                {lists.map((list) => (
                    <ListItem
                        key={list.id}
                        title={list.title}
                        description={list.description}
                    />
                ))}
            </ul>
        </main>
    );
}

export default ListsPage;
