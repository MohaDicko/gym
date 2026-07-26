// apps/web/src/pages/reset-password.tsx
import { useState, FormEvent, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Head from 'next/head';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

type Step = 'forgot' | 'reset' | 'done';

export default function ResetPasswordPage() {
  const router = useRouter();
  const { token } = router.query;

  // Si un token est présent dans l'URL, on passe directement à l'étape reset
  const [step, setStep] = useState<Step>('forgot');
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (token && typeof token === 'string') {
      setStep('reset');
    }
  }, [token]);

  // ── Étape 1 : demande d'email ──────────────────────────────────────────────
  const handleForgot = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_URL}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || 'Erreur lors de l\'envoi');
      }
      setSuccess('Si cet email est enregistré, vous recevrez un lien sous peu. Vérifiez votre boîte mail.');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ── Étape 2 : nouveau mot de passe ────────────────────────────────────────
  const handleReset = async (e: FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirm) {
      setError('Les mots de passe ne correspondent pas');
      return;
    }
    if (newPassword.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_URL}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, newPassword }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || 'Token invalide ou expiré');
      }
      setStep('done');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>Réinitialisation du mot de passe — Gyme SAAS</title>
        <meta name="description" content="Réinitialisez votre mot de passe Gyme SAAS" />
      </Head>
      <div className="auth-page">
        <div className="auth-card">
          <div className="auth-logo">⚡ Gyme</div>
          <p className="auth-subtitle">Plateforme de gestion de gym</p>

          {/* ── ÉTAPE DONE ───────────────────────────────────────────────── */}
          {step === 'done' && (
            <>
              <h1 className="auth-title" style={{ textAlign: 'center' }}>✅ Mot de passe mis à jour</h1>
              <p style={{ textAlign: 'center', color: 'var(--color-text-muted)', fontSize: '0.875rem', margin: '1rem 0 1.75rem' }}>
                Votre mot de passe a été réinitialisé avec succès.
              </p>
              <Link href="/login" className="btn btn-lg" style={{ display: 'block', textAlign: 'center' }}>
                Se connecter →
              </Link>
            </>
          )}

          {/* ── ÉTAPE RESET (token dans l'URL) ───────────────────────────── */}
          {step === 'reset' && (
            <>
              <h1 className="auth-title">Nouveau mot de passe</h1>
              <p style={{ textAlign: 'center', color: 'var(--color-text-muted)', fontSize: '0.85rem', marginBottom: '1.75rem' }}>
                Choisissez un nouveau mot de passe sécurisé.
              </p>

              {error && (
                <div style={{
                  background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)',
                  borderRadius: 'var(--radius-sm)', padding: '0.75rem 1rem',
                  color: 'hsl(0, 72%, 70%)', fontSize: '0.875rem', marginBottom: '1.25rem',
                }}>
                  ⚠ {error}
                </div>
              )}

              <form onSubmit={handleReset} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="new-password">Nouveau mot de passe</label>
                  <input
                    id="new-password"
                    type="password"
                    className="input"
                    placeholder="Au moins 6 caractères"
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    required
                    minLength={6}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="confirm-password">Confirmer le mot de passe</label>
                  <input
                    id="confirm-password"
                    type="password"
                    className="input"
                    placeholder="••••••••"
                    value={confirm}
                    onChange={e => setConfirm(e.target.value)}
                    required
                  />
                </div>
                <button type="submit" disabled={loading} className="btn btn-lg" style={{ width: '100%', marginTop: '0.5rem' }}>
                  {loading ? (
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'center' }}>
                      <span className="spinner" style={{ width: '1rem', height: '1rem', borderWidth: '2px' }} />
                      Réinitialisation...
                    </span>
                  ) : 'Réinitialiser le mot de passe'}
                </button>
              </form>
            </>
          )}

          {/* ── ÉTAPE FORGOT (formulaire email) ─────────────────────────── */}
          {step === 'forgot' && (
            <>
              <h1 className="auth-title">Mot de passe oublié ?</h1>
              <p style={{ textAlign: 'center', color: 'var(--color-text-muted)', fontSize: '0.85rem', marginBottom: '1.75rem' }}>
                Entrez votre email et nous vous enverrons un lien de réinitialisation.
              </p>

              {error && (
                <div style={{
                  background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)',
                  borderRadius: 'var(--radius-sm)', padding: '0.75rem 1rem',
                  color: 'hsl(0, 72%, 70%)', fontSize: '0.875rem', marginBottom: '1.25rem',
                }}>
                  ⚠ {error}
                </div>
              )}

              {success ? (
                <div style={{
                  background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)',
                  borderRadius: 'var(--radius-sm)', padding: '1rem',
                  color: 'hsl(160, 60%, 65%)', fontSize: '0.875rem', marginBottom: '1.5rem',
                  textAlign: 'center',
                }}>
                  ✅ {success}
                </div>
              ) : (
                <form onSubmit={handleForgot} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label" htmlFor="forgot-email">Adresse email</label>
                    <input
                      id="forgot-email"
                      type="email"
                      className="input"
                      placeholder="vous@exemple.com"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      required
                    />
                  </div>
                  <button type="submit" disabled={loading} className="btn btn-lg" style={{ width: '100%' }}>
                    {loading ? (
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'center' }}>
                        <span className="spinner" style={{ width: '1rem', height: '1rem', borderWidth: '2px' }} />
                        Envoi en cours...
                      </span>
                    ) : 'Envoyer le lien'}
                  </button>
                </form>
              )}

              <p style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
                <Link href="/login" style={{ color: 'var(--color-primary-light)', fontWeight: 600 }}>
                  ← Retour à la connexion
                </Link>
              </p>
            </>
          )}
        </div>
      </div>
    </>
  );
}
