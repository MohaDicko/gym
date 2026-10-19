import Head from 'next/head';
import Link from 'next/link';
import { motion, Variants } from 'framer-motion';
import { Dumbbell, Users, CalendarDays, CalendarCheck, ShieldCheck, BarChart3, Check, ArrowRight } from 'lucide-react';

const FEATURES = [
  { icon: Dumbbell, title: 'Gestion Multi-Clubs', desc: 'Pilotez l\'ensemble de vos franchises depuis une interface centralisée unique.' },
  { icon: Users, title: 'Fichier Membres CRM', desc: 'Centralisez les abonnements, prélèvements et passages de vos adhérents.' },
  { icon: CalendarDays, title: 'Planning & Réservations', desc: 'Offrez un calendrier interactif à vos membres pour réserver leurs cours.' },
  { icon: BarChart3, title: 'Statistiques & KPI', desc: 'Analysez votre chiffre d\'affaires, le taux de rétention et la fréquentation.' },
  { icon: CalendarCheck, title: 'Pointage QR Code', desc: 'Contrôlez les accès à votre club via le scan de QR Code sur mobile.' },
  { icon: ShieldCheck, title: 'Sécurité & RGPD', desc: 'Données hébergées en Europe, cryptées et 100% conformes au RGPD.' },
];

const fadeIn: Variants = {
  hidden: { opacity: 0, y: 15 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } }
};

const stagger: Variants = {
  visible: { transition: { staggerChildren: 0.1 } }
};

