import {Buffer} from 'node:buffer';
import bcrypt from 'bcryptjs';
import {Router as createRouter} from 'express';
import {readJson} from '../utils/storage.js';

export const sessionCookieName = 'gadget.sid';

export function authRouter(usersFile, cookie) {
  const router = createRouter();

  router.get('/session', (req, res) => {
    res.json(req.session.user ?? null);
  });

  router.post('/login', async (req, res, next) => {
    const {username, password} = req.body ?? {};
    if (
      typeof username !== 'string' ||
      !username.trim() ||
      username.length > 80 ||
      typeof password !== 'string' ||
      !password.trim() ||
      Buffer.byteLength(password) > 72
    ) {
      return res.status(400).json({message: 'Проверьте логин и пароль'});
    }

    const users = await readJson(usersFile);
    const user = users.find((entry) => entry.username === username.trim());
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({
        message:
          'Такого пользователя нет, возможно, неправильный логин или пароль. Проверьте данные.',
      });
    }

    req.session.regenerate((error) => {
      if (error) {
        return next(error);
      }
      req.session.user = {id: user.id, username: user.username};
      req.session.save((saveError) => {
        if (saveError) {
          return next(saveError);
        }
        res.json(req.session.user);
      });
    });
  });

  router.post('/logout', (req, res, next) => {
    req.session.destroy((error) => {
      if (error) {
        return next(error);
      }
      res.clearCookie(sessionCookieName, cookie).status(204).end();
    });
  });

  return router;
}
