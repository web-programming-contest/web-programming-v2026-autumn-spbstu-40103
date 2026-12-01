import StarRating from './StarRating';
import {getRating} from './books';

export default function BookCard({book, onRate}) {
  return (
    <div className="book-card" data-testid="book-card">
      <img className="book-cover" src={book.cover} alt={book.title} />

      <div className="book-info">
        <h3>{book.title}</h3>

        <StarRating
          stars={5}
          rating={getRating(book)}
          onRate={(value) => onRate(book.id, value)}
        />

        <p className="book-desc">{book.description}</p>
        <div className="book-price">{book.price} ₽</div>
      </div>
    </div>
  );
}