export default function Home() {
  return (
    <>
      <Head>
        <title>Gyme SAAS — Le logiciel de gestion pour clubs de sport</title>
        <meta name="description" content="Solution logicielle tout-en-un pour gérer votre salle de sport, vos membres, les réservations et la facturation." />
      </Head>

      <div style={{ minHeight: '100vh', background: '#f9fafb', color: '#111827', fontFamily: 'Outfit, sans-serif', overflowX: 'hidden' }}>
        
        {/* Navbar */}
        <nav style={{
          position: 'sticky', top: 0, zIndex: 50,
          background: 'rgba(255, 255, 255, 0.95)', backdropFilter: 'blur(10px)',
          borderBottom: '1px solid #e5e7eb',
          padding: '0 2rem', height: '70px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <div style={{ fontWeight: 800, fontSize: '1.4rem', color: '#111827', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{ background: '#2563eb', padding: '0.4rem', borderRadius: '8px', color: '#fff' }}>
              <Dumbbell size={20} />
            </div>
            Gyme SAAS
          </div>
          <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
            <Link href="/login" style={{ color: '#4b5563', textDecoration: 'none', fontWeight: 600, fontSize: '0.95rem' }}>
              Espace Client
            </Link>
            <Link href="/register" style={{ 
              background: '#2563eb', color: '#fff', border: 'none', padding: '0.6rem 1.2rem', 
              borderRadius: '6px', fontWeight: 600, fontSize: '0.95rem', textDecoration: 'none',
              boxShadow: '0 4px 6px -1px rgba(37, 99, 235, 0.1), 0 2px 4px -1px rgba(37, 99, 235, 0.06)'
            }}>
              Essai Gratuit
            </Link>
          </div>
        </nav>

        {/* Hero Section */}
        <section style={{
          padding: '6rem 2rem 4rem', textAlign: 'center', position: 'relative',
          background: '#ffffff', borderBottom: '1px solid #e5e7eb'
        }}>
          <div style={{ position: 'relative', maxWidth: '800px', margin: '0 auto' }}>
            
            <motion.h1 initial="hidden" animate="visible" variants={fadeIn} style={{
              fontSize: 'clamp(2.5rem, 6vw, 4rem)', fontWeight: 800, lineHeight: 1.15, color: '#111827', marginBottom: '1.5rem', letterSpacing: '-0.02em'
            }}>
              Le logiciel tout-en-un pour <br/>
              <span style={{ color: '#2563eb' }}>les professionnels du fitness.</span>
            </motion.h1>

            <motion.p initial="hidden" animate="visible" variants={fadeIn} transition={{ delay: 0.1 }} style={{
              fontSize: '1.2rem', color: '#4b5563', maxWidth: '600px', margin: '0 auto 2.5rem', lineHeight: 1.6,
            }}>
              Simplifiez la gestion de votre club. Centralisez vos adhérents, automatisez vos prélèvements et gagnez du temps au quotidien.
            </motion.p>

            <motion.div initial="hidden" animate="visible" variants={fadeIn} transition={{ delay: 0.2 }} style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link href="/register" style={{
                background: '#2563eb', color: '#fff', padding: '0.8rem 2rem', borderRadius: '6px',
                fontSize: '1.05rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem', textDecoration: 'none',
                boxShadow: '0 4px 6px -1px rgba(37, 99, 235, 0.2)'
              }}>
                Créer mon compte <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link href="#features" style={{
                background: '#f3f4f6', color: '#374151', padding: '0.8rem 2rem', borderRadius: '6px',
                fontSize: '1.05rem', fontWeight: 600, textDecoration: 'none', border: '1px solid #e5e7eb'
              }}>
                Découvrir l'outil
              </Link>
            </motion.div>
            <p style={{ marginTop: '1rem', fontSize: '0.85rem', color: '#6b7280' }}>Aucune carte de crédit requise. Essai de 14 jours.</p>
          </div>

          {/* Clean Dashboard CSS Representation */}
          <motion.div 
            initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.6 }}
            style={{ 
              maxWidth: '900px', margin: '4rem auto 0', position: 'relative',
              borderRadius: '12px', background: '#fff', border: '1px solid #e5e7eb',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
              overflow: 'hidden', display: 'flex', height: '400px', textAlign: 'left'
            }}
          >
            {/* Sidebar */}
            <div style={{ width: '220px', background: '#f8fafc', borderRight: '1px solid #e5e7eb', padding: '1.5rem' }}>
              <div style={{ height: '24px', width: '120px', background: '#e2e8f0', borderRadius: '4px', marginBottom: '2rem' }}></div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ height: '16px', width: '100%', background: '#2563eb', borderRadius: '4px', opacity: 0.1 }}></div>
                <div style={{ height: '16px', width: '80%', background: '#e2e8f0', borderRadius: '4px' }}></div>
                <div style={{ height: '16px', width: '90%', background: '#e2e8f0', borderRadius: '4px' }}></div>
                <div style={{ height: '16px', width: '75%', background: '#e2e8f0', borderRadius: '4px' }}></div>
              </div>
            </div>
            {/* Main Content */}
            <div style={{ flex: 1, padding: '2rem', background: '#ffffff' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
                <div style={{ height: '24px', width: '200px', background: '#cbd5e1', borderRadius: '4px' }}></div>
                <div style={{ height: '32px', width: '100px', background: '#2563eb', borderRadius: '6px' }}></div>
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
                <div style={{ flex: 1, height: '100px', background: '#f8fafc', border: '1px solid #e5e7eb', borderRadius: '8px' }}></div>
                <div style={{ flex: 1, height: '100px', background: '#f8fafc', border: '1px solid #e5e7eb', borderRadius: '8px' }}></div>
                <div style={{ flex: 1, height: '100px', background: '#f8fafc', border: '1px solid #e5e7eb', borderRadius: '8px' }}></div>
              </div>
              <div style={{ height: '180px', width: '100%', background: '#f8fafc', border: '1px solid #e5e7eb', borderRadius: '8px' }}></div>
            </div>
          </motion.div>
        </section>

        {/* Features Section */}
        <section id="features" style={{ padding: '6rem 2rem', maxWidth: '1280px', margin: '0 auto' }}>
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-50px" }} variants={fadeIn}>
            <p style={{ textAlign: 'center', marginBottom: '0.5rem', color: '#2563eb', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', fontSize: '0.85rem' }}>
              Fonctionnalités Clés
            </p>
            <h2 style={{ fontSize: '2.25rem', fontWeight: 800, textAlign: 'center', color: '#111827', marginBottom: '4rem' }}>
              Tout ce dont vous avez besoin pour opérer.
            </h2>
          </motion.div>

          <motion.div className="grid-3" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            {FEATURES.map((f, i) => (
              <motion.div key={i} variants={fadeIn} style={{ 
                padding: '2rem', background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px',
                boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)', textAlign: 'left'
              }}>
                <div style={{
                  width: '3rem', height: '3rem', borderRadius: '8px', background: '#eff6ff',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem', color: '#2563eb'
                }}>
                  <f.icon size={24} strokeWidth={2} aria-hidden="true" />
                </div>
                <h3 style={{ fontWeight: 700, color: '#111827', marginBottom: '0.5rem', fontSize: '1.1rem' }}>
                  {f.title}
                </h3>
                <p style={{ fontSize: '0.95rem', color: '#4b5563', lineHeight: 1.5 }}>
                  {f.desc}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </section>

        {/* Pricing Section */}
        <section style={{ padding: '6rem 2rem', background: '#ffffff', borderTop: '1px solid #e5e7eb' }}>
          <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeIn}>
              <p style={{ textAlign: 'center', marginBottom: '0.5rem', color: '#2563eb', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', fontSize: '0.85rem' }}>
                Tarification Transparente
              </p>
              <h2 style={{ fontSize: '2.25rem', fontWeight: 800, textAlign: 'center', color: '#111827', marginBottom: '4rem' }}>
                Un abonnement qui évolue avec votre club.
              </h2>
            </motion.div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem', alignItems: 'flex-start' }}>
              
              {/* BASIC */}
              <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '2.5rem 2rem', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)' }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#111827', marginBottom: '0.5rem' }}>Starter</h3>
                <div style={{ fontSize: '2.5rem', fontWeight: 800, color: '#111827', marginBottom: '1rem' }}>
                  29€ <span style={{ fontSize: '1rem', color: '#6b7280', fontWeight: 500 }}>/mois HT</span>
                </div>
                <p style={{ color: '#4b5563', fontSize: '0.95rem', marginBottom: '2rem' }}>Pour les indépendants et petits studios (jusqu'à 100 adhérents).</p>
                <Link href="/register" style={{ display: 'block', width: '100%', textAlign: 'center', background: '#f3f4f6', color: '#374151', padding: '0.75rem', borderRadius: '6px', fontWeight: 600, textDecoration: 'none', marginBottom: '2rem' }}>Essai gratuit 14 jours</Link>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <li style={{ display: 'flex', gap: '0.75rem', color: '#4b5563', fontSize: '0.95rem' }}><Check size={18} color="#2563eb" /> 100 membres actifs</li>
                  <li style={{ display: 'flex', gap: '0.75rem', color: '#4b5563', fontSize: '0.95rem' }}><Check size={18} color="#2563eb" /> Planning interactif</li>
                  <li style={{ display: 'flex', gap: '0.75rem', color: '#4b5563', fontSize: '0.95rem' }}><Check size={18} color="#2563eb" /> Application membre</li>
                </ul>
              </div>

              {/* PREMIUM */}
              <div style={{ background: '#fff', border: '2px solid #2563eb', borderRadius: '12px', padding: '2.5rem 2rem', position: 'relative', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)' }}>
                <div style={{ position: 'absolute', top: '-12px', left: '50%', transform: 'translateX(-50%)', background: '#2563eb', color: '#fff', fontSize: '0.75rem', fontWeight: 700, padding: '4px 12px', borderRadius: '99px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Recommandé
                </div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#111827', marginBottom: '0.5rem' }}>Pro</h3>
                <div style={{ fontSize: '2.5rem', fontWeight: 800, color: '#111827', marginBottom: '1rem' }}>
                  59€ <span style={{ fontSize: '1rem', color: '#6b7280', fontWeight: 500 }}>/mois HT</span>
                </div>
                <p style={{ color: '#4b5563', fontSize: '0.95rem', marginBottom: '2rem' }}>La solution complète pour les salles de sport en pleine croissance.</p>
                <Link href="/register" style={{ display: 'block', width: '100%', textAlign: 'center', background: '#2563eb', color: '#fff', padding: '0.75rem', borderRadius: '6px', fontWeight: 600, textDecoration: 'none', marginBottom: '2rem' }}>S'inscrire maintenant</Link>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <li style={{ display: 'flex', gap: '0.75rem', color: '#111827', fontWeight: 500, fontSize: '0.95rem' }}><Check size={18} color="#2563eb" /> Membres illimités</li>
                  <li style={{ display: 'flex', gap: '0.75rem', color: '#111827', fontWeight: 500, fontSize: '0.95rem' }}><Check size={18} color="#2563eb" /> Paiements SEPA / CB (Stripe)</li>
                  <li style={{ display: 'flex', gap: '0.75rem', color: '#4b5563', fontSize: '0.95rem' }}><Check size={18} color="#2563eb" /> Statistiques avancées</li>
                  <li style={{ display: 'flex', gap: '0.75rem', color: '#4b5563', fontSize: '0.95rem' }}><Check size={18} color="#2563eb" /> Contrôle d'accès QR Code</li>
                </ul>
              </div>

              {/* VIP */}
              <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '2.5rem 2rem', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)' }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#111827', marginBottom: '0.5rem' }}>Entreprise</h3>
                <div style={{ fontSize: '2.5rem', fontWeight: 800, color: '#111827', marginBottom: '1rem' }}>
                  Sur devis
                </div>
                <p style={{ color: '#4b5563', fontSize: '0.95rem', marginBottom: '2rem' }}>Pour les réseaux de franchises et les clubs multi-sites complexes.</p>
                <Link href="/register" style={{ display: 'block', width: '100%', textAlign: 'center', background: '#f3f4f6', color: '#374151', padding: '0.75rem', borderRadius: '6px', fontWeight: 600, textDecoration: 'none', marginBottom: '2rem' }}>Contacter les ventes</Link>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <li style={{ display: 'flex', gap: '0.75rem', color: '#4b5563', fontSize: '0.95rem' }}><Check size={18} color="#2563eb" /> Salles illimitées</li>
                  <li style={{ display: 'flex', gap: '0.75rem', color: '#4b5563', fontSize: '0.95rem' }}><Check size={18} color="#2563eb" /> Migration de données incluse</li>
                  <li style={{ display: 'flex', gap: '0.75rem', color: '#4b5563', fontSize: '0.95rem' }}><Check size={18} color="#2563eb" /> Account Manager dédié</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Footer Section */}
        <section style={{ padding: '5rem 2rem', textAlign: 'center', background: '#f8fafc', borderTop: '1px solid #e5e7eb' }}>
          <h2 style={{ fontSize: '2.25rem', fontWeight: 800, color: '#111827', marginBottom: '1.5rem' }}>
            Prêt à moderniser votre club ?
          </h2>
          <p style={{ color: '#4b5563', marginBottom: '2.5rem', fontSize: '1.1rem', maxWidth: '600px', margin: '0 auto 2.5rem' }}>
            Rejoignez des centaines de gérants de salle de sport qui utilisent Gyme au quotidien. Mise en place en moins de 24h.
          </p>
          <Link href="/register" style={{ background: '#2563eb', color: '#fff', padding: '1rem 3rem', borderRadius: '6px', fontSize: '1.1rem', fontWeight: 600, textDecoration: 'none', boxShadow: '0 4px 6px -1px rgba(37, 99, 235, 0.2)' }}>
            Démarrer mon essai gratuit
          </Link>
        </section>

        <footer style={{
          padding: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: '#6b7280', fontSize: '0.85rem', background: '#ffffff', borderTop: '1px solid #e5e7eb',
        }}>
          © {new Date().getFullYear()} Gyme SAAS. Produit conçu en France pour les professionnels du sport.
        </footer>
      </div>
    </>
  );
}
