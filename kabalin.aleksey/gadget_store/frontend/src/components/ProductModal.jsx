import {useEffect} from 'react';
import {money} from '../utils/format.js';

export default function ProductModal({
  product,
  quantity,
  isLoggedIn,
  onClose,
  onChange,
}) {
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  if (!product) {
    return null;
  }
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-modal-title"
      >
        <button
          className="modal-close"
          type="button"
          onClick={onClose}
          aria-label="Закрыть"
        >
          ×
        </button>
        <div className="modal-product">
          <div className="modal-image">
            <img src={`/assets/goods/${product.image}`} alt={product.name} />
          </div>
          <div>
            <div className="labels" style={{position: 'static'}}>
              {product.isNew && (
                <span className="label label-new">Новинка</span>
              )}
              {product.isHit && <span className="label label-hit">Хит</span>}
            </div>
            <h2 id="product-modal-title">{product.name}</h2>
            <div className="rating">
              ★ {Number(product.rating).toFixed(1)}{' '}
              <span className="subtle">/ 5</span>
            </div>
            <p className="modal-description">{product.description}</p>
            <div className="specs">
              {Object.entries(product.specs || {}).map(([name, value]) => (
                <div className="spec-row" key={name}>
                  <span>{name}</span>
                  <strong>{value}</strong>
                </div>
              ))}
            </div>
            <div className="modal-bottom">
              <div className="price">{money(product.price)}</div>
              {isLoggedIn ? (
                <ProductCardActions
                  product={product}
                  quantity={quantity}
                  onChange={onChange}
                />
              ) : (
                <a className="btn btn-primary" href="#/login">
                  Войти для покупки
                </a>
              )}
            </div>
            {quantity > 0 && (
              <p className="subtle" style={{marginTop: 12}}>
                В корзине: {quantity} шт.
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

function ProductCardActions({product, quantity, onChange}) {
  return quantity > 0 ? (
    <div className="product-actions">
      <span className="add-btn add-btn-in-cart">
        <img src="/assets/images/icons/card.svg" alt="" />
        {quantity} шт.
      </span>
      <div className="quantity">
        <button
          type="button"
          aria-label="Уменьшить количество"
          onClick={() => onChange(product.id, -1)}
        >
          −
        </button>
        <span>{quantity}</span>
        <button
          type="button"
          aria-label="Увеличить количество"
          onClick={() => onChange(product.id, 1)}
        >
          +
        </button>
      </div>
    </div>
  ) : (
    <button
      className="add-btn"
      type="button"
      onClick={() => onChange(product.id, 1)}
    >
      <img src="/assets/images/icons/card.svg" alt="" />В корзину
    </button>
  );
}
