import { useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { motion, Variants } from 'framer-motion';
import {
  Dumbbell,
  Users,
  Calendar,
  ShieldCheck,
  BarChart3,
  ArrowRight,
  Zap,
  Star,
  QrCode,
  CreditCard,
  Building2,
  TrendingUp,
  Check,
  Play,
  Smartphone,
  MessageSquare,
  Banknote,
  WifiOff,
} from 'lucide-react';

const fadeIn: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
};

const stagger: Variants = {
  visible: { transition: { staggerChildren: 0.08 } },
};

const FEATURES = [
  {
    icon: Smartphone,
    badge: 'Orange Money • Wave • Moov',
    title: 'Paiements Mobile Money & Espèces',
    desc: 'Acceptez instantanément les cotisations par Orange Money, Wave, Moov Africa et espèces au guichet avec reçus automatiques.',
  },
  {
    icon: Building2,
    badge: 'Bamako & Régions',
    title: 'Gestion Multi-Clubs',
    desc: 'Supervisez l’ensemble de vos salles (ACI 2000, Badalabougou, Hippodrome, Sikasso...) depuis un tableau de bord unique.',
  },
  {
    icon: Users,
    badge: 'CRM Adhérents',
    title: 'Fichier Membres CRM',
    desc: 'Gérez les fiches d’adhérents, pièces d’identité, forfaits mensuels et dates d’échéance sans risque de perte.',
  },
  {
    icon: Calendar,
    badge: 'Temps Réel',
    title: 'Planning & Réservations',
    desc: 'Planifiez vos séances de Fitness, Cardio, Musculation et Danse avec réservations instantanées sur smartphone.',
  },
  {
    icon: QrCode,
    badge: 'Pass Numérique',
    title: 'Pointage QR Code & Hors-Ligne',
    desc: 'Contrôlez les accès à l’entrée en scannant le QR code du membre. Fonctionne même en cas de coupure Internet temporaire.',
  },
  {
    icon: MessageSquare,
    badge: 'WhatsApp & SMS',
    title: 'Relances WhatsApp & SMS',
    desc: 'Envoyez des rappels d’échéance de cotisation directement sur WhatsApp et par SMS pour éliminer les retards de paiement.',
  },
];

const FAQS = [
  {
    q: 'Comment les membres paient-ils leur abonnement au Mali ?',
    a: 'Gyme SAAS prend en charge les habitudes de paiement locales : Orange Money Mali, Wave Mali, Moov Africa, mais aussi les règlements en espèces à l’accueil avec génération instantanée de reçu WhatsApp/SMS, ainsi que les cartes Visa/Mastercard.',
  },
  {
    q: 'Que se passe-t-il en cas de coupure de connexion Internet ?',
    a: 'L’application intègre un mode hors-ligne pour le contrôle d’accès et le pointage QR Code. Vous pouvez continuer à vérifier les membres à l’entrée ; les données se synchronisent automatiquement dès le rétablissement de la connexion.',
  },
  {
    q: 'Puis-je gérer plusieurs salles à Bamako ou dans les régions ?',
    a: 'Oui ! Notre système multi-tenant permet de gérer un club unique ou un réseau de salles (ex : ACI 2000, Hamdallaye, Ségou, Sikasso) avec des accès séparés pour les gérants de chaque salle et une vue globale pour le propriétaire.',
  },
  {
    q: 'Comment relancer les adhérents en fin d’abonnement ?',
    a: 'Fini les appels manuels fastidieux : le système envoie automatiquement des notifications par WhatsApp et SMS 3 jours avant la fin de l’abonnement avec le lien ou numéro de paiement Orange Money / Wave.',
  },
  {
    q: 'Proposez-vous un accompagnement pour installer le logiciel ?',
    a: 'Oui, notre équipe locale vous accompagne pour la saisie de vos membres actuels et la formation de votre personnel à l’accueil à Bamako ou à distance.',
  },
];

