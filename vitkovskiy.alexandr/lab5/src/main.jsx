import * as React from 'react';
import {createRoot} from 'react-dom/client';
import {BookTree} from './BookTree.jsx';
import {books} from './books.js';
import './styles.css';

function App() {
  return (
    <React.Fragment>
      <h1>Книги</h1>
      <BookTree books={books} />
    </React.Fragment>
  );
}

const rootElement = document.querySelector('[data-testid="app"]');

if (!rootElement) {
  throw new Error('Корневой элемент приложения не найден.');
}

createRoot(rootElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
