import {Event} from './model.js';

const STORAGE_KEY = 'events';
const DELAY_MS = 500;

const message = document.querySelector('[data-testid="message"]');
const list = document.querySelector('[data-testid="entity-list"]');
const eventForm = document.querySelector('[data-testid="entity-form"]');
const participantForm = document.querySelector(
  '[data-testid="participant-form"]',
);
const removeParticipantButton = document.querySelector(
  '[data-testid="remove-participant"]',
);
const eventSelect = participantForm.querySelector('[name="eventId"]');
const cardTemplate = document.querySelector('#card-template');

function loadEvents() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? [];
    return saved.map(
      (item) => new Event(item.id, item.title, item.participants, item.date),
    );
  } catch {
    return [];
  }
}

function saveEvents() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
}

let events = loadEvents();

window.addEventListener('pagehide', saveEvents);

function showMessage(text) {
  message.textContent = text;
}

function runAsync(action) {
  showMessage('Подождите...');

  return new Promise((resolve, reject) => {
    setTimeout(() => {
      try {
        resolve(action());
      } catch (error) {
        reject(error);
      }
    }, DELAY_MS);
  })
    .then(() => {
      saveEvents();
      render();
      showMessage('');
    })
    .catch((error) => {
      showMessage(error.message);
    });
}

function findEvent(id) {
  const found = events.find((item) => item.id === Number(id));
  if (!found) {
    throw new Error('Мероприятие не найдено');
  }
  return found;
}

function createCard(item) {
  const card = cardTemplate.content.cloneNode(true).firstElementChild;

  card.querySelector('.card-title').textContent = item.title;
  card.querySelector('.card-id').textContent = item.id;
  card.querySelector('.card-date').textContent = item.date;
  card.querySelector('.card-count').textContent = item.participantCount;

  for (const name of item.participants) {
    const row = document.createElement('li');
    row.textContent = name;
    card.querySelector('.participants').append(row);
  }

  card
    .querySelector('[data-testid="delete-entity"]')
    .addEventListener('click', () => {
      runAsync(() => {
        findEvent(item.id);
        events = events.filter((other) => other.id !== item.id);
      });
    });

  return card;
}

function createOption(item) {
  const option = document.createElement('option');
  option.value = item.id;
  option.textContent = `${item.title} (ID ${item.id})`;
  return option;
}

function render() {
  const selected = eventSelect.value;
  list.replaceChildren(...events.map(createCard));
  eventSelect.replaceChildren(...events.map(createOption));

  // Сохраняем выбранное мероприятие, если оно ещё существует
  if (events.some((item) => String(item.id) === selected)) {
    eventSelect.value = selected;
  }
}

eventForm.addEventListener('submit', (submitEvent) => {
  submitEvent.preventDefault();
  const data = new FormData(eventForm);

  runAsync(() => {
    const id = Number(data.get('id'));
    const title = String(data.get('title')).trim();

    if (!Number.isInteger(id) || id <= 0) {
      throw new Error('ID должен быть целым положительным числом');
    }
    if (events.some((item) => item.id === id)) {
      throw new Error('Мероприятие с таким ID уже есть');
    }
    if (title === '') {
      throw new Error('Введите название');
    }

    events.push(new Event(id, title, [], data.get('date')));
    eventForm.reset();
  });
});

participantForm.addEventListener('submit', (submitEvent) => {
  submitEvent.preventDefault();
  const data = new FormData(participantForm);

  runAsync(() => {
    const target = findEvent(data.get('eventId'));
    const name = String(data.get('name')).trim();

    if (name === '') {
      throw new Error('Введите имя участника');
    }
    if (target.participants.includes(name)) {
      throw new Error('Такой участник уже есть');
    }

    target.addParticipant(name);
  });
});

removeParticipantButton.addEventListener('click', () => {
  const data = new FormData(participantForm);

  runAsync(() => {
    const target = findEvent(data.get('eventId'));
    const name = String(data.get('name')).trim();

    if (!target.participants.includes(name)) {
      throw new Error('Такого участника нет в мероприятии');
    }

    target.removeParticipant(name);
  });
});

render();
