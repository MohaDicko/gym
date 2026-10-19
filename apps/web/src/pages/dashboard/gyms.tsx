import { useEffect, useState } from 'react';
import Head from 'next/head';
import { 
  Building2, 
  MapPin, 
  Phone, 
  Plus, 
  Edit3, 
  Trash2, 
  CheckCircle2, 
  AlertCircle 
} from 'lucide-react';
import { toast } from 'sonner';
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
      .catch((err) => {
        toast.error('Erreur', { description: err.message });
      })
      .finally(() => setLoading(false));
  }, []);

  const openCreate = () => { 
    setEditGym(null); 
    setForm(EMPTY_FORM); 
    setError(null); 
    setShowModal(true); 
  };

  const openEdit = (g: Gym) => { 
    setEditGym(g); 
    setForm({ name: g.name, address: g.address ?? '', phone: g.phone ?? '' }); 
    setError(null); 
    setShowModal(true); 
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    try {
      if (editGym) {
        const updated = await api<Gym>(`/gyms/${editGym.id}`, { method: 'PUT', body: JSON.stringify(form) });
        setGyms(prev => prev.map(g => g.id === updated.id ? updated : g));
        toast.success('Salle mise à jour avec succès');
      } else {
        const created = await api<Gym>('/gyms', { method: 'POST', body: JSON.stringify(form) });
        setGyms(prev => [...prev, created]);
        toast.success('Nouvel espace créé avec succès');
      }
      setShowModal(false);
    } catch (e: any) {
      setError(e.message || 'Une erreur est survenue.');
      toast.error('Erreur', { description: e.message });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Confirmez-vous la suppression de cette salle ?')) return;
    try {
      await api(`/gyms/${id}`, { method: 'DELETE' });
      setGyms(prev => prev.filter(g => g.id !== id));
      toast.success('Salle supprimée');
    } catch (e: any) {
      toast.error('Erreur de suppression', { description: e.message });
    }
  };

  return (
    <>
      <Head><title>Salles & Espaces — Gyme SAAS Mali</title></Head>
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
                  <Building2 size={18} />
                </div>
                <h1 className="page-title" style={{ fontSize: '1.6rem', marginBottom: 0 }}>
                  Salles & Espaces
                </h1>
              </div>
              <p className="text-muted" style={{ marginTop: '0.4rem', fontSize: '0.875rem' }}>
                Gérez vos centres d'entraînement, zones fitness et salles annexes au Mali.
              </p>
            </div>

            <button 
              className="btn" 
              onClick={openCreate}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.45rem',
                background: 'linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)',
                boxShadow: '0 4px 14px rgba(79, 70, 229, 0.35)',
              }}
            >
              <Plus size={16} />
              <span>Ajouter un espace</span>
            </button>
          </div>

          {loading ? (
            <LoadingSpinner />
          ) : gyms.length === 0 ? (
            <div className="empty-state" style={{ background: 'rgba(15, 23, 42, 0.4)', borderRadius: '16px', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'rgba(255, 255, 255, 0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
                <Building2 size={24} color="#64748b" />
              </div>
              <p className="empty-state-text" style={{ color: '#cbd5e1', fontWeight: 600 }}>
                Aucune salle configurée.
              </p>
              <p style={{ color: '#64748b', fontSize: '0.85rem', marginTop: '0.25rem' }}>
                Créez votre première salle pour commencer à y planifier des cours et inscrire des membres.
              </p>
              <button className="btn" style={{ marginTop: '1.25rem' }} onClick={openCreate}>
                Créer un espace
              </button>
            </div>
          ) : (
            <div className="grid-3">
              {gyms.map(gym => (
                <div 
                  key={gym.id} 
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
                      <h2 style={{ fontWeight: 700, color: '#f8fafc', fontSize: '1.1rem', letterSpacing: '-0.01em' }}>
                        {gym.name}
                      </h2>
                      <span className="badge badge-success">Actif</span>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.85rem', color: '#94a3b8' }}>
                      {gym.address && (
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.45rem' }}>
                          <MapPin size={14} color="#818cf8" style={{ marginTop: '0.15rem', flexShrink: 0 }} />
                          <span style={{ color: '#cbd5e1' }}>{gym.address}</span>
                        </div>
                      )}
                      {gym.phone && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                          <Phone size={14} color="#10b981" style={{ flexShrink: 0 }} />
                          <span style={{ color: '#cbd5e1' }}>{gym.phone}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingTop: '0.85rem',
                    borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                  }}>
                    <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                      Créé le {new Date(gym.createdAt).toLocaleDateString('fr-FR')}
                    </span>
                    <div style={{ display: 'flex', gap: '0.45rem' }}>
                      <button 
                        className="btn btn-ghost btn-sm" 
                        onClick={() => openEdit(gym)}
                        style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}
                      >
                        <Edit3 size={13} />
                        Modifier
                      </button>
                      <button 
                        className="btn btn-danger btn-sm" 
                        onClick={() => handleDelete(gym.id)}
                        style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}
                      >
                        <Trash2 size={13} />
                        Supprimer
                      </button>
                    </div>
                  </div>

                </div>
              ))}
            </div>
          )}

        </main>
        
        <Footer />
      </div>

      <Modal 
        isOpen={showModal} 
        onClose={() => setShowModal(false)} 
        title={editGym ? 'Modifier la salle' : 'Nouvelle salle de sport'}
        description="Configurez les coordonnées de votre centre d'entraînement."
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
            <label className="form-label">Nom de la salle ou club *</label>
            <div className="input-wrapper">
              <span className="input-icon-left">
                <Building2 size={16} />
              </span>
              <input 
                className="input has-icon-left" 
                placeholder="ex. Fitness Club ACI 2000" 
                value={form.name} 
                onChange={e => setForm(p => ({ ...p, name: e.target.value }))} 
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Adresse / Localisation (Bamako / Mali)</label>
            <div className="input-wrapper">
              <span className="input-icon-left">
                <MapPin size={16} />
              </span>
              <input 
                className="input has-icon-left" 
                placeholder="ex. Rue 412, Porte 15, ACI 2000, Bamako" 
                value={form.address} 
                onChange={e => setForm(p => ({ ...p, address: e.target.value }))} 
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Numéro de téléphone (+223 Orange / Moov)</label>
            <div className="input-wrapper">
              <span className="input-icon-left">
                <Phone size={16} />
              </span>
              <input 
                className="input has-icon-left" 
                placeholder="ex. +223 76 12 34 56" 
                value={form.phone} 
                onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} 
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
            <button className="btn btn-ghost" onClick={() => setShowModal(false)}>
              Annuler
            </button>
            <button 
              className="btn" 
              onClick={handleSave} 
              disabled={saving || !form.name.trim()}
              style={{
                background: 'linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)',
              }}
            >
              {saving ? 'Enregistrement...' : editGym ? 'Mettre à jour' : 'Créer la salle'}
            </button>
          </div>

        </div>
      </Modal>
    </>
  );
}
