import { useEffect, useState } from 'react';
import Head from 'next/head';
import { api } from '../../utils/api';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import LoadingSpinner from '../../components/LoadingSpinner';
import Modal from '../../components/Modal';

type Class = {
  id: string;
  name: string;
  description?: string;
  capacity: number;
  schedule: string;
  createdAt: string;
};

const EMPTY_FORM = { name: '', description: '', capacity: '', schedule: '' };

export default function ClassesPage() {
  const [classes, setClasses] = useState<Class[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editClass, setEditClass] = useState<Class | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<Class[]>('/classes')
      .then(setClasses)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const openCreate = () => { setEditClass(null); setForm(EMPTY_FORM); setError(null); setShowModal(true); };
  const openEdit = (c: Class) => {
    setEditClass(c);
    setForm({ name: c.name, description: c.description ?? '', capacity: String(c.capacity), schedule: c.schedule.slice(0, 16) });
    setError(null);
    setShowModal(true);
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    try {
      const payload = { name: form.name, description: form.description, capacity: Number(form.capacity), schedule: form.schedule };
      if (editClass) {
        const updated = await api<Class>(`/classes/${editClass.id}`, { method: 'PUT', body: JSON.stringify(payload) });
        setClasses(prev => prev.map(c => c.id === updated.id ? updated : c));
      } else {
        const created = await api<Class>('/classes', { method: 'POST', body: JSON.stringify(payload) });
        setClasses(prev => [...prev, created]);
      }
      setShowModal(false);
    } catch (e: any) {
      setError(e.message || 'Erreur');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Supprimer cette classe ?')) return;
    try {
      await api(`/classes/${id}`, { method: 'DELETE' });
      setClasses(prev => prev.filter(c => c.id !== id));
    } catch (e: any) { alert(e.message); }
  };

  const formatSchedule = (s: string) => {
    try { return new Date(s).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' }); }
    catch { return s; }
  };

  return (
    <>
      <Head><title>Classes — Gyme SAAS</title></Head>
      <div className="page-wrapper">
        <Header />
        <main className="main-content" style={{ padding: '2rem 1.5rem' }}>
          <div className="flex-between" style={{ marginBottom: '2rem' }}>
            <div>
              <h1 className="page-title">🗓 Classes</h1>
              <p className="text-muted" style={{ marginTop: '0.25rem', fontSize: '0.875rem' }}>
                Planifiez et gérez vos cours collectifs.
              </p>
            </div>
            <button className="btn" onClick={openCreate}>+ Ajouter une classe</button>
          </div>

          {loading ? (
            <LoadingSpinner />
          ) : classes.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">🗓</div>
              <p className="empty-state-text">Aucune classe planifiée.</p>
              <button className="btn" style={{ marginTop: '1rem' }} onClick={openCreate}>Créer votre première classe</button>
            </div>
          ) : (
            <div className="grid-3">
              {classes.map(cls => (
                <div key={cls.id} className="data-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.5rem' }}>
                    <div>
                      <h2 style={{ fontWeight: 700, color: 'var(--color-text)', fontSize: '1.05rem' }}>{cls.name}</h2>
                      {cls.description && <p className="text-muted" style={{ fontSize: '0.825rem', marginTop: '0.2rem' }}>{cls.description}</p>}
                    </div>
                    <span className="badge badge-warning">{cls.capacity} places</span>
                  </div>
                  <div style={{ display: 'flex', gap: '1rem', fontSize: '0.825rem' }}>
                    <span className="text-muted">📅 {formatSchedule(cls.schedule)}</span>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem', paddingTop: '0.5rem', borderTop: '1px solid var(--color-border)' }}>
                    <button className="btn btn-ghost btn-sm" onClick={() => openEdit(cls)}>✏ Modifier</button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(cls.id)}>🗑 Supprimer</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
        <Footer />
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editClass ? 'Modifier la classe' : 'Nouvelle classe'}>
        {error && (
          <div style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 'var(--radius-sm)', padding: '0.6rem 0.9rem', color: 'hsl(0,72%,70%)', fontSize: '0.85rem' }}>
            ⚠ {error}
          </div>
        )}
        <div className="form-group">
          <label className="form-label">Nom de la classe *</label>
          <input className="input" placeholder="ex. Yoga du matin" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
        </div>
        <div className="form-group">
          <label className="form-label">Description</label>
          <input className="input" placeholder="Brève description..." value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
          <div className="form-group">
            <label className="form-label">Capacité *</label>
            <input className="input" type="number" min="1" placeholder="20" value={form.capacity} onChange={e => setForm(p => ({ ...p, capacity: e.target.value }))} />
          </div>
          <div className="form-group">
            <label className="form-label">Date & heure *</label>
            <input className="input" type="datetime-local" value={form.schedule} onChange={e => setForm(p => ({ ...p, schedule: e.target.value }))} />
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
          <button className="btn btn-ghost" onClick={() => setShowModal(false)}>Annuler</button>
          <button className="btn" onClick={handleSave} disabled={saving || !form.name || !form.capacity || !form.schedule}>
            {saving ? 'Sauvegarde...' : editClass ? 'Mettre à jour' : 'Créer'}
          </button>
        </div>
      </Modal>
    </>
  );
}
