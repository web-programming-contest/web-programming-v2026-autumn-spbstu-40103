import {useContext} from 'react';
import {Link} from 'react-router-dom';
import {maxQuantity} from '../../../shared/validation.js';
import {AuthContext} from '../context/AuthContext.jsx';
import {CartContext} from '../context/CartContext.jsx';
import {priceText} from '../shop.js';
import Modal from './Modal.jsx';

export function Rating({value}) {
  return (
    <span className="rating" aria-label={`Рейтинг ${value} из 5`}>
      <span aria-hidden="true">★</span> {String(value).replace('.', ',')}
    </span>
  );
}

export function Quantity({
  name,
  quantity,
  onChange,
  minimum = 0,
  disabled = false,
}) {
  return (
    <div className="quantity" aria-label="Количество товара">
      <button
        type="button"
        aria-label={`Уменьшить количество: ${name}`}
        disabled={disabled || quantity <= minimum}
        onClick={() => onChange(-1)}
      >
        −
      </button>
      <span>{quantity}</span>
      <button
        type="button"
        aria-label={`Увеличить количество: ${name}`}
        disabled={disabled || quantity >= maxQuantity}
        onClick={() => onChange(1)}
      >
        +
      </button>
    </div>
  );
}

function CartControls({product}) {
  const {items, changeQuantity} = useContext(CartContext);
  const quantity =
    items.find((item) => item.productId === product.id)?.quantity ?? 0;
  if (!quantity) {
    return (
      <button
        type="button"
        className="button with-cart"
        onClick={() => changeQuantity(product.id, 1)}
      >
        <img src="/assets/icons/card.svg" alt="" />В корзину
      </button>
    );
  }
  return (
    <div className="cart-controls">
      <span className="button pink">
        <img src="/assets/icons/card.svg" alt="" />
        {quantity} шт.
      </span>
      <Quantity
        name={product.name}
        quantity={quantity}
        onChange={(delta) => changeQuantity(product.id, delta)}
      />
    </div>
  );
}

function ProductImage({product, kind}) {
  return (
    <div className={`product-image ${kind}`}>
      <img src={`/assets/goods/${product.image}`} alt="" />
      <div className="badges">
        {product.isNew && <span className="badge badge-new">Новинка</span>}
        {product.isHit && <span className="badge badge-hit">Хит</span>}
      </div>
    </div>
  );
}

export function ProductCard({
  product,
  onOpen,
  kind = 'catalog-image',
  showCart = true,
}) {
  return (
    <article className={`product-card${onOpen ? ' interactive-card' : ''}`}>
      <ProductImage product={product} kind={kind} />
      <p className="product-price">{priceText(product.price)}</p>
      <h3 className="product-name">
        {onOpen ? (
          <button
            type="button"
            className="product-open"
            onClick={() => onOpen(product)}
          >
            {product.name}
          </button>
        ) : (
          product.name
        )}
      </h3>
      <Rating value={product.rating} />
      {onOpen && showCart && (
        <div className="product-actions">
          <CartControls product={product} />
        </div>
      )}
    </article>
  );
}

export function ProductModal({product, onClose}) {
  const {user, loading} = useContext(AuthContext);

  return (
    <Modal title={product.name} onClose={onClose} type="product-modal">
      <ProductImage product={product} kind="detail-image" />
      <div className="product-details">
        <h2>{product.name}</h2>
        <Rating value={product.rating} />
        <p className="product-description">{product.description}</p>
        <h3>Характеристики</h3>
        <dl className="specs">
          {Object.entries(product.specs ?? {}).map(([name, value]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <div className="detail-buy">
          <p className="product-price">{priceText(product.price)}</p>
          {!loading &&
            (user ? (
              <CartControls product={product} />
            ) : (
              <Link className="button" to="/login">
                Войти, чтобы добавить в корзину
              </Link>
            ))}
        </div>
      </div>
    </Modal>
  );
}
