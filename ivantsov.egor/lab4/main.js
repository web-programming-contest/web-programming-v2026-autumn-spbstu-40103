import {Game} from './model.js';

const STORAGE_KEY = 'ivantsov.egor.lab4.games';
const form = document.querySelector('[data-testid="entity-form"]');
const gameList = document.querySelector('[data-testid="entity-list"]');
const statusMessage = document.querySelector('#status');

let games = loadGames();

renderGames();

form.addEventListener('submit', (event) => {
  event.preventDefault();

  const formData = new FormData(form);
  const title = String(formData.get('title') ?? '').trim();
  const releaseYear = Number(formData.get('releaseYear'));

  if (!title || !Number.isInteger(releaseYear)) {
    setStatus('Укажи название игры и целый год выпуска.');
    return;
  }

  form.reset();

  setTimeout(() => {
    games.push(new Game(title, [], releaseYear));
    saveGames();
    renderGames();
    setStatus(`Игра «${title}» добавлена.`);
  }, 0);
});

gameList.addEventListener('click', (event) => {
  const target = event.target;

  if (!(target instanceof Element)) {
    return;
  }

  const button = target.closest('button');
  const card = button?.closest('[data-testid="entity-card"]');

  if (!button || !card) {
    return;
  }

  const gameIndex = Number(card.dataset.index);
  const game = games[gameIndex];

  if (!game) {
    return;
  }

  if (button.dataset.action === 'delete-game') {
    setTimeout(() => {
      games = games.filter((item) => item !== game);
      saveGames();
      renderGames();
      setStatus(`Игра «${game.title}» удалена.`);
    }, 0);

    return;
  }

  if (button.dataset.action === 'add-platform') {
    const input = card.querySelector('.platform-input');
    const platform = input.value.trim();

    if (!platform) {
      setStatus('Сначала введи название платформы.');
      return;
    }

    setTimeout(() => {
      game.addPlatform(platform);
      saveGames();
      renderGames();
      setStatus(`Платформа «${platform}» добавлена.`);
    }, 0);

    return;
  }

  if (button.dataset.action === 'remove-platform') {
    const platform = button.dataset.platform;

    setTimeout(() => {
      game.removePlatform(platform);
      saveGames();
      renderGames();
      setStatus(`Платформа «${platform}» удалена.`);
    }, 0);
  }
});

function loadGames() {
  try {
    const savedData = localStorage.getItem(STORAGE_KEY);

    if (!savedData) {
      return [];
    }

    const savedGames = JSON.parse(savedData);

    if (!Array.isArray(savedGames)) {
      return [];
    }

    return savedGames.map(
      (game) =>
        new Game(
          game.title,
          Array.isArray(game.platforms) ? game.platforms : [],
          Number(game.releaseYear),
        ),
    );
  } catch {
    return [];
  }
}

function saveGames() {
  const data = games.map((game) => ({
    title: game.title,
    platforms: game.platforms,
    releaseYear: game.releaseYear,
  }));

  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function renderGames() {
  gameList.replaceChildren();

  if (games.length === 0) {
    const emptyMessage = document.createElement('p');
    emptyMessage.className = 'empty-message';
    emptyMessage.textContent = 'Список пока пуст. Добавь первую игру.';
    gameList.append(emptyMessage);
    return;
  }

  games.forEach((game, index) => {
    const card = document.createElement('article');
    card.className = 'game-card';
    card.dataset.testid = 'entity-card';
    card.dataset.index = String(index);

    const title = document.createElement('h2');
    title.textContent = game.title;

    const year = document.createElement('p');
    year.className = 'game-year';
    year.textContent = `Год выпуска: ${game.releaseYear}`;

    const platformsHeading = document.createElement('h3');
    platformsHeading.textContent = `Платформы: ${game.platformCount}`;

    const platformList = document.createElement('ul');
    platformList.className = 'platform-list';

    if (game.platforms.length === 0) {
      const emptyPlatform = document.createElement('li');
      emptyPlatform.textContent = 'Платформы пока не добавлены.';
      platformList.append(emptyPlatform);
    } else {
      game.platforms.forEach((platform) => {
        const item = document.createElement('li');
        item.className = 'platform-item';

        const platformName = document.createElement('span');
        platformName.textContent = platform;

        const removePlatformButton = document.createElement('button');
        removePlatformButton.type = 'button';
        removePlatformButton.textContent = 'Удалить';
        removePlatformButton.dataset.action = 'remove-platform';
        removePlatformButton.dataset.platform = platform;

        item.append(platformName, removePlatformButton);
        platformList.append(item);
      });
    }

    const platformInput = document.createElement('input');
    platformInput.className = 'platform-input';
    platformInput.type = 'text';
    platformInput.placeholder = 'Например, PC';
    platformInput.setAttribute(
      'aria-label',
      `Платформа для игры ${game.title}`,
    );

    const addPlatformButton = document.createElement('button');
    addPlatformButton.type = 'button';
    addPlatformButton.textContent = 'Добавить платформу';
    addPlatformButton.dataset.action = 'add-platform';

    const deleteGameButton = document.createElement('button');
    deleteGameButton.type = 'button';
    deleteGameButton.className = 'delete-button';
    deleteGameButton.textContent = 'Удалить игру';
    deleteGameButton.dataset.testid = 'delete-entity';
    deleteGameButton.dataset.action = 'delete-game';

    const platformControls = document.createElement('div');
    platformControls.className = 'platform-controls';
    platformControls.append(platformInput, addPlatformButton);

    card.append(
      title,
      year,
      platformsHeading,
      platformList,
      platformControls,
      deleteGameButton,
    );

    gameList.append(card);
  });
}

function setStatus(message) {
  statusMessage.textContent = message;
}
