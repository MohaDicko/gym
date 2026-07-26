import { useState, useContext, FormEvent } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Head from 'next/head';
import { AuthContext } from './_app';
import { api } from '../utils/api';

interface RegisterResponse {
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

export default function Register() {
  const router = useRouter();
  const { setUser } = useContext(AuthContext);
  const [form, setForm] = useState({
    gymName: '',
    firstName: '',
    lastName: '',
    email: '',
    password: '',
  });
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const update = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(prev => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!acceptedTerms) {
      setError('Vous devez accepter la politique de confidentialité pour continuer.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await api<RegisterResponse>('/auth/register', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      localStorage.setItem('token', data.access_token);
      setUser(data.user);
      router.replace('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Inscription échouée');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>Créer un compte — Gyme SAAS</title>
      </Head>
      <div className="auth-page">
        <form onSubmit={handleSubmit} className="auth-card" noValidate>
          <div className="auth-logo">⚡ Gyme</div>
          <p className="auth-subtitle">Plateforme de gestion de gym</p>
          <h1 className="auth-title">Créer votre gym</h1>
          <p style={{ textAlign: 'center', color: 'var(--color-text-muted)', fontSize: '0.85rem', marginBottom: '1.75rem' }}>
            Lancez votre espace en 30 secondes.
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

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem', marginBottom: '1.5rem' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="gymName">🏋️ Nom de votre gym</label>
              <input
                id="gymName"
                type="text"
                required
                className="input"
                placeholder="ex. Iron Temple Fitness"
                value={form.gymName}
                onChange={update('gymName')}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.875rem' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="firstName">Prénom</label>
                <input
                  id="firstName"
                  type="text"
                  className="input"
                  placeholder="Jean"
                  value={form.firstName}
                  onChange={update('firstName')}
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="lastName">Nom</label>
                <input
                  id="lastName"
                  type="text"
                  className="input"
                  placeholder="Dupont"
                  value={form.lastName}
                  onChange={update('lastName')}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                required
                className="input"
                placeholder="vous@exemple.com"
                value={form.email}
                onChange={update('email')}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="password">Mot de passe</label>
              <input
                id="password"
                type="password"
                required
                minLength={8}
                className="input"
                placeholder="Min. 8 caractères"
                value={form.password}
                onChange={update('password')}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', marginTop: '0.5rem' }}>
              <input
                id="terms"
                type="checkbox"
                required
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                style={{ marginTop: '0.25rem', cursor: 'pointer', width: '1.25rem', height: '1.25rem', accentColor: 'var(--color-primary)' }}
              />
              <label htmlFor="terms" style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', lineHeight: 1.5, cursor: 'pointer' }}>
                J'accepte la <Link href="/legal" target="_blank" style={{ color: 'var(--color-primary)', textDecoration: 'underline' }}>politique de confidentialité</Link> et les conditions d'utilisation, et j'autorise le traitement de mes données conformément au RGPD.
              </label>
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn btn-lg" style={{ width: '100%' }}>
            {loading ? (
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'center' }}>
                <span className="spinner" style={{ width: '1rem', height: '1rem', borderWidth: '2px' }} />
                Création...
              </span>
            ) : '🚀 Lancer mon gym'}
          </button>

          <p style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
            Déjà un compte ?{' '}
            <Link href="/login" style={{ color: 'var(--color-primary-light)', fontWeight: 600 }}>
              Se connecter
            </Link>
          </p>
        </form>
      </div>
    </>
  );
}