export default function Home() {
  const [annualBilling, setAnnualBilling] = useState(false);
  const [memberCount, setMemberCount] = useState(250);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Calculateur ROI dynamique en Francs CFA (FCFA)
  // 1 adhésion moyenne ~ 25 000 FCFA
  const revenueGainedPerMonth = Math.round(memberCount * 0.12 * 25000); // Récupération impayés & relances
  const hoursSavedPerMonth = Math.round(memberCount * 0.08 + 15);

  return (
    <>
      <Head>
        <title>Gyme SAAS — Le logiciel de gestion pour clubs de sport au Mali</title>
        <meta
          name="description"
          content="Le logiciel tout-en-un conçu pour les salles de sport et complexes de fitness au Mali. Paiements Orange Money, Wave, suivi des adhérents, QR Code et relances WhatsApp."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <div style={{ minHeight: '100vh', background: '#090d16', color: '#f8fafc', overflowX: 'hidden' }} className="bg-glow-radial">
        
        {/* Top Localized Announcement Bar */}
        <div style={{
          background: 'linear-gradient(90deg, rgba(245, 158, 11, 0.2), rgba(16, 185, 129, 0.25), rgba(79, 70, 229, 0.2))',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          padding: '0.6rem 1rem',
          textAlign: 'center',
          fontSize: '0.825rem',
          fontWeight: 600,
          color: '#e2e8f0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.5rem',
          flexWrap: 'wrap'
        }}>
          <span style={{ fontSize: '1rem' }}>🇲🇱</span>
          <span className="live-pill" style={{ padding: '0.15rem 0.5rem', fontSize: '0.725rem', background: 'rgba(245, 158, 11, 0.15)', color: '#fbbf24', borderColor: 'rgba(245, 158, 11, 0.3)' }}>
            ÉDITION MALI & UEMOA
          </span>
          <span>Intégration directe Orange Money, Wave, Moov Money et pointage QR Code sans contact.</span>
        </div>

        {/* ── Navbar ──────────────────────────────────────────────────────── */}
        <nav style={{
          position: 'sticky', top: 0, zIndex: 100,
          background: 'rgba(9, 13, 22, 0.88)', backdropFilter: 'blur(20px)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          padding: '0 2rem', height: '76px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          {/* Brand Logo */}
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', textDecoration: 'none' }}>
            <div style={{
              background: 'linear-gradient(135deg, #10b981, #f59e0b)',
              width: '42px', height: '42px', borderRadius: '12px',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#fff', boxShadow: '0 0 20px rgba(16, 185, 129, 0.4)'
            }}>
              <Dumbbell size={22} />
            </div>
            <div>
              <span style={{ fontSize: '1.45rem', fontWeight: 800, letterSpacing: '-0.03em', color: '#fff' }}>
                Gyme<span style={{ color: '#10b981' }}>.</span>
              </span>
              <span style={{
                marginLeft: '0.4rem', fontSize: '0.65rem', fontWeight: 700,
                padding: '2px 6px', borderRadius: '4px', background: 'rgba(16, 185, 129, 0.15)',
                color: '#34d399', border: '1px solid rgba(16, 185, 129, 0.3)', verticalAlign: 'middle'
              }}>
                MALI 🇲🇱
              </span>
            </div>
          </Link>

          {/* Nav links */}
          <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
            <a href="#features" style={{ color: '#94a3b8', fontSize: '0.925rem', fontWeight: 500, transition: 'color 0.2s' }}
               onMouseEnter={e => (e.currentTarget.style.color = '#fff')}
               onMouseLeave={e => (e.currentTarget.style.color = '#94a3b8')}>
              Fonctionnalités
            </a>
            <a href="#mobile-money" style={{ color: '#94a3b8', fontSize: '0.925rem', fontWeight: 500, transition: 'color 0.2s' }}
               onMouseEnter={e => (e.currentTarget.style.color = '#fff')}
               onMouseLeave={e => (e.currentTarget.style.color = '#94a3b8')}>
              Orange Money / Wave
            </a>
            <a href="#preview" style={{ color: '#94a3b8', fontSize: '0.925rem', fontWeight: 500, transition: 'color 0.2s' }}
               onMouseEnter={e => (e.currentTarget.style.color = '#fff')}
               onMouseLeave={e => (e.currentTarget.style.color = '#94a3b8')}>
              Aperçu Bamako
            </a>
            <a href="#roi" style={{ color: '#94a3b8', fontSize: '0.925rem', fontWeight: 500, transition: 'color 0.2s' }}
               onMouseEnter={e => (e.currentTarget.style.color = '#fff')}
               onMouseLeave={e => (e.currentTarget.style.color = '#94a3b8')}>
              Simulateur FCFA
            </a>
            <a href="#pricing" style={{ color: '#94a3b8', fontSize: '0.925rem', fontWeight: 500, transition: 'color 0.2s' }}
               onMouseEnter={e => (e.currentTarget.style.color = '#fff')}
               onMouseLeave={e => (e.currentTarget.style.color = '#94a3b8')}>
              Tarifs
            </a>
          </div>

          {/* Right Action buttons */}
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <Link href="/login" className="btn-secondary-glass" style={{
              padding: '0.65rem 1.25rem', borderRadius: '10px', fontSize: '0.925rem', textDecoration: 'none'
            }}>
              Espace Client
            </Link>
            <Link href="/register" className="btn-primary-glow" style={{
              padding: '0.65rem 1.4rem', borderRadius: '10px', fontSize: '0.925rem', textDecoration: 'none',
              display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              borderColor: 'rgba(52, 211, 153, 0.4)', boxShadow: '0 0 20px rgba(16, 185, 129, 0.4)'
            }}>
              Essai Gratuit <ArrowRight size={16} />
            </Link>
          </div>
        </nav>

        {/* ── Hero Section ─────────────────────────────────────────────────── */}
        <section style={{ padding: '5.5rem 2rem 4.5rem', textAlign: 'center', position: 'relative' }}>
          <div style={{ maxWidth: '960px', margin: '0 auto' }}>
            
            {/* Live Status Badge */}
            <motion.div initial="hidden" animate="visible" variants={fadeIn}>
              <div className="live-pill" style={{ marginBottom: '1.75rem', padding: '0.4rem 1.1rem', background: 'rgba(16, 185, 129, 0.1)', borderColor: 'rgba(16, 185, 129, 0.3)' }}>
                <span className="live-dot" /> Solution #1 pour les Salles de Sport et Fitness au Mali 🇲🇱
              </div>
            </motion.div>

            {/* Main Headline */}
            <motion.h1 initial="hidden" animate="visible" variants={fadeIn} transition={{ delay: 0.1 }} style={{
              fontSize: 'clamp(2.6rem, 6vw, 4.5rem)',
              fontWeight: 800,
              lineHeight: 1.12,
              letterSpacing: '-0.035em',
              marginBottom: '1.75rem',
            }}>
              Le logiciel tout-en-un pour <br />
              <span className="gradient-text-emerald">gérer votre salle de sport au Mali.</span>
            </motion.h1>

            {/* Subheading */}
            <motion.p initial="hidden" animate="visible" variants={fadeIn} transition={{ delay: 0.2 }} style={{
              fontSize: '1.25rem',
              color: '#94a3b8',
              maxWidth: '740px',
              margin: '0 auto 2.75rem',
              lineHeight: 1.65,
            }}>
              Fini les cahiers de pointage et les impayés. Gérez vos adhérents, encaissez par <strong>Orange Money</strong>, <strong>Wave</strong> et <strong>Espèces</strong>,
              et relancez automatiquement les cotisations par <strong>WhatsApp</strong>.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div initial="hidden" animate="visible" variants={fadeIn} transition={{ delay: 0.3 }} style={{
              display: 'flex', gap: '1.25rem', justifyContent: 'center', flexWrap: 'wrap', alignItems: 'center'
            }}>
              <Link href="/register" className="btn-primary-glow" style={{
                padding: '1rem 2.25rem', borderRadius: '12px', fontSize: '1.1rem',
                display: 'inline-flex', alignItems: 'center', gap: '0.6rem', textDecoration: 'none',
                background: 'linear-gradient(135deg, #10b981 0%, #047857 100%)',
                boxShadow: '0 0 25px rgba(16, 185, 129, 0.45)'
              }}>
                Démarrer mon essai gratuit (14 jours) <ArrowRight size={18} />
              </Link>

              <a href="#preview" className="btn-secondary-glass" style={{
                padding: '1rem 2rem', borderRadius: '12px', fontSize: '1.1rem',
                display: 'inline-flex', alignItems: 'center', gap: '0.6rem', textDecoration: 'none'
              }}>
                <Play size={16} fill="#f1f5f9" /> Voir la démo Bamako
              </a>
            </motion.div>

            {/* Mobile Money Integration Bar */}
            <motion.div id="mobile-money" initial="hidden" animate="visible" variants={fadeIn} transition={{ delay: 0.4 }} style={{
              marginTop: '4rem', padding: '1.5rem 2rem', borderRadius: '16px', background: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid rgba(255, 255, 255, 0.08)', display: 'flex', alignItems: 'center', justifyContent: 'space-around',
              flexWrap: 'wrap', gap: '1.5rem'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: '#ff7900', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 800, fontSize: '0.85rem' }}>
                  OM
                </div>
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontWeight: 700, color: '#fff', fontSize: '0.95rem' }}>Orange Money Mali</div>
                  <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Paiement USSD & Push</div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: '#1dc4ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 800, fontSize: '0.85rem' }}>
                  🌊
                </div>
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontWeight: 700, color: '#fff', fontSize: '0.95rem' }}>Wave Mali</div>
                  <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>0% frais de transfert</div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: '#005baa', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 800, fontSize: '0.85rem' }}>
                  MM
                </div>
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontWeight: 700, color: '#fff', fontSize: '0.95rem' }}>Moov Africa Malitel</div>
                  <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Moov Money direct</div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
                  <Banknote size={20} />
                </div>
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontWeight: 700, color: '#fff', fontSize: '0.95rem' }}>Espèces au Guichet</div>
                  <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Reçu SMS & WhatsApp</div>
                </div>
              </div>
            </motion.div>

          </div>

          {/* ── Dashboard Preview (Adapted for Bamako, Mali) ────────────────── */}
          <motion.div
            id="preview"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            style={{
              maxWidth: '1120px',
              margin: '4.5rem auto 0',
              borderRadius: '20px',
              overflow: 'hidden',
              boxShadow: '0 30px 100px -15px rgba(16, 185, 129, 0.3), 0 0 0 1px rgba(255, 255, 255, 0.12)',
            }}
            className="glass-panel"
          >
            {/* Window Topbar */}
            <div style={{
              background: 'rgba(15, 23, 42, 0.9)',
              padding: '0.85rem 1.5rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
            }}>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#ef4444' }} />
                <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#eab308' }} />
                <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#22c55e' }} />
                <span style={{ marginLeft: '1rem', color: '#64748b', fontSize: '0.825rem', fontFamily: 'monospace' }}>
                  https://app.gyme-saas.com/bamako/dashboard
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <span className="live-pill" style={{ fontSize: '0.75rem', padding: '0.2rem 0.6rem', color: '#34d399', background: 'rgba(16, 185, 129, 0.15)' }}>
                  <span className="live-dot" /> Club Bamako ACI 2000 (Actif)
                </span>
              </div>
            </div>

            {/* Dashboard Mockup Content with CFA Francs */}
            <div style={{ padding: '2rem', textAlign: 'left', background: 'rgba(10, 15, 26, 0.75)' }}>
              
              {/* 4 Real-time Metric Cards in FCFA */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
                
                <div className="glass-card" style={{ padding: '1.25rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#94a3b8', fontSize: '0.85rem', marginBottom: '0.5rem' }}>
                    <span>Chiffre d'Affaires du Mois</span>
                    <TrendingUp size={16} color="#34d399" />
                  </div>
                  <div style={{ fontSize: '1.85rem', fontWeight: 800, color: '#fff' }}>
                    12 450 000 <span style={{ fontSize: '1rem', color: '#34d399' }}>FCFA</span>
                  </div>
                  <div style={{ fontSize: '0.775rem', color: '#34d399', marginTop: '0.35rem', fontWeight: 600 }}>
                    +24% vs mois dernier (78% Orange Money)
                  </div>
                </div>

                <div className="glass-card" style={{ padding: '1.25rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#94a3b8', fontSize: '0.85rem', marginBottom: '0.5rem' }}>
                    <span>Adhérents Actifs</span>
                    <Users size={16} color="#38bdf8" />
                  </div>
                  <div style={{ fontSize: '1.85rem', fontWeight: 800, color: '#fff' }}>
                    485 <span style={{ fontSize: '0.9rem', color: '#94a3b8', fontWeight: 400 }}>membres</span>
                  </div>
                  <div style={{ fontSize: '0.775rem', color: '#38bdf8', marginTop: '0.35rem', fontWeight: 600 }}>
                    96.5% à jour de cotisation
                  </div>
                </div>

                <div className="glass-card" style={{ padding: '1.25rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#94a3b8', fontSize: '0.85rem', marginBottom: '0.5rem' }}>
                    <span>Passages Aujourd'hui (QR)</span>
                    <QrCode size={16} color="#f59e0b" />
                  </div>
                  <div style={{ fontSize: '1.85rem', fontWeight: 800, color: '#fff' }}>
                    184 <span style={{ fontSize: '0.9rem', color: '#94a3b8', fontWeight: 400 }}>entrées</span>
                  </div>
                  <div style={{ fontSize: '0.775rem', color: '#f59e0b', marginTop: '0.35rem', fontWeight: 600 }}>
                    Pic : 18h00 - 20h30 (Heure de descente)
                  </div>
                </div>

                <div className="glass-card" style={{ padding: '1.25rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#94a3b8', fontSize: '0.85rem', marginBottom: '0.5rem' }}>
                    <span>Relances WhatsApp Envoyées</span>
                    <MessageSquare size={16} color="#10b981" />
                  </div>
                  <div style={{ fontSize: '1.85rem', fontWeight: 800, color: '#fff' }}>
                    32 <span style={{ fontSize: '0.9rem', color: '#94a3b8', fontWeight: 400 }}>alertes</span>
                  </div>
                  <div style={{ fontSize: '0.775rem', color: '#10b981', marginTop: '0.35rem', fontWeight: 600 }}>
                    28 cotisations renouvelées en 24h
                  </div>
                </div>

              </div>

              {/* Split View : Classes & Real-time Check-ins with Malian Names */}
              <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1.3fr', gap: '1.5rem' }}>
                
                {/* Cours du jour à Bamako */}
                <div className="glass-card" style={{ padding: '1.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                    <div style={{ fontWeight: 700, fontSize: '1.05rem', color: '#fff', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Calendar size={18} color="#10b981" /> Planning des Séances (ACI 2000)
                    </div>
                    <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Aujourd'hui</span>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                    
                    <div style={{
                      padding: '0.85rem 1rem', borderRadius: '10px', background: 'rgba(255, 255, 255, 0.03)',
                      border: '1px solid rgba(255, 255, 255, 0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                    }}>
                      <div>
                        <div style={{ fontWeight: 600, color: '#fff', fontSize: '0.95rem' }}>Musculation & Force Athlétique</div>
                        <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '0.2rem' }}>17:30 - 18:30 • Coach Ousmane Traoré</div>
                      </div>
                      <span style={{
                        background: 'rgba(16, 185, 129, 0.15)', color: '#34d399', border: '1px solid rgba(16, 185, 129, 0.3)',
                        padding: '3px 8px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 700
                      }}>
                        20/20 COMPLET
                      </span>
                    </div>

                    <div style={{
                      padding: '0.85rem 1rem', borderRadius: '10px', background: 'rgba(255, 255, 255, 0.03)',
                      border: '1px solid rgba(255, 255, 255, 0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                    }}>
                      <div>
                        <div style={{ fontWeight: 600, color: '#fff', fontSize: '0.95rem' }}>Afro Fitness & Cardio Danse</div>
                        <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '0.2rem' }}>18:45 - 19:45 • Coach Aïssata Koné</div>
                      </div>
                      <span style={{
                        background: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8', border: '1px solid rgba(56, 189, 248, 0.3)',
                        padding: '3px 8px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 700
                      }}>
                        25/30 INSCRITS
                      </span>
                    </div>

                    <div style={{
                      padding: '0.85rem 1rem', borderRadius: '10px', background: 'rgba(255, 255, 255, 0.03)',
                      border: '1px solid rgba(255, 255, 255, 0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                    }}>
                      <div>
                        <div style={{ fontWeight: 600, color: '#fff', fontSize: '0.95rem' }}>CrossTraining & Boxe Conditioning</div>
                        <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '0.2rem' }}>20:00 - 21:00 • Coach Mamadou Diallo</div>
                      </div>
                      <span style={{
                        background: 'rgba(245, 158, 11, 0.15)', color: '#fbbf24', border: '1px solid rgba(245, 158, 11, 0.3)',
                        padding: '3px 8px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 700
                      }}>
                        16/18 INSCRITS
                      </span>
                    </div>

                  </div>
                </div>

                {/* Pointages récents au guichet avec Mobile Money */}
                <div className="glass-card" style={{ padding: '1.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                    <div style={{ fontWeight: 700, fontSize: '1.05rem', color: '#fff', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <QrCode size={18} color="#34d399" /> Entrées Récentes au Club
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                    
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', padding: '0.5rem 0' }}>
                      <div style={{
                        width: '38px', height: '38px', borderRadius: '50%', background: '#ff7900',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.85rem', color: '#fff'
                      }}>
                        MD
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600, color: '#fff', fontSize: '0.9rem' }}>Moussa Diarra</div>
                        <div style={{ fontSize: '0.775rem', color: '#94a3b8' }}>Abonnement PRO • Orange Money</div>
                      </div>
                      <span style={{ color: '#34d399', fontSize: '0.75rem', fontWeight: 700 }}>Pass Valide ✓</span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', padding: '0.5rem 0' }}>
                      <div style={{
                        width: '38px', height: '38px', borderRadius: '50%', background: '#1dc4ff',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.85rem', color: '#fff'
                      }}>
                        FC
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600, color: '#fff', fontSize: '0.9rem' }}>Fatoumata Coulibaly</div>
                        <div style={{ fontSize: '0.775rem', color: '#94a3b8' }}>Abonnement VIP • Wave Mali</div>
                      </div>
                      <span style={{ color: '#34d399', fontSize: '0.75rem', fontWeight: 700 }}>Pass Valide ✓</span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', padding: '0.5rem 0' }}>
                      <div style={{
                        width: '38px', height: '38px', borderRadius: '50%', background: '#10b981',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.85rem', color: '#fff'
                      }}>
                        IK
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600, color: '#fff', fontSize: '0.9rem' }}>Ibrahim Keita</div>
                        <div style={{ fontSize: '0.775rem', color: '#94a3b8' }}>Abonnement BASIC • Espèces au guichet</div>
                      </div>
                      <span style={{ color: '#34d399', fontSize: '0.75rem', fontWeight: 700 }}>Pass Valide ✓</span>
                    </div>

                  </div>
                </div>

              </div>

            </div>
          </motion.div>

        </section>

        {/* ── Features Section ────────────────────────────────────────────── */}
        <section id="features" style={{ padding: '7rem 2rem', maxWidth: '1240px', margin: '0 auto' }}>
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-50px' }} variants={fadeIn} style={{ textAlign: 'center', marginBottom: '4.5rem' }}>
            <span className="live-pill" style={{ marginBottom: '1rem', color: '#34d399', borderColor: 'rgba(52, 211, 153, 0.3)', background: 'rgba(16, 185, 129, 0.1)' }}>
              CONÇU POUR LE MALI & L'AFRIQUE DE L'OUEST
            </span>
            <h2 style={{ fontSize: 'clamp(2.25rem, 4vw, 3.25rem)', fontWeight: 800, letterSpacing: '-0.025em', marginTop: '0.5rem', color: '#fff' }}>
              Une technologie mondiale, taillée pour nos réalités.
            </h2>
            <p style={{ color: '#94a3b8', fontSize: '1.15rem', maxWidth: '680px', margin: '1rem auto 0', lineHeight: 1.6 }}>
              De la gestion des espèces aux prélèvements Orange Money et Wave, pilotez votre club sans aucune complication technique.
            </p>
          </motion.div>

          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} style={{
            display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '1.75rem'
          }}>
            {FEATURES.map((item, i) => (
              <motion.div key={i} variants={fadeIn} className="glass-card" style={{ padding: '2.25rem', textAlign: 'left' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                  <div style={{
                    width: '52px', height: '52px', borderRadius: '14px',
                    background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.2), rgba(245, 158, 11, 0.2))',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#34d399'
                  }}>
                    <item.icon size={26} strokeWidth={2.2} />
                  </div>
                  <span style={{
                    fontSize: '0.75rem', fontWeight: 700, padding: '4px 10px', borderRadius: '6px',
                    background: 'rgba(255, 255, 255, 0.05)', color: '#cbd5e1', border: '1px solid rgba(255, 255, 255, 0.08)'
                  }}>
                    {item.badge}
                  </span>
                </div>
                <h3 style={{ fontSize: '1.3rem', fontWeight: 700, color: '#fff', marginBottom: '0.75rem', letterSpacing: '-0.01em' }}>
                  {item.title}
                </h3>
                <p style={{ color: '#94a3b8', fontSize: '0.975rem', lineHeight: 1.65 }}>
                  {item.desc}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </section>

        {/* ── Interactive ROI Simulator Section (FCFA) ────────────────────── */}
        <section id="roi" style={{ padding: '6rem 2rem', background: 'rgba(15, 23, 42, 0.5)', borderTop: '1px solid rgba(255, 255, 255, 0.06)', borderBottom: '1px solid rgba(255, 255, 255, 0.06)' }}>
          <div style={{ maxWidth: '960px', margin: '0 auto', textAlign: 'center' }}>
            
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeIn}>
              <span className="live-pill" style={{ marginBottom: '1rem', color: '#fbbf24', borderColor: 'rgba(245, 158, 11, 0.3)', background: 'rgba(245, 158, 11, 0.1)' }}>
                SIMULATEUR DE RENTABILITÉ EN FCFA
              </span>
              <h2 style={{ fontSize: '2.5rem', fontWeight: 800, color: '#fff', marginBottom: '1rem' }}>
                Combien de FCFA allez-vous récupérer chaque mois ?
              </h2>
              <p style={{ color: '#94a3b8', fontSize: '1.1rem', marginBottom: '3.5rem' }}>
                Grâce aux relances automatiques WhatsApp et au blocage des accès aux membres non à jour.
              </p>
            </motion.div>

            <div className="glass-panel" style={{ padding: '3rem', borderRadius: '20px' }}>
              
              <div style={{ marginBottom: '3rem', textAlign: 'left' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <span style={{ fontSize: '1.1rem', fontWeight: 600, color: '#e2e8f0' }}>Nombre d'adhérents inscrits :</span>
                  <span style={{ fontSize: '1.85rem', fontWeight: 800, color: '#34d399' }}>{memberCount} membres</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="1500"
                  step="25"
                  value={memberCount}
                  onChange={e => setMemberCount(Number(e.target.value))}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b', fontSize: '0.8rem', marginTop: '0.5rem' }}>
                  <span>50 membres</span>
                  <span>300 membres</span>
                  <span>750 membres</span>
                  <span>1500+ membres</span>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', textAlign: 'center' }}>
                
                <div className="glass-card" style={{ padding: '1.75rem' }}>
                  <div style={{ fontSize: '0.9rem', color: '#94a3b8', marginBottom: '0.5rem' }}>Cotisations récupérées / mois</div>
                  <div style={{ fontSize: '2.25rem', fontWeight: 800, color: '#34d399' }}>
                    +{revenueGainedPerMonth.toLocaleString()} <span style={{ fontSize: '1rem' }}>FCFA</span>
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.25rem' }}>grâce au contrôle QR et relances WhatsApp</div>
                </div>

                <div className="glass-card" style={{ padding: '1.75rem' }}>
                  <div style={{ fontSize: '0.9rem', color: '#94a3b8', marginBottom: '0.5rem' }}>Temps d'accueil économisé</div>
                  <div style={{ fontSize: '2.25rem', fontWeight: 800, color: '#38bdf8' }}>
                    ~{hoursSavedPerMonth} heures
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.25rem' }}>de saisie et pointage manuel par mois</div>
                </div>

                <div className="glass-card" style={{ padding: '1.75rem' }}>
                  <div style={{ fontSize: '0.9rem', color: '#94a3b8', marginBottom: '0.5rem' }}>Retours sur investissement</div>
                  <div style={{ fontSize: '2.25rem', fontWeight: 800, color: '#fbbf24' }}>
                    x 15 ROI
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.25rem' }}>par rapport au coût de l'abonnement Gyme</div>
                </div>

              </div>

            </div>
          </div>
        </section>

        {/* ── Testimonials (Bamako, Mali) ─────────────────────────────────── */}
        <section style={{ padding: '7rem 2rem', maxWidth: '1240px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '4.5rem' }}>
            <span className="live-pill" style={{ marginBottom: '1rem', color: '#fbbf24', borderColor: 'rgba(245, 158, 11, 0.3)', background: 'rgba(245, 158, 11, 0.1)' }}>
              TÉMOIGNAGES DE GÉRANTS AU MALI
            </span>
            <h2 style={{ fontSize: '2.5rem', fontWeight: 800, color: '#fff', marginTop: '0.5rem' }}>
              Adopté par les clubs et studios de référence à Bamako.
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem' }}>
            
            <div className="glass-card" style={{ padding: '2rem', textAlign: 'left' }}>
              <div style={{ display: 'flex', color: '#fbbf24', marginBottom: '1.25rem' }}>
                {[...Array(5)].map((_, i) => <Star key={i} size={16} fill="#fbbf24" />)}
              </div>
              <p style={{ color: '#cbd5e1', fontSize: '1rem', lineHeight: 1.7, marginBottom: '1.5rem' }}>
                « Avant Gyme SAAS, au moins 25% des membres continuaient à s’entraîner avec des cotisations en retard. Aujourd'hui, avec le scan QR à l’accueil et Orange Money, nos recettes ont grimpé immédiatement. »
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ width: '44px', height: '44px', borderRadius: '50%', background: '#ff7900', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>
                  OT
                </div>
                <div>
                  <div style={{ fontWeight: 700, color: '#fff' }}>Oumar Traoré</div>
                  <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Gérant @ Fitness Club ACI 2000 (Bamako)</div>
                </div>
              </div>
            </div>

            <div className="glass-card" style={{ padding: '2rem', textAlign: 'left' }}>
              <div style={{ display: 'flex', color: '#fbbf24', marginBottom: '1.25rem' }}>
                {[...Array(5)].map((_, i) => <Star key={i} size={16} fill="#fbbf24" />)}
              </div>
              <p style={{ color: '#cbd5e1', fontSize: '1rem', lineHeight: 1.7, marginBottom: '1.5rem' }}>
                « Le rappel WhatsApp automatique 3 jours avant la fin de l’abonnement est magique. Les membres nous envoient directement leur transfert Wave sans qu’on ait à les courir après ! »
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ width: '44px', height: '44px', borderRadius: '50%', background: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>
                  AD
                </div>
                <div>
                  <div style={{ fontWeight: 700, color: '#fff' }}>Aminata Diakité</div>
                  <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Fondatrice @ Ladies Gym & Spa (Badalabougou)</div>
                </div>
              </div>
            </div>

            <div className="glass-card" style={{ padding: '2rem', textAlign: 'left' }}>
              <div style={{ display: 'flex', color: '#fbbf24', marginBottom: '1.25rem' }}>
                {[...Array(5)].map((_, i) => <Star key={i} size={16} fill="#fbbf24" />)}
              </div>
              <p style={{ color: '#cbd5e1', fontSize: '1rem', lineHeight: 1.7, marginBottom: '1.5rem' }}>
                « Nous avons deux salles (Hamdallaye et Sotuba). La gestion multi-clubs me permet de voir en direct depuis mon téléphone les recettes journalières et le nombre de passages. »
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ width: '44px', height: '44px', borderRadius: '50%', background: '#3b82f6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>
                  SC
                </div>
                <div>
                  <div style={{ fontWeight: 700, color: '#fff' }}>Sekou Coulibaly</div>
                  <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Propriétaire @ Mandé Cross Gym Bamako</div>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* ── Pricing Section in Francs CFA ───────────────────────────────── */}
        <section id="pricing" style={{ padding: '7rem 2rem', background: 'rgba(15, 23, 42, 0.6)', borderTop: '1px solid rgba(255, 255, 255, 0.08)' }}>
          <div style={{ maxWidth: '1240px', margin: '0 auto', textAlign: 'center' }}>
            
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeIn}>
              <span className="live-pill" style={{ marginBottom: '1rem', color: '#34d399', borderColor: 'rgba(16, 185, 129, 0.3)', background: 'rgba(16, 185, 129, 0.1)' }}>
                TARIFS TRANSPARENTS EN FRANCS CFA (FCFA)
              </span>
              <h2 style={{ fontSize: '2.5rem', fontWeight: 800, color: '#fff', marginBottom: '1rem' }}>
                Un investissement minime pour votre club, des gains immédiats.
              </h2>
              <p style={{ color: '#94a3b8', fontSize: '1.1rem', marginBottom: '2.5rem' }}>
                Payable par Orange Money, Wave ou Virement. 14 jours d’essai sans engagement.
              </p>

              {/* Annual/Monthly Toggle */}
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '1rem', background: 'rgba(30, 41, 59, 0.7)', padding: '6px 12px', borderRadius: '99px', marginBottom: '4rem', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
                <span style={{ fontSize: '0.9rem', color: !annualBilling ? '#fff' : '#94a3b8', fontWeight: 600 }}>Paiement Mensuel</span>
                <button
                  onClick={() => setAnnualBilling(b => !b)}
                  style={{
                    width: '48px', height: '26px', borderRadius: '99px', background: annualBilling ? '#10b981' : '#475569',
                    position: 'relative', border: 'none', cursor: 'pointer', transition: 'background 0.25s'
                  }}
                  aria-label="Basculer facturation annuelle"
                >
                  <div style={{
                    width: '20px', height: '20px', borderRadius: '50%', background: '#fff',
                    position: 'absolute', top: '3px', left: annualBilling ? '25px' : '3px', transition: 'left 0.25s'
                  }} />
                </button>
                <span style={{ fontSize: '0.9rem', color: annualBilling ? '#fff' : '#94a3b8', fontWeight: 600 }}>
                  Paiement Annuel <span style={{ background: '#10b981', color: '#fff', fontSize: '0.725rem', padding: '2px 8px', borderRadius: '99px', marginLeft: '0.25rem' }}>2 mois offerts</span>
                </span>
              </div>
            </motion.div>

            {/* Pricing Cards Grid in FCFA */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem', alignItems: 'stretch' }}>
              
              {/* Formule BASIC */}
              <div className="glass-card" style={{ padding: '3rem 2.25rem', textAlign: 'left', display: 'flex', flexDirection: 'column' }}>
                <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#fff', marginBottom: '0.5rem' }}>Formule BASIC</h3>
                <p style={{ color: '#94a3b8', fontSize: '0.925rem', minHeight: '44px', marginBottom: '1.5rem' }}>
                  Pour les salles de quartier, coachs privés et studios indépendants.
                </p>
                <div style={{ fontSize: '2.5rem', fontWeight: 800, color: '#fff', marginBottom: '2rem' }}>
                  {annualBilling ? '15 000' : '19 000'} <span style={{ fontSize: '1rem', color: '#94a3b8', fontWeight: 500 }}>FCFA /mois</span>
                </div>
                <Link href="/register" className="btn-secondary-glass" style={{
                  display: 'block', textAlign: 'center', padding: '0.85rem', borderRadius: '10px',
                  fontWeight: 600, textDecoration: 'none', marginBottom: '2.5rem'
                }}>
                  Démarrer l'essai gratuit 14j
                </Link>
                <div style={{ flex: 1 }}>
                  <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <li style={{ display: 'flex', gap: '0.75rem', color: '#cbd5e1', fontSize: '0.925rem' }}><Check size={18} color="#34d399" /> Jusqu'à 150 membres actifs</li>
                    <li style={{ display: 'flex', gap: '0.75rem', color: '#cbd5e1', fontSize: '0.925rem' }}><Check size={18} color="#34d399" /> Pointage QR Code mobile</li>
                    <li style={{ display: 'flex', gap: '0.75rem', color: '#cbd5e1', fontSize: '0.925rem' }}><Check size={18} color="#34d399" /> Gestion des paiements Espèces & Mobile</li>
                    <li style={{ display: 'flex', gap: '0.75rem', color: '#cbd5e1', fontSize: '0.925rem' }}><Check size={18} color="#34d399" /> Support WhatsApp 7j/7</li>
                  </ul>
                </div>
              </div>

              {/* Formule PREMIUM (Recommandé) */}
              <div className="glass-card" style={{
                padding: '3rem 2.25rem', textAlign: 'left', display: 'flex', flexDirection: 'column',
                position: 'relative', borderColor: '#10b981', boxShadow: '0 0 45px rgba(16, 185, 129, 0.25)'
              }}>
                <div style={{
                  position: 'absolute', top: '-14px', left: '50%', transform: 'translateX(-50%)',
                  background: 'linear-gradient(135deg, #10b981, #059669)', color: '#fff', fontSize: '0.75rem',
                  fontWeight: 800, padding: '5px 14px', borderRadius: '99px', textTransform: 'uppercase', letterSpacing: '0.05em',
                  boxShadow: '0 4px 12px rgba(16, 185, 129, 0.4)'
                }}>
                  ⭐ Le Plus Populaire au Mali
                </div>
                <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#fff', marginBottom: '0.5rem' }}>Formule PREMIUM</h3>
                <p style={{ color: '#94a3b8', fontSize: '0.925rem', minHeight: '44px', marginBottom: '1.5rem' }}>
                  La solution complète pour les salles de fitness et box CrossFit bien établies.
                </p>
                <div style={{ fontSize: '2.5rem', fontWeight: 800, color: '#fff', marginBottom: '2rem' }}>
                  {annualBilling ? '32 000' : '39 000'} <span style={{ fontSize: '1rem', color: '#94a3b8', fontWeight: 500 }}>FCFA /mois</span>
                </div>
                <Link href="/register" className="btn-primary-glow" style={{
                  display: 'block', textAlign: 'center', padding: '0.85rem', borderRadius: '10px',
                  fontWeight: 600, textDecoration: 'none', marginBottom: '2.5rem',
                  background: 'linear-gradient(135deg, #10b981 0%, #047857 100%)'
                }}>
                  Essayer PREMIUM 14 jours
                </Link>
                <div style={{ flex: 1 }}>
                  <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <li style={{ display: 'flex', gap: '0.75rem', color: '#fff', fontWeight: 600, fontSize: '0.925rem' }}><Check size={18} color="#34d399" /> Membres actifs illimités</li>
                    <li style={{ display: 'flex', gap: '0.75rem', color: '#fff', fontWeight: 600, fontSize: '0.925rem' }}><Check size={18} color="#34d399" /> Relances automatiques WhatsApp & SMS</li>
                    <li style={{ display: 'flex', gap: '0.75rem', color: '#fff', fontWeight: 600, fontSize: '0.925rem' }}><Check size={18} color="#34d399" /> Encaissements Orange Money & Wave direct</li>
                    <li style={{ display: 'flex', gap: '0.75rem', color: '#cbd5e1', fontSize: '0.925rem' }}><Check size={18} color="#34d399" /> Mode Hors-Ligne en cas de coupure réseau</li>
                    <li style={{ display: 'flex', gap: '0.75rem', color: '#cbd5e1', fontSize: '0.925rem' }}><Check size={18} color="#34d399" /> Statistiques de fréquentation et recettes</li>
                  </ul>
                </div>
              </div>

              {/* Formule VIP / Chaînes & Multi-Salles */}
              <div className="glass-card" style={{ padding: '3rem 2.25rem', textAlign: 'left', display: 'flex', flexDirection: 'column' }}>
                <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#fff', marginBottom: '0.5rem' }}>Formule VIP</h3>
                <p style={{ color: '#94a3b8', fontSize: '0.925rem', minHeight: '44px', marginBottom: '1.5rem' }}>
                  Pour les franchises, hôtels haut de gamme et réseaux multi-sites à Bamako.
                </p>
                <div style={{ fontSize: '2.5rem', fontWeight: 800, color: '#fff', marginBottom: '2rem' }}>
                  {annualBilling ? '59 000' : '69 000'} <span style={{ fontSize: '1rem', color: '#94a3b8', fontWeight: 500 }}>FCFA /mois</span>
                </div>
                <Link href="/register" className="btn-secondary-glass" style={{
                  display: 'block', textAlign: 'center', padding: '0.85rem', borderRadius: '10px',
                  fontWeight: 600, textDecoration: 'none', marginBottom: '2.5rem'
                }}>
                  Contacter notre équipe locale
                </Link>
                <div style={{ flex: 1 }}>
                  <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <li style={{ display: 'flex', gap: '0.75rem', color: '#cbd5e1', fontSize: '0.925rem' }}><Check size={18} color="#f59e0b" /> Salles et clubs illimités</li>
                    <li style={{ display: 'flex', gap: '0.75rem', color: '#cbd5e1', fontSize: '0.925rem' }}><Check size={18} color="#f59e0b" /> Migration sur mesure de vos registres</li>
                    <li style={{ display: 'flex', gap: '0.75rem', color: '#cbd5e1', fontSize: '0.925rem' }}><Check size={18} color="#f59e0b" /> Formation de vos équipes sur place à Bamako</li>
                    <li style={{ display: 'flex', gap: '0.75rem', color: '#cbd5e1', fontSize: '0.925rem' }}><Check size={18} color="#f59e0b" /> Support prioritaire téléphonique direct</li>
                  </ul>
                </div>
              </div>

            </div>

          </div>
        </section>

        {/* ── FAQ Section ─────────────────────────────────────────────────── */}
        <section id="faq" style={{ padding: '7rem 2rem', maxWidth: '840px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
            <span className="live-pill" style={{ marginBottom: '1rem', color: '#38bdf8', borderColor: 'rgba(56, 189, 248, 0.3)', background: 'rgba(56, 189, 248, 0.1)' }}>
              QUESTIONS FRÉQUENTES AU MALI
            </span>
            <h2 style={{ fontSize: '2.5rem', fontWeight: 800, color: '#fff', marginTop: '0.5rem' }}>
              Tout ce que vous devez savoir.
            </h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  className="glass-card"
                  style={{
                    padding: '1.5rem',
                    cursor: 'pointer',
                    borderColor: isOpen ? 'rgba(16, 185, 129, 0.4)' : 'rgba(255, 255, 255, 0.08)',
                  }}
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#fff' }}>
                      {faq.q}
                    </h3>
                    <span style={{ fontSize: '1.25rem', color: '#34d399', fontWeight: 600 }}>
                      {isOpen ? '−' : '+'}
                    </span>
                  </div>
                  {isOpen && (
                    <p style={{ marginTop: '1rem', color: '#94a3b8', lineHeight: 1.65, fontSize: '0.95rem' }}>
                      {faq.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* ── Final CTA Banner ────────────────────────────────────────────── */}
        <section style={{
          padding: '6rem 2rem',
          margin: '0 2rem 4rem',
          borderRadius: '24px',
          background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.25) 0%, rgba(245, 158, 11, 0.15) 100%)',
          border: '1px solid rgba(255, 255, 255, 0.15)',
          textAlign: 'center',
          boxShadow: '0 30px 60px -15px rgba(0, 0, 0, 0.5)'
        }}>
          <div style={{ maxWidth: '720px', margin: '0 auto' }}>
            <span className="live-pill" style={{ marginBottom: '1.25rem', background: 'rgba(16, 185, 129, 0.15)', color: '#34d399' }}>
              <span className="live-dot" /> Démarrage Immédiat au Mali 🇲🇱
            </span>
            <h2 style={{ fontSize: 'clamp(2.25rem, 4.5vw, 3.25rem)', fontWeight: 800, color: '#fff', marginBottom: '1.25rem', letterSpacing: '-0.025em' }}>
              Modernisez la gestion de votre salle dès aujourd'hui.
            </h2>
            <p style={{ color: '#cbd5e1', fontSize: '1.15rem', marginBottom: '2.5rem', lineHeight: 1.6 }}>
              Créez votre club en moins de 10 minutes. Pas de carte bancaire exigée. Paiement Orange Money et Wave acceptés.
            </p>
            <Link href="/register" className="btn-primary-glow" style={{
              padding: '1.1rem 2.75rem', borderRadius: '12px', fontSize: '1.15rem', textDecoration: 'none',
              display: 'inline-flex', alignItems: 'center', gap: '0.6rem',
              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
            }}>
              Démarrer mon essai gratuit (14 jours) <ArrowRight size={20} />
            </Link>
          </div>
        </section>

        {/* ── Footer ──────────────────────────────────────────────────────── */}
        <footer style={{
          borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          background: '#060910',
          padding: '4rem 2rem 2.5rem',
        }}>
          <div style={{
            maxWidth: '1240px', margin: '0 auto', display: 'flex', justifyContent: 'space-between',
            alignItems: 'center', flexWrap: 'wrap', gap: '2rem'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{
                background: 'linear-gradient(135deg, #10b981, #f59e0b)',
                width: '32px', height: '32px', borderRadius: '8px',
                display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff'
              }}>
                <Dumbbell size={18} />
              </div>
              <span style={{ fontSize: '1.2rem', fontWeight: 800, color: '#fff' }}>
                Gyme<span style={{ color: '#10b981' }}>.</span>
              </span>
              <span style={{ fontSize: '0.8rem', color: '#94a3b8', marginLeft: '0.5rem' }}>
                Édition Mali 🇲🇱
              </span>
            </div>

            <div style={{ display: 'flex', gap: '2rem', fontSize: '0.875rem', color: '#94a3b8' }}>
              <Link href="/login" style={{ color: '#cbd5e1', textDecoration: 'none' }}>Connexion</Link>
              <Link href="/register" style={{ color: '#cbd5e1', textDecoration: 'none' }}>Inscription</Link>
              <Link href="/legal" style={{ color: '#cbd5e1', textDecoration: 'none' }}>Mentions légales & Confidentialité</Link>
            </div>

            <div style={{ fontSize: '0.825rem', color: '#64748b' }}>
              © {new Date().getFullYear()} Gyme SAAS Mali. Développé pour les professionnels du fitness en Afrique de l'Ouest.
            </div>
          </div>
        </footer>

      </div>
    </>
  );
}
