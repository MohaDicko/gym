import Head from 'next/head';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Dumbbell, Users, CalendarDays, CalendarCheck, ShieldCheck, Zap, ArrowRight, CheckCircle2 } from 'lucide-react';

const FEATURES = [
  { icon: Dumbbell, title: 'Gestion multi-gym', desc: 'Gérez plusieurs salles depuis un seul tableau de bord unifié sans effort.' },
  { icon: Users, title: 'Gestion des membres', desc: 'Abonnements BASIC, PREMIUM et VIP avec suivi automatisé des échéances.' },
  { icon: CalendarDays, title: 'Planning des cours', desc: 'Planifiez vos classes, définissez les capacités et organisez vos coachs.' },
  { icon: CalendarCheck, title: 'Réservations fluides', desc: 'Vos membres réservent leurs cours en un clic depuis leur espace privé.' },
  { icon: ShieldCheck, title: 'Sécurité Multi-tenant', desc: 'Isolation complète et hermétique des données pour chaque organisation.' },
  { icon: Zap, title: 'Interface ultra-rapide', desc: 'Un tableau de bord premium conçu pour maximiser votre productivité.' },
];

const fadeIn = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
};

const stagger = {
  visible: { transition: { staggerChildren: 0.1 } }
};

export default function Home() {
  return (
    <>
      <Head>
        <title>Gyme SAAS – Le logiciel premium pour votre salle de sport</title>
        <meta name="description" content="Plateforme SaaS de gestion de gyms multi-locataires – réservation, adhésions, cours, analytiques et plus." />
      </Head>

      <div style={{ minHeight: '100vh', background: 'var(--color-bg)', overflowX: 'hidden' }}>
        {/* Navbar */}
        <nav style={{
          position: 'sticky', top: 0, zIndex: 50,
          background: 'rgba(10, 10, 15, 0.75)', backdropFilter: 'blur(20px)',
          borderBottom: '1px solid rgba(255,255,255,0.05)',
          padding: '0 2rem', height: '70px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <div style={{
            fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '1.4rem',
            background: 'linear-gradient(135deg, hsl(250,84%,80%), hsl(165,82%,51%))',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            display: 'flex', alignItems: 'center', gap: '0.5rem'
          }}>
            <Zap size={24} color="hsl(165,82%,51%)" /> Gyme
          </div>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <Link href="/login" style={{ color: 'var(--color-text)', textDecoration: 'none', fontWeight: 500, fontSize: '0.95rem', transition: 'color 0.2s' }} className="hover-text-primary">
              Connexion
            </Link>
            <Link href="/register" className="btn" style={{ 
              background: 'linear-gradient(135deg, hsl(250,84%,60%), hsl(250,84%,50%))',
              border: 'none', padding: '0.6rem 1.25rem', boxShadow: '0 4px 15px rgba(138,97,255,0.3)'
            }}>
              Démarrer l'essai
            </Link>
          </div>
        </nav>

        {/* Hero Section */}
        <section style={{
          padding: '8rem 2rem 6rem', textAlign: 'center', position: 'relative',
          background: `
            radial-gradient(ellipse 80% 60% at 50% -20%, rgba(138,97,255,0.15) 0%, transparent 70%),
            radial-gradient(ellipse 50% 50% at 80% 80%, rgba(52,211,153,0.08) 0%, transparent 60%)
          `,
        }}>
          <div style={{ position: 'relative', maxWidth: '900px', margin: '0 auto', zIndex: 10 }}>
            
            <motion.div initial="hidden" animate="visible" variants={fadeIn}>
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
                background: 'rgba(138,97,255,0.1)', border: '1px solid rgba(138,97,255,0.2)',
                borderRadius: '99px', padding: '0.4rem 1.2rem', marginBottom: '2rem',
                fontSize: '0.85rem', color: 'hsl(250,84%,85%)', fontWeight: 600, letterSpacing: '0.02em'
              }}>
                <span style={{ display: 'flex', width: 8, height: 8, borderRadius: '50%', background: 'hsl(165,82%,51%)', boxShadow: '0 0 10px hsl(165,82%,51%)' }}></span>
                Le futur de la gestion sportive
              </div>
            </motion.div>

            <motion.h1 initial="hidden" animate="visible" variants={fadeIn} transition={{ delay: 0.1 }} style={{
              fontFamily: 'Outfit, sans-serif', fontSize: 'clamp(3rem, 7vw, 5.5rem)',
              fontWeight: 800, lineHeight: 1.05, color: '#fff', marginBottom: '1.5rem', letterSpacing: '-0.02em'
            }}>
              Gérez votre salle <br />
              <span style={{
                background: 'linear-gradient(135deg, hsl(250,84%,75%), hsl(165,82%,60%))',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
              }}>
                comme un pro.
              </span>
            </motion.h1>

            <motion.p initial="hidden" animate="visible" variants={fadeIn} transition={{ delay: 0.2 }} style={{
              fontSize: '1.25rem', color: 'var(--color-text-muted)', maxWidth: '640px',
              margin: '0 auto 3rem', lineHeight: 1.6,
            }}>
              Réservations, abonnements, statistiques et paiements — unifiez toute la gestion de votre salle de sport dans un tableau de bord ultra-moderne.
            </motion.p>

            <motion.div initial="hidden" animate="visible" variants={fadeIn} transition={{ delay: 0.3 }} style={{ display: 'flex', gap: '1.25rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link href="/register" className="btn btn-lg" style={{
                background: '#fff', color: '#000', border: 'none', padding: '0.8rem 2rem',
                fontSize: '1.05rem', boxShadow: '0 0 30px rgba(255,255,255,0.2)', gap: '0.5rem'
              }}>
                Créer mon espace <ArrowRight size={18} />
              </Link>
              <Link href="#features" className="btn btn-ghost btn-lg" style={{
                background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)'
              }}>
                Découvrir
              </Link>
            </motion.div>
          </div>

          {/* Dashboard Mockup Showcase */}
          <motion.div 
            initial={{ opacity: 0, y: 100 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ delay: 0.5, duration: 0.8, type: "spring", stiffness: 50 }}
            style={{ 
              maxWidth: '1100px', margin: '5rem auto 0', position: 'relative',
              borderRadius: '24px', padding: '8px',
              background: 'linear-gradient(180deg, rgba(138,97,255,0.2) 0%, rgba(255,255,255,0.02) 100%)',
              boxShadow: '0 30px 60px rgba(0,0,0,0.6), 0 0 100px rgba(138,97,255,0.15)',
            }}
          >
            <div style={{ borderRadius: '18px', overflow: 'hidden', background: '#0a0a0a', border: '1px solid rgba(255,255,255,0.1)' }}>
              <img 
                src="/dashboard-mockup.png" 
                alt="Dashboard Mockup" 
                style={{ width: '100%', height: 'auto', display: 'block' }} 
              />
            </div>
          </motion.div>
        </section>

        {/* Features Section */}
        <section id="features" style={{ padding: '8rem 2rem', maxWidth: '1280px', margin: '0 auto' }}>
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={fadeIn}>
            <p className="section-title" style={{ textAlign: 'center', marginBottom: '1rem', color: 'hsl(165,82%,51%)' }}>L'Arsenal Complet</p>
            <h2 style={{
              fontFamily: 'Outfit, sans-serif', fontSize: '2.5rem', fontWeight: 800,
              textAlign: 'center', color: '#fff', marginBottom: '4rem',
            }}>
              Tout ce dont vous avez besoin. <br/><span style={{ color: 'var(--color-text-muted)' }}>Rien de superflu.</span>
            </h2>
          </motion.div>

          <motion.div 
            className="grid-3" 
            initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-50px" }} variants={stagger}
          >
            {FEATURES.map((f, i) => (
              <motion.div key={i} variants={fadeIn} className="glass-card" style={{ 
                padding: '2.5rem', textAlign: 'left', transition: 'transform 0.3s, box-shadow 0.3s',
                cursor: 'default'
              }}
              whileHover={{ y: -5, boxShadow: '0 15px 30px rgba(0,0,0,0.4), 0 0 0 1px rgba(138,97,255,0.3)' }}
              >
                <div style={{
                  width: '3.5rem', height: '3.5rem', borderRadius: '14px',
                  background: 'linear-gradient(135deg, rgba(138,97,255,0.15), rgba(52,211,153,0.05))',
                  border: '1px solid rgba(138,97,255,0.2)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  marginBottom: '1.5rem', color: 'hsl(250,84%,75%)'
                }}>
                  <f.icon size={28} strokeWidth={1.5} />
                </div>
                <h3 style={{ fontWeight: 700, color: '#fff', marginBottom: '0.75rem', fontSize: '1.15rem' }}>
                  {f.title}
                </h3>
                <p style={{ fontSize: '0.95rem', color: 'var(--color-text-muted)', lineHeight: 1.6 }}>
                  {f.desc}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </section>

        {/* Pricing Section */}
        <section style={{ padding: '6rem 2rem 8rem', maxWidth: '1280px', margin: '0 auto' }}>
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeIn}>
            <p className="section-title" style={{ textAlign: 'center', marginBottom: '1rem', color: 'hsl(250,84%,70%)' }}>Tarification Simple</p>
            <h2 style={{
              fontFamily: 'Outfit, sans-serif', fontSize: '2.5rem', fontWeight: 800,
              textAlign: 'center', color: '#fff', marginBottom: '4rem',
            }}>
              Investissez dans votre croissance.
            </h2>
          </motion.div>

          <div className="grid-3" style={{ alignItems: 'center' }}>
            {/* BASIC */}
            <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }}>
              <div className="glass-card" style={{ padding: '3rem 2rem', display: 'flex', flexDirection: 'column', height: '100%' }}>
                <span className="badge badge-info" style={{ alignSelf: 'flex-start', marginBottom: '1.5rem' }}>DÉMARRAGE</span>
                <div style={{ fontSize: '3rem', fontWeight: 800, fontFamily: 'Outfit, sans-serif', color: '#fff' }}>
                  29€ <span style={{ fontSize: '1.1rem', color: 'var(--color-text-muted)', fontWeight: 500 }}>/mois</span>
                </div>
                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem', margin: '1rem 0 2rem' }}>Idéal pour votre première salle.</p>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2.5rem' }}>
                  <div style={{ display: 'flex', gap: '0.75rem', color: '#ddd' }}><CheckCircle2 size={20} color="hsl(250,84%,70%)" /> Jusqu'à 100 membres</div>
                  <div style={{ display: 'flex', gap: '0.75rem', color: '#ddd' }}><CheckCircle2 size={20} color="hsl(250,84%,70%)" /> Planning & Réservations</div>
                  <div style={{ display: 'flex', gap: '0.75rem', color: '#ddd' }}><CheckCircle2 size={20} color="hsl(250,84%,70%)" /> QR Code Check-in</div>
                </div>
                <Link href="/register" className="btn btn-ghost" style={{ width: '100%', justifyContent: 'center', padding: '0.8rem', background: 'rgba(255,255,255,0.05)' }}>Essai gratuit</Link>
              </div>
            </motion.div>

            {/* PREMIUM */}
            <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.1 }}>
              <div className="glass-card" style={{ 
                padding: '3.5rem 2rem', display: 'flex', flexDirection: 'column', height: '105%',
                background: 'linear-gradient(145deg, rgba(138, 97, 255, 0.12) 0%, rgba(52, 211, 153, 0.08) 100%)',
                border: '1px solid hsl(250,84%,60%)', position: 'relative', boxShadow: '0 20px 40px rgba(138,97,255,0.2)'
              }}>
                <div style={{ position: 'absolute', top: 0, left: '50%', transform: 'translate(-50%, -50%)', background: 'hsl(250,84%,60%)', color: '#fff', fontSize: '0.75rem', fontWeight: 800, padding: '6px 16px', borderRadius: '99px', letterSpacing: '0.05em' }}>
                  RECOMMANDÉ
                </div>
                <span className="badge badge-warning" style={{ alignSelf: 'flex-start', marginBottom: '1.5rem', background: 'rgba(255,180,0,0.15)', color: '#ffb400' }}>CROISSANCE</span>
                <div style={{ fontSize: '3rem', fontWeight: 800, fontFamily: 'Outfit, sans-serif', color: '#fff' }}>
                  59€ <span style={{ fontSize: '1.1rem', color: 'var(--color-text-muted)', fontWeight: 500 }}>/mois</span>
                </div>
                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem', margin: '1rem 0 2rem' }}>La solution complète pour grandir.</p>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2.5rem' }}>
                  <div style={{ display: 'flex', gap: '0.75rem', color: '#fff', fontWeight: 500 }}><CheckCircle2 size={20} color="hsl(165,82%,51%)" /> Membres illimités</div>
                  <div style={{ display: 'flex', gap: '0.75rem', color: '#fff', fontWeight: 500 }}><CheckCircle2 size={20} color="hsl(165,82%,51%)" /> Multi-gym (jusqu'à 3)</div>
                  <div style={{ display: 'flex', gap: '0.75rem', color: '#ddd' }}><CheckCircle2 size={20} color="hsl(165,82%,51%)" /> Dashboard Analytique</div>
                  <div style={{ display: 'flex', gap: '0.75rem', color: '#ddd' }}><CheckCircle2 size={20} color="hsl(165,82%,51%)" /> Paiements Stripe</div>
                </div>
                <Link href="/register" className="btn" style={{ width: '100%', justifyContent: 'center', padding: '0.8rem', background: '#fff', color: '#000', border: 'none' }}>S'inscrire maintenant</Link>
              </div>
            </motion.div>

            {/* VIP */}
            <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.2 }}>
              <div className="glass-card" style={{ padding: '3rem 2rem', display: 'flex', flexDirection: 'column', height: '100%' }}>
                <span className="badge badge-success" style={{ alignSelf: 'flex-start', marginBottom: '1.5rem', background: 'rgba(52,211,153,0.15)', color: 'hsl(165,82%,51%)' }}>FRANCHISE</span>
                <div style={{ fontSize: '3rem', fontWeight: 800, fontFamily: 'Outfit, sans-serif', color: '#fff' }}>
                  99€ <span style={{ fontSize: '1.1rem', color: 'var(--color-text-muted)', fontWeight: 500 }}>/mois</span>
                </div>
                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem', margin: '1rem 0 2rem' }}>Pour les réseaux complexes.</p>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2.5rem' }}>
                  <div style={{ display: 'flex', gap: '0.75rem', color: '#ddd' }}><CheckCircle2 size={20} color="hsl(165,82%,51%)" /> Salles illimitées</div>
                  <div style={{ display: 'flex', gap: '0.75rem', color: '#ddd' }}><CheckCircle2 size={20} color="hsl(165,82%,51%)" /> Export de données avancé</div>
                  <div style={{ display: 'flex', gap: '0.75rem', color: '#ddd' }}><CheckCircle2 size={20} color="hsl(165,82%,51%)" /> Marque blanche (Custom URL)</div>
                </div>
                <Link href="/register" className="btn btn-ghost" style={{ width: '100%', justifyContent: 'center', padding: '0.8rem', background: 'rgba(255,255,255,0.05)' }}>Contacter l'équipe</Link>
              </div>
            </motion.div>
          </div>
        </section>

        {/* CTA Footer Section */}
        <section style={{
          padding: '6rem 2rem', textAlign: 'center',
          background: 'linear-gradient(180deg, transparent 0%, rgba(138,97,255,0.08) 100%)',
          borderTop: '1px solid rgba(255,255,255,0.05)',
        }}>
          <h2 style={{ fontFamily: 'Outfit, sans-serif', fontSize: '2.5rem', fontWeight: 800, color: '#fff', marginBottom: '1.5rem' }}>
            Prêt à transformer votre gym ?
          </h2>
          <p style={{ color: 'var(--color-text-muted)', marginBottom: '3rem', fontSize: '1.1rem', maxWidth: '600px', margin: '0 auto 3rem' }}>
            Rejoignez l'élite des gérants de salle de sport. Aucun engagement, annulez à tout moment.
          </p>
          <Link href="/register" className="btn btn-lg" style={{ background: '#fff', color: '#000', padding: '1rem 3rem', fontSize: '1.1rem', boxShadow: '0 10px 40px rgba(255,255,255,0.2)' }}>
            Démarrer gratuitement
          </Link>
        </section>

        <footer style={{
          padding: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: 'var(--color-text-faint)', fontSize: '0.85rem', borderTop: '1px solid rgba(255,255,255,0.05)',
        }}>
          © {new Date().getFullYear()} Gyme SAAS — Créé avec passion pour le sport.
        </footer>
      </div>
    </>
  );
}
