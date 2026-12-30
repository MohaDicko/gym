// src/pages/dashboard/billing.tsx — Portail Abonnement SaaS pour le gérant / admin de salle
import { useContext, useEffect, useState, FormEvent } from 'react';
import Head from 'next/head';
import {
  CheckCircle2,
  AlertTriangle,
  Clock,
  Ban,
  Banknote,
  Smartphone,
  Receipt,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { AuthContext } from '../_app';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import LoadingSpinner from '../../components/LoadingSpinner';
import { api } from '../../utils/api';

interface BillingSummary {
  tenantId: string;
  tenantName: string;
  saasPlan: string;
  effectiveStatus: 'TRIAL' | 'ACTIVE' | 'OVERDUE' | 'SUSPENDED';
  monthlyFeeXof: number;
  subscriptionEndDate?: string | null;
  lastPaymentAt?: string | null;
  daysRemaining: number;
  daysOverdue: number;
  isOverdue: boolean;
  isExpiringSoon: boolean;
}

interface BillingPayment {
  id: string;
  saasPlan: string;
  amountXof: number;
  provider: string;
  transactionRef: string;
  durationMonths: number;
  status: 'PAID' | 'PENDING_REVIEW' | 'REJECTED';
  createdAt: string;
}

interface BillingPortalData {
  subscription: BillingSummary;
  payments: BillingPayment[];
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
];

function formatFcfa(v: number) {
  return new Intl.NumberFormat('fr-FR').format(v);
}

function formatDate(d?: string | null) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });
}

