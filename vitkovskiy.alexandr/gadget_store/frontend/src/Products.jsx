import React, {useState} from 'react';
import {Link} from 'react-router-dom';
import {useShop, money, Modal} from './store.jsx';
import {selectGoods} from './catalog.js';

export function Quantity({id, remove}) {
  const {cart, change} = useShop();
  return (
    <div className="quantity row">
      <button
        aria-label="Уменьшить"
        onClick={() => (cart[id] === 1 && remove ? remove() : change(id, -1))}
      >
        −
      </button>
      {cart[id]}
      <button aria-label="Увеличить" onClick={() => change(id, 1)}>
        +
      </button>
    </div>
  );
}
function Buy({id}) {
  const {cart, change} = useShop();
  return cart[id] ? (
    <div className="row">
      <Link className="primary pink" to="/cart">
        В корзине
      </Link>
      <Quantity id={id} />
    </div>
  ) : (
    <button className="primary" onClick={() => change(id, 1)}>
      <img alt="" src="/assets/icons/card.svg" />В корзину
    </button>
  );
}
function Photo({g, tag}) {
  return (
    <span className="photo">
      <img alt="" src={g.image} />
      <span className="badges">
        {g.isNew && tag !== 'isHit' && <b>Новинка</b>}
        {g.isHit && tag !== 'isNew' && <b className="hit">Хит</b>}
      </span>
    </span>
  );
}
function Rating({g}) {
  return <span className="rating">⭐ {g.rating.toLocaleString('ru-RU')}</span>;
}
function Card({g, tag, open}) {
  const details = (
    <>
      <Photo g={g} tag={tag} />
      <strong>{money(g.price)}</strong>
      <span className="name">{g.name}</span>
      <Rating g={g} />
    </>
  );
  return (
    <article>
      {tag ? (
        <div>{details}</div>
      ) : (
        <>
          <button className="details" onClick={open}>
            {details}
          </button>
          <Buy id={g.id} />
        </>
      )}
    </article>
  );
}
function Carousel({tag, title, text, icon}) {
  const {goods} = useShop();
  const list = goods.filter((g) => g[tag]);
  const [start, setStart] = useState(0);
  const move = (delta) => setStart((start + delta + list.length) % list.length);
  return (
    <section className="carousel">
      <div>
        <img width="48" src={`/assets/design/${icon}.png`} alt="" />
        <h2>{title}</h2>
        <p>{text}</p>
      </div>
      <button aria-label="Назад" onClick={() => move(-1)}>
        ‹
      </button>
      {[0, 1, 2].map((i) => {
        const g = list[(i + start) % list.length];
        return <Card key={g.id} g={g} tag={tag} />;
      })}
      <button aria-label="Вперёд" onClick={() => move(1)}>
        ›
      </button>
    </section>
  );
}
export function Home() {
  return (
    <div className="wrap home">
      <img
        className="banner"
        src="/assets/design/banner.png"
        alt="Super Sale — скидка 10% на умного робота-друга"
      />
      <Carousel
        title="Хиты продаж"
        tag="isHit"
        icon="fire"
        text="Выбор наших покупателей. Самые популярные гаджеты собраны в одном месте."
      />
      <Carousel
        title="Новинки"
        tag="isNew"
        icon="stars"
        text="Собрали новинки, которые только что появились в магазине."
      />
      <h2>Преимущества</h2>
      <div className="trio">
        {[
          ['rocket', 'Утром заказали, вечером получили'],
          ['refund', 'С товаром что-то не так? Вернём деньги'],
          ['quality', 'Только оригинальные товары'],
        ].map(([icon, text]) => (
          <div key={icon}>
            <img width="72" src={`/assets/design/${icon}.png`} alt="" />
            {text}
          </div>
        ))}
      </div>
      <h2>Работаем 24/7</h2>
      <div className="trio contacts">
        <a href="tel:+78006783424">☏ 8 (800) 678-34-24</a>
        <a href="mailto:gadget@hub.ru">✉ gadget@hub.ru</a>
        <span>Санкт-Петербург, ул. Барочная, д. 7, корпус 2</span>
      </div>
    </div>
  );
}

