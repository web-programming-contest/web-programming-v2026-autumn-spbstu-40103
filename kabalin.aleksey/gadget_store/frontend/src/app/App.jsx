import {useCallback, useEffect, useState} from 'react';
import SiteHeader from '../components/SiteHeader.jsx';
import SiteFooter from '../components/SiteFooter.jsx';
import ProductModal from '../components/ProductModal.jsx';
import Toast from '../components/Toast.jsx';
import useHashRoute from '../hooks/useHashRoute.js';
import useShopState from '../hooks/useShopState.js';
import CartPage from '../pages/CartPage.jsx';
import CatalogPage from '../pages/CatalogPage.jsx';
import HomePage from '../pages/HomePage.jsx';
import LoginPage from '../pages/LoginPage.jsx';

export default function App() {
  const route = useHashRoute();
  const [toast, setToast] = useState(null);
  const [product, setProduct] = useState(null);
  const showToast = useCallback(
    (message, error = false) => setToast({message, error, id: Date.now()}),
    [],
  );
  const dismissToast = useCallback(() => setToast(null), []);
  const shop = useShopState(showToast);

  useEffect(() => {
    if (['catalog', 'cart'].includes(route) && !shop.isLoggedIn) {
      location.hash = '/login';
    } else if (route === 'login' && shop.isLoggedIn) {
      location.hash = '/';
    } else if (!['home', 'catalog', 'cart', 'login'].includes(route)) {
      location.hash = '/';
    }
  }, [route, shop.isLoggedIn]);

  const openProduct = useCallback((item) => setProduct(item), []);
  const closeProduct = useCallback(() => setProduct(null), []);

  let page;
  if (route === 'catalog') {
    page = (
      <CatalogPage
        goods={shop.goods}
        cart={shop.cart}
        isLoggedIn={shop.isLoggedIn}
        onChangeQuantity={shop.changeQuantity}
        onOpenProduct={openProduct}
        showToast={showToast}
      />
    );
  } else if (route === 'cart') {
    page = (
      <CartPage
        goods={shop.goods}
        token={shop.token}
        cart={shop.cart}
        setCart={shop.setCart}
        count={shop.count}
        total={shop.total}
        onChangeQuantity={shop.changeQuantity}
        showToast={showToast}
      />
    );
  } else if (route === 'login') {
    page = <LoginPage onLogin={shop.signIn} showToast={showToast} />;
  } else {
    page = (
      <HomePage
        goods={shop.goods}
        cart={shop.cart}
        isLoggedIn={shop.isLoggedIn}
        onChangeQuantity={shop.changeQuantity}
        onOpenProduct={openProduct}
      />
    );
  }

  return (
    <>
      <SiteHeader
        route={route}
        isLoggedIn={shop.isLoggedIn}
        count={shop.count}
        onLogout={shop.signOut}
      />
      <main className={`container page page-${route}`}>
        {shop.goodsError ? (
          <div className="empty-state" role="alert">
            <strong>Не удалось подключиться к серверу</strong>
            {shop.goodsError}. Запустите FastAPI на localhost:8080 и обновите
            страницу.
          </div>
        ) : (
          page
        )}
      </main>
      <SiteFooter />
      {product && (
        <ProductModal
          product={product}
          quantity={shop.cart[product.id] || 0}
          isLoggedIn={shop.isLoggedIn}
          onClose={closeProduct}
          onChange={shop.changeQuantity}
        />
      )}
      <Toast toast={toast} onDismiss={dismissToast} />
    </>
  );
}
