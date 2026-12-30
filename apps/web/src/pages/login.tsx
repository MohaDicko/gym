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
      router.replace(data.user.role === 'SUPER_ADMIN' ? '/super-admin' : '/dashboard');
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
        <title>Connexion — GymeFit Mali &amp; Sahel</title>
        <meta name="description" content="Accédez à votre espace de gestion de salle de sport au Mali et dans le Sahel." />
      </Head>

      <div className="auth-page">
        <div className="auth-split-layout">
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
                Pilotez votre salle simplement, chaque jour.
              </h2>
              <p className="text-white/75 text-sm leading-relaxed mb-8">
                Conçu pour les clubs de sport à Bamako, dans les régions du Mali et dans tout le Sahel.
              </p>

              <div className="space-y-3.5">
                {[
                  'Gestion des cotisations en FCFA & caisse physique',
                  'Encaissements directs Orange Money, Wave & Moov Money',
                  "Contrôle d'accès par QR code en 1 seconde",
                  'Relances WhatsApp & SMS contre les impayés',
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
                « Grâce à GymeFit, nos rentrées d&apos;abonnements Orange Money et espèces sont suivies au franc CFA près chaque matin. »
              </p>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-[#E91E78] text-white text-xs font-extrabold flex items-center justify-center">
                  IK
                </div>
                <div>
                  <div className="text-xs font-bold text-white">Ibrahim Keïta</div>
                  <div className="text-[11px] text-white/65">Club Fitness Bamako ACI 2000</div>
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center gap-2 text-white/55 text-xs">
              <ShieldCheck size={14} />
              <span>Données chiffrées SSL/TLS • Hébergement VPS OVH</span>
            </div>
          </div>

          {/* Right Column: Clean Daylight Login Form */}
          <div className="auth-card">
            <div className="flex items-center justify-between mb-4">
              <span className="badge badge-success">Espace sécurisé</span>
              <button
                type="button"
                onClick={handleFillDemo}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FDF2F7] border border-[#FBCFE8] text-[#E91E78] text-xs font-bold cursor-pointer hover:bg-[#FCE7F3] transition-colors"
              >
                <Sparkles size={12} /> Démo 1-Clic
              </button>
            </div>

            <h1 className="auth-title" style={{ marginTop: '0.25rem', marginBottom: '0.35rem' }}>
              Connexion
            </h1>
            <p className="auth-subtitle" style={{ marginBottom: '1.75rem' }}>
              Accédez à la console de gestion de votre salle de sport.
            </p>

            {error && (
              <div className="mb-5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] px-4 py-3 text-[#B91C1C] text-sm font-medium flex items-center gap-2.5">
                <AlertCircle size={16} className="shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div className="flex flex-col gap-5 mb-6">
                <div className="form-group">
                  <label className="form-label" htmlFor="email">Adresse email professionnelle</label>
                  <div className="input-wrapper">
                    <span className="input-icon-left"><Mail size={16} /></span>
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

                <div className="form-group">
                  <div className="flex items-center justify-between">
                    <label className="form-label" htmlFor="password">Mot de passe</label>
                    <Link href="/reset-password" className="text-xs font-bold text-[#E91E78] hover:underline">
                      Mot de passe oublié ?
                    </Link>
                  </div>
                  <div className="input-wrapper">
                    <span className="input-icon-left"><Lock size={16} /></span>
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

              <button
                type="submit"
                disabled={loading}
                className="btn-legit-primary w-full py-3.5 text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {loading ? 'Vérification des accès…' : <>Se connecter <ArrowRight size={16} /></>}
              </button>

              <div className="mt-6 pt-5 border-t border-[#E4E9EC] text-center text-sm text-[#4B5E64]">
                Pas encore de compte ?{' '}
                <Link href="/register" className="text-[#E91E78] font-bold hover:underline">
                  Créer un club gratuitement
                </Link>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
