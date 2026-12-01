import {useState} from 'react';
import {ProductCard} from './ProductCard.jsx';

export default function Carousel({
  title,
  description,
  products,
  image,
  kind,
  onOpen,
}) {
  const [offset, setOffset] = useState(0);
  const shown = products
    .slice(0, 3)
    .map((_, index) => products[(offset + index) % products.length]);

  function move(direction) {
    setOffset(
      (current) => (current + direction + products.length) % products.length,
    );
  }

  return (
    <section className="carousel" aria-label={title}>
      <div className="carousel-intro">
        <img src={image} alt="" />
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
      <div className="carousel-track" aria-live="polite">
        {products.length > 3 && (
          <button
            className="carousel-arrow previous"
            type="button"
            aria-label={`${title}: назад`}
            onClick={() => move(-1)}
          >
            ‹
          </button>
        )}
        {shown.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            kind={kind}
            onOpen={onOpen}
            showCart={false}
          />
        ))}
        {products.length > 3 && (
          <button
            className="carousel-arrow next"
            type="button"
            aria-label={`${title}: вперёд`}
            onClick={() => move(1)}
          >
            ›
          </button>
        )}
      </div>
    </section>
  );
}
