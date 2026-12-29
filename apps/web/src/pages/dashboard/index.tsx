// src/pages/dashboard/index.tsx — Bright Daylight Dashboard (LegitFit-inspired · Mali & Sahel)
import { useContext, useEffect, useState, FormEvent } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import {
  Building2,
  Users,
  Layers,
  Ticket,
  ArrowUpRight,
  Calendar,
  QrCode,
  ShieldCheck,
  CheckCircle2,
  Plus,
  Banknote,
  X,
  Check,
  Smartphone,
} from 'lucide-react';
import { toast } from 'sonner';
import { AuthContext } from '../_app';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import LoadingSpinner from '../../components/LoadingSpinner';
import { api } from '../../utils/api';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import QRCode from 'react-qr-code';

interface Stats {
  gyms: number;
  members: number;
  classes: number;
  bookings: number;
}

interface TenantUser {
  id: string;
  email: string;
  firstName?: string | null;
  lastName?: string | null;
  role: string;
}

const KPI_CONFIG = [
  { key: 'gyms' as const, label: 'Mes Salles', hint: 'Gérer', icon: Building2, bg: '#FDF2F7', color: '#E91E78', href: '/dashboard/gyms' },
  { key: 'members' as const, label: 'Abonnements actifs', hint: 'Voir', icon: Users, bg: '#ECFDF5', color: '#16A36E', href: '/dashboard/memberships' },
  { key: 'classes' as const, label: 'Cours programmés', hint: 'Planning', icon: Layers, bg: '#F5F3FF', color: '#7C5CFC', href: '/dashboard/classes' },
  { key: 'bookings' as const, label: 'Réservations', hint: 'Entrées', icon: Ticket, bg: '#FFFBEB', color: '#D97706', href: '/dashboard/bookings' },
];

const QUICK_ACTIONS = [
  { href: '/dashboard/memberships', label: 'Membres & Abonnements', desc: 'Voir qui est à jour de cotisation ou relancer un membre', icon: Users },
  { href: '/dashboard/gyms', label: 'Gérer mes Salles', desc: 'Ajouter une salle, son adresse et son numéro de téléphone', icon: Building2 },
  { href: '/dashboard/classes', label: 'Programmer un Cours', desc: 'Définir les horaires et le nombre de places disponibles', icon: Layers },
  { href: '/dashboard/bookings', label: 'Réservations & Entrées', desc: 'Contrôler les réservations des séances en un coup d’œil', icon: Ticket },
];

const PAYMENT_METHODS = [
  { id: 'ORANGE_MONEY', label: 'Orange Money', color: '#E57A1A' },
  { id: 'WAVE', label: 'Wave', color: '#0EA5E9' },
  { id: 'MOOV_MONEY', label: 'Moov Money', color: '#2563EB' },
  { id: 'SAMA_MONEY', label: 'Sama Money', color: '#D97706' },
  { id: 'CASH', label: 'Espèces (Guichet)', color: '#16A36E' },
];

const PLANS_XOF = [
  { id: 'BASIC', label: 'Essentiel', price: 15000 },
  { id: 'PREMIUM', label: 'Club Pro', price: 30000 },
  { id: 'VIP', label: 'VIP', price: 50000 },
];

const PIE_COLORS = ['#E91E78', '#16A36E', '#7C5CFC'];

function formatFcfa(amount: number) {
  return new Intl.NumberFormat('fr-FR').format(amount);
}

