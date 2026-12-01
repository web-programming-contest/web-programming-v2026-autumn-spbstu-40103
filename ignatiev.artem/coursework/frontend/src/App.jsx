import {useContext, useEffect} from 'react';
import {Navigate, Route, Routes, useLocation} from 'react-router-dom';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import {AuthContext} from './context/AuthContext.jsx';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Catalog from './pages/Catalog.jsx';
import Cart from './pages/Cart.jsx';

function Protected({children}) {
  const {user, loading, sessionError} = useContext(AuthContext);
  if (loading) {
    return (
      <main className="wrap status" role="status">
        Загрузка…
      </main>
    );
  }
  if (sessionError) {
    return (
      <main className="wrap status">
        <p role="alert">{sessionError}</p>
        <button
          type="button"
          className="button"
          onClick={() => window.location.reload()}
        >
          Повторить
        </button>
      </main>
    );
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

export default function App() {
  const {pathname} = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route
          path="/catalog"
          element={
            <Protected>
              <Catalog />
            </Protected>
          }
        />
        <Route
          path="/cart"
          element={
            <Protected>
              <Cart />
            </Protected>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Footer />
    </>
  );
}
