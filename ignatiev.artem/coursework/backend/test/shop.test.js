import {after, before, test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp, readFile, rm, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import bcrypt from 'bcryptjs';

let server;
let directory;
let base;
let sessionCookie;

const validOrder = {
  email: '',
  phone: '+7 (999) 123-45-67',
  delivery: 'pickup',
  address: '',
  payment: 'card',
  packaging: false,
  items: [{productId: 7, quantity: 2}],
};

before(async () => {
  const {createApp} = await import('../server.js');
  directory = await mkdtemp(join(tmpdir(), 'gadget-hub-'));
  const users = [
    {
      id: 1,
      username: 'test',
      passwordHash: await bcrypt.hash('test-password', 4),
    },
  ];
  const products = [{id: 7, name: 'Наушники', price: 2500, isNew: true}];
  await writeFile(join(directory, 'users.json'), JSON.stringify(users));
  await writeFile(join(directory, 'products.json'), JSON.stringify(products));
  server = createApp({dataDirectory: directory}).listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}/api`;
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  if (directory) {
    await rm(directory, {recursive: true, force: true});
  }
});

function post(route, data, cookie) {
  const headers = {'Content-Type': 'application/json'};
  if (cookie) {
    headers.Cookie = cookie;
  }
  return fetch(base + route, {
    method: 'POST',
    headers,
    body: JSON.stringify(data),
  });
}

test('главная доступна без сессии, каталог и заказы защищены', async () => {
  const featured = await fetch(`${base}/featured`);
  assert.equal(featured.status, 200);
  assert.equal((await featured.json())[0].id, 7);
  assert.equal((await fetch(`${base}/goods`)).status, 401);
  assert.equal((await fetch(`${base}/orders`)).status, 401);
  assert.equal((await post('/orders', validOrder)).status, 401);
});

test('сервер сверяет пароль с хешем, выставляет HttpOnly cookie и завершает сессию', async () => {
  assert.equal(
    (await post('/login', {username: 'test', password: 'wrong'})).status,
    401,
  );
  assert.equal(
    (await post('/login', {username: 'test', password: ''})).status,
    400,
  );

  const login = await post('/login', {
    username: 'test',
    password: 'test-password',
  });
  assert.equal(login.status, 200);
  const cookie = login.headers.get('set-cookie');
  assert.match(cookie, /HttpOnly/i);
  sessionCookie = cookie.split(';')[0];
  const headers = {Cookie: sessionCookie};
  assert.deepEqual(await login.json(), {id: 1, username: 'test'});
  assert.equal((await fetch(`${base}/goods`, {headers})).status, 200);

  const secondLogin = await post('/login', {
    username: 'test',
    password: 'test-password',
  });
  const otherCookie = secondLogin.headers.get('set-cookie').split(';')[0];
  assert.equal((await post('/logout', {}, otherCookie)).status, 204);
  assert.equal(
    (await fetch(`${base}/orders`, {headers: {Cookie: otherCookie}})).status,
    401,
  );
});

test('сервер возвращает ошибки полей и не сохраняет некорректный заказ', async () => {
  const response = await post(
    '/orders',
    {
      ...validOrder,
      phone: '123',
      email: 'invalid',
      delivery: 'courier',
      payment: 'transfer',
      items: [],
    },
    sessionCookie,
  );
  assert.equal(response.status, 400);
  const {errors} = await response.json();
  assert.deepEqual(Object.keys(errors).sort(), [
    'address',
    'email',
    'items',
    'payment',
    'phone',
  ]);
  for (const items of [
    [{productId: 7, quantity: 0}],
    [{productId: 7, quantity: 1.5}],
    [{productId: 999, quantity: 1}],
    [
      {productId: 7, quantity: 1},
      {productId: 7, quantity: 1},
    ],
  ]) {
    const invalid = await post(
      '/orders',
      {...validOrder, items},
      sessionCookie,
    );
    assert.equal(invalid.status, 400);
    assert.ok((await invalid.json()).errors.items);
  }
  const history = await fetch(`${base}/orders`, {
    headers: {Cookie: sessionCookie},
  });
  assert.deepEqual(await history.json(), []);
});

test('стоимость берётся из каталога, параллельные заказы сохраняются и видны в истории', async () => {
  const order = {
    ...validOrder,
    total: 1,
    items: [{productId: 7, quantity: 2, price: 1}],
  };
  const results = await Promise.all([
    post('/orders', order, sessionCookie),
    post('/orders', order, sessionCookie),
  ]);
  for (const response of results) {
    assert.equal(response.status, 201);
    const saved = await response.json();
    assert.equal(saved.total, 5000);
    assert.equal(saved.itemCount, 2);
  }
  const history = await fetch(`${base}/orders`, {
    headers: {Cookie: sessionCookie},
  });
  assert.deepEqual(
    (await history.json()).map((entry) => entry.number),
    [2, 1],
  );
  const stored = JSON.parse(
    await readFile(join(directory, 'orders.json'), 'utf8'),
  );
  assert.equal(stored.length, 2);
  assert.equal(stored[0].items[0].price, 2500);
});

test('повторная отправка того же заказа возвращает сохранённый заказ', async () => {
  const requestId = 'c0ab5921-26f2-4faa-afb1-a38745799973';
  const order = {...validOrder, requestId};
  const first = await post('/orders', order, sessionCookie);
  const retry = await post('/orders', order, sessionCookie);
  assert.equal(first.status, 201);
  assert.equal(retry.status, 200);
  assert.deepEqual(await retry.json(), await first.json());
  const stored = JSON.parse(
    await readFile(join(directory, 'orders.json'), 'utf8'),
  );
  assert.equal(
    stored.filter((entry) => entry.requestId === requestId).length,
    1,
  );
});