function Filters({goods, initial, apply}) {
  const [draft, setDraft] = useState(initial);
  const prices = goods.map((g) => g.price);
  const low = Math.min(...prices);
  const high = Math.max(...prices);
  function price(k, value) {
    const next = {...draft, [k]: value};
    if (next.min !== '' && next.max !== '' && +next.min > +next.max) {
      next[k === 'min' ? 'max' : 'min'] = value;
    }
    setDraft(next);
  }
  return (
    <form
      className="filters"
      onSubmit={(e) => {
        e.preventDefault();
        apply(draft);
      }}
    >
      <h3>Цена, ₽</h3>
      <div className="row">
        {['min', 'max'].map((k, i) => (
          <label key={k}>
            {i ? 'До' : 'От'}
            <input
              type="number"
              min="0"
              placeholder={i ? high : low}
              value={draft[k]}
              onChange={(e) => setDraft({...draft, [k]: e.target.value})}
            />
          </label>
        ))}
      </div>
      <div className="range">
        {['min', 'max'].map((k, i) => (
          <input
            key={k}
            type="range"
            aria-label={i ? 'Верхняя граница' : 'Нижняя граница'}
            min={low}
            max={high}
            value={draft[k] || (i ? high : low)}
            onChange={(e) => price(k, e.target.value)}
          />
        ))}
      </div>
      {['type', 'color'].map((k) => (
        <div key={k}>
          <h3>{k === 'type' ? 'Тип товара' : 'Цвет'}</h3>
          {initial[k].map((v) => (
            <label key={v}>
              <input
                type="checkbox"
                checked={draft[k].includes(v)}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    [k]: e.target.checked
                      ? [...draft[k], v]
                      : draft[k].filter((x) => x !== v),
                  })
                }
              />
              {v}
            </label>
          ))}
        </div>
      ))}
      <div className="row">
        <button className="primary">Показать</button>
        <button
          type="button"
          className="danger"
          onClick={() => {
            setDraft(initial);
            apply(initial);
          }}
        >
          Сбросить
        </button>
      </div>
    </form>
  );
}
export function Catalog() {
  const {goods} = useShop();
  const options = (k) => [...new Set(goods.map((g) => g[k]))];
  const initial = {
    type: options('type'),
    color: options('color'),
    min: '',
    max: '',
  };
  const [filters, setFilters] = useState(initial);
  const [sort, setSort] = useState(['createdAt', -1]);
  const [page, setPage] = useState(1);
  const [product, show] = useState(null);
  const list = selectGoods(goods, filters, sort);
  const pages = Math.ceil(list.length / 9);
  function go(n) {
    setPage(n);
    window.scrollTo(0, 0);
  }
  return (
    <div className="wrap content">
      <h1>Каталог товаров</h1>
      <div className="row sort">
        {[
          ['createdAt', -1, 'Новые'],
          ['popularity', -1, 'Популярные'],
          ['price', 1, 'Подешевле'],
          ['price', -1, 'Подороже'],
        ].map(([key, dir, label]) => {
          const active =
            sort[0] === key && (key !== 'price' || sort[1] === dir);
          return (
            <button
              key={label}
              aria-pressed={active}
              onClick={() => {
                setSort([key, active && key !== 'price' ? -sort[1] : dir]);
                go(1);
              }}
            >
              {label}
              {active && (sort[1] > 0 ? ' ↑' : ' ↓')}
            </button>
          );
        })}
      </div>
      <div className="catalog">
        <div>
          <div className="grid">
            {list.slice(9 * (page - 1), 9 * page).map((g) => (
              <Card g={g} key={g.id} open={() => show(g)} />
            ))}
          </div>
          {!list.length && <p>Товары по вашему запросу не найдены</p>}
          <div className="pages row">
            {Array.from({length: pages}, (_, i) => i + 1).map((n) => (
              <React.Fragment key={n}>
                {n === 4 && <span>…</span>}
                <button
                  aria-current={page === n ? 'page' : undefined}
                  onClick={() => go(n)}
                >
                  {n}
                </button>
              </React.Fragment>
            ))}
          </div>
        </div>
        <Filters
          goods={goods}
          initial={initial}
          apply={(value) => {
            setFilters(value);
            go(1);
          }}
        />
      </div>
      {product && (
        <Modal close={() => show(null)}>
          <div className="product">
            <Photo g={product} />
            <div>
              <h2>{product.name}</h2>
              <Rating g={product} />
              <p>{product.description}</p>
              <h3>Характеристики</h3>
              {Object.entries(product.specifications).map(([k, v]) => (
                <div className="spec" key={k}>
                  {k}
                  <span>{v}</span>
                </div>
              ))}
              <h2>{money(product.price)}</h2>
              <Buy id={product.id} />
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
