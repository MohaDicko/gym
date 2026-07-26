// src/pages/dashboard/bookings.tsx
import { useEffect, useState } from 'react';
import Head from 'next/head';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import LoadingSpinner from '../../components/LoadingSpinner';
import Modal from '../../components/Modal';
import { api } from '../../utils/api';

type Booking = {
  id: string;
  classId: string;
  userId: string;
  status: string;
  createdAt: string;
  class?: { name: string; schedule: string };
  user?: { email: string; firstName?: string; lastName?: string };
};

const EMPTY_FORM = { classId: '', userId: '' };
const STATUS_BADGE: Record<string, string> = {
  CONFIRMED: 'badge-success',
  CANCELLED: 'badge-danger',
};

export default function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      api<Booking[]>('/bookings'),
      api<any[]>('/classes'),
      api<any[]>('/auth/users'),
    ])
      .then(([bks, cls, usrs]) => {
        setBookings(bks);
        setClasses(cls);
        setUsers(usrs);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    try {
      const created = await api<Booking>('/bookings', { method: 'POST', body: JSON.stringify(form) });
      setBookings(prev => [...prev, created]);
      setShowModal(false);
      setForm(EMPTY_FORM);
    } catch (e: any) {
      setError(e.message || 'Erreur');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = async (id: string) => {
    if (!confirm('Annuler cette réservation ?')) return;
    try {
      const updated = await api<Booking>(`/bookings/${id}`, { method: 'PUT', body: JSON.stringify({ status: 'CANCELLED' }) });
      setBookings(prev => prev.map(b => b.id === updated.id ? updated : b));
    } catch (e: any) { alert(e.message); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Supprimer définitivement cette réservation ?')) return;
    try {
      await api(`/bookings/${id}`, { method: 'DELETE' });
      setBookings(prev => prev.filter(b => b.id !== id));
    } catch (e: any) { alert(e.message); }
  };

  const fmtDate = (d: string) => {
    try { return new Date(d).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' }); }
    catch { return d; }
  };

  return (
    <>
      <Head><title>Réservations — Gyme SAAS</title></Head>
      <div className="page-wrapper">
        <Header />
        <main className="main-content" style={{ padding: '2rem 1.5rem' }}>
          <div className="flex-between" style={{ marginBottom: '2rem' }}>
            <div>
              <h1 className="page-title">📅 Réservations</h1>
              <p className="text-muted" style={{ marginTop: '0.25rem', fontSize: '0.875rem' }}>
                Suivi des réservations de cours.
              </p>
            </div>
            <button className="btn" onClick={() => { setForm(EMPTY_FORM); setError(null); setShowModal(true); }}>
              + Nouvelle réservation
            </button>
          </div>

          {loading ? (
            <LoadingSpinner />
          ) : bookings.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">📅</div>
              <p className="empty-state-text">Aucune réservation pour le moment.</p>
              <button className="btn" style={{ marginTop: '1rem' }} onClick={() => setShowModal(true)}>Créer une réservation</button>
            </div>
          ) : (
            <div className="grid-3">
              {bookings.map(b => (
                <div key={b.id} className="data-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.5rem' }}>
                    <div>
                      <h2 style={{ fontWeight: 700, color: 'var(--color-text)', fontSize: '1rem' }}>
                        {b.class?.name ?? 'Classe inconnue'}
                      </h2>
                      {b.user && (
                        <p className="text-muted" style={{ fontSize: '0.8rem', marginTop: '0.2rem' }}>
                          👤 {b.user.firstName ? `${b.user.firstName} ${b.user.lastName ?? ''}`.trim() : b.user.email}
                        </p>
                      )}
                    </div>
                    <span className={`badge ${STATUS_BADGE[b.status] || 'badge-info'}`}>
                      {b.status === 'CONFIRMED' ? 'Confirmée' : b.status === 'CANCELLED' ? 'Annulée' : b.status}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                    {b.class?.schedule && <span>📅 Cours : {fmtDate(b.class.schedule)}</span>}
                    <span>🕐 Réservé le : {fmtDate(b.createdAt)}</span>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem', paddingTop: '0.5rem', borderTop: '1px solid var(--color-border)' }}>
                    {b.status === 'CONFIRMED' && (
                      <button className="btn btn-ghost btn-sm" onClick={() => handleCancel(b.id)}>✖ Annuler</button>
                    )}
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(b.id)}>🗑 Supprimer</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
        <Footer />
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Nouvelle réservation">
        {error && (
          <div style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 'var(--radius-sm)', padding: '0.6rem 0.9rem', color: 'hsl(0,72%,70%)', fontSize: '0.85rem' }}>
            ⚠ {error}
          </div>
        )}
        <div className="form-group">
          <label className="form-label">Classe *</label>
          <select className="input" value={form.classId} onChange={e => setForm(p => ({ ...p, classId: e.target.value }))}>
            <option value="">-- Sélectionner une classe --</option>
            {classes.map(c => (
              <option key={c.id} value={c.id}>
                {c.name} ({fmtDate(c.schedule)})
              </option>
            ))}
          </select>
        </div>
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
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
          <button className="btn btn-ghost" onClick={() => setShowModal(false)}>Annuler</button>
          <button className="btn" onClick={handleSave} disabled={saving || !form.classId || !form.userId}>
            {saving ? 'Création...' : 'Réserver'}
          </button>
        </div>
      </Modal>
    </>
  );
}
