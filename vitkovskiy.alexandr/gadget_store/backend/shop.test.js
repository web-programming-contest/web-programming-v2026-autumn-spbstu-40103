import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp, readFile, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {once} from 'node:events';
import {createApp} from './app.js';
import {selectGoods} from '../frontend/src/catalog.js';

test('Пустой выбор разрешает все цвета, границы включены, исходный порядок сохранён', () => {
  const goods = [
    {price: 2, type: 'A'},
    {price: 1, type: 'A'},
    {price: 3, type: 'B'},
  ];
  const result = selectGoods(
    goods,
    {type: ['A'], color: [], min: '1', max: '2'},
    ['price', 1],
  );
  assert.deepEqual(
    result.map((g) => g.price),
    [1, 2],
  );
  assert.equal(goods[0].price, 2);
});

test('Сессия, проверка цен и одновременная запись заказов', async (t) => {
  const dir = await mkdtemp(join(tmpdir(), 'hub-'));
  const server = createApp(dir).listen(0, '127.0.0.1');
  t.after(async () => {
    server.close();
    await rm(dir, {recursive: true, force: true});
  });
  await once(server, 'listening');
  const url = `http://127.0.0.1:${server.address().port}`;
  let cookie = '';
  const request = (path, body) =>
    fetch(url + path, {
      method: body ? 'POST' : 'GET',
      headers: {cookie, 'Content-Type': 'application/json'},
      body: JSON.stringify(body),
    });
  assert.equal((await request('/orders')).status, 401);
  assert.equal(
    (await request('/login', {login: 'student', password: 'wrong'})).status,
    401,
  );
  const login = await request('/login', {
    login: 'student',
    password: 'student123',
  });
  cookie = login.headers.get('set-cookie').split(';')[0];
  const [product] = await (await request('/goods')).json();
  const order = {
    items: [{productId: product.id, quantity: 2, price: 1}],
    customer: {
      email: '',
      phone: '123',
      deliveryMethod: 'delivery',
      paymentMethod: 'card',
      packaging: false,
    },
  };
  assert.equal((await request('/orders', order)).status, 400);
  order.customer.address = 'Адрес';
  const responses = await Promise.all([
    request('/orders', order),
    request('/orders', order),
  ]);
  assert.ok(responses.every((r) => r.status === 201));
  const history = await (await request('/orders')).json();
  assert.deepEqual(
    history.map((o) => o.id),
    [2, 1],
  );
  assert.equal(history[0].totalPrice, product.price * 2);
  await request('/logout', {});
  assert.equal((await request('/orders')).status, 401);
  assert.equal(
    JSON.parse(await readFile(join(dir, 'orders.json'), 'utf8')).length,
    2,
  );
});
