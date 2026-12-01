import {randomUUID} from 'node:crypto';
import {readFile, rename, rm, writeFile} from 'node:fs/promises';

export async function readJson(filename) {
  return JSON.parse(await readFile(filename, 'utf8'));
}

export async function writeJson(filename, data) {
  const temporary = `${filename}.${randomUUID()}.tmp`;
  try {
    await writeFile(temporary, `${JSON.stringify(data, null, 2)}\n`, {
      mode: 0o600,
    });
    await rename(temporary, filename);
  } finally {
    await rm(temporary, {force: true});
  }
}

export async function readOrders(filename) {
  try {
    return await readJson(filename);
  } catch (error) {
    if (error.code === 'ENOENT') {
      return [];
    }
    throw error;
  }
}
