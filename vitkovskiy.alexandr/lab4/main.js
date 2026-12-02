import {MovieStore} from './movieStore.js';
import * as movieUtils from './model.js';

const movieForm = document.querySelector('#movie-form');
const searchForm = document.querySelector('#search-form');
const moviesElement = document.querySelector('#movies');
const statusElement = document.querySelector('#status');
const queryResult = document.querySelector('#query-result');
let store;
let busy = false;
let activeQuery = null;
let actorQuery = '';

function element(tag, text) {
  const node = document.createElement(tag);
  if (text !== undefined) {
    node.textContent = text;
  }
  return node;
}

function button(text, onClick) {
  const node = element('button', text);
  node.type = 'button';
  node.addEventListener('click', onClick);
  return node;
}

function showStatus(text, isError = false) {
  statusElement.textContent = text;
  statusElement.classList.toggle('error', isError);
}

function setBusy(value) {
  busy = value;
  document.querySelectorAll('input, button').forEach((node) => {
    node.disabled = value;
  });
  moviesElement.setAttribute('aria-busy', String(value));
}

async function change(action, success, afterSuccess = () => {}) {
  if (busy || !store) {
    return;
  }
  setBusy(true);
  showStatus('Выполняется…');
  try {
    await action();
    afterSuccess();
    renderMovies();
    renderQuery();
    showStatus(success);
  } catch (error) {
    showStatus(error.message, true);
  } finally {
    setBusy(false);
  }
}

function renderMovies() {
  moviesElement.replaceChildren();
  const entries = store.getAll();
  if (!entries.length) {
    moviesElement.append(element('p', 'Фильмов пока нет.'));
  }
  for (const {id, movie: film} of entries) {
    const card = element('article');
    card.className = 'movie';
    card.dataset.testid = 'entity-card';
    card.append(
      element('h2', film.title),
      element('p', `Режиссёр: ${film.director}`),
      element('p', `Актёры: ${film.castSize}`),
    );
    const actors = element('ul');
    for (const name of film.actors) {
      const row = element('li');
      const remove = button('Удалить актёра', () => {
        change(() => store.removeActor(id, name), 'Актёр удалён.');
      });
      remove.setAttribute(
        'aria-label',
        `Удалить актёра ${name} из фильма ${film.title}`,
      );
      row.append(element('span', name), remove);
      actors.append(row);
    }
    card.append(actors);
    const actorForm = element('form');
    const label = element('label', 'Имя актёра');
    const input = element('input');
    input.type = 'text';
    input.name = 'actor';
    input.required = true;
    label.append(input);
    const add = element('button', 'Добавить актёра');
    add.type = 'submit';
    actorForm.append(label, add);
    actorForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const name = input.value;
      change(() => store.addActor(id, name), 'Актёр добавлен.');
    });
    const removeFilm = button('Удалить фильм', () => {
      change(() => store.removeMovie(id), 'Фильм удалён.');
    });
    removeFilm.dataset.testid = 'delete-entity';
    removeFilm.setAttribute('aria-label', `Удалить фильм ${film.title}`);
    card.append(actorForm, removeFilm);
    moviesElement.append(card);
  }
}

function appendList(values) {
  if (!values.length) {
    queryResult.append(element('p', 'Нет результатов.'));
    return;
  }
  const list = element('ul');
  for (const value of values) {
    list.append(element('li', value));
  }
  queryResult.append(list);
}

function renderQuery() {
  queryResult.replaceChildren();
  if (!activeQuery) {
    return;
  }
  const films = store.getAll().map((entry) => entry.movie);
  const titles = {
    directors: 'Фильмы по режиссёрам',
    actors: 'Уникальные актёры',
    sizes: 'Фильмы по числу актёров',
    titles: 'Названия фильмов',
    search: `Фильмы с актёром: ${actorQuery}`,
  };
  queryResult.append(element('h3', titles[activeQuery]));
  if (activeQuery === 'directors' || activeQuery === 'sizes') {
    const groups =
      activeQuery === 'directors'
        ? movieUtils.groupMoviesByDirector(films)
        : movieUtils.groupMoviesByCastSize(films);
    if (!groups.size) {
      appendList([]);
    }
    for (const [key, items] of groups) {
      queryResult.append(
        element('h3', activeQuery === 'sizes' ? `Актёров: ${key}` : key),
      );
      appendList(movieUtils.getMovieTitles(items));
    }
  } else if (activeQuery === 'actors') {
    appendList(movieUtils.getUniqueActors(films));
  } else if (activeQuery === 'titles') {
    appendList(movieUtils.getMovieTitles(films));
  } else {
    appendList(
      movieUtils.getMovieTitles(
        movieUtils.findMoviesByActor(films, actorQuery),
      ),
    );
  }
}

movieForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const title = movieForm.elements.title.value;
  const director = movieForm.elements.director.value;
  change(
    () => store.addMovie(title, director),
    'Фильм добавлен.',
    () => movieForm.reset(),
  );
});

document.querySelector('#queries').addEventListener('click', (event) => {
  const selected = event.target.closest('button[data-query]');
  if (!selected || busy || !store) {
    return;
  }
  activeQuery = selected.dataset.query;
  renderQuery();
});

searchForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (busy || !store) {
    return;
  }
  const name = searchForm.elements.actor.value.trim();
  if (!name) {
    showStatus('Введите имя актёра.', true);
    return;
  }
  actorQuery = name;
  activeQuery = 'search';
  renderQuery();
  showStatus('');
});

try {
  store = new MovieStore(window.localStorage);
  renderMovies();
} catch (error) {
  showStatus(`Не удалось загрузить фильмы. ${error.message}`, true);
  setBusy(true);
}
