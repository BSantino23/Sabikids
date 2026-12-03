import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { requestApi } from '../api';

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [loading, setLoading] = useState(true);
  const initialRequest = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    initialRequest.current = controller;
    requestApi('auth/me', { signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setUsuario(data.usuario);
      })
      .catch(() => {})
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  const setSession = (user) => {
    initialRequest.current?.abort();
    setUsuario(user);
    setLoading(false);
  };

  const login = async (email, password) => {
    const data = await requestApi('auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    setSession(data.usuario);
  };

  const logout = async () => {
    await requestApi('auth/logout', { method: 'POST' });
    setSession(null);
  };

  return (
    <AuthContext.Provider value={{ usuario, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
