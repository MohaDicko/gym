// src/pages/dashboard/index.tsx
import { useContext, useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { 
  Building2, 
  Users, 
  Layers, 
  Ticket, 
  ArrowUpRight, 
  Calendar, 
  TrendingUp, 
  QrCode, 
  CreditCard,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';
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
  { key: 'gyms' as const, label: 'Salles & Espaces', icon: Building2, color: '#818cf8', bg: 'rgba(99, 102, 241, 0.15)', href: '/dashboard/gyms' },
  { key: 'members' as const, label: 'Adhérents inscrits', icon: Users, color: '#34d399', bg: 'rgba(16, 185, 129, 0.15)', href: '/dashboard/memberships' },
  { key: 'classes' as const, label: 'Cours collectifs', icon: Layers, color: '#fbbf24', bg: 'rgba(245, 158, 11, 0.15)', href: '/dashboard/classes' },
  { key: 'bookings' as const, label: 'Réservations reçues', icon: Ticket, color: '#38bdf8', bg: 'rgba(56, 189, 248, 0.15)', href: '/dashboard/bookings' },
];

const QUICK_ACTIONS = [
  { href: '/dashboard/gyms', label: 'Gérer les salles', desc: 'Ajouter ou configurer vos espaces et adresses', icon: Building2, color: '#6366f1' },
  { href: '/dashboard/classes', label: 'Programmer les cours', desc: 'Planning hebdomadaire et limites de capacité', icon: Layers, color: '#10b981' },
  { href: '/dashboard/memberships', label: 'Adhérents & Caisses', desc: 'Encaissements en FCFA, Orange Money et Wave', icon: Users, color: '#f59e0b' },
  { href: '/dashboard/bookings', label: 'Suivi des réservations', desc: 'Présences et pointages en temps réel', icon: Ticket, color: '#38bdf8' },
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

        // 1. Répartition des forfaits
        const plans = { BASIC: 0, PREMIUM: 0, VIP: 0 };
        memsList.forEach(m => {
          if (m.plan === 'BASIC') plans.BASIC++;
          else if (m.plan === 'PREMIUM') plans.PREMIUM++;
          else if (m.plan === 'VIP') plans.VIP++;
        });
        const pieChart = [
          { name: 'Starter Club (19 000 F)', value: plans.BASIC },
          { name: 'Pro Bamako (39 000 F)', value: plans.PREMIUM },
          { name: 'VIP Club (69 000 F)', value: plans.VIP },
        ].filter(p => p.value > 0);

        // 2. Évolution des réservations sur 7 jours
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

        setChartData({ 
          bookingsChart, 
          pieChart: pieChart.length ? pieChart : [{ name: 'Activité en attente', value: 1 }] 
        });

      } catch (_) {}
      finally { setStatsLoading(false); }
    }
    fetchStats();
  }, [user, isAdminOrManager]);

  if (authLoading) return <LoadingSpinner />;
  if (!user) return null;

  const greeting = new Date().getHours() < 12 ? 'Bonjour' : new Date().getHours() < 18 ? 'Bon après-midi' : 'Bonsoir';
  const firstName = user.firstName || (user.email ? user.email.split('@')[0] : 'Responsable');

  return (
    <>
      <Head>
        <title>Tableau de bord — Gyme SAAS Mali</title>
      </Head>
      <div className="page-wrapper">
        <Header />
        
        <main className="main-content" style={{ padding: '2.5rem 1.5rem' }}>
          
          {/* Welcome Banner */}
          <div style={{
            background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.7) 0%, rgba(15, 23, 42, 0.9) 100%)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '20px',
            padding: '2rem 2.25rem',
            marginBottom: '2.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1.25rem',
            boxShadow: '0 20px 40px rgba(0, 0, 0, 0.4)',
          }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981' }} />
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#34d399', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Console active • Bamako Mali
                </span>
              </div>
              <h1 style={{
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                fontSize: '1.85rem',
                fontWeight: 800,
                color: '#f8fafc',
                letterSpacing: '-0.02em',
                marginBottom: '0.35rem',
              }}>
                {greeting}, {firstName}
              </h1>
              <p style={{ color: '#94a3b8', fontSize: '0.925rem' }}>
                Synthèse opérationnelle de vos installations sportives et de vos cotisations.
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <span className="badge badge-success">
                Système opérationnel
              </span>
              <span className="badge badge-info">
                {user.role === 'ADMIN' ? 'Administrateur' : user.role === 'MANAGER' ? 'Manager' : 'Adhérent'}
              </span>
            </div>
          </div>

          {/* Role-Based Content */}
          {isAdminOrManager ? (
            <>
              {/* KPI Section */}
              <div style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <TrendingUp size={16} color="#818cf8" />
                <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#cbd5e1', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Indicateurs Clés
                </span>
              </div>

              <div className="grid-4" style={{ marginBottom: '2.5rem' }}>
                {KPI_CONFIG.map(kpi => {
                  const Icon = kpi.icon;
                  return (
                    <Link key={kpi.key} href={kpi.href} style={{ textDecoration: 'none' }}>
                      <div 
                        className="data-card" 
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '1.1rem',
                          background: 'rgba(15, 23, 42, 0.65)',
                          border: '1px solid rgba(255, 255, 255, 0.08)',
                          borderRadius: '16px',
                          padding: '1.4rem',
                          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.25)',
                          transition: 'all 0.2s ease',
                          cursor: 'pointer',
                        }}
                      >
                        <div style={{
                          width: '46px',
                          height: '46px',
                          borderRadius: '12px',
                          background: kpi.bg,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: kpi.color,
                          flexShrink: 0,
                        }}>
                          <Icon size={22} />
                        </div>
                        <div>
                          <div style={{
                            fontFamily: "'Plus Jakarta Sans', sans-serif",
                            fontSize: '1.85rem',
                            fontWeight: 800,
                            color: '#f8fafc',
                            lineHeight: 1.1,
                          }}>
                            {statsLoading ? (
                              <span style={{ fontSize: '1.2rem', animation: 'pulse 1.5s infinite', display: 'inline-block' }}>—</span>
                            ) : stats[kpi.key]}
                          </div>
                          <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '0.25rem', fontWeight: 500 }}>
                            {kpi.label}
                          </div>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>

              {/* Analytics Section */}
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem', marginBottom: '2.5rem' }}>
                
                {/* Evolution Chart */}
                <div 
                  className="data-card" 
                  style={{ 
                    padding: '1.6rem', 
                    display: 'flex', 
                    flexDirection: 'column',
                    background: 'rgba(15, 23, 42, 0.65)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    borderRadius: '18px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <div>
                      <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#f8fafc', letterSpacing: '-0.01em' }}>
                        Fréquentation & Réservations
                      </h3>
                      <p style={{ fontSize: '0.785rem', color: '#94a3b8', marginTop: '0.15rem' }}>
                        Volume journalier sur les 7 derniers jours
                      </p>
                    </div>
                    <span className="badge badge-info" style={{ fontSize: '0.75rem' }}>Temps réel</span>
                  </div>

                  <div style={{ flex: 1, minHeight: '260px' }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData.bookingsChart}>
                        <defs>
                          <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/>
                            <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.06)" vertical={false} />
                        <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: '#0f172a', 
                            border: '1px solid rgba(255, 255, 255, 0.12)', 
                            borderRadius: '10px',
                            color: '#f8fafc',
                            fontSize: '0.825rem',
                          }}
                        />
                        <Area type="monotone" dataKey="val" stroke="#818cf8" strokeWidth={3} fillOpacity={1} fill="url(#colorVal)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Distribution Chart */}
                <div 
                  className="data-card" 
                  style={{ 
                    padding: '1.6rem', 
                    display: 'flex', 
                    flexDirection: 'column',
                    background: 'rgba(15, 23, 42, 0.65)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    borderRadius: '18px',
                  }}
                >
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#f8fafc', letterSpacing: '-0.01em', marginBottom: '0.2rem' }}>
                    Répartition des Forfaits
                  </h3>
                  <p style={{ fontSize: '0.785rem', color: '#94a3b8', marginBottom: '1.25rem' }}>
                    Adhérents par formule de cotisation
                  </p>

                  <div style={{ flex: 1, minHeight: '220px' }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={chartData.pieChart}
                          cx="50%"
                          cy="50%"
                          innerRadius={55}
                          outerRadius={75}
                          paddingAngle={6}
                          dataKey="value"
                        >
                          <Cell fill="#818cf8" />
                          <Cell fill="#f59e0b" />
                          <Cell fill="#10b981" />
                        </Pie>
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: '#0f172a', 
                            border: '1px solid rgba(255, 255, 255, 0.12)', 
                            borderRadius: '10px',
                            color: '#f8fafc',
                            fontSize: '0.825rem',
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', marginTop: '0.75rem', fontSize: '0.785rem', color: '#94a3b8' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#818cf8' }} />
                      <span>Starter Club (19 000 FCFA)</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#f59e0b' }} />
                      <span>Pro Bamako (39 000 FCFA)</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981' }} />
                      <span>VIP Club (69 000 FCFA)</span>
                    </div>
                  </div>
                </div>

              </div>

              {/* Quick Actions Grid */}
              <div style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#cbd5e1', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Accès Rapides & Raccourcis
                </span>
              </div>

              <div className="grid-4" style={{ marginBottom: '2.5rem' }}>
                {QUICK_ACTIONS.map(action => {
                  const Icon = action.icon;
                  return (
                    <Link key={action.href} href={action.href} style={{ textDecoration: 'none' }}>
                      <div 
                        className="data-card" 
                        style={{ 
                          cursor: 'pointer',
                          background: 'rgba(15, 23, 42, 0.65)',
                          border: '1px solid rgba(255, 255, 255, 0.08)',
                          borderRadius: '16px',
                          padding: '1.4rem',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          minHeight: '140px',
                        }}
                      >
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.85rem' }}>
                            <div style={{
                              width: '38px',
                              height: '38px',
                              borderRadius: '10px',
                              background: `${action.color}20`,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: action.color,
                            }}>
                              <Icon size={18} />
                            </div>
                            <ArrowUpRight size={16} color="#64748b" />
                          </div>
                          <div style={{ fontWeight: 700, color: '#f8fafc', fontSize: '0.95rem', marginBottom: '0.35rem' }}>
                            {action.label}
                          </div>
                          <div style={{ fontSize: '0.785rem', color: '#94a3b8', lineHeight: 1.45 }}>
                            {action.desc}
                          </div>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </>
          ) : (
            <>
              {/* Member Dashboard */}
              <div style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <QrCode size={16} color="#34d399" />
                <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#cbd5e1', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Espace Personnel Adhérent
                </span>
              </div>

              <div className="grid-3" style={{ marginBottom: '2.5rem' }}>
                
                {/* QR Code Pass */}
                <div 
                  className="data-card" 
                  style={{ 
                    display: 'flex', 
                    flexDirection: 'column', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    padding: '2rem', 
                    background: 'rgba(15, 23, 42, 0.8)', 
                    border: '1px solid rgba(99, 102, 241, 0.3)',
                    borderRadius: '18px',
                    boxShadow: '0 10px 30px rgba(99, 102, 241, 0.1)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.35rem' }}>
                    <ShieldCheck size={16} color="#34d399" />
                    <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#f8fafc' }}>Pass d'Accès Salle</span>
                  </div>
                  <p style={{ fontSize: '0.785rem', color: '#94a3b8', marginBottom: '1.25rem', textAlign: 'center' }}>
                    Présentez ce QR code à l'accueil pour badger votre entrée.
                  </p>
                  <div style={{ 
                    padding: '1rem', 
                    background: '#ffffff', 
                    borderRadius: '16px',
                    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.4)',
                  }}>
                    <QRCode 
                      value={`member_checkin:${user.id}`} 
                      size={140} 
                      fgColor="#090d16" 
                      bgColor="#ffffff"
                      level="H"
                    />
                  </div>
                  <div style={{ marginTop: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981' }} />
                    <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#34d399' }}>Abonnement vérifié</span>
                  </div>
                </div>

                <Link href="/dashboard/calendar" style={{ textDecoration: 'none' }}>
                  <div 
                    className="data-card" 
                    style={{ 
                      cursor: 'pointer',
                      background: 'rgba(15, 23, 42, 0.65)',
                      border: '1px solid rgba(255, 255, 255, 0.08)',
                      borderRadius: '18px',
                      padding: '1.75rem',
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div>
                      <div style={{
                        width: '42px',
                        height: '42px',
                        borderRadius: '12px',
                        background: 'rgba(16, 185, 129, 0.15)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#34d399',
                        marginBottom: '1rem',
                      }}>
                        <Calendar size={20} />
                      </div>
                      <div style={{ fontWeight: 700, color: '#f8fafc', fontSize: '1.05rem', marginBottom: '0.35rem' }}>
                        Planning des cours
                      </div>
                      <div style={{ fontSize: '0.825rem', color: '#94a3b8', lineHeight: 1.5 }}>
                        Consultez la programmation des séances et réservez votre place.
                      </div>
                    </div>
                    <div style={{ marginTop: '1.5rem', color: '#34d399', fontSize: '0.85rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <span>Voir le planning</span>
                      <ArrowUpRight size={15} />
                    </div>
                  </div>
                </Link>

                <Link href="/dashboard/bookings" style={{ textDecoration: 'none' }}>
                  <div 
                    className="data-card" 
                    style={{ 
                      cursor: 'pointer',
                      background: 'rgba(15, 23, 42, 0.65)',
                      border: '1px solid rgba(255, 255, 255, 0.08)',
                      borderRadius: '18px',
                      padding: '1.75rem',
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div>
                      <div style={{
                        width: '42px',
                        height: '42px',
                        borderRadius: '12px',
                        background: 'rgba(56, 189, 248, 0.15)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#38bdf8',
                        marginBottom: '1rem',
                      }}>
                        <Ticket size={20} />
                      </div>
                      <div style={{ fontWeight: 700, color: '#f8fafc', fontSize: '1.05rem', marginBottom: '0.35rem' }}>
                        Mes Réservations
                      </div>
                      <div style={{ fontSize: '0.825rem', color: '#94a3b8', lineHeight: 1.5 }}>
                        Gérez vos séances réservées et consultez vos confirmations.
                      </div>
                    </div>
                    <div style={{ marginTop: '1.5rem', color: '#38bdf8', fontSize: '0.85rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <span>Mes réservations</span>
                      <ArrowUpRight size={15} />
                    </div>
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
