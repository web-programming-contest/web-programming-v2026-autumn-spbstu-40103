import {Movie} from './model.js';

const STORAGE_KEY = 'lab4.movies.v1';

function copyEntries(entries) {
  return entries.map(({id, movie: film}) => ({
    id,
    movie: new Movie(film.title, film.director, film.actors),
  }));
}

export class MovieStore {
  constructor(storage, delay = 300) {
    this.storage = storage;
    this.delay = delay;
    this.entries = [];
    this.queue = Promise.resolve();
    let raw;
    try {
      raw = storage.getItem(STORAGE_KEY);
    } catch {
      throw new Error(
        'Не удалось прочитать localStorage. Проверьте разрешения браузера.',
      );
    }
    if (raw === null) {
      return;
    }
    try {
      const saved = JSON.parse(raw);
      if (!Array.isArray(saved)) {
        throw new Error();
      }
      const ids = new Set();
      for (const entry of saved) {
        if (
          !entry ||
          typeof entry.id !== 'string' ||
          !entry.id.trim() ||
          ids.has(entry.id) ||
          !entry.movie ||
          !Array.isArray(entry.movie.actors)
        ) {
          throw new Error();
        }
        ids.add(entry.id);
      }
      this.entries = copyEntries(saved);
    } catch {
      throw new Error(
        'Сохранённые данные повреждены. Исходная запись localStorage не изменена.',
      );
    }
  }

  getAll() {
    return copyEntries(this.entries);
  }

  // Очередь сохраняет порядок операций, даже при вызовах вне интерфейса.
  change(operation) {
    const pending = this.queue.then(
      () =>
        new Promise((resolve, reject) => {
          setTimeout(() => {
            try {
              const next = copyEntries(this.entries);
              const result = operation(next);
              try {
                this.storage.setItem(STORAGE_KEY, JSON.stringify(next));
              } catch {
                throw new Error(
                  'Не удалось сохранить данные. Изменение не применено.',
                );
              }
              this.entries = next;
              resolve(result);
            } catch (error) {
              reject(error);
            }
          }, this.delay);
        }),
    );
    this.queue = pending.catch(() => {});
    return pending;
  }

  addMovie(title, director) {
    return this.change((entries) => {
      const id = globalThis.crypto.randomUUID();
      entries.push({id, movie: new Movie(title, director)});
      return id;
    });
  }

  removeMovie(id) {
    return this.change((entries) => {
      const index = entries.findIndex((entry) => entry.id === id);
      if (index === -1) {
        throw new Error('Фильм не найден.');
      }
      entries.splice(index, 1);
    });
  }

  find(entries, id) {
    const entry = entries.find((item) => item.id === id);
    if (!entry) {
      throw new Error('Фильм не найден.');
    }
    return entry.movie;
  }

  addActor(id, name) {
    return this.change((entries) => this.find(entries, id).addActor(name));
  }

  removeActor(id, name) {
    return this.change((entries) => this.find(entries, id).removeActor(name));
  }
}
