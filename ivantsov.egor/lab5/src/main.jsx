import React from 'react';
import {createRoot} from 'react-dom/client';
import {ThemeProvider, useTheme} from './ThemeContext.jsx';
import './styles.css';
import cover0 from '../assets/master-margarita.jpg';
import cover1 from '../assets/crime-punishment.jpg';
import cover2 from '../assets/roadside-picnic.jpg';
import cover3 from '../assets/fahrenheit-451.jpg';

const books = [
  {
    title: 'Мастер и Маргарита',
    cover: cover0,
    author: 'Михаил Булгаков',
    genre: 'Роман',
  },
  {
    title: 'Преступление и наказание',
    cover: cover1,
    author: 'Фёдор Достоевский',
    genre: 'Роман',
  },
  {
    title: 'Пикник на обочине',
    cover: cover2,
    author: 'Аркадий и Борис Стругацкие',
    genre: 'Фантастика',
  },
  {
    title: '451 градус по Фаренгейту',
    cover: cover3,
    author: 'Рэй Брэдбери',
    genre: 'Фантастика',
  },
];

function BookCard({book}) {
  return (
    <article className="book-card" data-testid="book-card">
      <img
        className="book-cover"
        src={book.cover}
        alt={`Обложка «${book.title}»`}
      />
      <span className="book-genre">{book.genre}</span>
      <h2>{book.title}</h2>
      <p>{book.author}</p>
    </article>
  );
}

function App() {
  const {theme, toggleTheme} = useTheme();

  return (
    <div className="catalog" data-theme={theme}>
      <div className="container">
        <header className="header">
          <h1>Книжный магазин</h1>
          <button
            type="button"
            data-testid="theme-toggle"
            onClick={toggleTheme}
          >
            {theme === 'light' ? '☾ Тёмная тема' : '☀ Светлая тема'}
          </button>
        </header>
        <section
          className="book-list"
          data-testid="book-list"
          aria-label="Список книг"
        >
          {books.map((book) => (
            <BookCard key={book.title} book={book} />
          ))}
        </section>
      </div>
    </div>
  );
}

createRoot(document.querySelector('[data-testid="app"]')).render(
  <React.StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </React.StrictMode>,
);
