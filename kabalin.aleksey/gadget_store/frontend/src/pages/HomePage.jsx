import {useState} from 'react';
import ProductCard from '../components/ProductCard.jsx';

function CarouselSection({
  title,
  description,
  products,
  carouselKey,
  index,
  onMove,
  cart,
  ...cardProps
}) {
  const rotated = products.length
    ? [...products.slice(index), ...products.slice(0, index)]
    : [];
  return (
    <section
      className={`home-section home-carousel-section ${carouselKey === 'new' ? 'new-carousel-section' : ''}`}
    >
      <div className="carousel-intro">
        <span
          className={`carousel-icon ${carouselKey === 'hits' ? 'hit-icon' : 'new-icon'}`}
          aria-hidden="true"
        />
        <h2>{title}</h2>
        <p>{description}</p>
        <div className="carousel-controls">
          <button
            className="circle-btn"
            type="button"
            aria-label={`Предыдущие: ${title}`}
            onClick={() => onMove(carouselKey, -1)}
          >
            ‹
          </button>
          <button
            className="circle-btn"
            type="button"
            aria-label={`Следующие: ${title}`}
            onClick={() => onMove(carouselKey, 1)}
          >
            ›
          </button>
        </div>
      </div>
      <div className="carousel-row">
        {rotated.slice(0, 3).map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            quantity={cart[product.id] || 0}
            showActions={false}
            {...cardProps}
          />
        ))}
      </div>
    </section>
  );
}

export default function HomePage({
  goods,
  cart,
  isLoggedIn,
  onChangeQuantity,
  onOpenProduct,
}) {
  const [indices, setIndices] = useState({hits: 0, new: 0});
  const move = (key, direction) => {
    const products = goods.filter((product) =>
      key === 'hits' ? product.isHit : product.isNew,
    );
    if (!products.length) {
      return;
    }
    setIndices((current) => ({
      ...current,
      [key]: (current[key] + direction + products.length) % products.length,
    }));
  };
  const cardProps = {
    cart,
    isLoggedIn,
    onChange: onChangeQuantity,
    onOpen: onOpenProduct,
  };

  return (
    <>
      <a
        className="hero"
        href="#/catalog"
        aria-label="Супер распродажа: умная колонка за 4 990 рублей"
      >
        <img
          src="/assets/design/home-banner.png"
          alt="Супер распродажа. Умная колонка Яндекс Станция Лайт — 4 990 ₽"
        />
      </a>
      <CarouselSection
        carouselKey="hits"
        title="Хиты продаж"
        description="Тысячи покупателей уже одобрили эти товары. Самые популярные, проверенные и надежные гаджеты!"
        products={goods.filter((product) => product.isHit)}
        index={indices.hits}
        onMove={move}
        {...cardProps}
      />
      <CarouselSection
        carouselKey="new"
        title="Новинки"
        description="Их только произвели — они уже у нас! Всё самое новое и свежее на рынке электроники."
        products={goods.filter((product) => product.isNew)}
        index={indices.new}
        onMove={move}
        {...cardProps}
      />
      <section className="home-section benefits-section">
        <h2>Преимущества</h2>
        <div className="benefits">
          <article className="benefit">
            <span className="benefit-icon rocket-icon" aria-hidden="true" />
            <strong>
              Утром заказали,
              <br />
              вечером получили
            </strong>
          </article>
          <article className="benefit">
            <span className="benefit-icon money-icon" aria-hidden="true" />
            <strong>
              С товаром что-то не так?
              <br />
              Вернем деньги
            </strong>
          </article>
          <article className="benefit">
            <span className="benefit-icon guarantee-icon" aria-hidden="true" />
            <strong>
              Только оригинальные
              <br />
              товары
            </strong>
          </article>
        </div>
      </section>
      <section className="contacts-panel">
        <h2>Работаем 24/7</h2>
        <div className="contact-items">
          <a href="tel:88006783424">
            <img src="/assets/images/icons/mobile.svg" alt="" />
            <span>8 (800) 678-34-24</span>
          </a>
          <a href="mailto:gadget@hub.ru">
            <span className="contact-symbol" aria-hidden="true">
              ✉
            </span>
            <span>gadget@hub.ru</span>
          </a>
          <span className="contact-address">
            <span className="contact-symbol" aria-hidden="true">
              ⌖
            </span>
            <span>Санкт-Петербург, ул. Барочная, д.7, корпус 2</span>
          </span>
        </div>
      </section>
    </>
  );
}
