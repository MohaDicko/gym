// src/pages/super-admin/index.tsx — Espace Super Admin : suivi des paiements SaaS des salles clientes
import { useContext, useEffect, useMemo, useState, FormEvent } from 'react';
import Head from 'next/head';
import {
  Building2,
  Banknote,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Search,
  ShieldCheck,
  X,
  Check,
  Ban,
  PlayCircle,
  Smartphone,
} from 'lucide-react';
import { toast } from 'sonner';
import { AuthContext } from '../_app';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import LoadingSpinner from '../../components/LoadingSpinner';
import { api } from '../../utils/api';

interface TenantBillingSummary {
  tenantId: string;
  tenantName: string;
  city?: string | null;
  contactPhone?: string | null;
  ownerEmail?: string | null;
  saasPlan: string;
  saasStatus: string;
  effectiveStatus: 'TRIAL' | 'ACTIVE' | 'OVERDUE' | 'SUSPENDED';
  monthlyFeeXof: number;
  subscriptionEndDate?: string | null;
  lastPaymentAt?: string | null;
  daysRemaining: number;
  daysOverdue: number;
  isOverdue: boolean;
  isExpiringSoon: boolean;
  gymsCount: number;
  usersCount: number;
  pendingPaymentsCount: number;
  createdAt: string;
}

interface PendingSaasPayment {
  id: string;
  tenantId: string;
  saasPlan: string;
  amountXof: number;
  provider: string;
  phoneNumber?: string | null;
  transactionRef: string;
  durationMonths: number;
  status: string;
  createdAt: string;
  tenant?: { name: string };
}

interface SuperAdminOverview {
  totalTenants: number;
  activeTenants: number;
  trialTenants: number;
  overdueTenants: number;
  suspendedTenants: number;
  monthlyRecurringRevenueXof: number;
  collectedThisMonthXof: number;
  overdueAmountXof: number;
  pendingDeclarationsCount: number;
  tenants: TenantBillingSummary[];
  pendingPayments: PendingSaasPayment[];
}

const SAAS_PLANS = [
  { id: 'STARTER', label: 'Essentiel', price: 15000 },
  { id: 'PRO', label: 'Club Pro', price: 30000 },
  { id: 'RESEAU', label: 'Réseau Sahel', price: 50000 },
];

const PROVIDERS = [
  { id: 'ORANGE_MONEY', label: 'Orange Money', color: '#E57A1A' },
  { id: 'WAVE', label: 'Wave', color: '#0EA5E9' },
  { id: 'MOOV_MONEY', label: 'Moov Money', color: '#2563EB' },
  { id: 'SAMA_MONEY', label: 'Sama Money', color: '#D97706' },
  { id: 'CASH', label: 'Espèces', color: '#16A36E' },
  { id: 'BANK_TRANSFER', label: 'Virement', color: '#052026' },
];

function formatFcfa(v: number) {
  return new Intl.NumberFormat('fr-FR').format(v);
}

function formatDate(d?: string | null) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
}

