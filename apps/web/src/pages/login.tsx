import { useState, useContext, FormEvent } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Head from 'next/head';
import { AuthContext } from './_app';
import { api } from '../utils/api';

interface LoginResponse {
  access_token: string;
  user: {
    id: string;
    email: string;
    role: string;
    tenantId: string;
    firstName: string | null;
    lastName: string | null;
  };
}

export default function Login() {
  const router = useRouter();
  const { setUser } = useContext(AuthContext);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const data = await api<LoginResponse>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      localStorage.setItem('token', data.access_token);
      setUser(data.user);
      router.replace('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Connexion échouée');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>Connexion — Gyme SAAS</title>
      </Head>
      <div className="auth-page">
        <form onSubmit={handleSubmit} className="auth-card" noValidate>
          <div className="auth-logo">⚡ Gyme</div>
          <p className="auth-subtitle">Plateforme de gestion de gym</p>
          <h1 className="auth-title">Connexion</h1>
          <p style={{ textAlign: 'center', color: 'var(--color-text-muted)', fontSize: '0.85rem', marginBottom: '1.75rem' }}>
            Bienvenue ! Connectez-vous à votre espace.
          </p>

          {error && (
            <div style={{
              background: 'rgba(239,68,68,0.12)',
              border: '1px solid rgba(239,68,68,0.3)',
              borderRadius: 'var(--radius-sm)',
              padding: '0.75rem 1rem',
              color: 'hsl(0, 72%, 70%)',
              fontSize: '0.875rem',
              marginBottom: '1.25rem',
            }}>
              ⚠ {error}
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="email">Adresse email</label>
              <input
                id="email"
                type="email"
                required
                className="input"
                placeholder="vous@exemple.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
            </div>
            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                <label className="form-label" htmlFor="password" style={{ marginBottom: 0 }}>Mot de passe</label>
                <Link href="/reset-password" style={{ fontSize: '0.8rem', color: 'var(--color-primary-light)', fontWeight: 500 }}>
                  Mot de passe oublié ?
                </Link>
              </div>
              <input
                id="password"
                type="password"
                required
                className="input"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
              />
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn btn-lg" style={{ width: '100%' }}>
            {loading ? (
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'center' }}>
                <span className="spinner" style={{ width: '1rem', height: '1rem', borderWidth: '2px' }} />
                Connexion...
              </span>
            ) : 'Se connecter'}
          </button>

          <p style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
            Pas encore de compte ?{' '}
            <Link href="/register" style={{ color: 'var(--color-primary-light)', fontWeight: 600 }}>
              Créer un gym
            </Link>
          </p>
        </form>
      </div>
    </>
  );
}
