import { Event } from "./model.js";

const STORAGE_KEY = "fedorov.vyacheslav.lab4.events";

function loadEvents() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return [];
  }
  const data = JSON.parse(raw);
  return data.map(
    (item) => new Event(item.id, item.title, item.date, item.participants),
  );
}

function saveEvents(events) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
}

let events = loadEvents();

const list = document.querySelector('[data-testid="entity-list"]');
const select = document.querySelector('[data-testid="event-select"]');
const entityForm = document.querySelector('[data-testid="entity-form"]');
const participantForm = document.querySelector(
  '[data-testid="participant-form"]',
);
const addButton = document.querySelector('[data-testid="add-participant"]');
const removeButton = document.querySelector(
  '[data-testid="remove-participant"]',
);

function asyncAction(action) {
  return new Promise((resolve) => {
    setTimeout(() => {
      action();
      resolve();
    }, 0);
  });
}

function render() {
  list.textContent = "";
  select.textContent = "";

  for (const event of events) {
    const card = document.createElement("div");
    card.className = "entity-card";
    card.setAttribute("data-testid", "entity-card");

    const title = document.createElement("h3");
    title.textContent = event.title;

    const date = document.createElement("p");
    date.className = "entity-date";
    date.textContent = event.date;

    const count = document.createElement("p");
    count.className = "entity-count";
    count.textContent = `Участников: ${event.participantCount}`;

    const names = document.createElement("ul");
    names.className = "entity-names";
    for (const name of event.participants) {
      const item = document.createElement("li");
      item.textContent = name;
      names.append(item);
    }

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.setAttribute("data-testid", "delete-entity");
    deleteButton.textContent = "Удалить мероприятие";
    deleteButton.addEventListener("click", () => {
      asyncAction(() => {
        events = events.filter((item) => item.id !== event.id);
        saveEvents(events);
        render();
      });
    });

    card.append(title, date, count, names, deleteButton);
    list.append(card);

    const option = document.createElement("option");
    option.value = event.id;
    option.textContent = event.title;
    select.append(option);
  }
}

entityForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(entityForm);
  const id = Number(data.get("id"));
  const title = data.get("title");
  const date = data.get("date");

  asyncAction(() => {
    events.push(new Event(id, title, date, []));
    saveEvents(events);
    render();
    entityForm.reset();
  });
});

function changeParticipant(action) {
  const data = new FormData(participantForm);
  const id = Number(data.get("eventId"));
  const name = data.get("name");
  const event = events.find((item) => item.id === id);

  if (!event) {
    return;
  }

  asyncAction(() => {
    action(event, name);
    saveEvents(events);
    render();
    participantForm.reset();
  });
}

addButton.addEventListener("click", () => {
  changeParticipant((event, name) => event.addParticipant(name));
});

removeButton.addEventListener("click", () => {
  changeParticipant((event, name) => event.removeParticipant(name));
});

render();
