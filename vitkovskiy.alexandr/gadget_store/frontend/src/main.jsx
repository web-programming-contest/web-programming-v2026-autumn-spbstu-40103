import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
import {
  BrowserRouter,
  Routes,
  Route,
  NavLink,
  Link,
  Navigate,
  useNavigate,
} from 'react-router-dom';
import {Provider, useShop, api, Field} from './store.jsx';
import {Home, Catalog} from './Products.jsx';
import Cart from './Cart.jsx';
import './styles.css';

function Header() {
  const {user, count, authorize, setError} = useShop();
  const navigate = useNavigate();
  async function logout() {
    try {
      await api('logout', {});
      authorize(null);
      navigate('/');
    } catch (e) {
      setError(e.message);
    }
  }
  return (
    <header>
      <nav className="wrap row">
        <Link className="logo" to="/">
          Gadget <span>Hub</span>
        </Link>
        <NavLink to="/catalog">
          <img src="/assets/icons/catalog.svg" alt="" />
          Каталог
        </NavLink>
        {user ? (
          <>
            <NavLink to="/cart">
              <img src="/assets/icons/card.svg" alt="" />
              Корзина{count > 0 && <b>{count}</b>}
            </NavLink>
            <button onClick={logout}>↪ Выйти</button>
          </>
        ) : (
          <NavLink to="/login">
            <img src="/assets/icons/profile.svg" alt="" />
            Войти
          </NavLink>
        )}
      </nav>
    </header>
  );
}
function Footer() {
  return (
    <footer>
      <div className="wrap row">
        <div>
          <strong>Gadget Hub</strong>
          <p>Магазин надёжных гаджетов</p>© 2024 ООО «Гаджет Хаб». Все права
          защищены
        </div>
        <a href="tel:+78006783424">☏ 8 (800) 678-34-24</a>
        <div className="row">
          {[
            ['vk', 'https://vk.com'],
            ['telegram', 'https://t.me'],
            ['whatsapp', 'https://www.whatsapp.com'],
          ].map(([name, url]) => (
            <a key={name} href={url}>
              <img width="40" alt={name} src={`/assets/social/${name}.png`} />
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
function Login() {
  const {authorize, setError} = useShop();
  const navigate = useNavigate();
  const [errors, setErrors] = useState({});
  async function submit(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const missing = {
      login: !data.login.trim(),
      password: !data.password.trim(),
    };
    setErrors(missing);
    if (missing.login || missing.password) {
      return;
    }
    try {
      authorize(await api('login', data));
      navigate('/');
    } catch (e) {
      setError(e.message);
    }
  }
  return (
    <section className="login">
      <div>
        <h1>Добро пожаловать!</h1>
        <form onSubmit={submit}>
          <Field
            label="Логин"
            name="login"
            autoComplete="username"
            error={errors.login}
          />
          <Field
            label="Пароль"
            name="password"
            type="password"
            autoComplete="current-password"
            error={errors.password}
          />
          <button className="primary">Войти</button>
        </form>
      </div>
    </section>
  );
}
function App() {
  const {user} = useShop();
  return (
    <>
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route
            path="/login"
            element={user ? <Navigate to="/" replace /> : <Login />}
          />
          <Route
            path="/catalog"
            element={user ? <Catalog /> : <Navigate to="/login" replace />}
          />
          <Route
            path="/cart"
            element={user ? <Cart /> : <Navigate to="/login" replace />}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <Provider>
      <App />
    </Provider>
  </BrowserRouter>,
);
