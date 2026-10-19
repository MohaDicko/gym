// src/pages/dashboard/bookings.tsx
import { useEffect, useState } from 'react';
import Head from 'next/head';
import { 
  Ticket, 
  Calendar, 
  User, 
  Plus, 
  XCircle, 
  Trash2, 
  CheckCircle2, 
  AlertCircle 
} from 'lucide-react';
import { toast } from 'sonner';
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
      .catch((err) => {
        toast.error('Erreur', { description: err.message });
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    try {
      const created = await api<Booking>('/bookings', { method: 'POST', body: JSON.stringify(form) });
      setBookings(prev => [...prev, created]);
      toast.success('Réservation enregistrée avec succès');
      setShowModal(false);
      setForm(EMPTY_FORM);
    } catch (e: any) {
      setError(e.message || 'Une erreur est survenue.');
      toast.error('Erreur', { description: e.message });
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = async (id: string) => {
    if (!window.confirm('Voulez-vous marquer cette réservation comme annulée ?')) return;
    try {
      const updated = await api<Booking>(`/bookings/${id}`, { method: 'PUT', body: JSON.stringify({ status: 'CANCELLED' }) });
      setBookings(prev => prev.map(b => b.id === updated.id ? updated : b));
      toast.success('Réservation annulée');
    } catch (e: any) { 
      toast.error('Erreur', { description: e.message });
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Supprimer définitivement cette réservation ?')) return;
    try {
      await api(`/bookings/${id}`, { method: 'DELETE' });
      setBookings(prev => prev.filter(b => b.id !== id));
      toast.success('Réservation supprimée');
    } catch (e: any) { 
      toast.error('Erreur', { description: e.message });
    }
  };

  const fmtDate = (d: string) => {
    try { 
      return new Date(d).toLocaleString('fr-FR', { 
        dateStyle: 'medium', 
        timeStyle: 'short' 
      }); 
    } catch { 
      return d; 
    }
  };

  return (
    <>
      <Head><title>Réservations & Pointages — Gyme SAAS Mali</title></Head>
      <div className="page-wrapper">
        <Header />
        
        <main className="main-content" style={{ padding: '2.5rem 1.5rem' }}>
          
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
                  background: 'rgba(99, 102, 241, 0.15)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#818cf8',
                }}>
                  <Ticket size={18} />
                </div>
                <h1 className="page-title" style={{ fontSize: '1.6rem', marginBottom: 0 }}>
                  Réservations & Inscriptions
                </h1>
              </div>
              <p className="text-muted" style={{ marginTop: '0.4rem', fontSize: '0.875rem' }}>
                Suivi des places réservées par vos adhérents pour chaque créneau.
              </p>
            </div>

            <button 
              className="btn" 
              onClick={() => { setForm(EMPTY_FORM); setError(null); setShowModal(true); }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.45rem',
                background: 'linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)',
                boxShadow: '0 4px 14px rgba(79, 70, 229, 0.35)',
              }}
            >
              <Plus size={16} />
              <span>Enregistrer une réservation</span>
            </button>
          </div>

          {loading ? (
            <LoadingSpinner />
          ) : bookings.length === 0 ? (
            <div className="empty-state" style={{ background: 'rgba(15, 23, 42, 0.4)', borderRadius: '16px', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'rgba(255, 255, 255, 0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
                <Ticket size={24} color="#64748b" />
              </div>
              <p className="empty-state-text" style={{ color: '#cbd5e1', fontWeight: 600 }}>
                Aucune réservation enregistrée.
              </p>
              <p style={{ color: '#64748b', fontSize: '0.85rem', marginTop: '0.25rem' }}>
                Les réservations faites par vos adhérents ou créées manuellement apparaîtront ici.
              </p>
            </div>
          ) : (
            <div className="grid-3">
              {bookings.map(b => {
                const isConfirmed = b.status === 'CONFIRMED';
                const memberName = b.user?.firstName 
                  ? `${b.user.firstName} ${b.user.lastName ?? ''}`.trim() 
                  : (b.user?.email || b.userId.slice(0, 8));

                return (
                  <div 
                    key={b.id} 
                    className="data-card" 
                    style={{ 
                      display: 'flex', 
                      flexDirection: 'column', 
                      justifyContent: 'space-between',
                      gap: '1rem',
                      background: 'rgba(15, 23, 42, 0.65)',
                      border: '1px solid rgba(255, 255, 255, 0.08)',
                      borderRadius: '16px',
                      padding: '1.4rem',
                      boxShadow: '0 8px 24px rgba(0, 0, 0, 0.3)',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.85rem' }}>
                        <div>
                          <h2 style={{ fontWeight: 700, color: '#f8fafc', fontSize: '1.05rem', letterSpacing: '-0.01em' }}>
                            {b.class?.name ?? 'Séance collective'}
                          </h2>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginTop: '0.25rem' }}>
                            <User size={13} color="#818cf8" />
                            <span style={{ color: '#cbd5e1', fontSize: '0.825rem' }}>{memberName}</span>
                          </div>
                        </div>
                        <span className={`badge ${isConfirmed ? 'badge-success' : 'badge-danger'}`}>
                          {isConfirmed ? 'Confirmée' : 'Annulée'}
                        </span>
                      </div>

                      {b.class?.schedule && (
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.45rem',
                          background: 'rgba(0, 0, 0, 0.25)',
                          borderRadius: '8px',
                          padding: '0.5rem 0.75rem',
                          fontSize: '0.825rem',
                          color: '#cbd5e1',
                        }}>
                          <Calendar size={14} color="#818cf8" />
                          <span>{fmtDate(b.class.schedule)}</span>
                        </div>
                      )}
                    </div>

                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      paddingTop: '0.85rem',
                      borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                    }}>
                      <span style={{ fontSize: '0.725rem', color: '#64748b' }}>
                        Enregistrée le {new Date(b.createdAt).toLocaleDateString('fr-FR')}
                      </span>
                      <div style={{ display: 'flex', gap: '0.45rem' }}>
                        {isConfirmed && (
                          <button 
                            className="btn btn-ghost btn-sm" 
                            onClick={() => handleCancel(b.id)}
                            style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}
                          >
                            <XCircle size={13} />
                            Annuler
                          </button>
                        )}
                        <button 
                          className="btn btn-danger btn-sm" 
                          onClick={() => handleDelete(b.id)}
                          style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}
                        >
                          <Trash2 size={13} />
                          Supprimer
                        </button>
                      </div>
                    </div>

                  </div>
                );
              })}
            </div>
          )}

        </main>
        
        <Footer />
      </div>

      <Modal 
        isOpen={showModal} 
        onClose={() => setShowModal(false)} 
        title="Enregistrer une réservation"
        description="Associez un adhérent à une séance planifiée."
      >
        {error && (
          <div style={{
            background: 'rgba(239,68,68,0.12)',
            border: '1px solid rgba(239,68,68,0.3)',
            borderRadius: '10px',
            padding: '0.65rem 0.9rem',
            color: '#fca5a5',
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
          
          <div className="form-group">
            <label className="form-label">Cours / Séance au planning *</label>
            <select 
              className="input" 
              value={form.classId} 
              onChange={e => setForm(p => ({ ...p, classId: e.target.value }))}
            >
              <option value="">-- Choisir une séance --</option>
              {classes.map(c => (
                <option key={c.id} value={c.id}>
                  {c.name} — {fmtDate(c.schedule)}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Adhérent *</label>
            <select 
              className="input" 
              value={form.userId} 
              onChange={e => setForm(p => ({ ...p, userId: e.target.value }))}
            >
              <option value="">-- Choisir un adhérent --</option>
              {users.map(u => (
                <option key={u.id} value={u.id}>
                  {u.firstName ? `${u.firstName} ${u.lastName ?? ''}`.trim() : u.email} ({u.email})
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
            <button className="btn btn-ghost" onClick={() => setShowModal(false)}>
              Annuler
            </button>
            <button 
              className="btn" 
              onClick={handleSave} 
              disabled={saving || !form.classId || !form.userId}
              style={{
                background: 'linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)',
              }}
            >
              {saving ? 'Enregistrement...' : 'Confirmer la place'}
            </button>
          </div>

        </div>
      </Modal>
    </>
  );
}
