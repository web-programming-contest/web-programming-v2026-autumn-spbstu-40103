import {useContext, useState} from 'react';
import {Link, NavLink, useNavigate} from 'react-router-dom';
import {AuthContext} from '../context/AuthContext.jsx';
import {CartContext} from '../context/CartContext.jsx';
import Modal from './Modal.jsx';

export default function Header() {
  const {user, loading, logout} = useContext(AuthContext);
  const {count} = useContext(CartContext);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const navigate = useNavigate();

  async function handleLogout() {
    setPending(true);
    try {
      await logout();
      navigate('/');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setPending(false);
    }
  }

  return (
    <header className="site-header">
      <div className="wrap header-inner">
        <Link to="/" aria-label="Gadget Hub — главная">
          <img src="/assets/logo.webp" width="144" height="32" alt="" />
        </Link>
        <nav className="menu" aria-label="Главное меню">
          <NavLink to="/catalog">
            <img src="/assets/icons/catalog.svg" alt="" />
            Каталог
          </NavLink>
          {user && (
            <NavLink to="/cart">
              <img src="/assets/icons/card.svg" alt="" />
              Корзина
              {count > 0 && <span className="cart-badge">{count}</span>}
            </NavLink>
          )}
          {!loading &&
            (user ? (
              <button type="button" onClick={handleLogout} disabled={pending}>
                <img src="/assets/icons/profile.svg" alt="" />
                Выйти
              </button>
            ) : (
              <NavLink to="/login">
                <img src="/assets/icons/profile.svg" alt="" />
                Войти
              </NavLink>
            ))}
        </nav>
      </div>
      {error && (
        <Modal title="Ошибка" onClose={() => setError('')}>
          <h2>Не удалось выйти</h2>
          <p>{error}</p>
          <button type="button" className="button" onClick={() => setError('')}>
            Ок
          </button>
        </Modal>
      )}
    </header>
  );
}