export default function SuperAdminPage() {
  const { user, loading: authLoading } = useContext(AuthContext);
  const [data, setData] = useState<SuperAdminOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'ALL' | 'OVERDUE' | 'ACTIVE' | 'TRIAL' | 'SUSPENDED'>('ALL');
  const [search, setSearch] = useState('');

  // Modal Encaisser une salle cliente
  const [selectedTenant, setSelectedTenant] = useState<TenantBillingSummary | null>(null);
  const [plan, setPlan] = useState('PRO');
  const [provider, setProvider] = useState('ORANGE_MONEY');
  const [months, setMonths] = useState(1);
  const [phone, setPhone] = useState('');
  const [txRef, setTxRef] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function loadOverview() {
    if (!user || user.role !== 'SUPER_ADMIN') {
      setLoading(false);
      return;
    }
    try {
      const res = await api<SuperAdminOverview>('/super-admin/overview');
      setData(res);
    } catch (err: any) {
      toast.error(err?.message || 'Impossible de charger les données Super Admin.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOverview();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const filteredTenants = useMemo(() => {
    if (!data) return [];
    return data.tenants.filter((t) => {
      if (filter !== 'ALL' && t.effectiveStatus !== filter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          t.tenantName.toLowerCase().includes(q) ||
          (t.ownerEmail || '').toLowerCase().includes(q) ||
          (t.city || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [data, filter, search]);

  async function handleRecordPayment(e: FormEvent) {
    e.preventDefault();
    if (!selectedTenant) return;
    setSubmitting(true);
    try {
      await api(`/super-admin/tenants/${selectedTenant.tenantId}/payments`, {
        method: 'POST',
        body: JSON.stringify({
          saasPlan: plan,
          provider,
          durationMonths: months,
          phoneNumber: phone || undefined,
          transactionRef: txRef || undefined,
        }),
      });
      toast.success(`Paiement validé pour ${selectedTenant.tenantName}`);
      setSelectedTenant(null);
      setPhone('');
      setTxRef('');
      await loadOverview();
    } catch (err: any) {
      toast.error(err?.message || 'Erreur lors de l’enregistrement.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleApproveDeclaration(paymentId: string) {
    try {
      await api(`/super-admin/payments/${paymentId}/approve`, { method: 'POST' });
      toast.success('Paiement approuvé et abonnement de la salle prolongé !');
      await loadOverview();
    } catch (err: any) {
      toast.error(err?.message || 'Erreur lors de la validation.');
    }
  }

  async function handleRejectDeclaration(paymentId: string) {
    try {
      await api(`/super-admin/payments/${paymentId}/reject`, { method: 'POST' });
      toast.info('Déclaration rejetée.');
      await loadOverview();
    } catch (err: any) {
      toast.error(err?.message || 'Erreur lors du rejet.');
    }
  }

  async function handleToggleSuspend(t: TenantBillingSummary) {
    const nextStatus = t.effectiveStatus === 'SUSPENDED' ? 'ACTIVE' : 'SUSPENDED';
    try {
      await api(`/super-admin/tenants/${t.tenantId}/status`, {
        method: 'PUT',
        body: JSON.stringify({ saasStatus: nextStatus }),
      });
      toast.success(nextStatus === 'SUSPENDED' ? `${t.tenantName} suspendu.` : `${t.tenantName} réactivé.`);
      await loadOverview();
    } catch (err: any) {
      toast.error(err?.message || 'Impossible de modifier le statut.');
    }
  }

  if (authLoading || loading) return <LoadingSpinner />;
  if (!user) return null;

  if (user.role !== 'SUPER_ADMIN') {
    return (
      <div className="min-h-screen bg-[#F6F8F9] flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center p-6">
          <div className="rounded-2xl bg-white border border-[#E4E9EC] p-8 max-w-md text-center">
            <ShieldCheck size={32} className="mx-auto text-[#E91E78]" />
            <h1 className="mt-3 font-display text-xl font-extrabold text-[#052026]">Accès réservé Super Admin</h1>
            <p className="mt-2 text-sm text-[#4B5E64]">
              Cet espace est réservé au propriétaire de la plateforme GymeFit pour suivre les paiements des salles clientes.
            </p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const selectedPlanObj = SAAS_PLANS.find((p) => p.id === plan) ?? SAAS_PLANS[1];

  return (
    <>
      <Head>
        <title>Super Admin — Suivi des Salles &amp; Paiements SaaS · GymeFit</title>
      </Head>

      <div className="min-h-screen bg-[#F6F8F9] text-[#052026] flex flex-col">
        <Header />

        <main className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 py-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#E91E78]">
                <ShieldCheck size={14} /> Espace Super Admin · GymeFit HQ
              </div>
              <h1 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-[#052026]">
                Suivi des Salles Clientes &amp; Paiements FCFA
              </h1>
            </div>
          </div>

          {data && (
            <>
              {/* 4 KPIs Financiers SaaS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="surface-card p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#4B5E64]">Encaissé ce mois</span>
                    <Banknote size={18} className="text-[#16A36E]" />
                  </div>
                  <div className="mt-3 font-display text-2xl sm:text-3xl font-extrabold tabular-nums text-[#052026]">
                    {formatFcfa(data.collectedThisMonthXof)} <span className="text-sm font-mono text-[#16A36E]">FCFA</span>
                  </div>
                  <div className="mt-1 text-xs text-[#4B5E64]">MRR actif : {formatFcfa(data.monthlyRecurringRevenueXof)} FCFA</div>
                </div>

                <div className="surface-card p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#4B5E64]">Salles en retard</span>
                    <AlertTriangle size={18} className="text-[#DC2626]" />
                  </div>
                  <div className="mt-3 font-display text-2xl sm:text-3xl font-extrabold tabular-nums text-[#DC2626]">
                    {data.overdueTenants}
                  </div>
                  <div className="mt-1 text-xs font-bold text-[#B91C1C]">
                    Impayés : {formatFcfa(data.overdueAmountXof)} FCFA
                  </div>
                </div>

                <div className="surface-card p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#4B5E64]">Salles clientes</span>
                    <Building2 size={18} className="text-[#E91E78]" />
                  </div>
                  <div className="mt-3 font-display text-2xl sm:text-3xl font-extrabold tabular-nums text-[#052026]">
                    {data.totalTenants}
                  </div>
                  <div className="mt-1 text-xs text-[#4B5E64]">
                    {data.activeTenants} actives · {data.trialTenants} en essai · {data.suspendedTenants} suspendues
                  </div>
                </div>

                <div className="surface-card p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#4B5E64]">Déclarations à valider</span>
                    <Clock size={18} className="text-[#D97706]" />
                  </div>
                  <div className="mt-3 font-display text-2xl sm:text-3xl font-extrabold tabular-nums text-[#052026]">
                    {data.pendingDeclarationsCount}
                  </div>
                  <div className="mt-1 text-xs text-[#4B5E64]">Règlements déclarés par les gérants</div>
                </div>
              </div>

              {/* Paiements déclarés par les salles en attente de validation */}
              {data.pendingPayments.length > 0 && (
                <div className="mt-6 rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] p-5">
                  <h2 className="text-sm font-extrabold text-[#92400E] mb-3">
                    Paiements déclarés à vérifier ({data.pendingPayments.length})
                  </h2>
                  <div className="space-y-2.5">
                    {data.pendingPayments.map((p) => (
                      <div
                        key={p.id}
                        className="rounded-xl bg-white border border-[#FDE68A] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div>
                          <div className="text-sm font-bold text-[#052026]">
                            {p.tenant?.name || p.tenantId} —{' '}
                            <span className="font-mono text-[#E91E78]">{formatFcfa(p.amountXof)} FCFA</span>
                          </div>
                          <div className="text-xs text-[#4B5E64]">
                            {p.provider} · Réf. <span className="font-mono font-bold">{p.transactionRef}</span> · {p.durationMonths} mois ({p.saasPlan})
                            {p.phoneNumber ? ` · ${p.phoneNumber}` : ''}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleApproveDeclaration(p.id)}
                            className="px-4 py-2 rounded-full bg-[#16A36E] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#118056]"
                          >
                            <Check size={14} /> Valider &amp; Activer
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRejectDeclaration(p.id)}
                            className="px-3.5 py-2 rounded-full bg-white border border-[#FECACA] text-[#DC2626] text-xs font-bold cursor-pointer hover:bg-[#FEF2F2]"
                          >
                            Rejeter
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Filtres + Tableau de toutes les salles clientes */}
              <div className="mt-6 rounded-2xl bg-white border border-[#E4E9EC] overflow-hidden">
                <div className="p-5 border-b border-[#E4E9EC] flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {[
                      { id: 'ALL', label: `Toutes (${data.totalTenants})` },
                      { id: 'OVERDUE', label: `En retard (${data.overdueTenants})` },
                      { id: 'ACTIVE', label: `À jour (${data.activeTenants})` },
                      { id: 'TRIAL', label: `Essai (${data.trialTenants})` },
                      { id: 'SUSPENDED', label: `Suspendues (${data.suspendedTenants})` },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setFilter(tab.id as any)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                          filter === tab.id
                            ? 'bg-[#052026] text-white'
                            : 'bg-[#F6F8F9] text-[#4B5E64] hover:text-[#052026]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <div className="relative w-full md:w-72">
                    <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7A8B90]" />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Rechercher une salle ou un email…"
                      className="input has-icon-left py-2 text-xs"
                    />
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#F6F8F9] border-b border-[#E4E9EC] text-[11px] uppercase tracking-wider font-bold text-[#4B5E64]">
                        <th className="px-5 py-3">Salle cliente</th>
                        <th className="px-5 py-3">Forfait &amp; Tarif</th>
                        <th className="px-5 py-3">Statut paiement</th>
                        <th className="px-5 py-3">Échéance</th>
                        <th className="px-5 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F1F5F7] text-sm">
                      {filteredTenants.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-5 py-10 text-center text-sm text-[#7A8B90]">
                            Aucune salle trouvée pour ce filtre.
                          </td>
                        </tr>
                      ) : (
                        filteredTenants.map((t) => (
                          <tr key={t.tenantId} className="hover:bg-[#F6F8F9]/60">
                            <td className="px-5 py-4">
                              <div className="font-bold text-[#052026]">{t.tenantName}</div>
                              <div className="text-xs text-[#4B5E64]">
                                {t.ownerEmail || '—'} {t.contactPhone ? `· ${t.contactPhone}` : ''}
                              </div>
                            </td>
                            <td className="px-5 py-4">
                              <div className="font-bold text-xs text-[#052026]">{t.saasPlan}</div>
                              <div className="font-mono text-xs text-[#4B5E64] tabular-nums">
                                {formatFcfa(t.monthlyFeeXof)} FCFA/mois
                              </div>
                            </td>
                            <td className="px-5 py-4">
                              {t.effectiveStatus === 'ACTIVE' && (
                                <span className="badge badge-success">
                                  <CheckCircle2 size={12} /> À jour ({t.daysRemaining}j)
                                </span>
                              )}
                              {t.effectiveStatus === 'TRIAL' && (
                                <span className="badge badge-warning">
                                  <Clock size={12} /> Essai ({t.daysRemaining}j restants)
                                </span>
                              )}
                              {t.effectiveStatus === 'OVERDUE' && (
                                <span className="badge badge-danger">
                                  <AlertTriangle size={12} /> En retard ({t.daysOverdue}j)
                                </span>
                              )}
                              {t.effectiveStatus === 'SUSPENDED' && (
                                <span className="badge badge-danger">
                                  <Ban size={12} /> Suspendue
                                </span>
                              )}
                            </td>
                            <td className="px-5 py-4 text-xs font-mono text-[#4B5E64]">
                              {formatDate(t.subscriptionEndDate)}
                            </td>
                            <td className="px-5 py-4 text-right">
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedTenant(t);
                                    setPlan(t.saasPlan || 'PRO');
                                  }}
                                  className="btn-legit-primary px-3.5 py-1.5 text-xs cursor-pointer"
                                >
                                  Encaisser
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleToggleSuspend(t)}
                                  className="px-3 py-1.5 rounded-full border border-[#D5DEE3] text-xs font-bold text-[#4B5E64] hover:text-[#052026] cursor-pointer inline-flex items-center gap-1"
                                  title={t.effectiveStatus === 'SUSPENDED' ? 'Réactiver' : 'Suspendre'}
                                >
                                  {t.effectiveStatus === 'SUSPENDED' ? <PlayCircle size={13} /> : <Ban size={13} />}
                                  {t.effectiveStatus === 'SUSPENDED' ? 'Réactiver' : 'Suspendre'}
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </main>

        <Footer />
      </div>

      {/* Modal Encaisser un paiement SaaS d'une salle cliente */}
      {selectedTenant && (
        <div className="fixed inset-0 z-[100] bg-[#052026]/45 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="fixed inset-0" onClick={() => setSelectedTenant(null)} />
          <div className="relative z-10 w-full max-w-lg rounded-3xl bg-white border border-[#E4E9EC] shadow-[0_24px_64px_rgba(5,32,38,0.22)] p-6">
            <div className="flex items-center justify-between pb-4 border-b border-[#E4E9EC]">
              <div>
                <h2 className="text-lg font-extrabold text-[#052026]">Encaisser {selectedTenant.tenantName}</h2>
                <p className="text-xs text-[#4B5E64]">Passe immédiatement la salle en statut « À jour » et prolonge son échéance.</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTenant(null)}
                className="w-8 h-8 rounded-full bg-[#F6F8F9] text-[#4B5E64] flex items-center justify-center cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleRecordPayment} className="mt-5 space-y-4">
              <div className="grid grid-cols-3 gap-2">
                {SAAS_PLANS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPlan(p.id)}
                    className={`p-3 rounded-xl border text-left cursor-pointer ${
                      plan === p.id ? 'bg-[#FDF2F7] border-[#E91E78]' : 'bg-[#F6F8F9] border-[#E4E9EC]'
                    }`}
                  >
                    <div className="text-xs font-extrabold text-[#052026]">{p.label}</div>
                    <div className="font-mono text-xs font-bold text-[#E91E78] mt-0.5">{formatFcfa(p.price)} F</div>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#052026] mb-1.5">Durée</label>
                  <select value={months} onChange={(e) => setMonths(Number(e.target.value))} className="input">
                    <option value={1}>1 mois</option>
                    <option value={3}>3 mois</option>
                    <option value={6}>6 mois</option>
                    <option value={12}>12 mois</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#052026] mb-1.5">Réf. transaction</label>
                  <input
                    type="text"
                    value={txRef}
                    onChange={(e) => setTxRef(e.target.value)}
                    placeholder="Auto si vide"
                    className="input"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#052026] mb-1.5">Téléphone payeur (optionnel)</label>
                <div className="input-wrapper">
                  <span className="input-icon-left"><Smartphone size={14} /></span>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+223 70 00 00 00"
                    className="input has-icon-left"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#052026] mb-1.5">Mode de règlement</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {PROVIDERS.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setProvider(m.id)}
                      className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-2 cursor-pointer ${
                        provider === m.id ? 'bg-[#FDF2F7] border-[#E91E78] text-[#052026]' : 'bg-white border-[#E4E9EC] text-[#4B5E64]'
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
                  <div className="text-xs font-semibold text-[#4B5E64]">Montant SaaS</div>
                  <div className="font-mono text-xl font-extrabold text-[#052026] tabular-nums">
                    {formatFcfa(selectedPlanObj.price * months)} <span className="text-sm text-[#E91E78]">FCFA</span>
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-legit-primary px-6 py-3 text-sm cursor-pointer disabled:opacity-50"
                >
                  {submitting ? 'Enregistrement…' : 'Confirmer le paiement'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
