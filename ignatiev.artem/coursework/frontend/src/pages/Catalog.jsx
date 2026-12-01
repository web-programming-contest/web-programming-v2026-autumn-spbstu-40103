import {useContext, useState} from 'react';
import {CartContext} from '../context/CartContext.jsx';
import {ProductCard, ProductModal} from '../components/ProductCard.jsx';
import Filters from '../components/Filters.jsx';
import Pagination from '../components/Pagination.jsx';
import {useList} from '../shop.js';

const sortOptions = [
  ['new', 'Новые', 'release', -1],
  ['popular', 'Популярные', 'rating', -1],
  ['cheap', 'Подешевле', 'price', 1],
  ['expensive', 'Подороже', 'price', -1],
];
const pageSize = 9;

export default function Catalog() {
  const {data: products, error} = useList('/goods');
  const {storageError} = useContext(CartContext);
  const [filters, setFilters] = useState(null);
  const [sort, setSort] = useState({key: 'new', direction: -1});
  const [page, setPage] = useState(1);
  const [openProduct, setOpenProduct] = useState(null);

  function matches(product) {
    if (!filters) {
      return true;
    }
    return (
      (!filters.min || product.price >= Number(filters.min)) &&
      (!filters.max || product.price <= Number(filters.max)) &&
      (!filters.categories.length ||
        filters.categories.includes(product.category)) &&
      (!filters.colors.length || filters.colors.includes(product.color))
    );
  }

  const field = sortOptions.find(([key]) => key === sort.key)[2];
  const items = (products ?? [])
    .filter(matches)
    .sort((a, b) => sort.direction * (a[field] - b[field]));
  const total = Math.ceil(items.length / pageSize);

  function applyFilters(values) {
    setFilters(values);
    setPage(1);
  }

  function changeSort(key, direction) {
    if (sort.key === key && (key === 'new' || key === 'popular')) {
      setSort({key, direction: -sort.direction});
    } else {
      setSort({key, direction});
    }
    setPage(1);
  }

  function changePage(next) {
    setPage(next);
    window.scrollTo(0, 0);
  }

  return (
    <main className="wrap catalog-page">
      <h1>Каталог товаров</h1>
      {storageError && (
        <p className="request-error" role="status">
          {storageError}
        </p>
      )}
      {error && (
        <p className="request-error" role="alert">
          {error}
        </p>
      )}
      {!products && !error && (
        <p className="status" role="status">
          Загрузка товаров…
        </p>
      )}
      {products && (
        <>
          <div className="sort-options" aria-label="Сортировка" role="group">
            {sortOptions.map(([key, text, , direction]) => (
              <button
                key={key}
                type="button"
                aria-pressed={sort.key === key}
                title={
                  key === 'new' || key === 'popular'
                    ? 'Нажмите ещё раз, чтобы изменить направление'
                    : undefined
                }
                onClick={() => changeSort(key, direction)}
              >
                {text}
                {sort.key === key && sort.direction !== direction && ' ↑'}
              </button>
            ))}
          </div>
          <div className="catalog-layout">
            <section aria-label="Товары">
              {!items.length && (
                <p className="status">Товары по вашему запросу не найдены</p>
              )}
              <div className="product-grid">
                {items
                  .slice((page - 1) * pageSize, page * pageSize)
                  .map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onOpen={setOpenProduct}
                    />
                  ))}
              </div>
              <Pagination page={page} total={total} onChange={changePage} />
            </section>
            <Filters
              products={products}
              onApply={applyFilters}
              onReset={() => applyFilters(null)}
            />
          </div>
        </>
      )}
      {openProduct && (
        <ProductModal
          product={openProduct}
          onClose={() => setOpenProduct(null)}
        />
      )}
    </main>
  );
}
