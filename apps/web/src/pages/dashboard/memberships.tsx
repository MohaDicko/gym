// src/pages/dashboard/memberships.tsx
import { useEffect, useState, useContext } from 'react';
import Head from 'next/head';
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
  user?: { email: string; firstName?: string; lastName?: string };
}

const EMPTY_FORM = { userId: '', plan: 'BASIC', startDate: '', endDate: '' };
const PLANS = ['BASIC', 'PREMIUM', 'VIP'];
const PLAN_COLORS: Record<string, string> = {
  BASIC: 'badge-info',
  PREMIUM: 'badge-warning',
  VIP: 'badge-success',
};

// Formulaire d'invitation de membre
const EMPTY_INVITE = { email: '', password: '', firstName: '', lastName: '', role: 'MEMBER' };

export default function MembershipsPage() {
  const { user: currentUser } = useContext(AuthContext);
  const [memberships, setMemberships] = useState<Membership[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState<Membership | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // États invitation de membre
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteForm, setInviteForm] = useState(EMPTY_INVITE);
  const [inviteSaving, setInviteSaving] = useState(false);
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [inviteSuccess, setInviteSuccess] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      api<Membership[]>('/memberships'),
      api<any[]>('/auth/users'),
    ])
      .then(([mems, usrs]) => {
        setMemberships(mems);
        setUsers(usrs);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const openCreate = () => { setEditItem(null); setForm(EMPTY_FORM); setError(null); setShowModal(true); };
  const openEdit = (m: Membership) => {
    setEditItem(m);
    setForm({ userId: m.userId, plan: m.plan, startDate: m.startDate.slice(0, 10), endDate: m.endDate.slice(0, 10) });
    setError(null);
    setShowModal(true);
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    try {
      if (editItem) {
        const updated = await api<Membership>(`/memberships/${editItem.id}`, { method: 'PUT', body: JSON.stringify(form) });
        setMemberships(prev => prev.map(m => m.id === updated.id ? updated : m));
      } else {
        const created = await api<Membership>('/memberships', { method: 'POST', body: JSON.stringify(form) });
        setMemberships(prev => [...prev, created]);
      }
      setShowModal(false);
    } catch (e: any) {
      setError(e.message || 'Erreur');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Supprimer cet abonnement ?')) return;
    try {
      await api(`/memberships/${id}`, { method: 'DELETE' });
      setMemberships(prev => prev.filter(m => m.id !== id));
    } catch (e: any) { alert(e.message); }
  };

  // ── Invitation de membre ───────────────────────────────────────────────────
  const openInvite = () => {
    setInviteForm(EMPTY_INVITE);
    setInviteError(null);
    setInviteSuccess(null);
    setShowInviteModal(true);
  };

  const handleInvite = async () => {
    if (!inviteForm.email || !inviteForm.password) {
      setInviteError('Email et mot de passe requis');
      return;
    }
    setInviteSaving(true);
    setInviteError(null);
    setInviteSuccess(null);
    try {
      const newUser = await api<any>('/auth/invite-member', {
        method: 'POST',
        body: JSON.stringify(inviteForm),
      });
      setUsers(prev => [...prev, newUser]);
      setInviteSuccess(`✅ ${inviteForm.firstName || inviteForm.email} a été invité(e) avec succès !`);
      setInviteForm(EMPTY_INVITE);
    } catch (e: any) {
      setInviteError(e.message || "Erreur lors de l'invitation");
    } finally {
      setInviteSaving(false);
    }
  };

  const handleCheckout = async (plan: string) => {
    try {
      const res = await api<{ url: string }>('/payments/create-checkout-session', {
        method: 'POST',
        body: JSON.stringify({ plan }),
      });
      if (res.url) {
        window.location.href = res.url;
      }
    } catch (e: any) {
      alert(e.message || 'Erreur lors de la redirection vers Stripe');
    }
  };

  const handlePortal = async () => {
    try {
      const res = await api<{ url: string }>('/payments/create-portal-session', { method: 'POST' });
      if (res.url) {
        window.location.href = res.url;
      }
    } catch (e: any) {
      alert('Erreur du portail de facturation');
    }
  };

  const fmtDate = (d: string) => new Date(d).toLocaleDateString('fr-FR');
  const isExpired = (d: string) => new Date(d) < new Date();

  return (
    <>
      <Head><title>Membres — Gyme SAAS</title></Head>
      <div className="page-wrapper">
        <Header />
        <main className="main-content" style={{ padding: '2rem 1.5rem' }}>
          <div className="flex-between" style={{ marginBottom: '2rem' }}>
            <div>
              <h1 className="page-title">👥 Membres</h1>
              <p className="text-muted" style={{ marginTop: '0.25rem', fontSize: '0.875rem' }}>
                Gérez les abonnements de vos membres.
              </p>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <button className="btn btn-ghost" onClick={handlePortal}>🧾 Gérer ma facturation</button>
              {(currentUser?.role === 'ADMIN' || currentUser?.role === 'MANAGER') && (
                <button className="btn btn-ghost" onClick={openInvite}>👤 Inviter un membre</button>
              )}
              <button className="btn" onClick={openCreate}>+ Ajouter un abonnement</button>
            </div>
          </div>

          {loading ? (
            <LoadingSpinner />
          ) : memberships.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">👥</div>
              <p className="empty-state-text">Aucun abonnement enregistré.</p>
              <button className="btn" style={{ marginTop: '1rem' }} onClick={openCreate}>Ajouter un membre</button>
            </div>
          ) : (
            <div className="grid-3">
              {memberships.map(m => {
                const expired = isExpired(m.endDate);
                return (
                  <div key={m.id} className="data-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.5rem' }}>
                      <div>
                        <h2 style={{ fontWeight: 700, color: 'var(--color-text)', fontSize: '1rem' }}>
                          {m.user?.firstName ? `${m.user.firstName} ${m.user.lastName ?? ''}`.trim() : m.userId.slice(0, 8) + '...'}
                        </h2>
                        {m.user?.email && <p className="text-muted" style={{ fontSize: '0.8rem' }}>{m.user.email}</p>}
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', alignItems: 'flex-end' }}>
                        <span className={`badge ${PLAN_COLORS[m.plan] || 'badge-info'}`}>{m.plan}</span>
                        <span className={`badge ${expired ? 'badge-danger' : 'badge-success'}`}>
                          {expired ? 'Expiré' : 'Actif'}
                        </span>
                      </div>
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                      <span>📅 Début : {fmtDate(m.startDate)}</span>
                      <span>🏁 Fin : {fmtDate(m.endDate)}</span>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', paddingTop: '0.5rem', borderTop: '1px solid var(--color-border)', flexWrap: 'wrap' }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => openEdit(m)}>✏ Modifier</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(m.id)}>🗑 Supprimer</button>
                      <button className="btn btn-accent btn-sm" onClick={() => handleCheckout(m.plan)} style={{ marginLeft: 'auto' }}>
                        💳 Payer avec Stripe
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

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editItem ? 'Modifier l\'abonnement' : 'Nouvel abonnement'}>
        {error && (
          <div style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 'var(--radius-sm)', padding: '0.6rem 0.9rem', color: 'hsl(0,72%,70%)', fontSize: '0.85rem' }}>
            ⚠ {error}
          </div>
        )}
        <div className="form-group">
          <label className="form-label">Membre *</label>
          <select className="input" value={form.userId} onChange={e => setForm(p => ({ ...p, userId: e.target.value }))}>
            <option value="">-- Sélectionner un membre --</option>
            {users.map(u => (
              <option key={u.id} value={u.id}>
                {u.firstName ? `${u.firstName} ${u.lastName ?? ''}`.trim() : u.email} ({u.email})
              </option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Plan *</label>
          <select className="input" value={form.plan} onChange={e => setForm(p => ({ ...p, plan: e.target.value }))}>
            {PLANS.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
          <div className="form-group">
            <label className="form-label">Date de début *</label>
            <input className="input" type="date" value={form.startDate} onChange={e => setForm(p => ({ ...p, startDate: e.target.value }))} />
          </div>
          <div className="form-group">
            <label className="form-label">Date de fin *</label>
            <input className="input" type="date" value={form.endDate} onChange={e => setForm(p => ({ ...p, endDate: e.target.value }))} />
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
          <button className="btn btn-ghost" onClick={() => setShowModal(false)}>Annuler</button>
          <button className="btn" onClick={handleSave} disabled={saving || !form.userId || !form.startDate || !form.endDate}>
            {saving ? 'Sauvegarde...' : editItem ? 'Mettre à jour' : 'Créer'}
          </button>
        </div>
      </Modal>

      {/* ── Modale invitation de membre ─────────────────────────────── */}
      <Modal isOpen={showInviteModal} onClose={() => setShowInviteModal(false)} title="👤 Inviter un membre">
        {inviteError && (
          <div style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 'var(--radius-sm)', padding: '0.6rem 0.9rem', color: 'hsl(0,72%,70%)', fontSize: '0.85rem', marginBottom: '0.75rem' }}>
            ⚠ {inviteError}
          </div>
        )}
        {inviteSuccess && (
          <div style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: 'var(--radius-sm)', padding: '0.6rem 0.9rem', color: 'hsl(160,60%,65%)', fontSize: '0.85rem', marginBottom: '0.75rem' }}>
            {inviteSuccess}
          </div>
        )}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
          <div className="form-group">
            <label className="form-label">Prénom</label>
            <input className="input" placeholder="Jean" value={inviteForm.firstName} onChange={e => setInviteForm(p => ({ ...p, firstName: e.target.value }))} />
          </div>
          <div className="form-group">
            <label className="form-label">Nom</label>
            <input className="input" placeholder="Dupont" value={inviteForm.lastName} onChange={e => setInviteForm(p => ({ ...p, lastName: e.target.value }))} />
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Email *</label>
          <input className="input" type="email" placeholder="membre@exemple.com" value={inviteForm.email} onChange={e => setInviteForm(p => ({ ...p, email: e.target.value }))} />
        </div>
        <div className="form-group">
          <label className="form-label">Mot de passe provisoire *</label>
          <input className="input" type="password" placeholder="Au moins 6 caractères" value={inviteForm.password} onChange={e => setInviteForm(p => ({ ...p, password: e.target.value }))} />
        </div>
        <div className="form-group">
          <label className="form-label">Rôle</label>
          <select className="input" value={inviteForm.role} onChange={e => setInviteForm(p => ({ ...p, role: e.target.value }))}>
            <option value="MEMBER">Membre</option>
            <option value="MANAGER">Manager</option>
          </select>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
          <button className="btn btn-ghost" onClick={() => setShowInviteModal(false)}>Annuler</button>
          <button className="btn" onClick={handleInvite} disabled={inviteSaving || !inviteForm.email || !inviteForm.password}>
            {inviteSaving ? 'Invitation...' : 'Inviter'}
          </button>
        </div>
      </Modal>
    </>
  );
}
