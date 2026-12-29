// src/pages/dashboard/memberships.tsx
import { useEffect, useState, useContext, useMemo } from 'react';
import Head from 'next/head';
import { 
  Users, 
  UserPlus, 
  Plus, 
  Search, 
  Calendar, 
  Receipt, 
  CreditCard, 
  Edit3, 
  Trash2, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  Phone,
  Banknote
} from 'lucide-react';
import { toast } from 'sonner';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import LoadingSpinner from '../../components/LoadingSpinner';
import Modal from '../../components/Modal';
import { api } from '../../utils/api';
import { AuthContext } from '../_app';

interface Membership {
  id: string;
  userId: string;
  plan: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
  user?: { email: string; firstName?: string; lastName?: string; phone?: string };
}

const EMPTY_FORM = { userId: '', plan: 'PREMIUM', startDate: '', endDate: '', paymentMethod: 'CASH', notes: '' };
const PLANS = [
  { id: 'BASIC', name: 'Essentiel', price: '15 000 FCFA' },
  { id: 'PREMIUM', name: 'Club Pro', price: '30 000 FCFA' },
  { id: 'VIP', name: 'VIP', price: '50 000 FCFA' },
];

const PLAN_COLORS: Record<string, string> = {
  BASIC: 'badge-info',
  PREMIUM: 'badge-warning',
  VIP: 'badge-success',
};

const EMPTY_INVITE = { email: '', password: '', firstName: '', lastName: '', role: 'MEMBER' };

