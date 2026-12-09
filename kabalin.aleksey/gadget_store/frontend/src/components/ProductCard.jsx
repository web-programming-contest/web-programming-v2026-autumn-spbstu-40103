import QuantityControl from './QuantityControl.jsx';
import {money} from '../utils/format.js';

function ProductActions({product, quantity, onChange}) {
  if (!quantity) {
    return (
      <button
        className="add-btn"
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          onChange(product.id, 1);
        }}
      >
        <img src="/assets/images/icons/card.svg" alt="" />В корзину
      </button>
    );
  }
  return (
    <div
      className="product-actions"
      onClick={(event) => event.stopPropagation()}
    >
      <span className="add-btn add-btn-in-cart">
        <img src="/assets/images/icons/card.svg" alt="" />
        {quantity} шт.
      </span>
      <QuantityControl
        quantity={quantity}
        onDecrease={() => onChange(product.id, -1)}
        onIncrease={() => onChange(product.id, 1)}
        label={`Количество товара «${product.name}»`}
      />
    </div>
  );
}

export default function ProductCard({
  product,
  quantity = 0,
  isLoggedIn,
  showActions = true,
  onChange,
  onOpen,
}) {
  function handleKeyDown(event) {
    if (event.target !== event.currentTarget) {
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onOpen(product);
    }
  }

  return (
    <article
      className="product-card"
      role="group"
      tabIndex={0}
      aria-label={`Товар: ${product.name}. Нажмите Enter, чтобы открыть описание.`}
      onClick={() => onOpen(product)}
      onKeyDown={handleKeyDown}
    >
      <div className="labels">
        {product.isNew && <span className="label label-new">Новинка</span>}
        {product.isHit && <span className="label label-hit">Хит</span>}
      </div>
      <div className="product-photo">
        <img
          src={`/assets/goods/${product.image}`}
          alt={product.name}
          loading="lazy"
        />
      </div>
      <div className="product-name">{product.name}</div>
      <div className="product-meta">
        <span className="rating">★ {Number(product.rating).toFixed(1)}</span>
      </div>
      <div className="product-bottom">
        <div className="price">{money(product.price)}</div>
        {isLoggedIn && showActions && (
          <ProductActions
            product={product}
            quantity={quantity}
            onChange={onChange}
          />
        )}
      </div>
    </article>
  );
}
