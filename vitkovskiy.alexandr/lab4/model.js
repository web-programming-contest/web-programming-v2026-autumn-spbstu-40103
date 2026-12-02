function nonEmptyText(value, label) {
  if (typeof value !== 'string' || !value.trim()) {
    throw new TypeError(`${label}: введите непустую строку.`);
  }
  return value.trim();
}

export class Movie {
  constructor(title, director, actors = []) {
    this.title = nonEmptyText(title, 'Название');
    this.director = nonEmptyText(director, 'Режиссёр');
    if (!Array.isArray(actors)) {
      throw new TypeError('Актёры должны быть массивом.');
    }
    this.actors = [];
    for (const actor of actors) {
      this.addActor(actor);
    }
  }

  addActor(name) {
    name = nonEmptyText(name, 'Имя актёра');
    if (this.actors.includes(name)) {
      throw new Error('Этот актёр уже есть в фильме.');
    }
    this.actors.push(name);
  }

  removeActor(name) {
    name = nonEmptyText(name, 'Имя актёра');
    const index = this.actors.indexOf(name);
    if (index === -1) {
      throw new Error('Актёр не найден в фильме.');
    }
    this.actors.splice(index, 1);
  }

  get castSize() {
    return this.actors.length;
  }
}

function groupBy(movies, keyOf) {
  const groups = new Map();
  for (const film of movies) {
    const key = keyOf(film);
    if (!groups.has(key)) {
      groups.set(key, []);
    }
    groups.get(key).push(film);
  }
  return groups;
}

export function groupMoviesByDirector(movies) {
  return groupBy(movies, (film) => film.director);
}

export function getUniqueActors(movies) {
  return [...new Set(movies.flatMap((film) => film.actors))];
}

export function groupMoviesByCastSize(movies) {
  return groupBy(movies, (film) => film.castSize);
}

export function findMoviesByActor(movies, name) {
  return movies.filter((film) => film.actors.includes(name.trim()));
}

export function getMovieTitles(movies) {
  return movies.map((film) => film.title);
}
