import {Buffer} from 'node:buffer';
import {join} from 'node:path';
import process from 'node:process';
import bcrypt from 'bcryptjs';
import {writeJson} from '../utils/storage.js';

const [username, password] = process.argv.slice(2);
if (
  !username?.trim() ||
  username.length > 80 ||
  !password?.trim() ||
  Buffer.byteLength(password) > 72
) {
  process.stderr.write('Укажите логин и пароль длиной до 72 байт.\n');
  process.exitCode = 1;
} else {
  const passwordHash = await bcrypt.hash(password, 10);
  const filename = join(import.meta.dirname, '../data/users.json');
  await writeJson(filename, [{id: 1, username: username.trim(), passwordHash}]);
  process.stdout.write('Учебный пользователь сохранён.\n');
}
