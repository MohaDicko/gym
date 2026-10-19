import { useState, useContext, FormEvent, useMemo } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Head from 'next/head';
import { Building2, User, Mail, Lock, Eye, EyeOff, ArrowRight, ShieldCheck, Dumbbell, Phone, MapPin, CheckCircle2, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import confetti from 'canvas-confetti';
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
    city: 'Bamako',
    neighborhood: 'ACI 2000',
    phone: '',
    firstName: '',
    lastName: '',
    email: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const update = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm(prev => ({ ...prev, [field]: e.target.value }));

  // Password strength calculation
  const strength = useMemo(() => {
    const p = form.password;
    if (!p) return { score: 0, label: '', colorClass: '' };
    let score = 0;
    if (p.length >= 8) score++;
    if (/[A-Z]/.test(p)) score++;
    if (/[0-9]/.test(p)) score++;
    if (/[^A-Za-z0-9]/.test(p)) score++;

    if (score <= 1) return { score: 1, label: 'Faible', colorClass: 'active-weak', color: '#ef4444' };
    if (score === 2 || score === 3) return { score: 2, label: 'Moyen', colorClass: 'active-medium', color: '#f59e0b' };
    return { score: 3, label: 'Sécurisé', colorClass: 'active-strong', color: '#10b981' };
  }, [form.password]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!acceptedTerms) {
      setError('Vous devez accepter les conditions générales et la politique de confidentialité.');
      toast.error('Conditions requises', { description: 'Veuillez accepter les conditions pour continuer.' });
      return;
    }
    if (!form.gymName || !form.email || !form.password) {
      setError('Veuillez remplir tous les champs obligatoires.');
      return;
    }
    if (form.password.length < 8) {
      setError('Le mot de passe doit comporter au moins 8 caractères.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const data = await api<RegisterResponse>('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          gymName: form.gymName,
          firstName: form.firstName,
          lastName: form.lastName,
          email: form.email,
          password: form.password,
        }),
      });

      // Celebration
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#4f46e5', '#10b981', '#f59e0b', '#38bdf8'],
      });

      localStorage.setItem('token', data.access_token);
      setUser(data.user);
      toast.success('Club configuré avec succès !', {
        description: `Bienvenue sur Gyme, ${form.gymName}. Redirection vers votre tableau de bord...`,
      });
      setTimeout(() => {
        router.replace('/dashboard');
      }, 1000);
    } catch (err: any) {
      const msg = err.message || 'Échec de la création du compte. Vérifiez vos informations.';
      setError(msg);
      toast.error('Erreur d\'inscription', { description: msg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>Créer votre club — Gyme SAAS Mali</title>
        <meta name="description" content="Inscrivez votre club de sport ou fitness et gérez vos membres en toute simplicité au Mali." />
      </Head>

      <div className="auth-page">
        <div className="auth-split-layout" style={{ maxWidth: '1140px' }}>
          
          {/* Left Column: B2B Showcase */}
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
                  <span style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'block' }}>Rejoignez plus de 45 clubs de sport</span>
                </div>
              </div>

              <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#f8fafc', lineHeight: 1.3, letterSpacing: '-0.02em', marginBottom: '1.25rem' }}>
                Modernisez votre salle de sport dès aujourd'hui.
              </h2>
              <p style={{ color: '#94a3b8', fontSize: '0.925rem', lineHeight: 1.6, marginBottom: '2rem' }}>
                Démarrez votre essai de 14 jours sans carte bancaire. Configurez vos forfaits en FCFA, vos accès QR code et vos alertes Orange Money / Wave en 5 minutes.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
                {[
                  'Tarification transparente en Francs CFA sans frais cachés',
                  'Validation instantanée des paiements à l\'accueil et sur mobile',
                  'Pointage fluide des entrées avec scan QR code en temps réel',
                  'Support technique dédié basé à Bamako 6j/7',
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
                « La transition depuis nos registres papier a pris moins d'une heure. Nos adhérents adorent recevoir leur QR code directement sur WhatsApp. »
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 700, color: '#fff' }}>
                  AD
                </div>
                <div>
                  <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#f8fafc' }}>Aminata Diarra</div>
                  <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>Fondatrice Lady Fitness Bamako Badalabougou</div>
                </div>
              </div>
            </div>

            {/* Security Pill */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '1.5rem', color: '#64748b', fontSize: '0.75rem' }}>
              <ShieldCheck size={14} color="#64748b" />
              <span>Conforme aux normes de protection des données UEMOA</span>
            </div>
          </div>

          {/* Right Column: High-Precision Registration Form */}
          <div className="auth-card" style={{ padding: '2.25rem 2.5rem' }}>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.5rem' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#6366f1' }} />
              <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#818cf8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Essai gratuit 14 jours</span>
            </div>

            <h1 className="auth-title" style={{ marginTop: '0.15rem', marginBottom: '0.35rem' }}>
              Créer votre club
            </h1>
            <p className="auth-subtitle" style={{ marginBottom: '1.5rem' }}>
              Renseignez les détails de votre salle pour configurer votre console.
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
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem' }}>
                
                {/* Gym Name Field */}
                <div className="form-group">
                  <label className="form-label" htmlFor="gymName">
                    <span>Nom de votre club ou salle de sport</span>
                  </label>
                  <div className="input-wrapper">
                    <span className="input-icon-left">
                      <Building2 size={16} />
                    </span>
                    <input
                      id="gymName"
                      name="gymName"
                      type="text"
                      required
                      className="input has-icon-left"
                      placeholder="ex. Bamako Athletic Club"
                      value={form.gymName}
                      onChange={update('gymName')}
                    />
                  </div>
                </div>

                {/* City & Neighborhood */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <div className="form-group">
                    <label className="form-label" htmlFor="city">Ville</label>
                    <div className="input-wrapper">
                      <span className="input-icon-left">
                        <MapPin size={16} />
                      </span>
                      <input
                        id="city"
                        type="text"
                        className="input has-icon-left"
                        value={form.city}
                        onChange={update('city')}
                        placeholder="Bamako"
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="neighborhood">Quartier</label>
                    <input
                      id="neighborhood"
                      type="text"
                      className="input"
                      placeholder="ACI 2000, Badala..."
                      value={form.neighborhood}
                      onChange={update('neighborhood')}
                    />
                  </div>
                </div>

                {/* Manager Name */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <div className="form-group">
                    <label className="form-label" htmlFor="firstName">Prénom</label>
                    <div className="input-wrapper">
                      <span className="input-icon-left">
                        <User size={16} />
                      </span>
                      <input
                        id="firstName"
                        type="text"
                        className="input has-icon-left"
                        placeholder="Mamadou"
                        value={form.firstName}
                        onChange={update('firstName')}
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="lastName">Nom</label>
                    <input
                      id="lastName"
                      type="text"
                      className="input"
                      placeholder="Diarra"
                      value={form.lastName}
                      onChange={update('lastName')}
                    />
                  </div>
                </div>

                {/* Email Field */}
                <div className="form-group">
                  <label className="form-label" htmlFor="email">
                    <span>Email professionnel</span>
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
                      placeholder="contact@votre-club.ml"
                      value={form.email}
                      onChange={update('email')}
                    />
                  </div>
                </div>

                {/* Password Field with Strength Meter */}
                <div className="form-group">
                  <label className="form-label" htmlFor="password">
                    <span>Mot de passe</span>
                    {strength.label && (
                      <span style={{ fontSize: '0.75rem', fontWeight: 600, color: strength.color }}>
                        {strength.label}
                      </span>
                    )}
                  </label>
                  <div className="input-wrapper">
                    <span className="input-icon-left">
                      <Lock size={16} />
                    </span>
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      autoComplete="new-password"
                      className="input has-icon-left has-icon-right"
                      placeholder="8 caractères minimum"
                      value={form.password}
                      onChange={update('password')}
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

                  {/* Password Strength Meter Bar */}
                  {form.password && (
                    <div className="strength-meter-bars">
                      <div className={`strength-meter-bar ${strength.score >= 1 ? strength.colorClass : ''}`} />
                      <div className={`strength-meter-bar ${strength.score >= 2 ? strength.colorClass : ''}`} />
                      <div className={`strength-meter-bar ${strength.score >= 3 ? strength.colorClass : ''}`} />
                    </div>
                  )}
                </div>

                {/* Terms and Privacy Checkbox */}
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', marginTop: '0.25rem' }}>
                  <input
                    id="terms"
                    type="checkbox"
                    required
                    checked={acceptedTerms}
                    onChange={(e) => setAcceptedTerms(e.target.checked)}
                    style={{
                      marginTop: '0.2rem',
                      cursor: 'pointer',
                      width: '1.15rem',
                      height: '1.15rem',
                      accentColor: '#6366f1',
                    }}
                  />
                  <label htmlFor="terms" style={{ fontSize: '0.8rem', color: '#94a3b8', lineHeight: 1.45, cursor: 'pointer' }}>
                    J'accepte les conditions d'utilisation et la{' '}
                    <Link href="/legal" target="_blank" style={{ color: '#818cf8', textDecoration: 'underline' }}>
                      politique de confidentialité
                    </Link>
                    .
                  </label>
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
                    Configuration de votre espace...
                  </>
                ) : (
                  <>
                    Créer mon club
                    <ArrowRight size={16} />
                  </>
                )}
              </button>

              <div style={{
                marginTop: '1.5rem',
                paddingTop: '1.25rem',
                borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                textAlign: 'center',
                fontSize: '0.875rem',
                color: '#94a3b8',
              }}>
                Déjà un compte ?{' '}
                <Link href="/login" style={{ color: '#818cf8', fontWeight: 600 }}>
                  Se connecter
                </Link>
              </div>

            </form>
          </div>

        </div>
      </div>
    </>
  );
}
