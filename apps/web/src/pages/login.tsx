import { useState, useContext, FormEvent } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Head from 'next/head';
import { Mail, Lock, Eye, EyeOff, ArrowRight, ShieldCheck, Dumbbell, Sparkles, AlertCircle, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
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
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Veuillez renseigner votre email et mot de passe.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await api<LoginResponse>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      localStorage.setItem('token', data.access_token);
      setUser(data.user);
      toast.success('Connexion réussie', {
        description: `Ravi de vous revoir, ${data.user.firstName || data.user.email} !`,
      });
      router.replace('/dashboard');
    } catch (err: any) {
      const msg = err.message || 'Identifiants incorrects ou compte introuvable.';
      setError(msg);
      toast.error('Erreur de connexion', { description: msg });
    } finally {
      setLoading(false);
    }
  };

  const handleFillDemo = () => {
    setEmail('admin@gyme.ml');
    setPassword('Admin123!');
    setError(null);
    toast.info('Identifiants de démonstration appliqués', {
      description: 'Cliquez sur « Se connecter » pour accéder à la console.',
    });
  };

  return (
    <>
      <Head>
        <title>Connexion — Gyme SAAS Mali</title>
        <meta name="description" content="Accédez à votre espace de gestion de salle de sport et fitness au Mali." />
      </Head>

      <div className="auth-page">
        <div className="auth-split-layout">
          
          {/* Left Column: World-Class B2B Showcase */}
          <div className="auth-showcase">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2.5rem' }}>
                <div style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: '12px',
                  background: 'linear-gradient(135deg, #4f46e5 0%, #06b6d4 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 8px 20px rgba(79, 70, 229, 0.4)',
                }}>
                  <Dumbbell size={22} color="#ffffff" />
                </div>
                <div>
                  <span style={{ fontSize: '1.25rem', fontWeight: 800, color: '#ffffff', letterSpacing: '-0.02em', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    GYME <span style={{ fontSize: '0.7rem', padding: '0.15rem 0.45rem', borderRadius: '4px', background: 'rgba(16, 185, 129, 0.2)', color: '#34d399', fontWeight: 700, border: '1px solid rgba(16, 185, 129, 0.3)' }}>MALI 🇲🇱</span>
                  </span>
                  <span style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'block' }}>Système de gestion de clubs de sport</span>
                </div>
              </div>

              <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#f8fafc', lineHeight: 1.3, letterSpacing: '-0.02em', marginBottom: '1.25rem' }}>
                Pilotez votre salle avec la précision d'un standard mondial.
              </h2>
              <p style={{ color: '#94a3b8', fontSize: '0.925rem', lineHeight: 1.6, marginBottom: '2rem' }}>
                Conçu sur mesure pour les réalités opérationnelles des clubs et complexes sportifs à Bamako et dans toute l'Afrique de l'Ouest.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {[
                  'Gestion des cotisations en FCFA & caisse physique',
                  'Encaissements directs Orange Money & Wave',
                  'Contrôle d\'accès par QR code & pointage digital',
                  'Relances automatisées WhatsApp & SMS pour les impayés',
                ].map((item, idx) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{ width: '20px', height: '20px', borderRadius: '50%', background: 'rgba(16, 185, 129, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <CheckCircle2 size={13} color="#10b981" />
                    </div>
                    <span style={{ color: '#cbd5e1', fontSize: '0.875rem', fontWeight: 500 }}>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Testimonial Quote */}
            <div style={{
              background: 'rgba(15, 23, 42, 0.6)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '16px',
              padding: '1.25rem',
              marginTop: '2.5rem',
            }}>
              <p style={{ color: '#e2e8f0', fontSize: '0.85rem', fontStyle: 'italic', lineHeight: 1.5, marginBottom: '0.75rem' }}>
                « Grâce à Gyme, nous avons éliminé 100% des fraudes d'accès à l'accueil et nos rentrées d'abonnements Orange Money sont sécurisées chaque matin. »
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#4338ca', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 700, color: '#fff' }}>
                  IK
                </div>
                <div>
                  <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#f8fafc' }}>Ibrahim Keïta</div>
                  <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>Gérant Club Fitness Bamako ACI 2000</div>
                </div>
              </div>
            </div>

            {/* Security Pill */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '1.5rem', color: '#64748b', fontSize: '0.75rem' }}>
              <ShieldCheck size={14} color="#64748b" />
              <span>Données chiffrées SSL/TLS 256-bit • Conformité stricte</span>
            </div>
          </div>

          {/* Right Column: High-Precision Form */}
          <div className="auth-card">
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981' }} />
                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#10b981', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Espace sécurisé</span>
              </div>
              <button
                type="button"
                onClick={handleFillDemo}
                style={{
                  background: 'rgba(99, 102, 241, 0.1)',
                  border: '1px solid rgba(99, 102, 241, 0.25)',
                  borderRadius: '6px',
                  color: '#a5b4fc',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  padding: '0.3rem 0.6rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={e => (e.currentTarget.style.background = 'rgba(99, 102, 241, 0.2)')}
                onMouseLeave={e => (e.currentTarget.style.background = 'rgba(99, 102, 241, 0.1)')}
              >
                <Sparkles size={12} />
                Démo 1-Clic
              </button>
            </div>

            <h1 className="auth-title" style={{ marginTop: '0.25rem', marginBottom: '0.35rem' }}>
              Connexion
            </h1>
            <p className="auth-subtitle" style={{ marginBottom: '1.75rem' }}>
              Accédez à la console de gestion de votre salle de sport.
            </p>

            {error && (
              <div style={{
                background: 'rgba(239, 68, 68, 0.12)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                borderRadius: '10px',
                padding: '0.75rem 1rem',
                color: '#fca5a5',
                fontSize: '0.85rem',
                marginBottom: '1.25rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
              }}>
                <AlertCircle size={16} style={{ flexShrink: 0 }} />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginBottom: '1.5rem' }}>
                
                {/* Email Field */}
                <div className="form-group">
                  <label className="form-label" htmlFor="email">
                    <span>Adresse email professionnelle</span>
                  </label>
                  <div className="input-wrapper">
                    <span className="input-icon-left">
                      <Mail size={16} />
                    </span>
                    <input
                      id="email"
                      type="email"
                      required
                      autoComplete="email"
                      className="input has-icon-left"
                      placeholder="directeur@votre-gym.ml"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                    />
                  </div>
                </div>

                {/* Password Field */}
                <div className="form-group">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <label className="form-label" htmlFor="password" style={{ marginBottom: 0 }}>
                      <span>Mot de passe</span>
                    </label>
                    <Link href="/reset-password" style={{ fontSize: '0.785rem', color: '#818cf8', fontWeight: 600 }}>
                      Mot de passe oublié ?
                    </Link>
                  </div>
                  <div className="input-wrapper">
                    <span className="input-icon-left">
                      <Lock size={16} />
                    </span>
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      className="input has-icon-left has-icon-right"
                      placeholder="••••••••••••"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      className="input-icon-right"
                      onClick={() => setShowPassword(p => !p)}
                      aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="btn btn-lg"
                style={{
                  width: '100%',
                  background: 'linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)',
                  boxShadow: '0 4px 18px rgba(79, 70, 229, 0.4)',
                  padding: '0.85rem 1.5rem',
                  fontSize: '0.95rem',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                }}
              >
                {loading ? (
                  <>
                    <span className="spinner" style={{ width: '1.1rem', height: '1.1rem', borderWidth: '2px' }} />
                    Vérification des accès...
                  </>
                ) : (
                  <>
                    Se connecter
                    <ArrowRight size={16} />
                  </>
                )}
              </button>

              <div style={{
                marginTop: '1.75rem',
                paddingTop: '1.25rem',
                borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                textAlign: 'center',
                fontSize: '0.875rem',
                color: '#94a3b8',
              }}>
                Pas encore de compte ?{' '}
                <Link href="/register" style={{ color: '#818cf8', fontWeight: 600 }}>
                  Créer un compte
                </Link>
              </div>

            </form>
          </div>

        </div>
      </div>
    </>
  );
}
