import {useMemo, useState} from 'react';
import ProductCard from '../components/ProductCard.jsx';
import FilterGroup from '../components/FilterGroup.jsx';
import PriceFilter from '../components/PriceFilter.jsx';
import Pagination from '../components/Pagination.jsx';

const PAGE_SIZE = 9;

function sortProducts(products, sort) {
  const list = [...products];
  if (sort === 'price-asc') {
    return list.sort((a, b) => a.price - b.price || b.id - a.id);
  }
  if (sort === 'price-desc') {
    return list.sort((a, b) => b.price - a.price || b.id - a.id);
  }
  if (sort === 'rating-desc') {
    return list.sort((a, b) => b.rating - a.rating || b.id - a.id);
  }
  if (sort === 'new-asc') {
    return list.sort((a, b) => a.id - b.id);
  }
  return list.sort((a, b) => Number(b.isNew) - Number(a.isNew) || b.id - a.id);
}

function matchesFilters(product, filters) {
  if (
    filters.min !== '' &&
    filters.min !== null &&
    product.price < Number(filters.min)
  ) {
    return false;
  }
  if (
    filters.max !== '' &&
    filters.max !== null &&
    product.price > Number(filters.max)
  ) {
    return false;
  }
  if (
    filters.categories?.length &&
    !filters.categories.includes(product.category)
  ) {
    return false;
  }
  if (filters.colors?.length && !filters.colors.includes(product.color)) {
    return false;
  }
  return true;
}

export default function CatalogPage({
  goods,
  cart,
  isLoggedIn,
  onChangeQuantity,
  onOpenProduct,
  showToast,
}) {
  const [sort, setSort] = useState('new-desc');
  const [draft, setDraft] = useState({});
  const [applied, setApplied] = useState({});
  const [page, setPage] = useState(1);

  const categories = useMemo(
    () =>
      [...new Set(goods.map((product) => product.category))].sort((a, b) =>
        a.localeCompare(b, 'ru'),
      ),
    [goods],
  );
  const colors = useMemo(
    () =>
      [...new Set(goods.map((product) => product.color))].sort((a, b) =>
        a.localeCompare(b, 'ru'),
      ),
    [goods],
  );
  const products = useMemo(
    () =>
      sortProducts(
        goods.filter((product) => matchesFilters(product, applied)),
        sort,
      ),
    [goods, applied, sort],
  );
  const pages = Math.max(1, Math.ceil(products.length / PAGE_SIZE));
  const visibleProducts = products.slice(
    (Math.min(page, pages) - 1) * PAGE_SIZE,
    Math.min(page, pages) * PAGE_SIZE,
  );

  function updateGroup(key, value) {
    setDraft((current) => ({...current, [key]: value}));
  }

  function applyFilters(event) {
    event.preventDefault();
    const min =
      draft.min === '' || draft.min === null ? undefined : Number(draft.min);
    const max =
      draft.max === '' || draft.max === null ? undefined : Number(draft.max);
    if (
      (min !== null && (!Number.isFinite(min) || min < 0)) ||
      (max !== null && (!Number.isFinite(max) || max < 0)) ||
      (min !== null && max !== null && min > max)
    ) {
      showToast('Проверьте диапазон цен', true);
      return;
    }
    setApplied({
      ...draft,
      min: draft.min || undefined,
      max: draft.max || undefined,
    });
    setPage(1);
  }

  function resetFilters() {
    setDraft({});
    setApplied({});
    setPage(1);
  }

  return (
    <>
      <div className="catalog-toolbar">
        <div>
          <h1>Каталог товаров</h1>
          <div
            className="sort-tabs"
            role="group"
            aria-label="Сортировка товаров"
          >
            <button
              type="button"
              className={`sort-tab ${sort === 'new-desc' ? 'active' : ''}`}
              aria-pressed={sort === 'new-desc'}
              onClick={() => {
                setSort('new-desc');
                setPage(1);
              }}
            >
              Новые
            </button>
            <button
              type="button"
              className={`sort-tab ${sort === 'rating-desc' ? 'active' : ''}`}
              aria-pressed={sort === 'rating-desc'}
              onClick={() => {
                setSort('rating-desc');
                setPage(1);
              }}
            >
              Популярные
            </button>
            <button
              type="button"
              className={`sort-tab ${sort === 'price-asc' ? 'active' : ''}`}
              aria-pressed={sort === 'price-asc'}
              onClick={() => {
                setSort('price-asc');
                setPage(1);
              }}
            >
              Подешевле
            </button>
            <button
              type="button"
              className={`sort-tab ${sort === 'price-desc' ? 'active' : ''}`}
              aria-pressed={sort === 'price-desc'}
              onClick={() => {
                setSort('price-desc');
                setPage(1);
              }}
            >
              Подороже
            </button>
          </div>
        </div>
        <span className="result-count subtle" aria-live="polite">
          Найдено товаров: {products.length}
        </span>
      </div>
      <div className="catalog-layout">
        <section aria-label="Результаты каталога">
          {visibleProducts.length ? (
            <div className="product-grid catalog-grid">
              {visibleProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  quantity={cart[product.id] || 0}
                  isLoggedIn={isLoggedIn}
                  onChange={onChangeQuantity}
                  onOpen={onOpenProduct}
                />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <strong>Товары не найдены</strong>Попробуйте изменить параметры
              фильтрации.
            </div>
          )}
          <Pagination
            page={Math.min(page, pages)}
            pages={pages}
            onChange={setPage}
          />
        </section>
        <form className="filters" onSubmit={applyFilters}>
          <PriceFilter value={draft} onChange={setDraft} />
          <FilterGroup
            title="Тип товара"
            values={categories}
            selected={draft.categories}
            onChange={(value) => updateGroup('categories', value)}
          />
          <FilterGroup
            title="Цвет"
            values={colors}
            selected={draft.colors}
            onChange={(value) => updateGroup('colors', value)}
          />
          <div className="filter-actions">
            <button className="btn btn-primary" type="submit">
              Показать
            </button>
            <button
              className="btn btn-secondary"
              type="button"
              onClick={resetFilters}
            >
              Сбросить
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
