// src/pages/dashboard/index.tsx
import { useContext, useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { AuthContext } from '../_app';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import LoadingSpinner from '../../components/LoadingSpinner';
import { api } from '../../utils/api';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import QRCode from 'react-qr-code';

interface Stats {
  gyms: number;
  members: number;
  classes: number;
  bookings: number;
}

const KPI_CONFIG = [
  { key: 'gyms' as const, label: 'Gyms', icon: '🏋️', color: 'kpi-icon-purple', href: '/dashboard/gyms' },
  { key: 'members' as const, label: 'Membres actifs', icon: '👥', color: 'kpi-icon-green', href: '/dashboard/memberships' },
  { key: 'classes' as const, label: 'Classes', icon: '🗓', color: 'kpi-icon-orange', href: '/dashboard/classes' },
  { key: 'bookings' as const, label: 'Réservations', icon: '📅', color: 'kpi-icon-blue', href: '/dashboard/bookings' },
];

const QUICK_ACTIONS = [
  { href: '/dashboard/gyms', label: 'Gérer les gyms', desc: 'Ajouter, modifier ou supprimer vos espaces', icon: '🏋️', color: 'var(--color-primary)' },
  { href: '/dashboard/classes', label: 'Gérer les classes', desc: 'Planifier et organiser vos cours', icon: '🗓', color: 'var(--color-accent)' },
  { href: '/dashboard/memberships', label: 'Gérer les membres', desc: 'Abonnements et profils membres', icon: '👥', color: 'hsl(38, 92%, 55%)' },
  { href: '/dashboard/bookings', label: 'Gérer les réservations', desc: 'Suivi des réservations en temps réel', icon: '📅', color: 'hsl(220, 84%, 67%)' },
];

export default function Dashboard() {
  const { user, loading: authLoading } = useContext(AuthContext);
  const [stats, setStats] = useState<Stats>({ gyms: 0, members: 0, classes: 0, bookings: 0 });
  const [statsLoading, setStatsLoading] = useState(true);
  
  const isAdminOrManager = user?.role === 'ADMIN' || user?.role === 'MANAGER';

  const [chartData, setChartData] = useState<{ bookingsChart: any[], pieChart: any[] }>({ bookingsChart: [], pieChart: [] });

  useEffect(() => {
    if (!user || !isAdminOrManager) {
      setStatsLoading(false);
      return;
    }
    async function fetchStats() {
      try {
        const [gyms, members, classes, bookings] = await Promise.allSettled([
          api<any[]>('/gyms'),
          api<any[]>('/memberships'),
          api<any[]>('/classes'),
          api<any[]>('/bookings'),
        ]);

        const memsList = members.status === 'fulfilled' ? members.value : [];
        const booksList = bookings.status === 'fulfilled' ? bookings.value : [];

        setStats({
          gyms: gyms.status === 'fulfilled' ? gyms.value.length : 0,
          members: memsList.length,
          classes: classes.status === 'fulfilled' ? classes.value.length : 0,
          bookings: booksList.length,
        });

        // ── CALCUL DES DONNÉES DYNAMIQUES POUR LES GRAPHIQUES ──
        
        // 1. Répartition des abonnements (Pie Chart)
        const plans = { BASIC: 0, PREMIUM: 0, VIP: 0 };
        memsList.forEach(m => {
          if (m.plan === 'BASIC') plans.BASIC++;
          else if (m.plan === 'PREMIUM') plans.PREMIUM++;
          else if (m.plan === 'VIP') plans.VIP++;
        });
        const pieChart = [
          { name: 'BASIC', value: plans.BASIC },
          { name: 'PREMIUM', value: plans.PREMIUM },
          { name: 'VIP', value: plans.VIP },
        ].filter(p => p.value > 0); // Ne pas afficher si 0

        // 2. Évolution des réservations sur 7 jours (Area Chart)
        const days = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
        const today = new Date();
        const bookingsChart = [];
        
        for (let i = 6; i >= 0; i--) {
          const d = new Date();
          d.setDate(today.getDate() - i);
          const dayName = days[d.getDay()];
          const dateString = d.toISOString().split('T')[0];
          
          const count = booksList.filter(b => b.createdAt.startsWith(dateString)).length;
          bookingsChart.push({ name: dayName, val: count });
        }

        setChartData({ bookingsChart, pieChart: pieChart.length ? pieChart : [{ name: 'Aucun abonné', value: 1 }] });

      } catch (_) {}
      finally { setStatsLoading(false); }
    }
    fetchStats();
  }, [user, isAdminOrManager]);

  if (authLoading) return <LoadingSpinner />;
  if (!user) return null;

  const greeting = new Date().getHours() < 12 ? 'Bonjour' : new Date().getHours() < 18 ? 'Bon après-midi' : 'Bonsoir';
  const firstName = user.firstName || user.email.split('@')[0];

  return (
    <>
      <Head>
        <title>Tableau de bord — Gyme SAAS</title>
      </Head>
      <div className="page-wrapper">
        <Header />
        <main className="main-content" style={{ padding: '2rem 1.5rem' }}>
          {/* Welcome banner */}
          <div style={{
            background: 'linear-gradient(135deg, rgba(138, 97, 255, 0.12) 0%, rgba(52, 211, 153, 0.06) 100%)',
            border: '1px solid rgba(138, 97, 255, 0.2)',
            borderRadius: 'var(--radius-lg)',
            padding: '2rem',
            marginBottom: '2rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1rem',
          }}>
            <div>
              <h1 style={{
                fontFamily: 'Outfit, sans-serif',
                fontSize: '1.75rem',
                fontWeight: 800,
                color: 'var(--color-text)',
                marginBottom: '0.35rem',
              }}>
                {greeting}, {firstName} ! 👋
              </h1>
              <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
                Voici l'aperçu de votre activité aujourd'hui.
              </p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span className="badge badge-success" style={{ fontSize: '0.8rem', padding: '0.3rem 0.75rem' }}>
                ● En ligne
              </span>
              <span className="badge badge-info" style={{ fontSize: '0.8rem', padding: '0.3rem 0.75rem' }}>
                {user.role}
              </span>
            </div>
          </div>

          {/* Role-Based Content */}
          {isAdminOrManager ? (
            <>
              {/* KPI Cards */}
              <div style={{ marginBottom: '0.75rem' }}>
                <p className="section-title" style={{ marginBottom: '1rem' }}>Statistiques Administrateur</p>
              </div>
              <div className="grid-4" style={{ marginBottom: '2.5rem' }}>
                {KPI_CONFIG.map(kpi => (
                  <Link key={kpi.key} href={kpi.href} style={{ textDecoration: 'none' }}>
                    <div className="kpi-card">
                      <div className={`kpi-icon ${kpi.color}`}>{kpi.icon}</div>
                      <div>
                        <div className="kpi-value">
                          {statsLoading ? (
                            <span style={{ fontSize: '1.2rem', animation: 'pulse 1.5s infinite', display: 'inline-block' }}>—</span>
                          ) : stats[kpi.key]}
                        </div>
                        <div className="kpi-label">{kpi.label}</div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>

              {/* Analytics Charts */}
              <div style={{ marginBottom: '0.75rem' }}>
                <p className="section-title" style={{ marginBottom: '1rem' }}>Analyse de croissance</p>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem', marginBottom: '2.5rem' }}>
                {/* Evolution Chart */}
                <div className="data-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1.5rem' }}>Réservations (7 derniers jours)</h3>
                  <div style={{ flex: 1, minHeight: '250px' }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData.bookingsChart}>
                        <defs>
                          <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="hsl(250, 84%, 67%)" stopOpacity={0.4}/>
                            <stop offset="95%" stopColor="hsl(250, 84%, 67%)" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                        <XAxis dataKey="name" stroke="var(--color-text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis stroke="var(--color-text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: 'var(--color-surface-2)', border: '1px solid var(--color-border)', borderRadius: '8px' }}
                          itemStyle={{ color: 'var(--color-text)' }}
                        />
                        <Area type="monotone" dataKey="val" stroke="hsl(250, 84%, 67%)" strokeWidth={3} fillOpacity={1} fill="url(#colorVal)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Distribution Chart */}
                <div className="data-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1.5rem' }}>Répartition des Abonnements</h3>
                  <div style={{ flex: 1, minHeight: '250px' }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={chartData.pieChart}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          <Cell fill="hsl(250, 84%, 80%)" />
                          <Cell fill="hsl(38, 92%, 55%)" />
                          <Cell fill="hsl(142, 70%, 50%)" />
                        </Pie>
                        <Tooltip 
                          contentStyle={{ backgroundColor: 'var(--color-surface-2)', border: '1px solid var(--color-border)', borderRadius: '8px' }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: '1rem', fontSize: '0.8rem' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><div style={{ width: 8, height: 8, borderRadius: '50%', background: 'hsl(250, 84%, 80%)' }}></div> BASIC</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><div style={{ width: 8, height: 8, borderRadius: '50%', background: 'hsl(38, 92%, 55%)' }}></div> PREMIUM</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><div style={{ width: 8, height: 8, borderRadius: '50%', background: 'hsl(142, 70%, 50%)' }}></div> VIP</span>
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <p className="section-title" style={{ marginBottom: '1rem' }}>Accès rapide</p>
              <div className="grid-3" style={{ marginBottom: '2rem' }}>
                {QUICK_ACTIONS.map(action => (
                  <Link key={action.href} href={action.href} style={{ textDecoration: 'none' }}>
                    <div className="data-card" style={{ cursor: 'pointer' }}>
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                        <div style={{
                          width: '2.75rem',
                          height: '2.75rem',
                          borderRadius: 'var(--radius)',
                          background: `${action.color}20`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '1.25rem',
                          flexShrink: 0,
                        }}>
                          {action.icon}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, color: 'var(--color-text)', marginBottom: '0.25rem' }}>
                            {action.label}
                          </div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', lineHeight: 1.5 }}>
                            {action.desc}
                          </div>
                        </div>
                      </div>
                      <div style={{ marginTop: '1rem', color: action.color, fontSize: '0.8rem', fontWeight: 600 }}>
                        Accéder →
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </>
          ) : (
            <>
              {/* Member Dashboard */}
              <div style={{ marginBottom: '0.75rem' }}>
                <p className="section-title" style={{ marginBottom: '1rem' }}>Mon Espace</p>
              </div>
              <div className="grid-3" style={{ marginBottom: '2rem' }}>
                
                {/* QR Code Card */}
                <div className="data-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem', background: 'var(--color-surface-2)', border: '2px dashed var(--color-border)' }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.5rem' }}>Votre pass d'accès</h3>
                  <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginBottom: '1.5rem', textAlign: 'center' }}>Présentez ce QR Code à l'accueil du gym.</p>
                  <div style={{ padding: '1rem', background: '#fff', borderRadius: '12px' }}>
                    <QRCode 
                      value={`member_checkin:${user.id}`} 
                      size={150} 
                      fgColor="#111827" 
                      bgColor="#ffffff"
                      level="H"
                    />
                  </div>
                </div>

                <Link href="/dashboard/calendar" style={{ textDecoration: 'none' }}>
                  <div className="data-card" style={{ cursor: 'pointer' }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                      <div style={{ width: '2.75rem', height: '2.75rem', borderRadius: 'var(--radius)', background: 'rgba(52, 211, 153, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.25rem', flexShrink: 0 }}>
                        🗓
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, color: 'var(--color-text)', marginBottom: '0.25rem' }}>Calendrier des cours</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', lineHeight: 1.5 }}>Consulter le planning et réserver.</div>
                      </div>
                    </div>
                    <div style={{ marginTop: '1rem', color: 'hsl(165, 82%, 51%)', fontSize: '0.8rem', fontWeight: 600 }}>Réserver un cours →</div>
                  </div>
                </Link>

                <Link href="/dashboard/bookings" style={{ textDecoration: 'none' }}>
                  <div className="data-card" style={{ cursor: 'pointer' }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                      <div style={{ width: '2.75rem', height: '2.75rem', borderRadius: 'var(--radius)', background: 'rgba(59, 130, 246, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.25rem', flexShrink: 0 }}>
                        📅
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, color: 'var(--color-text)', marginBottom: '0.25rem' }}>Mes Réservations</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', lineHeight: 1.5 }}>Gérez vos cours planifiés.</div>
                      </div>
                    </div>
                    <div style={{ marginTop: '1rem', color: 'hsl(220, 84%, 67%)', fontSize: '0.8rem', fontWeight: 600 }}>Voir mes cours →</div>
                  </div>
                </Link>
                
              </div>
            </>
          )}
        </main>
        <Footer />
      </div>
    </>
  );
}
