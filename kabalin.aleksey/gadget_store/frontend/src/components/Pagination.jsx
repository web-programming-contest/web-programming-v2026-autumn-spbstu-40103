export default function Pagination({page, pages, onChange}) {
  if (pages < 2) {
    return <div className="pagination" />;
  }
  const numbers =
    pages <= 3
      ? Array.from({length: pages}, (_, index) => index + 1)
      : [1, 2, 3, '…', pages];
  return (
    <nav className="pagination" aria-label="Страницы каталога">
      {numbers.map((number, index) =>
        number === '…' ? (
          <span
            className="page-ellipsis"
            aria-hidden="true"
            key={`ellipsis-${index}`}
          >
            …
          </span>
        ) : (
          <button
            key={number}
            type="button"
            className={`page-btn ${page === number ? 'active' : ''}`}
            aria-current={page === number ? 'page' : undefined}
            onClick={() => onChange(number)}
          >
            {number}
          </button>
        ),
      )}
    </nav>
  );
}
