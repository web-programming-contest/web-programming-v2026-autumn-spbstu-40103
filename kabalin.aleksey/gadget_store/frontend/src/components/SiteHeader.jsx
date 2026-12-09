export default function SiteHeader({route, isLoggedIn, count, onLogout}) {
  return (
    <header className="header">
      <div className="header-inner">
        <a className="brand" href="#/" aria-label="Gadget Hub — главная">
          <span className="brand-mark" aria-hidden="true">
            G
          </span>
          <span>
            Gadget<span className="brand-light"> Hub</span>
          </span>
        </a>
        <nav aria-label="Основная навигация">
          <a
            href="#/catalog"
            className={`catalog-link ${route === 'catalog' ? 'active' : ''}`}
          >
            <img src="/assets/images/icons/catalog.svg" alt="" /> Каталог
          </a>
        </nav>
        <div className="header-actions">
          {isLoggedIn ? (
            <>
              <a
                className={`header-action ${route === 'cart' ? 'active' : ''}`}
                href="#/cart"
              >
                <img src="/assets/images/icons/card.svg" alt="" /> Корзина
                {count > 0 && <b className="cart-count">{count}</b>}
              </a>
              <button
                className="header-action logout-btn"
                type="button"
                onClick={onLogout}
              >
                <img src="/assets/images/icons/profile.svg" alt="" /> Выйти
              </button>
            </>
          ) : (
            <a
              className={`header-action ${route === 'login' ? 'active' : ''}`}
              href="#/login"
            >
              <img src="/assets/images/icons/profile.svg" alt="" /> Войти
            </a>
          )}
        </div>
      </div>
    </header>
  );
}
