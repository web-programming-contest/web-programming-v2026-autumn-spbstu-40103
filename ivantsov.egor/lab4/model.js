export class Game {
  constructor(title, platforms = [], releaseYear) {
    this.title = title;
    this.platforms = [...platforms];
    this.releaseYear = releaseYear;
  }

  addPlatform(platform) {
    const value = platform.trim();

    if (value && !this.platforms.includes(value)) {
      this.platforms.push(value);
    }
  }

  removePlatform(platform) {
    this.platforms = this.platforms.filter((item) => item !== platform);
  }

  get platformCount() {
    return this.platforms.length;
  }
}

function groupBy(games, getKey) {
  const groups = new Map();

  for (const game of games) {
    const key = getKey(game);

    if (!groups.has(key)) {
      groups.set(key, []);
    }

    groups.get(key).push(game);
  }

  return groups;
}

export function groupGamesByReleaseYear(games) {
  return groupBy(games, (game) => game.releaseYear);
}

export function getUniquePlatforms(games) {
  const platforms = new Set();

  for (const game of games) {
    for (const platform of game.platforms) {
      platforms.add(platform);
    }
  }

  return platforms;
}

export function findGamesByPlatform(games, platform) {
  return games.filter((game) => game.platforms.includes(platform));
}

export function groupGamesByPlatformCount(games) {
  return groupBy(games, (game) => game.platformCount);
}

export function findGamesReleasedAfter(games, year) {
  return games.filter((game) => game.releaseYear > year);
}
