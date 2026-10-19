import '../styles/globals.css';
import '../styles/theme.css';
import { createContext, useState, useEffect, ReactNode } from 'react';
import { useRouter } from 'next/router';
import { Toaster } from 'sonner';
import { api } from '../utils/api';
import CookieBanner from '../components/CookieBanner';

// Types
export interface User {
  id: string;
  email: string;
  role: string;
  tenantId: string;
  firstName: string | null;
  lastName: string | null;
}

interface AuthContextProps {
  user: User | null;
  loading: boolean;
  setUser: (user: User | null) => void;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextProps>({
  user: null,
  loading: true,
  setUser: () => {},
  logout: () => {},
});

function MyApp({ Component, pageProps }: any) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // Charger l'utilisateur courant depuis le token localStorage
  useEffect(() => {
    async function fetchMe() {
      const token = localStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const data = await api<User>('/auth/me');
        setUser(data);
      } catch (e) {
        // Token invalide ou expiré
        localStorage.removeItem('token');
        setUser(null);
      } finally {
        setLoading(false);
      }
    }
    fetchMe();
  }, []);

  const logout = async () => {
    try {
      await api('/auth/logout', { method: 'POST' });
    } catch (_) {}
    localStorage.removeItem('token');
    setUser(null);
    router.replace('/login');
  };

  // Guard client-side
  useEffect(() => {
    if (!loading) {
      const publicRoutes = ['/', '/login', '/register', '/legal', '/reset-password'];
      const isPublic = publicRoutes.includes(router.pathname);
      if (!user && !isPublic) {
        router.replace('/login');
      }
    }
  }, [user, loading, router]);

  return (
    <AuthContext.Provider value={{ user, loading, setUser, logout }}>
      <Component {...pageProps} />
      <Toaster 
        theme="dark" 
        position="top-right" 
        toastOptions={{
          style: {
            background: '#111827',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            color: '#F9FAFB',
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            fontSize: '0.875rem',
            borderRadius: '12px',
          }
        }} 
      />
      <CookieBanner />
    </AuthContext.Provider>
  );
}

export default MyApp;

