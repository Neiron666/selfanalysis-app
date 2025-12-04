// src/components/ListItem.jsx

function ListItem({ title, description }) {
    return (
        <li className="lists__item">
            <strong className="lists__title">{title}</strong>
            {description && (
                <>
                    {" — "}
                    <span className="lists__description">{description}</span>
                </>
            )}
        </li>
    );
}

export default ListItem;
