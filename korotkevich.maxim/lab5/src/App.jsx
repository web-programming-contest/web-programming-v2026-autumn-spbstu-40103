import {useState} from 'react';
import {initialBooks} from './books';
import BookCard from './BookCard';
import './App.css';

export default function App() {
  const [books, setBooks] = useState(initialBooks);

  const handleRate = (id, value) => {
    setBooks((prev) =>
      prev.map((book) =>
        book.id === id
          ? {
              ...book,
              ratingSum: book.ratingSum + value,
              ratingCount: book.ratingCount + 1,
            }
          : book,
      ),
    );
  };

  return (
    <main data-testid="app" className="app">
      <h1>Книжный магазин</h1>
      {books.map((book) => (
        <BookCard key={book.id} book={book} onRate={handleRate} />
      ))}
    </main>
  );
}
