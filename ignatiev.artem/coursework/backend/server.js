import {randomBytes} from 'node:crypto';
import {join, resolve} from 'node:path';
import process from 'node:process';
import {pathToFileURL} from 'node:url';
import express from 'express';
import session from 'express-session';
import {authRouter, sessionCookieName} from './routes/auth.js';
import {ordersRouter} from './routes/orders.js';
import {productsRouter} from './routes/products.js';

export function createApp({
  dataDirectory = join(import.meta.dirname, 'data'),
  ordersFile = join(dataDirectory, 'orders.json'),
} = {}) {
  const app = express();
  const productsFile = join(dataDirectory, 'products.json');
  const cookie = {httpOnly: true, sameSite: 'lax', path: '/'};

  app.disable('x-powered-by');
  app.use('/api', (req, res, next) => {
    res.set('Cache-Control', 'no-store');
    if (req.method === 'POST' && req.get('Sec-Fetch-Site') === 'cross-site') {
      return res.status(403).json({message: 'Запрос с другого сайта отклонён'});
    }
    if (req.method === 'POST' && !req.is('application/json')) {
      return res.status(415).json({message: 'Отправьте данные в формате JSON'});
    }
    next();
  });
  app.use('/api', express.json({limit: '32kb'}));
  app.use(
    '/api',
    session({
      name: sessionCookieName,
      secret: process.env.SESSION_SECRET || randomBytes(32).toString('hex'),
      resave: false,
      saveUninitialized: false,
      cookie: {...cookie, maxAge: 8 * 60 * 60 * 1000},
    }),
  );

  app.use('/api', authRouter(join(dataDirectory, 'users.json'), cookie));
  app.use('/api', productsRouter(productsFile));
  app.use('/api/orders', ordersRouter(ordersFile, productsFile));

  app.use('/api', (req, res) => {
    res.status(404).json({message: 'Такой запрос не найден'});
  });
  app.use((error, req, res, next) => {
    if (res.headersSent) {
      return next(error);
    }
    if (error.status === 400 || error.status === 413) {
      return res
        .status(error.status)
        .json({message: 'Некорректное тело запроса'});
    }
    console.error(error);
    res.status(500).json({message: 'Ошибка сервера. Попробуйте позже.'});
  });

  return app;
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  const port = Number(process.env.PORT ?? 8080);
  createApp({ordersFile: process.env.ORDERS_FILE}).listen(
    port,
    '127.0.0.1',
    () => {
      process.stdout.write(`Gadget Hub API: http://127.0.0.1:${port}/api\n`);
    },
  );
}
