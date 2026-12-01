import {useState} from 'react';
import Carousel from '../components/Carousel.jsx';
import {ProductModal} from '../components/ProductCard.jsx';
import {useList} from '../shop.js';

const advantages = [
  ['design-3', 'Утром заказали,', 'вечером получили'],
  ['design-4', 'С товаром что-то не так?', 'Вернем деньги'],
  ['design-5', 'Только оригинальные', 'товары'],
];

export default function Home() {
  const [openProduct, setOpenProduct] = useState(null);
  const {data: products, error} = useList('/featured');
  const hits = products
    ?.filter((item) => item.isHit)
    .sort((a, b) => a.hitRank - b.hitRank);
  const newProducts = products
    ?.filter((item) => item.isNew)
    .sort((a, b) => a.newRank - b.newRank);

  return (
    <main className="wrap home-page" aria-label="Главная страница">
      <img
        className="home-banner"
        src="/assets/banner.webp"
        width="1240"
        height="560"
        alt="Super Sale. Умный робот-друг Red solution Reddy Air за 27990 рублей, скидка 10%"
      />
      {error && (
        <p className="request-error" role="alert">
          {error}
        </p>
      )}
      {!error && !products && (
        <p className="status" role="status">
          Загрузка товаров…
        </p>
      )}
      {products && (
        <>
          <Carousel
            title="Хиты продаж"
            description="Тысячи покупателей уже одобрили эти товары. Самые популярные, проверенные и надежные гаджеты!"
            products={hits}
            image="/assets/icons/design-1.webp"
            kind="hit-image"
            onOpen={setOpenProduct}
          />
          <Carousel
            title="Новинки"
            description="Их только произвели — они уже у нас! Все самое новое и свежее на рынке электроники"
            products={newProducts}
            image="/assets/icons/design-2.webp"
            kind="new-image"
            onOpen={setOpenProduct}
          />
        </>
      )}
      <section className="advantages">
        <h2>Преимущества</h2>
        <div className="advantage-grid">
          {advantages.map(([icon, first, second]) => (
            <div key={icon} className="advantage">
              <img src={`/assets/icons/${icon}.webp`} alt="" />
              <p>
                {first}
                <br />
                {second}
              </p>
            </div>
          ))}
        </div>
      </section>
      <section className="home-contacts">
        <h2>Работаем 24/7</h2>
        <address>
          <a href="tel:+78006783424">
            <img
              className="contact-icon"
              src="/assets/icons/contact-phone.webp"
              alt=""
            />
            8 (800) 678-34-24
          </a>
          <a href="mailto:gadget@hub.ru">
            <img
              className="contact-icon"
              src="/assets/icons/contact-email.webp"
              alt=""
            />
            gadget@hub.ru
          </a>
          <span>
            <img
              className="contact-icon"
              src="/assets/icons/contact-map.webp"
              alt=""
            />
            <span>
              Санкт-Петербург, ул.
              <br />
              Барочная, д.7, корпус 2
            </span>
          </span>
        </address>
      </section>
      {openProduct && (
        <ProductModal
          product={openProduct}
          onClose={() => setOpenProduct(null)}
        />
      )}
    </main>
  );
}
