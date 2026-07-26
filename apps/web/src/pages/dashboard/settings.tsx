import { useContext, useState } from 'react';
import Head from 'next/head';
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
  const [profileMsg, setProfileMsg] = useState('');

  // Password State
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [passLoading, setPassLoading] = useState(false);
  const [passMsg, setPassMsg] = useState('');

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileLoading(true);
    setProfileMsg('');
    try {
      await api('/auth/profile', {
        method: 'POST',
        body: JSON.stringify({ firstName, lastName, email }),
      });
      setProfileMsg('✅ Profil mis à jour avec succès.');
    } catch (err: any) {
      setProfileMsg(`❌ ${err.message || 'Erreur lors de la mise à jour'}`);
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassLoading(true);
    setPassMsg('');
    try {
      await api('/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPass, newPass }),
      });
      setPassMsg('✅ Mot de passe modifié avec succès.');
      setCurrentPass('');
      setNewPass('');
    } catch (err: any) {
      setPassMsg(`❌ ${err.message || 'Erreur lors du changement de mot de passe'}`);
    } finally {
      setPassLoading(false);
    }
  };

  if (!user) return null;

  return (
    <>
      <Head>
        <title>Paramètres — Gyme SAAS</title>
      </Head>
      <div className="page-wrapper">
        <Header />
        <main className="main-content" style={{ padding: '2rem 1.5rem', maxWidth: '800px', margin: '0 auto' }}>
          <h1 className="page-title" style={{ marginBottom: '2rem' }}>⚙ Paramètres du compte</h1>

          <div style={{ display: 'flex', gap: '2rem', alignItems: 'flex-start' }}>
            {/* Sidebar / Tabs */}
            <div className="glass-card" style={{ width: '250px', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <button
                className="btn"
                style={{ 
                  background: activeTab === 'profile' ? 'rgba(138, 97, 255, 0.1)' : 'transparent',
                  color: activeTab === 'profile' ? 'var(--color-primary)' : 'var(--color-text)',
                  border: 'none',
                  justifyContent: 'flex-start',
                  fontWeight: activeTab === 'profile' ? 700 : 500
                }}
                onClick={() => setActiveTab('profile')}
              >
                👤 Profil
              </button>
              <button
                className="btn"
                style={{ 
                  background: activeTab === 'password' ? 'rgba(138, 97, 255, 0.1)' : 'transparent',
                  color: activeTab === 'password' ? 'var(--color-primary)' : 'var(--color-text)',
                  border: 'none',
                  justifyContent: 'flex-start',
                  fontWeight: activeTab === 'password' ? 700 : 500
                }}
                onClick={() => setActiveTab('password')}
              >
                🔒 Sécurité
              </button>
            </div>

            {/* Content */}
            <div className="glass-card" style={{ flex: 1, padding: '2rem' }}>
              {activeTab === 'profile' && (
                <form onSubmit={handleProfileSubmit}>
                  <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Informations personnelles</h2>
                  
                  {profileMsg && <div style={{ marginBottom: '1rem', fontSize: '0.9rem', color: profileMsg.includes('✅') ? 'hsl(142, 70%, 50%)' : 'hsl(0, 72%, 70%)' }}>{profileMsg}</div>}

                  <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
                    <div className="form-group" style={{ flex: 1 }}>
                      <label className="form-label">Prénom</label>
                      <input className="form-input" type="text" value={firstName} onChange={e => setFirstName(e.target.value)} required />
                    </div>
                    <div className="form-group" style={{ flex: 1 }}>
                      <label className="form-label">Nom</label>
                      <input className="form-input" type="text" value={lastName} onChange={e => setLastName(e.target.value)} />
                    </div>
                  </div>
                  <div className="form-group" style={{ marginBottom: '2rem' }}>
                    <label className="form-label">Email</label>
                    <input className="form-input" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
                  </div>
                  <button className="btn" type="submit" disabled={profileLoading}>
                    {profileLoading ? 'Enregistrement...' : 'Enregistrer les modifications'}
                  </button>
                </form>
              )}

              {activeTab === 'password' && (
                <form onSubmit={handlePasswordSubmit}>
                  <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Changer le mot de passe</h2>
                  
                  {passMsg && <div style={{ marginBottom: '1rem', fontSize: '0.9rem', color: passMsg.includes('✅') ? 'hsl(142, 70%, 50%)' : 'hsl(0, 72%, 70%)' }}>{passMsg}</div>}

                  <div className="form-group" style={{ marginBottom: '1rem' }}>
                    <label className="form-label">Mot de passe actuel</label>
                    <input className="form-input" type="password" value={currentPass} onChange={e => setCurrentPass(e.target.value)} required />
                  </div>
                  <div className="form-group" style={{ marginBottom: '2rem' }}>
                    <label className="form-label">Nouveau mot de passe</label>
                    <input className="form-input" type="password" value={newPass} onChange={e => setNewPass(e.target.value)} required minLength={6} />
                  </div>
                  <button className="btn" type="submit" disabled={passLoading}>
                    {passLoading ? 'Mise à jour...' : 'Mettre à jour le mot de passe'}
                  </button>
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