export default function Dashboard() {
  const { user, loading: authLoading } = useContext(AuthContext);
  const [stats, setStats] = useState<Stats>({ gyms: 0, members: 0, classes: 0, bookings: 0 });
  const [statsLoading, setStatsLoading] = useState(true);
  const [tenantUsers, setTenantUsers] = useState<TenantUser[]>([]);
  const [chartData, setChartData] = useState<{ bookingsChart: any[]; pieChart: any[] }>({
    bookingsChart: [],
    pieChart: [],
  });

  const [payOpen, setPayOpen] = useState(false);
  const [payUserId, setPayUserId] = useState('');
  const [payPlan, setPayPlan] = useState('BASIC');
  const [payProvider, setPayProvider] = useState('ORANGE_MONEY');
  const [payPhone, setPayPhone] = useState('');
  const [payMonths, setPayMonths] = useState(1);
  const [paySubmitting, setPaySubmitting] = useState(false);

  const isAdminOrManager = user?.role === 'ADMIN' || user?.role === 'MANAGER';

  async function loadDashboardData() {
    if (!user || !isAdminOrManager) {
      setStatsLoading(false);
      return;
    }

    try {
      const [gyms, members, classes, bookings, usersRes] = await Promise.allSettled([
        api<any[]>('/gyms'),
        api<any[]>('/memberships'),
        api<any[]>('/classes'),
        api<any[]>('/bookings'),
        api<TenantUser[]>('/auth/users'),
      ]);

      const memsList = members.status === 'fulfilled' ? members.value : [];
      const booksList = bookings.status === 'fulfilled' ? bookings.value : [];
      const usersList = usersRes.status === 'fulfilled' ? usersRes.value : [];

      setTenantUsers(usersList);
      if (usersList.length > 0 && !payUserId) {
        setPayUserId(usersList[0].id);
      }

      setStats({
        gyms: gyms.status === 'fulfilled' ? gyms.value.length : 0,
        members: memsList.length,
        classes: classes.status === 'fulfilled' ? classes.value.length : 0,
        bookings: booksList.length,
      });

      const plans = { BASIC: 0, PREMIUM: 0, VIP: 0 };
      memsList.forEach((m) => {
        if (m.plan === 'BASIC') plans.BASIC++;
        else if (m.plan === 'PREMIUM') plans.PREMIUM++;
        else if (m.plan === 'VIP') plans.VIP++;
      });

      const pieChart = [
        { name: 'Essentiel (15 000 F)', value: plans.BASIC },
        { name: 'Club Pro (30 000 F)', value: plans.PREMIUM },
        { name: 'VIP (50 000 F)', value: plans.VIP },
      ].filter((p) => p.value > 0);

      const days = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
      const today = new Date();
      const bookingsChart = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(today.getDate() - i);
        const dayName = days[d.getDay()];
        const dateString = d.toISOString().split('T')[0];
        const count = booksList.filter((b) => (b.createdAt || '').startsWith(dateString)).length;
        bookingsChart.push({ name: dayName, val: count });
      }

      setChartData({
        bookingsChart,
        pieChart: pieChart.length ? pieChart : [{ name: 'Aucun abonnement encore', value: 1 }],
      });
    } catch (_) {
    } finally {
      setStatsLoading(false);
    }
  }

  useEffect(() => {
    loadDashboardData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, isAdminOrManager]);

  async function handleQuickPayment(e: FormEvent) {
    e.preventDefault();
    if (!payUserId) {
      toast.error('Veuillez choisir un membre.');
      return;
    }
    setPaySubmitting(true);
    try {
      const res = await api<{ amount: number; transactionRef: string }>('/payments/local-payment', {
        method: 'POST',
        body: JSON.stringify({
          userId: payUserId,
          plan: payPlan,
          provider: payProvider,
          phoneNumber: payPhone || undefined,
          durationMonths: payMonths,
        }),
      });
      toast.success(`Paiement validé : ${formatFcfa(res.amount)} FCFA (Réf. ${res.transactionRef})`);
      setPayOpen(false);
      setPayPhone('');
      await loadDashboardData();
    } catch (err: any) {
      toast.error(err?.message || 'Impossible d’enregistrer le paiement.');
    } finally {
      setPaySubmitting(false);
    }
  }

  if (authLoading) return <LoadingSpinner />;
  if (!user) return null;

  const firstName = user.firstName || (user.email ? user.email.split('@')[0] : 'Responsable');
  const selectedPlanObj = PLANS_XOF.find((p) => p.id === payPlan) ?? PLANS_XOF[0];
  const totalPayAmount = selectedPlanObj.price * payMonths;
  const needsOnboarding = isAdminOrManager && !statsLoading && (stats.gyms === 0 || stats.members === 0 || stats.classes === 0);

  return (
    <>
      <Head>
        <title>Accueil — GymeFit Mali</title>
      </Head>

      <div className="min-h-screen bg-[#F6F8F9] text-[#052026] flex flex-col">
        <Header />

        <main className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 py-8">
          {/* Header simple & orienté action */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6">
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#052026]">
                Bonjour, {firstName}
              </h1>
              <p className="mt-1 text-sm text-[#4B5E64]">
                Tout ce qu&apos;il faut pour gérer votre salle aujourd&apos;hui, en un clic.
              </p>
            </div>

            {isAdminOrManager && (
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setPayOpen(true)}
                  className="btn-legit-primary px-5 py-2.5 text-sm inline-flex items-center gap-2 cursor-pointer"
                >
                  <Banknote size={16} /> Encaisser un paiement
                </button>
                <Link
                  href="/dashboard/classes"
                  className="btn-legit-secondary px-5 py-2.5 text-sm inline-flex items-center gap-2"
                >
                  <Plus size={15} /> Nouveau cours
                </Link>
              </div>
            )}
          </div>

          {isAdminOrManager ? (
            <>
              {/* Guide de démarrage en 3 étapes */}
              {needsOnboarding && (
                <div className="mb-6 rounded-2xl bg-white border border-[#FBCFE8] p-5 shadow-sm">
                  <h2 className="text-sm font-extrabold text-[#052026]">Démarrez en 3 étapes simples</h2>
                  <p className="text-xs text-[#4B5E64] mt-0.5 mb-4">Configurez votre salle en moins de 2 minutes.</p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {[
                      { done: stats.gyms > 0, step: '1', title: 'Ajouter votre salle', href: '/dashboard/gyms', cta: 'Ajouter' },
                      { done: stats.members > 0, step: '2', title: 'Enregistrer un abonnement', action: () => setPayOpen(true), cta: 'Encaisser' },
                      { done: stats.classes > 0, step: '3', title: 'Créer un premier cours', href: '/dashboard/classes', cta: 'Créer' },
                    ].map((item) => (
                      <div
                        key={item.step}
                        className={`rounded-xl p-3.5 border flex items-center justify-between gap-3 ${
                          item.done ? 'bg-[#ECFDF5] border-[#A7F3D0]' : 'bg-[#F6F8F9] border-[#E4E9EC]'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className={`w-6 h-6 rounded-full text-xs font-extrabold flex items-center justify-center shrink-0 ${
                              item.done ? 'bg-[#16A36E] text-white' : 'bg-[#052026] text-white'
                            }`}
                          >
                            {item.done ? <Check size={13} strokeWidth={3} /> : item.step}
                          </span>
                          <span className={`text-xs font-bold ${item.done ? 'text-[#0F7B52] line-through' : 'text-[#052026]'}`}>
                            {item.title}
                          </span>
                        </div>
                        {!item.done &&
                          (item.href ? (
                            <Link href={item.href} className="text-xs font-extrabold text-[#E91E78] hover:underline shrink-0">
                              {item.cta} →
                            </Link>
                          ) : (
                            <button
                              type="button"
                              onClick={item.action}
                              className="text-xs font-extrabold text-[#E91E78] hover:underline shrink-0 cursor-pointer"
                            >
                              {item.cta} →
                            </button>
                          ))}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* KPI Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {KPI_CONFIG.map((kpi) => {
                  const Icon = kpi.icon;
                  return (
                    <Link
                      key={kpi.key}
                      href={kpi.href}
                      className="surface-card p-5 flex flex-col justify-between group"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-[#4B5E64]">{kpi.label}</span>
                        <div
                          style={{ backgroundColor: kpi.bg, color: kpi.color }}
                          className="w-9 h-9 rounded-xl flex items-center justify-center"
                        >
                          <Icon size={18} />
                        </div>
                      </div>
                      <div className="mt-4 flex items-baseline justify-between">
                        <span className="font-display text-3xl font-extrabold tabular-nums text-[#052026]">
                          {statsLoading ? '—' : stats[kpi.key]}
                        </span>
                        <span className="text-xs font-bold text-[#7A8B90] group-hover:text-[#E91E78] inline-flex items-center gap-1 transition-colors">
                          {kpi.hint} <ArrowUpRight size={13} />
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>

              {/* Graphiques */}
              <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-8 rounded-2xl bg-white border border-[#E4E9EC] p-6">
                  <h2 className="text-base font-extrabold text-[#052026]">Fréquentation de la semaine</h2>
                  <p className="text-xs text-[#4B5E64] mt-0.5 mb-5">Réservations enregistrées sur les 7 derniers jours</p>

                  <div className="h-[250px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData.bookingsChart} margin={{ top: 8, right: 12, left: -24, bottom: 0 }}>
                        <defs>
                          <linearGradient id="legitPinkFill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#E91E78" stopOpacity={0.22} />
                            <stop offset="95%" stopColor="#E91E78" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F4" vertical={false} />
                        <XAxis dataKey="name" stroke="#7A8B90" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis stroke="#7A8B90" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#FFFFFF',
                            border: '1px solid #E4E9EC',
                            borderRadius: '12px',
                            fontSize: '12px',
                            color: '#052026',
                          }}
                        />
                        <Area
                          type="monotone"
                          dataKey="val"
                          name="Réservations"
                          stroke="#E91E78"
                          strokeWidth={2.5}
                          fillOpacity={1}
                          fill="url(#legitPinkFill)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="lg:col-span-4 rounded-2xl bg-white border border-[#E4E9EC] p-6 flex flex-col justify-between">
                  <div>
                    <h2 className="text-base font-extrabold text-[#052026]">Forfaits des membres</h2>
                    <p className="text-xs text-[#4B5E64] mt-0.5">Répartition des abonnements actifs</p>
                  </div>

                  <div className="h-[195px] w-full my-2">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={chartData.pieChart}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={54}
                          outerRadius={78}
                          paddingAngle={3}
                          stroke="#FFFFFF"
                          strokeWidth={3}
                        >
                          {chartData.pieChart.map((_, index) => (
                            <Cell key={index} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#FFFFFF',
                            border: '1px solid #E4E9EC',
                            borderRadius: '12px',
                            fontSize: '12px',
                            color: '#052026',
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="space-y-1.5 pt-3 border-t border-[#F1F5F7]">
                    {chartData.pieChart.map((entry, idx) => (
                      <div key={entry.name} className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-2 font-medium text-[#4B5E64]">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                          />
                          {entry.name}
                        </span>
                        <span className="font-mono font-bold tabular-nums text-[#052026]">{entry.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Actions rapides */}
              <div className="mt-6 rounded-2xl bg-white border border-[#E4E9EC] overflow-hidden">
                <div className="px-6 py-4 border-b border-[#E4E9EC]">
                  <h2 className="text-sm font-extrabold text-[#052026]">Actions rapides</h2>
                </div>
                <div className="divide-y divide-[#F1F5F7]">
                  {QUICK_ACTIONS.map((op) => {
                    const Icon = op.icon;
                    return (
                      <Link
                        key={op.href}
                        href={op.href}
                        className="px-6 py-4 flex items-center justify-between gap-4 hover:bg-[#F6F8F9] transition-colors group"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div className="w-9 h-9 rounded-xl bg-[#FDF2F7] text-[#E91E78] flex items-center justify-center shrink-0">
                            <Icon size={17} />
                          </div>
                          <div className="min-w-0">
                            <div className="text-sm font-bold text-[#052026] group-hover:text-[#E91E78] transition-colors truncate">
                              {op.label}
                            </div>
                            <div className="text-xs text-[#4B5E64] truncate">{op.desc}</div>
                          </div>
                        </div>
                        <ArrowUpRight size={16} className="text-[#7A8B90] group-hover:text-[#E91E78] shrink-0" />
                      </Link>
                    );
                  })}
                </div>
              </div>
            </>
          ) : (
            /* Vue Adhérent */
            <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 rounded-2xl bg-white border border-[#E4E9EC] p-6 flex flex-col items-center text-center">
                <div className="flex items-center gap-2 text-xs font-extrabold text-[#16A36E] mb-4">
                  <QrCode size={14} /> MON PASS D&apos;ENTRÉE
                </div>
                <div className="p-4 bg-[#F6F8F9] border border-[#E4E9EC] rounded-2xl">
                  <QRCode value={`GYME:${user.tenantId}:${user.id}`} size={168} />
                </div>
                <div className="mt-4 font-extrabold text-base text-[#052026]">{firstName}</div>
                <div className="text-xs text-[#4B5E64] mt-0.5">{user.email}</div>
                <div className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-[#16A36E]">
                  <CheckCircle2 size={14} /> Montrez ce QR Code à l&apos;accueil
                </div>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 content-start">
                <Link href="/dashboard/calendar" className="surface-card p-6">
                  <Calendar size={20} className="text-[#E91E78]" />
                  <div className="mt-3 font-extrabold text-base text-[#052026]">Réserver un cours</div>
                  <p className="mt-1 text-xs text-[#4B5E64]">Choisissez votre séance et réservez en 1 clic.</p>
                </Link>
                <Link href="/dashboard/bookings" className="surface-card p-6">
                  <Ticket size={20} className="text-[#16A36E]" />
                  <div className="mt-3 font-extrabold text-base text-[#052026]">Mes réservations</div>
                  <p className="mt-1 text-xs text-[#4B5E64]">Consultez ou annulez vos séances à venir.</p>
                </Link>
                <div className="sm:col-span-2 rounded-2xl bg-white border border-[#E4E9EC] p-5 flex items-center gap-3">
                  <ShieldCheck size={18} className="text-[#E91E78] shrink-0" />
                  <p className="text-xs text-[#4B5E64]">
                    Pour renouveler votre abonnement en FCFA (Orange Money, Wave, Moov Money ou Espèces), adressez-vous à l&apos;accueil de votre salle.
                  </p>
                </div>
              </div>
            </div>
          )}
        </main>

        <Footer />
      </div>

      {/* Modal d'encaissement rapide Mobile Money / Espèces (FCFA) */}
      {payOpen && (
        <div className="fixed inset-0 z-[100] bg-[#052026]/45 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="fixed inset-0" onClick={() => setPayOpen(false)} />
          <div className="relative z-10 w-full max-w-lg rounded-3xl bg-white border border-[#E4E9EC] shadow-[0_24px_64px_rgba(5,32,38,0.22)] p-6">
            <div className="flex items-center justify-between pb-4 border-b border-[#E4E9EC]">
              <div>
                <h2 className="text-lg font-extrabold text-[#052026]">Encaisser un paiement (FCFA)</h2>
                <p className="text-xs text-[#4B5E64]">Active ou prolonge immédiatement l&apos;abonnement du membre.</p>
              </div>
              <button
                type="button"
                onClick={() => setPayOpen(false)}
                className="w-8 h-8 rounded-full bg-[#F6F8F9] text-[#4B5E64] hover:text-[#052026] flex items-center justify-center cursor-pointer"
                aria-label="Fermer"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleQuickPayment} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#052026] mb-1.5">1. Membre</label>
                <select value={payUserId} onChange={(e) => setPayUserId(e.target.value)} className="input" required>
                  {tenantUsers.length === 0 && <option value="">Aucun membre trouvé</option>}
                  {tenantUsers.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.firstName ? `${u.firstName} ${u.lastName ?? ''}`.trim() : u.email} ({u.email})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {PLANS_XOF.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPayPlan(p.id)}
                    className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                      payPlan === p.id
                        ? 'bg-[#FDF2F7] border-[#E91E78] text-[#052026]'
                        : 'bg-[#F6F8F9] border-[#E4E9EC] text-[#4B5E64] hover:border-[#CBD5DC]'
                    }`}
                  >
                    <div className="text-xs font-extrabold">{p.label}</div>
                    <div className="mt-0.5 font-mono text-xs font-bold text-[#E91E78] tabular-nums">
                      {formatFcfa(p.price)} F
                    </div>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#052026] mb-1.5">Durée</label>
                  <select value={payMonths} onChange={(e) => setPayMonths(Number(e.target.value))} className="input">
                    <option value={1}>1 mois</option>
                    <option value={3}>3 mois</option>
                    <option value={6}>6 mois</option>
                    <option value={12}>12 mois</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#052026] mb-1.5">Téléphone (optionnel)</label>
                  <div className="input-wrapper">
                    <span className="input-icon-left"><Smartphone size={14} /></span>
                    <input
                      type="tel"
                      value={payPhone}
                      onChange={(e) => setPayPhone(e.target.value)}
                      placeholder="+223 70 00 00 00"
                      className="input has-icon-left"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#052026] mb-1.5">2. Mode de paiement</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {PAYMENT_METHODS.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setPayProvider(m.id)}
                      className={`px-3 py-2.5 rounded-xl border text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer ${
                        payProvider === m.id
                          ? 'bg-[#FDF2F7] border-[#E91E78] text-[#052026]'
                          : 'bg-white border-[#E4E9EC] text-[#4B5E64] hover:border-[#CBD5DC]'
                      }`}
                    >
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: m.color }} />
                      <span className="truncate">{m.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-[#E4E9EC] flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-semibold text-[#4B5E64]">Total à encaisser</div>
                  <div className="font-mono text-xl font-extrabold text-[#052026] tabular-nums">
                    {formatFcfa(totalPayAmount)} <span className="text-sm text-[#E91E78]">FCFA</span>
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={paySubmitting || !payUserId}
                  className="btn-legit-primary px-6 py-3 text-sm cursor-pointer disabled:opacity-50"
                >
                  {paySubmitting ? 'Validation…' : 'Valider le paiement'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
