import { useEffect, useState } from 'react';
import Head from 'next/head';
import { 
  Layers, 
  Calendar, 
  Clock, 
  Users, 
  Plus, 
  Edit3, 
  Trash2, 
  AlertCircle 
} from 'lucide-react';
import { toast } from 'sonner';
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

const EMPTY_FORM = { name: '', description: '', capacity: '25', schedule: '' };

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
      .catch((err) => {
        toast.error('Erreur', { description: err.message });
      })
      .finally(() => setLoading(false));
  }, []);

  const openCreate = () => { 
    setEditClass(null); 
    setForm(EMPTY_FORM); 
    setError(null); 
    setShowModal(true); 
  };

  const openEdit = (c: Class) => {
    setEditClass(c);
    setForm({ 
      name: c.name, 
      description: c.description ?? '', 
      capacity: String(c.capacity), 
      schedule: c.schedule.slice(0, 16) 
    });
    setError(null);
    setShowModal(true);
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    try {
      const payload = { 
        name: form.name, 
        description: form.description, 
        capacity: Number(form.capacity), 
        schedule: form.schedule 
      };
      if (editClass) {
        const updated = await api<Class>(`/classes/${editClass.id}`, { method: 'PUT', body: JSON.stringify(payload) });
        setClasses(prev => prev.map(c => c.id === updated.id ? updated : c));
        toast.success('Séance mise à jour');
      } else {
        const created = await api<Class>('/classes', { method: 'POST', body: JSON.stringify(payload) });
        setClasses(prev => [...prev, created]);
        toast.success('Nouveau cours programmé au planning');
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
    if (!window.confirm('Confirmez-vous la suppression de ce cours ?')) return;
    try {
      await api(`/classes/${id}`, { method: 'DELETE' });
      setClasses(prev => prev.filter(c => c.id !== id));
      toast.success('Cours supprimé');
    } catch (e: any) { 
      toast.error('Erreur de suppression', { description: e.message });
    }
  };

  const formatSchedule = (s: string) => {
    try { 
      return new Date(s).toLocaleString('fr-FR', { 
        dateStyle: 'medium', 
        timeStyle: 'short' 
      }); 
    } catch { 
      return s; 
    }
  };

  return (
    <>
      <Head><title>Cours Collectifs & Séances — Gyme SAAS Mali</title></Head>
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
                  <Layers size={18} />
                </div>
                <h1 className="page-title" style={{ fontSize: '1.6rem', marginBottom: 0 }}>
                  Cours Collectifs & Séances
                </h1>
              </div>
              <p className="text-muted" style={{ marginTop: '0.4rem', fontSize: '0.875rem' }}>
                Planifiez vos cours de fitness, musculation, cardio et arts martiaux.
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
              <span>Programmer un cours</span>
            </button>
          </div>

          {loading ? (
            <LoadingSpinner />
          ) : classes.length === 0 ? (
            <div className="empty-state" style={{ background: 'rgba(15, 23, 42, 0.4)', borderRadius: '16px', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'rgba(255, 255, 255, 0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
                <Layers size={24} color="#64748b" />
              </div>
              <p className="empty-state-text" style={{ color: '#cbd5e1', fontWeight: 600 }}>
                Aucune séance planifiée.
              </p>
              <p style={{ color: '#64748b', fontSize: '0.85rem', marginTop: '0.25rem' }}>
                Créez une séance de Cross-training, Cardio ou Musculation au planning de la semaine.
              </p>
              <button className="btn" style={{ marginTop: '1.25rem' }} onClick={openCreate}>
                Programmer une première séance
              </button>
            </div>
          ) : (
            <div className="grid-3">
              {classes.map(cls => (
                <div 
                  key={cls.id} 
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
                        {cls.name}
                      </h2>
                      <span className="badge badge-warning" style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                        <Users size={12} />
                        {cls.capacity} places
                      </span>
                    </div>

                    {cls.description && (
                      <p style={{ fontSize: '0.825rem', color: '#94a3b8', lineHeight: 1.5, marginBottom: '0.85rem' }}>
                        {cls.description}
                      </p>
                    )}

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
                      <span>{formatSchedule(cls.schedule)}</span>
                    </div>
                  </div>

                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'flex-end',
                    gap: '0.45rem',
                    paddingTop: '0.85rem',
                    borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                  }}>
                    <button 
                      className="btn btn-ghost btn-sm" 
                      onClick={() => openEdit(cls)}
                      style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}
                    >
                      <Edit3 size={13} />
                      Modifier
                    </button>
                    <button 
                      className="btn btn-danger btn-sm" 
                      onClick={() => handleDelete(cls.id)}
                      style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}
                    >
                      <Trash2 size={13} />
                      Supprimer
                    </button>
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
        title={editClass ? 'Modifier le cours' : 'Programmer un cours collectif'}
        description="Renseignez l'intitulé, la capacité maximale et le créneau horaire."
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
            <label className="form-label">Nom du cours ou de la discipline *</label>
            <input 
              className="input" 
              placeholder="ex. Cross-Training & Abdos-Fessiers" 
              value={form.name} 
              onChange={e => setForm(p => ({ ...p, name: e.target.value }))} 
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description ou matériel requis</label>
            <input 
              className="input" 
              placeholder="ex. Prévoir serviette et bouteille d'eau. Séance haute intensité." 
              value={form.description} 
              onChange={e => setForm(p => ({ ...p, description: e.target.value }))} 
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div className="form-group">
              <label className="form-label">Capacité (personnes) *</label>
              <input 
                className="input" 
                type="number" 
                min="1" 
                placeholder="25" 
                value={form.capacity} 
                onChange={e => setForm(p => ({ ...p, capacity: e.target.value }))} 
              />
            </div>
            <div className="form-group">
              <label className="form-label">Date & Heure de début *</label>
              <input 
                className="input" 
                type="datetime-local" 
                value={form.schedule} 
                onChange={e => setForm(p => ({ ...p, schedule: e.target.value }))} 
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
              disabled={saving || !form.name || !form.capacity || !form.schedule}
              style={{
                background: 'linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)',
              }}
            >
              {saving ? 'Enregistrement...' : editClass ? 'Mettre à jour' : 'Ajouter au planning'}
            </button>
          </div>

        </div>
      </Modal>
    </>
  );
}
