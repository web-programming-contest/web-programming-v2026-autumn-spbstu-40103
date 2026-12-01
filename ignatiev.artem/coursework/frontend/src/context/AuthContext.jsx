import {createContext, useEffect, useState} from 'react';
import {api} from '../api.js';

export const AuthContext = createContext(null);

export function AuthProvider({children}) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionError, setSessionError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    const expire = () => setUser(null);
    window.addEventListener('gadget:session-expired', expire);

    api('/session', {signal: controller.signal})
      .then(setUser)
      .catch((error) => {
        if (error.name !== 'AbortError') {
          setSessionError(error.message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => {
      controller.abort();
      window.removeEventListener('gadget:session-expired', expire);
    };
  }, []);

  async function login(username, password) {
    setUser(await api('/login', {data: {username, password}}));
    setSessionError('');
  }

  async function logout() {
    await api('/logout', {data: {}});
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{user, loading, sessionError, login, logout}}>
      {children}
    </AuthContext.Provider>
  );
}
