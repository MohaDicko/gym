import { useState, useContext, FormEvent, useMemo } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Head from 'next/head';
import { Building2, User, Mail, Lock, Eye, EyeOff, ArrowRight, ShieldCheck, Dumbbell, MapPin, CheckCircle2, AlertCircle } from 'lucide-react';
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

  const strength = useMemo(() => {
    const p = form.password;
    if (!p) return { score: 0, label: '', colorClass: '', color: '' };
    let score = 0;
    if (p.length >= 8) score++;
    if (/[A-Z]/.test(p)) score++;
    if (/[0-9]/.test(p)) score++;
    if (/[^A-Za-z0-9]/.test(p)) score++;

    if (score <= 1) return { score: 1, label: 'Faible', colorClass: 'active-weak', color: '#DC2626' };
    if (score === 2 || score === 3) return { score: 2, label: 'Moyen', colorClass: 'active-medium', color: '#D97706' };
    return { score: 3, label: 'Sécurisé', colorClass: 'active-strong', color: '#16A36E' };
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

      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#E91E78', '#16A36E', '#7C5CFC', '#052026'],
      });

      localStorage.setItem('token', data.access_token);
      setUser(data.user);
      toast.success('Club configuré avec succès !', {
        description: `Bienvenue sur GymeFit, ${form.gymName}. Redirection vers votre tableau de bord...`,
      });
      setTimeout(() => {
        router.replace('/dashboard');
      }, 1000);
    } catch (err: any) {
      const msg = err.message || 'Échec de la création du compte. Vérifiez vos informations.';
      setError(msg);
      toast.error("Erreur d'inscription", { description: msg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>Créer votre club — GymeFit Mali &amp; Sahel</title>
        <meta name="description" content="Inscrivez votre club de sport et gérez vos membres en toute simplicité au Mali et dans le Sahel." />
      </Head>

      <div className="auth-page">
        <div className="auth-split-layout" style={{ maxWidth: '1120px' }}>
          {/* Left Column: Midnight Teal Showcase */}
          <div className="auth-showcase">
            <div>
              <Link href="/" className="inline-flex items-center gap-2.5 mb-10">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                  <Dumbbell size={20} className="text-[#E91E78]" strokeWidth={2.5} />
                </div>
                <div>
                  <span className="font-display font-extrabold text-xl tracking-tight text-white">
                    GYME<span className="text-[#E91E78]">FIT</span>
                  </span>
                  <span className="block text-xs text-white/65">Mali &amp; Sahel · FCFA</span>
                </div>
              </Link>

              <h2 className="font-display text-3xl font-extrabold text-white leading-tight mb-4">
                Modernisez votre salle de sport dès aujourd&apos;hui.
              </h2>
              <p className="text-white/75 text-sm leading-relaxed mb-8">
                Démarrez votre essai gratuit de 14 jours sans carte bancaire. Configurez vos forfaits en FCFA, vos accès QR code et vos encaissements Orange Money / Wave en 5 minutes.
              </p>

              <div className="space-y-3.5">
                {[
                  'Tarification transparente en Francs CFA sans frais cachés',
                  'Validation instantanée des paiements Mobile Money & guichet',
                  'Pointage fluide des entrées avec scan QR code en temps réel',
                  'Interface simple en français, rapide sur 3G / 4G',
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    <span className="w-5 h-5 rounded-full bg-[#16A36E]/20 flex items-center justify-center shrink-0">
                      <CheckCircle2 size={13} className="text-[#4AD99D]" />
                    </span>
                    <span className="text-white/90 text-sm font-medium">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-10 rounded-2xl bg-white/10 border border-white/15 p-5">
              <p className="text-white/90 text-sm italic leading-relaxed mb-3.5">
                « La transition depuis nos registres papier a pris moins d&apos;une heure. Nos adhérents adorent leur pass QR Code. »
              </p>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-[#E91E78] text-white text-xs font-extrabold flex items-center justify-center">
                  AD
                </div>
                <div>
                  <div className="text-xs font-bold text-white">Aminata Diarra</div>
                  <div className="text-[11px] text-white/65">Lady Fitness · Bamako Badalabougou</div>
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center gap-2 text-white/55 text-xs">
              <ShieldCheck size={14} />
              <span>Hébergement sécurisé • Données chiffrées SSL/TLS</span>
            </div>
          </div>

          {/* Right Column: Clean Daylight Form */}
          <div className="auth-card">
            <h1 className="auth-title" style={{ marginTop: 0, marginBottom: '0.35rem' }}>
              Créer votre club
            </h1>
            <p className="auth-subtitle" style={{ marginBottom: '1.5rem' }}>
              Essai gratuit 14 jours — renseignez les infos de votre salle pour démarrer.
            </p>

            {error && (
              <div className="mb-5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] px-4 py-3 text-[#B91C1C] text-sm font-medium flex items-center gap-2.5">
                <AlertCircle size={16} className="shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div className="flex flex-col gap-4 mb-6">
                <div className="form-group">
                  <label className="form-label" htmlFor="gymName">Nom de votre club ou salle de sport</label>
                  <div className="input-wrapper">
                    <span className="input-icon-left"><Building2 size={16} /></span>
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

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="form-group">
                    <label className="form-label" htmlFor="city">Ville</label>
                    <div className="input-wrapper">
                      <span className="input-icon-left"><MapPin size={16} /></span>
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

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="form-group">
                    <label className="form-label" htmlFor="firstName">Prénom</label>
                    <div className="input-wrapper">
                      <span className="input-icon-left"><User size={16} /></span>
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

                <div className="form-group">
                  <label className="form-label" htmlFor="email">Email professionnel</label>
                  <div className="input-wrapper">
                    <span className="input-icon-left"><Mail size={16} /></span>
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

                <div className="form-group">
                  <label className="form-label" htmlFor="password">
                    <span>Mot de passe</span>
                    {strength.label && (
                      <span style={{ fontSize: '0.75rem', fontWeight: 700, color: strength.color }}>
                        {strength.label}
                      </span>
                    )}
                  </label>
                  <div className="input-wrapper">
                    <span className="input-icon-left"><Lock size={16} /></span>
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
                  {form.password && (
                    <div className="strength-meter-bars">
                      <div className={`strength-meter-bar ${strength.score >= 1 ? strength.colorClass : ''}`} />
                      <div className={`strength-meter-bar ${strength.score >= 2 ? strength.colorClass : ''}`} />
                      <div className={`strength-meter-bar ${strength.score >= 3 ? strength.colorClass : ''}`} />
                    </div>
                  )}
                </div>

                <div className="flex items-start gap-2.5 mt-1">
                  <input
                    id="terms"
                    type="checkbox"
                    required
                    checked={acceptedTerms}
                    onChange={(e) => setAcceptedTerms(e.target.checked)}
                    style={{ marginTop: '0.2rem', cursor: 'pointer', width: '1.1rem', height: '1.1rem', accentColor: '#E91E78' }}
                  />
                  <label htmlFor="terms" className="text-xs text-[#4B5E64] leading-relaxed cursor-pointer">
                    J&apos;accepte les conditions d&apos;utilisation et la{' '}
                    <Link href="/legal" target="_blank" className="text-[#E91E78] font-bold underline">
                      politique de confidentialité
                    </Link>.
                  </label>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-legit-primary w-full py-3.5 text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {loading ? 'Configuration de votre espace…' : <>Créer mon club <ArrowRight size={16} /></>}
              </button>

              <div className="mt-6 pt-5 border-t border-[#E4E9EC] text-center text-sm text-[#4B5E64]">
                Déjà un compte ?{' '}
                <Link href="/login" className="text-[#E91E78] font-bold hover:underline">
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
