export default function Pagination({page, total, onChange}) {
  if (total < 2) {
    return null;
  }

  let pages = Array.from({length: total}, (_, index) => index + 1);
  if (total > 3 && page <= 3) {
    pages = [1, 2, 3, '…', total];
  } else if (total > 4) {
    pages = [1, '…', page - 1, page];
    if (page < total) {
      pages.push(total);
    }
  }

  return (
    <nav className="pagination" aria-label="Страницы каталога">
      {page > 1 && (
        <button
          type="button"
          className="step-page"
          aria-label="Предыдущая страница"
          onClick={() => onChange(page - 1)}
        >
          ‹
        </button>
      )}
      {pages.map((item) =>
        typeof item === 'number' ? (
          <button
            key={item}
            type="button"
            aria-current={page === item ? 'page' : undefined}
            aria-label={`Страница ${item}`}
            onClick={() => onChange(item)}
          >
            {item}
          </button>
        ) : (
          <span key={item}>{item}</span>
        ),
      )}
      {page < total && (
        <button
          type="button"
          className="step-page"
          aria-label="Следующая страница"
          onClick={() => onChange(page + 1)}
        >
          ›
        </button>
      )}
    </nav>
  );
}