export default function TenantBillingPage() {
  const { user, loading: authLoading } = useContext(AuthContext);
  const [data, setData] = useState<BillingPortalData | null>(null);
  const [loading, setLoading] = useState(true);

  const [declareOpen, setDeclareOpen] = useState(false);
  const [plan, setPlan] = useState('PRO');
  const [provider, setProvider] = useState('ORANGE_MONEY');
  const [months, setMonths] = useState(1);
  const [phone, setPhone] = useState('');
  const [txRef, setTxRef] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function loadBilling() {
    if (!user) return;
    try {
      const res = await api<BillingPortalData>('/billing/status');
      setData(res);
      setPlan(res.subscription.saasPlan || 'PRO');
    } catch (err: any) {
      toast.error(err?.message || 'Impossible de charger votre abonnement.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBilling();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  async function handleDeclarePayment(e: FormEvent) {
    e.preventDefault();
    if (!txRef.trim()) {
      toast.error('Veuillez saisir la référence de votre transaction.');
      return;
    }
    setSubmitting(true);
    try {
      await api('/billing/declare-payment', {
        method: 'POST',
        body: JSON.stringify({
          saasPlan: plan,
          provider,
          durationMonths: months,
          phoneNumber: phone || undefined,
          transactionRef: txRef.trim(),
        }),
      });
      toast.success('Déclaration envoyée ! Votre abonnement sera activé dès vérification.');
      setDeclareOpen(false);
      setTxRef('');
      setPhone('');
      await loadBilling();
    } catch (err: any) {
      toast.error(err?.message || 'Erreur lors de la déclaration.');
    } finally {
      setSubmitting(false);
    }
  }

  if (authLoading || loading) return <LoadingSpinner />;
  if (!user) return null;

  const sub = data?.subscription;
  const selectedPlanObj = SAAS_PLANS.find((p) => p.id === plan) ?? SAAS_PLANS[1];

  return (
    <>
      <Head>
        <title>Mon Abonnement SaaS — GymeFit</title>
      </Head>

      <div className="min-h-screen bg-[#F6F8F9] text-[#052026] flex flex-col">
        <Header />

        <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6">
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#052026]">
                Mon Abonnement GymeFit
              </h1>
              <p className="mt-1 text-sm text-[#4B5E64]">
                Suivez l&apos;état de votre licence SaaS, vos échéances et vos reçus en FCFA.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setDeclareOpen(true)}
              className="btn-legit-primary px-5 py-3 text-sm inline-flex items-center gap-2 cursor-pointer self-start"
            >
              <Banknote size={16} /> J&apos;ai payé — Déclarer mon règlement
            </button>
          </div>

          {sub && (
            <>
              {/* Carte Statut principal (À jour / Essai / En retard / Suspendu) */}
              <div
                className={`rounded-3xl p-6 sm:p-8 border ${
                  sub.effectiveStatus === 'OVERDUE' || sub.effectiveStatus === 'SUSPENDED'
                    ? 'bg-[#FEF2F2] border-[#FECACA]'
                    : sub.isExpiringSoon || sub.effectiveStatus === 'TRIAL'
                      ? 'bg-[#FFFBEB] border-[#FDE68A]'
                      : 'bg-white border-[#E4E9EC]'
                }`}
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div>
                    <div className="inline-flex items-center gap-2 mb-3">
                      {sub.effectiveStatus === 'ACTIVE' && (
                        <span className="badge badge-success">
                          <CheckCircle2 size={13} /> Abonnement à jour
                        </span>
                      )}
                      {sub.effectiveStatus === 'TRIAL' && (
                        <span className="badge badge-warning">
                          <Clock size={13} /> Période d&apos;essai gratuit
                        </span>
                      )}
                      {sub.effectiveStatus === 'OVERDUE' && (
                        <span className="badge badge-danger">
                          <AlertTriangle size={13} /> Paiement en retard de {sub.daysOverdue} jour(s)
                        </span>
                      )}
                      {sub.effectiveStatus === 'SUSPENDED' && (
                        <span className="badge badge-danger">
                          <Ban size={13} /> Compte suspendu
                        </span>
                      )}
                    </div>

                    <h2 className="font-display text-2xl font-extrabold text-[#052026]">
                      {sub.tenantName} · Forfait {sub.saasPlan}
                    </h2>

                    <p className="mt-2 text-sm text-[#4B5E64]">
                      {sub.effectiveStatus === 'OVERDUE' ? (
                        <strong className="text-[#B91C1C]">
                          Votre échéance du {formatDate(sub.subscriptionEndDate)} est dépassée. Merci de régler par Orange Money, Wave ou Moov Money puis de déclarer votre référence.
                        </strong>
                      ) : sub.effectiveStatus === 'SUSPENDED' ? (
                        <strong className="text-[#B91C1C]">
                          Votre accès est temporairement suspendu suite à un impayé. Régularisez votre abonnement pour réactiver immédiatement votre salle.
                        </strong>
                      ) : (
                        <>
                          Prochaine échéance le <strong className="text-[#052026]">{formatDate(sub.subscriptionEndDate)}</strong> ({sub.daysRemaining} jour(s) restant(s)).
                        </>
                      )}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-white border border-[#E4E9EC] px-6 py-4 text-left md:text-right shrink-0">
                    <div className="text-xs font-bold text-[#4B5E64]">Tarif mensuel</div>
                    <div className="mt-1 font-display text-3xl font-extrabold tabular-nums text-[#052026]">
                      {formatFcfa(sub.monthlyFeeXof)} <span className="text-sm font-mono text-[#E91E78]">FCFA</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Historique des paiements SaaS */}
              <div className="mt-6 rounded-2xl bg-white border border-[#E4E9EC] overflow-hidden">
                <div className="px-6 py-4 border-b border-[#E4E9EC] flex items-center gap-2">
                  <Receipt size={16} className="text-[#E91E78]" />
                  <h3 className="text-sm font-extrabold text-[#052026]">Historique de mes paiements SaaS</h3>
                </div>

                {data.payments.length === 0 ? (
                  <div className="p-8 text-center text-sm text-[#7A8B90]">
                    Aucun paiement enregistré pour le moment.
                  </div>
                ) : (
                  <div className="divide-y divide-[#F1F5F7]">
                    {data.payments.map((p) => (
                      <div key={p.id} className="px-6 py-4 flex items-center justify-between gap-4">
                        <div>
                          <div className="text-sm font-bold text-[#052026]">
                            Forfait {p.saasPlan} ({p.durationMonths} mois) · {p.provider}
                          </div>
                          <div className="text-xs text-[#4B5E64]">
                            {formatDate(p.createdAt)} · Réf. <span className="font-mono font-bold">{p.transactionRef}</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-mono text-sm font-extrabold text-[#052026] tabular-nums">
                            {formatFcfa(p.amountXof)} FCFA
                          </div>
                          <span
                            className={`mt-1 inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                              p.status === 'PAID'
                                ? 'bg-[#ECFDF5] text-[#0F7B52]'
                                : p.status === 'PENDING_REVIEW'
                                  ? 'bg-[#FFFBEB] text-[#B45309]'
                                  : 'bg-[#FEF2F2] text-[#B91C1C]'
                            }`}
                          >
                            {p.status === 'PAID' ? 'Validé' : p.status === 'PENDING_REVIEW' ? 'En vérification' : 'Refusé'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </main>

        <Footer />
      </div>

      {/* Modal Déclarer un paiement SaaS */}
      {declareOpen && (
        <div className="fixed inset-0 z-[100] bg-[#052026]/45 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="fixed inset-0" onClick={() => setDeclareOpen(false)} />
          <div className="relative z-10 w-full max-w-lg rounded-3xl bg-white border border-[#E4E9EC] shadow-[0_24px_64px_rgba(5,32,38,0.22)] p-6">
            <div className="flex items-center justify-between pb-4 border-b border-[#E4E9EC]">
              <div>
                <h2 className="text-lg font-extrabold text-[#052026]">Déclarer mon paiement SaaS</h2>
                <p className="text-xs text-[#4B5E64]">Indiquez la référence reçue par SMS (Orange Money, Wave, Moov…).</p>
              </div>
              <button
                type="button"
                onClick={() => setDeclareOpen(false)}
                className="w-8 h-8 rounded-full bg-[#F6F8F9] text-[#4B5E64] flex items-center justify-center cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleDeclarePayment} className="mt-5 space-y-4">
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
                  <label className="block text-xs font-bold text-[#052026] mb-1.5">Durée réglée</label>
                  <select value={months} onChange={(e) => setMonths(Number(e.target.value))} className="input">
                    <option value={1}>1 mois</option>
                    <option value={3}>3 mois</option>
                    <option value={6}>6 mois</option>
                    <option value={12}>12 mois</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#052026] mb-1.5">Téléphone payeur</label>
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
              </div>

              <div>
                <label className="block text-xs font-bold text-[#052026] mb-1.5">Référence de transaction (SMS) *</label>
                <input
                  type="text"
                  required
                  value={txRef}
                  onChange={(e) => setTxRef(e.target.value)}
                  placeholder="ex. OM-261230-88421"
                  className="input"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#052026] mb-1.5">Mode utilisé</label>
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
                  <div className="text-xs font-semibold text-[#4B5E64]">Montant déclaré</div>
                  <div className="font-mono text-xl font-extrabold text-[#052026] tabular-nums">
                    {formatFcfa(selectedPlanObj.price * months)} <span className="text-sm text-[#E91E78]">FCFA</span>
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-legit-primary px-6 py-3 text-sm cursor-pointer disabled:opacity-50"
                >
                  {submitting ? 'Envoi…' : 'Envoyer pour validation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
