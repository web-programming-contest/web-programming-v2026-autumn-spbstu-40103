import express from 'express';
import session from 'express-session';
import {randomBytes} from 'node:crypto';
import {readFile, writeFile, rename} from 'node:fs/promises';
import path from 'node:path';

const goods = JSON.parse(
  await readFile(new URL('./data/goods.json', import.meta.url), 'utf8'),
);

function makeOrder({customer, items}, userId) {
  if (
    !customer ||
    typeof customer.phone !== 'string' ||
    !customer.phone.trim() ||
    !['delivery', 'pickup'].includes(customer.deliveryMethod) ||
    (customer.deliveryMethod === 'delivery' &&
      (typeof customer.address !== 'string' || !customer.address.trim())) ||
    !['card', 'cash'].includes(customer.paymentMethod) ||
    typeof customer.packaging !== 'boolean' ||
    typeof customer.email !== 'string' ||
    !Array.isArray(items) ||
    !items.length ||
    items.length > goods.length
  ) {
    return null;
  }
  const products = [];
  let totalQuantity = 0;
  let totalPrice = 0;
  for (const item of items) {
    const product = goods.find((g) => g.id === item?.productId);
    if (
      !product ||
      products.some((p) => p.productId === product.id) ||
      !Number.isSafeInteger(item.quantity) ||
      item.quantity < 1
    ) {
      return null;
    }
    const {id, name, price} = product;
    products.push({productId: id, name, price, quantity: item.quantity});
    totalQuantity += item.quantity;
    totalPrice += price * item.quantity;
  }
  if (!Number.isSafeInteger(totalPrice)) {
    return null;
  }
  return {
    userId,
    customer,
    items: products,
    totalQuantity,
    totalPrice,
    createdAt: new Date().toISOString(),
  };
}

export function createApp(directory = path.join(import.meta.dirname, 'data')) {
  const app = express();
  const file = path.join(directory, 'orders.json');
  const temp = path.join(directory, 'orders.tmp');
  async function readOrders() {
    try {
      return JSON.parse(await readFile(file, 'utf8'));
    } catch (error) {
      if (error.code === 'ENOENT') {
        return [];
      }
      throw error;
    }
  }
  let pending = Promise.resolve();
  app.use(express.json());
  app.use(
    session({
      secret: randomBytes(32).toString('hex'),
      resave: false,
      saveUninitialized: false,
      cookie: {httpOnly: true, sameSite: 'lax'},
    }),
  );
  app.get('/goods', (req, res) => res.json(goods));
  app.get('/session', (req, res) => res.json(req.session.user ?? null));
  app.post('/login', (req, res) => {
    if (req.body?.login !== 'student' || req.body.password !== 'student123') {
      return res.status(401).json({
        message:
          'Такого пользователя нет, возможно неправильный логин или пароль - проверьте данные',
      });
    }
    req.session.user = {id: 1, login: 'student'};
    res.json(req.session.user);
  });
  app.use((req, res, next) => {
    if (!req.session.user) {
      return res.status(401).json({message: 'Войдите в систему'});
    }
    next();
  });
  app.post('/logout', (req, res, next) =>
    req.session.destroy((error) => (error ? next(error) : res.json(null))),
  );
  app.get('/orders', async (req, res) =>
    res.json(
      (await readOrders())
        .filter((o) => o.userId === req.session.user.id)
        .reverse(),
    ),
  );
  app.post('/orders', async (req, res) => {
    const order = makeOrder(req.body ?? {}, req.session.user.id);
    if (!order) {
      return res
        .status(400)
        .json({message: 'Проверьте состав заказа и контактные данные'});
    }
    const save = pending.then(async () => {
      const orders = await readOrders();
      order.id = (orders.at(-1)?.id ?? 0) + 1;
      orders.push(order);
      await writeFile(temp, JSON.stringify(orders, null, 2));
      await rename(temp, file);
    });
    pending = save.catch(() => undefined);
    await save;
    res.status(201).json(order);
  });
  app.use((error, req, res, next) => {
    if (res.headersSent) {
      return next(error);
    }
    res
      .status(error.status ?? 500)
      .json({message: 'Не удалось обработать запрос. Попробуйте ещё раз.'});
  });
  return app;
}
