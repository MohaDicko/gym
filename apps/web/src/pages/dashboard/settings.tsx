import { useContext, useState } from 'react';
import Head from 'next/head';
import { 
  Settings as SettingsIcon, 
  User, 
  Lock, 
  Mail, 
  ShieldCheck, 
  CheckCircle2, 
  AlertCircle 
} from 'lucide-react';
import { toast } from 'sonner';
import { AuthContext } from '../_app';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import { api } from '../../utils/api';

export default function Settings() {
  const { user } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState<'profile' | 'password'>('profile');

  // Profile State
  const [firstName, setFirstName] = useState(user?.firstName || '');
  const [lastName, setLastName] = useState(user?.lastName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [profileLoading, setProfileLoading] = useState(false);

  // Password State
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [passLoading, setPassLoading] = useState(false);

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileLoading(true);
    try {
      await api('/auth/profile', {
        method: 'POST',
        body: JSON.stringify({ firstName, lastName, email }),
      });
      toast.success('Profil mis à jour avec succès');
    } catch (err: any) {
      toast.error('Erreur', { description: err.message || 'Échec de la mise à jour' });
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPass || !newPass) {
      toast.error('Champs requis', { description: 'Veuillez renseigner les deux mots de passe.' });
      return;
    }
    if (newPass.length < 8) {
      toast.error('Sécurité', { description: 'Le nouveau mot de passe doit comporter au moins 8 caractères.' });
      return;
    }
    setPassLoading(true);
    try {
      await api('/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPass, newPass }),
      });
      toast.success('Mot de passe modifié avec succès');
      setCurrentPass('');
      setNewPass('');
    } catch (err: any) {
      toast.error('Erreur', { description: err.message || 'Échec du changement de mot de passe' });
    } finally {
      setPassLoading(false);
    }
  };

  if (!user) return null;

  return (
    <>
      <Head>
        <title>Paramètres du compte — Gyme SAAS Mali</title>
      </Head>
      <div className="page-wrapper">
        <Header />
        
        <main className="main-content" style={{ padding: '2.5rem 1.5rem', maxWidth: '880px', margin: '0 auto' }}>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '2rem' }}>
            <div style={{
              width: '36px',
              height: '36px',
              borderRadius: '10px',
              background: 'rgba(99, 102, 241, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#818cf8',
            }}>
              <SettingsIcon size={20} />
            </div>
            <div>
              <h1 className="page-title" style={{ fontSize: '1.65rem', marginBottom: '0.2rem' }}>
                Paramètres du compte
              </h1>
              <p className="text-muted" style={{ fontSize: '0.875rem' }}>
                Gérez vos informations personnelles et vos options de sécurité.
              </p>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '240px 1fr', gap: '2rem', alignItems: 'flex-start' }}>
            
            {/* Sidebar Tabs */}
            <div 
              style={{ 
                background: 'rgba(15, 23, 42, 0.65)', 
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '16px',
                padding: '0.75rem', 
                display: 'flex', 
                flexDirection: 'column', 
                gap: '0.35rem' 
              }}
            >
              <button
                type="button"
                style={{ 
                  background: activeTab === 'profile' ? 'rgba(99, 102, 241, 0.15)' : 'transparent',
                  color: activeTab === 'profile' ? '#ffffff' : '#94a3b8',
                  border: activeTab === 'profile' ? '1px solid rgba(99, 102, 241, 0.3)' : '1px solid transparent',
                  borderRadius: '10px',
                  padding: '0.65rem 0.85rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.6rem',
                  fontSize: '0.875rem',
                  fontWeight: activeTab === 'profile' ? 600 : 500,
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.15s ease',
                }}
                onClick={() => setActiveTab('profile')}
              >
                <User size={16} color={activeTab === 'profile' ? '#818cf8' : '#94a3b8'} />
                <span>Profil & Identité</span>
              </button>

              <button
                type="button"
                style={{ 
                  background: activeTab === 'password' ? 'rgba(99, 102, 241, 0.15)' : 'transparent',
                  color: activeTab === 'password' ? '#ffffff' : '#94a3b8',
                  border: activeTab === 'password' ? '1px solid rgba(99, 102, 241, 0.3)' : '1px solid transparent',
                  borderRadius: '10px',
                  padding: '0.65rem 0.85rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.6rem',
                  fontSize: '0.875rem',
                  fontWeight: activeTab === 'password' ? 600 : 500,
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.15s ease',
                }}
                onClick={() => setActiveTab('password')}
              >
                <Lock size={16} color={activeTab === 'password' ? '#818cf8' : '#94a3b8'} />
                <span>Sécurité du compte</span>
              </button>
            </div>

            {/* Tab Content */}
            <div 
              style={{ 
                background: 'rgba(15, 23, 42, 0.65)', 
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '18px',
                padding: '2rem', 
                boxShadow: '0 8px 30px rgba(0, 0, 0, 0.3)' 
              }}
            >
              
              {activeTab === 'profile' && (
                <form onSubmit={handleProfileSubmit}>
                  <h2 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#f8fafc', marginBottom: '0.35rem' }}>
                    Informations personnelles
                  </h2>
                  <p style={{ fontSize: '0.825rem', color: '#94a3b8', marginBottom: '1.75rem' }}>
                    Ces informations sont utilisées pour vos notifications et reçus d'adhésion.
                  </p>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                      <div className="form-group">
                        <label className="form-label">Prénom</label>
                        <input
                          type="text"
                          className="input"
                          value={firstName}
                          onChange={(e) => setFirstName(e.target.value)}
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Nom</label>
                        <input
                          type="text"
                          className="input"
                          value={lastName}
                          onChange={(e) => setLastName(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Adresse email</label>
                      <div className="input-wrapper">
                        <span className="input-icon-left">
                          <Mail size={16} />
                        </span>
                        <input
                          type="email"
                          className="input has-icon-left"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                        />
                      </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
                      <button
                        type="submit"
                        disabled={profileLoading}
                        className="btn"
                        style={{
                          background: 'linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)',
                          padding: '0.65rem 1.4rem',
                        }}
                      >
                        {profileLoading ? 'Enregistrement...' : 'Enregistrer les modifications'}
                      </button>
                    </div>
                  </div>
                </form>
              )}

              {activeTab === 'password' && (
                <form onSubmit={handlePasswordSubmit}>
                  <h2 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#f8fafc', marginBottom: '0.35rem' }}>
                    Modifier votre mot de passe
                  </h2>
                  <p style={{ fontSize: '0.825rem', color: '#94a3b8', marginBottom: '1.75rem' }}>
                    Utilisez un mot de passe robuste combinant minuscules, majuscules et chiffres.
                  </p>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    <div className="form-group">
                      <label className="form-label">Mot de passe actuel</label>
                      <div className="input-wrapper">
                        <span className="input-icon-left">
                          <Lock size={16} />
                        </span>
                        <input
                          type="password"
                          className="input has-icon-left"
                          placeholder="••••••••••••"
                          value={currentPass}
                          onChange={(e) => setCurrentPass(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Nouveau mot de passe</label>
                      <div className="input-wrapper">
                        <span className="input-icon-left">
                          <Lock size={16} />
                        </span>
                        <input
                          type="password"
                          className="input has-icon-left"
                          placeholder="8 caractères minimum"
                          value={newPass}
                          onChange={(e) => setNewPass(e.target.value)}
                        />
                      </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
                      <button
                        type="submit"
                        disabled={passLoading}
                        className="btn"
                        style={{
                          background: 'linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)',
                          padding: '0.65rem 1.4rem',
                        }}
                      >
                        {passLoading ? 'Modification...' : 'Mettre à jour le mot de passe'}
                      </button>
                    </div>
                  </div>
                </form>
              )}

            </div>

          </div>

        </main>
        
        <Footer />
      </div>
    </>
  );
}
