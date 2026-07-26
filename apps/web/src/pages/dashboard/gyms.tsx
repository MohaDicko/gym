import { useEffect, useState } from 'react';
import Head from 'next/head';
import { api } from '../../utils/api';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import LoadingSpinner from '../../components/LoadingSpinner';
import Modal from '../../components/Modal';

type Gym = {
  id: string;
  name: string;
  address?: string;
  phone?: string;
  createdAt: string;
};

const EMPTY_FORM = { name: '', address: '', phone: '' };

export default function GymsPage() {
  const [gyms, setGyms] = useState<Gym[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editGym, setEditGym] = useState<Gym | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<Gym[]>('/gyms')
      .then(setGyms)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const openCreate = () => { setEditGym(null); setForm(EMPTY_FORM); setError(null); setShowModal(true); };
  const openEdit = (g: Gym) => { setEditGym(g); setForm({ name: g.name, address: g.address ?? '', phone: g.phone ?? '' }); setError(null); setShowModal(true); };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    try {
      if (editGym) {
        const updated = await api<Gym>(`/gyms/${editGym.id}`, { method: 'PUT', body: JSON.stringify(form) });
        setGyms(prev => prev.map(g => g.id === updated.id ? updated : g));
      } else {
        const created = await api<Gym>('/gyms', { method: 'POST', body: JSON.stringify(form) });
        setGyms(prev => [...prev, created]);
      }
      setShowModal(false);
    } catch (e: any) {
      setError(e.message || 'Erreur');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Supprimer ce gym ?')) return;
    try {
      await api(`/gyms/${id}`, { method: 'DELETE' });
      setGyms(prev => prev.filter(g => g.id !== id));
    } catch (e: any) {
      alert(e.message);
    }
  };

  return (
    <>
      <Head><title>Gyms — Gyme SAAS</title></Head>
      <div className="page-wrapper">
        <Header />
        <main className="main-content" style={{ padding: '2rem 1.5rem' }}>
          <div className="flex-between" style={{ marginBottom: '2rem' }}>
            <div>
              <h1 className="page-title">🏋️ Gyms</h1>
              <p className="text-muted" style={{ marginTop: '0.25rem', fontSize: '0.875rem' }}>
                Gérez vos espaces et installations.
              </p>
            </div>
            <button className="btn" onClick={openCreate}>+ Ajouter un gym</button>
          </div>

          {loading ? (
            <LoadingSpinner />
          ) : gyms.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">🏋️</div>
              <p className="empty-state-text">Aucun gym pour l'instant.</p>
              <button className="btn" style={{ marginTop: '1rem' }} onClick={openCreate}>Créer votre premier gym</button>
            </div>
          ) : (
            <div className="grid-3">
              {gyms.map(gym => (
                <div key={gym.id} className="data-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.5rem' }}>
                    <div>
                      <h2 style={{ fontWeight: 700, color: 'var(--color-text)', fontSize: '1.05rem' }}>{gym.name}</h2>
                      {gym.address && <p className="text-muted" style={{ fontSize: '0.825rem', marginTop: '0.2rem' }}>📍 {gym.address}</p>}
                      {gym.phone && <p className="text-muted" style={{ fontSize: '0.825rem' }}>📞 {gym.phone}</p>}
                    </div>
                    <span className="badge badge-success">Actif</span>
                  </div>
                  <p style={{ fontSize: '0.75rem', color: 'var(--color-text-faint)' }}>
                    Ajouté le {new Date(gym.createdAt).toLocaleDateString('fr-FR')}
                  </p>
                  <div style={{ display: 'flex', gap: '0.5rem', paddingTop: '0.5rem', borderTop: '1px solid var(--color-border)' }}>
                    <button className="btn btn-ghost btn-sm" onClick={() => openEdit(gym)}>✏ Modifier</button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(gym.id)}>🗑 Supprimer</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
        <Footer />
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editGym ? 'Modifier le gym' : 'Nouveau gym'}>
        {error && (
          <div style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 'var(--radius-sm)', padding: '0.6rem 0.9rem', color: 'hsl(0,72%,70%)', fontSize: '0.85rem' }}>
            ⚠ {error}
          </div>
        )}
        <div className="form-group">
          <label className="form-label">Nom du gym *</label>
          <input className="input" placeholder="ex. Iron Temple Fitness" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
        </div>
        <div className="form-group">
          <label className="form-label">Adresse</label>
          <input className="input" placeholder="ex. 12 rue de la Paix, Paris" value={form.address} onChange={e => setForm(p => ({ ...p, address: e.target.value }))} />
        </div>
        <div className="form-group">
          <label className="form-label">Téléphone</label>
          <input className="input" placeholder="ex. 01 23 45 67 89" value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} />
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
          <button className="btn btn-ghost" onClick={() => setShowModal(false)}>Annuler</button>
          <button className="btn" onClick={handleSave} disabled={saving || !form.name}>
            {saving ? 'Sauvegarde...' : editGym ? 'Mettre à jour' : 'Créer'}
          </button>
        </div>
      </Modal>
    </>
  );
}