export default function MembershipsPage() {
  const { user: currentUser } = useContext(AuthContext);
  const [memberships, setMemberships] = useState<Membership[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  // Modal Création / Edition abonnement
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState<Membership | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Modal Invitation membre
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteForm, setInviteForm] = useState(EMPTY_INVITE);
  const [inviteSaving, setInviteSaving] = useState(false);
  const [inviteError, setInviteError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      api<Membership[]>('/memberships'),
      api<any[]>('/auth/users'),
    ])
      .then(([mems, usrs]) => {
        setMemberships(mems);
        setUsers(usrs);
      })
      .catch((err) => {
        toast.error('Erreur de chargement', { description: err.message });
      })
      .finally(() => setLoading(false));
  }, []);

  // Quick preset duration helper
  const setDurationMonths = (months: number) => {
    const start = form.startDate ? new Date(form.startDate) : new Date();
    const startStr = start.toISOString().split('T')[0];
    const end = new Date(start);
    end.setMonth(end.getMonth() + months);
    const endStr = end.toISOString().split('T')[0];
    setForm(p => ({ ...p, startDate: startStr, endDate: endStr }));
  };

  const openCreate = () => {
    setEditItem(null);
    const today = new Date().toISOString().split('T')[0];
    const nextMonth = new Date();
    nextMonth.setMonth(nextMonth.getMonth() + 1);
    const nextMonthStr = nextMonth.toISOString().split('T')[0];
    setForm({ ...EMPTY_FORM, startDate: today, endDate: nextMonthStr });
    setError(null);
    setShowModal(true);
  };

  const openEdit = (m: Membership) => {
    setEditItem(m);
    setForm({
      userId: m.userId,
      plan: m.plan,
      startDate: m.startDate.slice(0, 10),
      endDate: m.endDate.slice(0, 10),
      paymentMethod: 'CASH',
      notes: '',
    });
    setError(null);
    setShowModal(true);
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    try {
      if (editItem) {
        const updated = await api<Membership>(`/memberships/${editItem.id}`, { 
          method: 'PUT', 
          body: JSON.stringify({
            userId: form.userId,
            plan: form.plan,
            startDate: form.startDate,
            endDate: form.endDate,
          }), 
        });
        setMemberships(prev => prev.map(m => m.id === updated.id ? updated : m));
        toast.success('Abonnement actualisé avec succès');
      } else {
        const startD = form.startDate ? new Date(form.startDate) : new Date();
        const endD = form.endDate ? new Date(form.endDate) : new Date(Date.now() + 30 * 86400000);
        const months = Math.max(1, Math.round((endD.getTime() - startD.getTime()) / (30 * 86400000)));
        const providerMap: Record<string, string> = {
          CASH: 'CASH',
          ORANGE_MONEY: 'ORANGE_MONEY',
          WAVE: 'WAVE',
          MOOV: 'MOOV_MONEY',
          MOOV_MONEY: 'MOOV_MONEY',
          SAMA_MONEY: 'SAMA_MONEY',
        };
        const res = await api<{ membership: Membership; transactionRef: string; amount: number }>('/payments/local-payment', {
          method: 'POST',
          body: JSON.stringify({
            userId: form.userId,
            plan: form.plan,
            provider: providerMap[form.paymentMethod] || 'CASH',
            durationMonths: months,
          }),
        });
        const fresh = await api<Membership[]>('/memberships');
        setMemberships(fresh);
        toast.success(`Paiement enregistré (${res.amount.toLocaleString('fr-FR')} FCFA · Réf. ${res.transactionRef})`);
      }
      setShowModal(false);
    } catch (e: any) {
      setError(e.message || 'Une erreur est survenue lors de l\'enregistrement.');
      toast.error('Erreur', { description: e.message });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Êtes-vous certain de vouloir résilier cet abonnement ?')) return;
    try {
      await api(`/memberships/${id}`, { method: 'DELETE' });
      setMemberships(prev => prev.filter(m => m.id !== id));
      toast.success('Abonnement supprimé');
    } catch (e: any) {
      toast.error('Erreur de suppression', { description: e.message });
    }
  };

  // Invitation membre
  const openInvite = () => {
    setInviteForm(EMPTY_INVITE);
    setInviteError(null);
    setShowInviteModal(true);
  };

  const handleInvite = async () => {
    if (!inviteForm.email || !inviteForm.password) {
      setInviteError('Email et mot de passe requis');
      return;
    }
    setInviteSaving(true);
    setInviteError(null);
    try {
      const newUser = await api<any>('/auth/invite-member', {
        method: 'POST',
        body: JSON.stringify(inviteForm),
      });
      setUsers(prev => [...prev, newUser]);
      toast.success('Adhérent invité avec succès !', {
        description: `Un profil a été créé pour ${inviteForm.firstName || inviteForm.email}.`,
      });
      setShowInviteModal(false);
    } catch (e: any) {
      setInviteError(e.message || "Erreur lors de l'enregistrement de l'adhérent");
    } finally {
      setInviteSaving(false);
    }
  };

  const fmtDate = (d: string) => new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
  const isExpired = (d: string) => new Date(d) < new Date();

  // Filtrage
  const filtered = useMemo(() => {
    if (!search.trim()) return memberships;
    const q = search.toLowerCase();
    return memberships.filter(m => {
      const name = `${m.user?.firstName || ''} ${m.user?.lastName || ''}`.toLowerCase();
      const email = (m.user?.email || '').toLowerCase();
      const plan = m.plan.toLowerCase();
      return name.includes(q) || email.includes(q) || plan.includes(q);
    });
  }, [memberships, search]);

  return (
    <>
      <Head>
        <title>Adhérents & Abonnements — Gyme SAAS Mali</title>
      </Head>

      <div className="page-wrapper">
        <Header />
        
        <main className="main-content" style={{ padding: '2.5rem 1.5rem' }}>
          
          {/* Top Bar */}
          <div style={{
            display: 'flex',
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: '1.5rem',
            marginBottom: '2rem',
            flexWrap: 'wrap',
          }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '8px',
                  background: '#FDF2F7',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#E91E78',
                }}>
                  <Users size={18} />
                </div>
                <h1 className="page-title" style={{ fontSize: '1.6rem', marginBottom: 0 }}>
                  Adhérents & Abonnements
                </h1>
              </div>
              <p className="text-muted" style={{ marginTop: '0.4rem', fontSize: '0.875rem' }}>
                Registre des abonnements, renouvellements FCFA et contrôle des droits d'accès.
              </p>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              {(currentUser?.role === 'ADMIN' || currentUser?.role === 'MANAGER') && (
                <button 
                  className="btn btn-ghost" 
                  onClick={openInvite}
                  style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}
                >
                  <UserPlus size={16} />
                  <span>Inscrire un adhérent</span>
                </button>
              )}
              <button 
                className="btn" 
                onClick={openCreate}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  background: 'linear-gradient(135deg, #E91E78 0%, #E91E78 100%)',
                  boxShadow: '0 4px 14px rgba(233, 30, 120, 0.25)',
                }}
              >
                <Plus size={16} />
                <span>Encaisser un abonnement</span>
              </button>
            </div>
          </div>

          {/* Search & Filter Bar */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: '#FFFFFF',
            border: '1px solid #E4E9EC',
            borderRadius: '12px',
            padding: '0.75rem 1rem',
            marginBottom: '1.75rem',
            gap: '1rem',
            flexWrap: 'wrap',
          }}>
            <div className="input-wrapper" style={{ maxWidth: '380px' }}>
              <span className="input-icon-left">
                <Search size={16} />
              </span>
              <input
                type="text"
                className="input has-icon-left"
                placeholder="Rechercher par nom, email ou forfait..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                style={{ height: '38px', fontSize: '0.875rem' }}
              />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: '#4B5E64', fontSize: '0.825rem' }}>
              <span>Total : <strong style={{ color: '#052026' }}>{memberships.length}</strong> abonnements</span>
              <span>•</span>
              <span style={{ color: '#16A36E' }}>Actifs : <strong>{memberships.filter(m => !isExpired(m.endDate)).length}</strong></span>
              <span>•</span>
              <span style={{ color: '#DC2626' }}>Expirés : <strong>{memberships.filter(m => isExpired(m.endDate)).length}</strong></span>
            </div>
          </div>

          {/* Content Grid */}
          {loading ? (
            <LoadingSpinner />
          ) : filtered.length === 0 ? (
            <div className="empty-state" style={{ background: '#FFFFFF', borderRadius: '16px', border: '1px solid #E4E9EC' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: '#E4E9EC', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
                <Users size={24} color="#7A8B90" />
              </div>
              <p className="empty-state-text" style={{ color: '#4B5E64', fontWeight: 600 }}>
                {search ? 'Aucun adhérent ne correspond à votre recherche.' : 'Aucun abonnement actif pour le moment.'}
              </p>
              <p style={{ color: '#7A8B90', fontSize: '0.85rem', marginTop: '0.25rem' }}>
                Enregistrez le premier abonnement pour commencer le suivi.
              </p>
              <button className="btn" style={{ marginTop: '1.25rem' }} onClick={openCreate}>
                Encaisser un abonnement
              </button>
            </div>
          ) : (
            <div className="grid-3">
              {filtered.map(m => {
                const expired = isExpired(m.endDate);
                const planInfo = PLANS.find(p => p.id === m.plan) || { name: m.plan, price: '' };
                const memberName = m.user?.firstName 
                  ? `${m.user.firstName} ${m.user.lastName ?? ''}`.trim() 
                  : (m.user?.email ? m.user.email.split('@')[0] : `Adhérent #${m.userId.slice(0, 6)}`);

                return (
                  <div 
                    key={m.id} 
                    className="data-card" 
                    style={{ 
                      display: 'flex', 
                      flexDirection: 'column', 
                      justifyContent: 'space-between',
                      gap: '1rem',
                      background: '#FFFFFF',
                      border: expired ? '1px solid rgba(239, 68, 68, 0.25)' : '1px solid #E4E9EC',
                      borderRadius: '16px',
                      padding: '1.4rem',
                      boxShadow: '0 8px 24px rgba(0, 0, 0, 0.3)',
                    }}
                  >
                    <div>
                      {/* Card Header */}
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.75rem', marginBottom: '0.85rem' }}>
                        <div>
                          <h2 style={{ fontWeight: 700, color: '#052026', fontSize: '1.05rem', letterSpacing: '-0.01em' }}>
                            {memberName}
                          </h2>
                          {m.user?.email && (
                            <p style={{ color: '#4B5E64', fontSize: '0.8rem', marginTop: '0.15rem' }}>
                              {m.user.email}
                            </p>
                          )}
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', alignItems: 'flex-end' }}>
                          <span className={`badge ${PLAN_COLORS[m.plan] || 'badge-info'}`}>
                            {planInfo.name}
                          </span>
                          <span className={`badge ${expired ? 'badge-danger' : 'badge-success'}`}>
                            {expired ? 'Expiré' : 'Actif'}
                          </span>
                        </div>
                      </div>

                      {/* Pricing Tag */}
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        background: 'rgba(0, 0, 0, 0.25)',
                        border: '1px solid #E4E9EC',
                        borderRadius: '10px',
                        padding: '0.6rem 0.85rem',
                        marginBottom: '0.85rem',
                      }}>
                        <span style={{ fontSize: '0.775rem', color: '#4B5E64' }}>Tarif mensuel :</span>
                        <span style={{ fontSize: '0.875rem', fontWeight: 700, color: '#052026' }}>
                          {planInfo.price || `${m.plan}`}
                        </span>
                      </div>

                      {/* Dates */}
                      <div style={{ fontSize: '0.8rem', color: '#4B5E64', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <Calendar size={14} color="#E91E78" />
                          <span>Début : <strong style={{ color: '#052026' }}>{fmtDate(m.startDate)}</strong></span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <Clock size={14} color={expired ? '#ef4444' : '#16A36E'} />
                          <span>Échéance : <strong style={{ color: expired ? '#DC2626' : '#052026' }}>{fmtDate(m.endDate)}</strong></span>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      paddingTop: '0.85rem',
                      borderTop: '1px solid #E4E9EC',
                    }}>
                      <button 
                        className="btn btn-ghost btn-sm" 
                        onClick={() => openEdit(m)}
                        style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}
                      >
                        <Edit3 size={13} />
                        Modifier
                      </button>
                      <button 
                        className="btn btn-danger btn-sm" 
                        onClick={() => handleDelete(m.id)}
                        style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}
                      >
                        <Trash2 size={13} />
                        Résilier
                      </button>
                    </div>

                  </div>
                );
              })}
            </div>
          )}

        </main>
        
        <Footer />
      </div>

      {/* ── Modal Enregistrement / Édition d'Abonnement ── */}
      <Modal 
        isOpen={showModal} 
        onClose={() => setShowModal(false)} 
        title={editItem ? 'Modifier l\'abonnement' : 'Encaisser un abonnement'}
        description="Enregistrez la cotisation dans le système pour actualiser les accès de l'adhérent."
      >
        {error && (
          <div style={{
            background: 'rgba(239,68,68,0.12)',
            border: '1px solid rgba(239,68,68,0.3)',
            borderRadius: '10px',
            padding: '0.65rem 0.9rem',
            color: '#B91C1C',
            fontSize: '0.85rem',
            marginBottom: '1rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
          }}>
            <AlertCircle size={15} />
            <span>{error}</span>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
          
          {/* Sélection Adhérent */}
          <div className="form-group">
            <label className="form-label">Adhérent concerné *</label>
            <select 
              className="input" 
              value={form.userId} 
              onChange={e => setForm(p => ({ ...p, userId: e.target.value }))}
            >
              <option value="">-- Choisir un adhérent enregistré --</option>
              {users.map(u => (
                <option key={u.id} value={u.id}>
                  {u.firstName ? `${u.firstName} ${u.lastName ?? ''}`.trim() : u.email} ({u.email})
                </option>
              ))}
            </select>
          </div>

          {/* Formule de l'abonnement */}
          <div className="form-group">
            <label className="form-label">Formule choisie *</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem' }}>
              {PLANS.map(p => {
                const isSelected = form.plan === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setForm(prev => ({ ...prev, plan: p.id }))}
                    style={{
                      background: isSelected ? '#FDF2F7' : '#E4E9EC',
                      border: isSelected ? '2px solid #E91E78' : '1px solid #E4E9EC',
                      borderRadius: '10px',
                      padding: '0.65rem 0.5rem',
                      textAlign: 'center',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <div style={{ fontSize: '0.825rem', fontWeight: 700, color: isSelected ? '#ffffff' : '#4B5E64' }}>
                      {p.name}
                    </div>
                    <div style={{ fontSize: '0.725rem', color: isSelected ? '#E91E78' : '#4B5E64', marginTop: '0.2rem' }}>
                      {p.price}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mode d'encaissement (Mali) */}
          <div className="form-group">
            <label className="form-label">Mode d'encaissement</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
              {[
                { id: 'CASH', label: 'Espèces / Caisse physique', icon: Banknote },
                { id: 'ORANGE_MONEY', label: 'Orange Money Mali', icon: Phone },
                { id: 'WAVE', label: 'Wave Mali', icon: CreditCard },
                { id: 'MOOV', label: 'Moov Africa', icon: Receipt },
              ].map(method => {
                const isSelected = form.paymentMethod === method.id;
                const Icon = method.icon;
                return (
                  <button
                    key={method.id}
                    type="button"
                    onClick={() => setForm(prev => ({ ...prev, paymentMethod: method.id }))}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.45rem',
                      padding: '0.55rem 0.65rem',
                      borderRadius: '8px',
                      border: isSelected ? '1px solid #16A36E' : '1px solid #E4E9EC',
                      background: isSelected ? 'rgba(16, 185, 129, 0.12)' : 'rgba(255, 255, 255, 0.03)',
                      color: isSelected ? '#16A36E' : '#4B5E64',
                      fontSize: '0.785rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    <Icon size={14} />
                    <span>{method.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dates & Quick Durations */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
              <label className="form-label" style={{ marginBottom: 0 }}>Période de validité *</label>
              <div style={{ display: 'flex', gap: '0.35rem' }}>
                <button
                  type="button"
                  onClick={() => setDurationMonths(1)}
                  style={{ background: '#E4E9EC', border: 'none', borderRadius: '4px', padding: '0.2rem 0.45rem', fontSize: '0.72rem', color: '#4B5E64', cursor: 'pointer' }}
                >
                  +1 Mois
                </button>
                <button
                  type="button"
                  onClick={() => setDurationMonths(3)}
                  style={{ background: '#E4E9EC', border: 'none', borderRadius: '4px', padding: '0.2rem 0.45rem', fontSize: '0.72rem', color: '#4B5E64', cursor: 'pointer' }}
                >
                  +3 Mois
                </button>
                <button
                  type="button"
                  onClick={() => setDurationMonths(12)}
                  style={{ background: '#E4E9EC', border: 'none', borderRadius: '4px', padding: '0.2rem 0.45rem', fontSize: '0.72rem', color: '#4B5E64', cursor: 'pointer' }}
                >
                  +1 An
                </button>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div className="form-group">
                <span style={{ fontSize: '0.75rem', color: '#4B5E64' }}>Date de début</span>
                <input 
                  className="input" 
                  type="date" 
                  value={form.startDate} 
                  onChange={e => setForm(p => ({ ...p, startDate: e.target.value }))} 
                />
              </div>
              <div className="form-group">
                <span style={{ fontSize: '0.75rem', color: '#4B5E64' }}>Date d'échéance</span>
                <input 
                  className="input" 
                  type="date" 
                  value={form.endDate} 
                  onChange={e => setForm(p => ({ ...p, endDate: e.target.value }))} 
                />
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.75rem' }}>
            <button className="btn btn-ghost" onClick={() => setShowModal(false)}>
              Annuler
            </button>
            <button 
              className="btn" 
              onClick={handleSave} 
              disabled={saving || !form.userId || !form.startDate || !form.endDate}
              style={{
                background: 'linear-gradient(135deg, #E91E78 0%, #E91E78 100%)',
              }}
            >
              {saving ? 'Enregistrement...' : editItem ? 'Mettre à jour' : 'Valider l\'encaissement'}
            </button>
          </div>

        </div>
      </Modal>

      {/* ── Modal Inscription / Invitation Adhérent ── */}
      <Modal 
        isOpen={showInviteModal} 
        onClose={() => setShowInviteModal(false)} 
        title="Créer une fiche adhérent"
        description="Créez le profil d'un nouvel adhérent pour lui délivrer son QR code d'accès."
      >
        {inviteError && (
          <div style={{
            background: 'rgba(239,68,68,0.12)',
            border: '1px solid rgba(239,68,68,0.3)',
            borderRadius: '10px',
            padding: '0.65rem 0.9rem',
            color: '#B91C1C',
            fontSize: '0.85rem',
            marginBottom: '1rem',
          }}>
            {inviteError}
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div className="form-group">
              <label className="form-label">Prénom</label>
              <input 
                className="input" 
                placeholder="ex. Oumar" 
                value={inviteForm.firstName} 
                onChange={e => setInviteForm(p => ({ ...p, firstName: e.target.value }))} 
              />
            </div>
            <div className="form-group">
              <label className="form-label">Nom</label>
              <input 
                className="input" 
                placeholder="ex. Traoré" 
                value={inviteForm.lastName} 
                onChange={e => setInviteForm(p => ({ ...p, lastName: e.target.value }))} 
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Email de l'adhérent *</label>
            <input 
              className="input" 
              type="email" 
              placeholder="oumar.traore@email.com" 
              value={inviteForm.email} 
              onChange={e => setInviteForm(p => ({ ...p, email: e.target.value }))} 
            />
          </div>

          <div className="form-group">
            <label className="form-label">Mot de passe temporaire *</label>
            <input 
              className="input" 
              type="password" 
              placeholder="6 caractères minimum" 
              value={inviteForm.password} 
              onChange={e => setInviteForm(p => ({ ...p, password: e.target.value }))} 
            />
          </div>

          <div className="form-group">
            <label className="form-label">Rôle d'accès</label>
            <select 
              className="input" 
              value={inviteForm.role} 
              onChange={e => setInviteForm(p => ({ ...p, role: e.target.value }))}
            >
              <option value="MEMBER">Adhérent standard</option>
              <option value="MANAGER">Manager de salle</option>
            </select>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.75rem' }}>
            <button className="btn btn-ghost" onClick={() => setShowInviteModal(false)}>
              Annuler
            </button>
            <button 
              className="btn" 
              onClick={handleInvite} 
              disabled={inviteSaving || !inviteForm.email || !inviteForm.password}
            >
              {inviteSaving ? 'Création en cours...' : 'Créer l\'adhérent'}
            </button>
          </div>

        </div>
      </Modal>

    </>
  );
}
