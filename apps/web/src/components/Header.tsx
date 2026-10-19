// src/components/Header.tsx
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useContext, useState } from 'react';
import { 
  Dumbbell, 
  LayoutDashboard, 
  Calendar, 
  Building2, 
  Layers, 
  Users, 
  Ticket, 
  Settings, 
  LogOut, 
  ChevronDown 
} from 'lucide-react';
import { AuthContext } from '../pages/_app';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Tableau de bord', icon: LayoutDashboard, roles: ['ADMIN', 'MANAGER', 'MEMBER'] },
  { href: '/dashboard/calendar', label: 'Planning', icon: Calendar, roles: ['MEMBER'] },
  { href: '/dashboard/gyms', label: 'Salles & Clubs', icon: Building2, roles: ['ADMIN', 'MANAGER'] },
  { href: '/dashboard/classes', label: 'Cours & Séances', icon: Layers, roles: ['ADMIN', 'MANAGER'] },
  { href: '/dashboard/memberships', label: 'Adhérents & Abonnements', icon: Users, roles: ['ADMIN', 'MANAGER'] },
  { href: '/dashboard/bookings', label: 'Réservations', icon: Ticket, roles: ['ADMIN', 'MANAGER', 'MEMBER'] },
];

export default function Header() {
  const { user, logout } = useContext(AuthContext);
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  const initials = user
    ? (user.firstName?.[0] ?? user.email[0]).toUpperCase()
    : 'U';

  const displayName = user?.firstName
    ? `${user.firstName} ${user.lastName ?? ''}`.trim()
    : user?.email ?? 'Utilisateur';

  return (
    <header style={{
      background: 'rgba(11, 15, 25, 0.88)',
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
      borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
      position: 'sticky',
      top: 0,
      zIndex: 50,
    }}>
      <div style={{
        maxWidth: '1280px',
        margin: '0 auto',
        padding: '0 1.5rem',
        height: '64px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '1.5rem',
      }}>
        {/* Brand Logo */}
        <Link href="/dashboard" style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.65rem',
          flexShrink: 0,
          textDecoration: 'none',
        }}>
          <div style={{
            width: '34px',
            height: '34px',
            borderRadius: '9px',
            background: 'linear-gradient(135deg, #4f46e5 0%, #06b6d4 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 12px rgba(79, 70, 229, 0.35)',
          }}>
            <Dumbbell size={18} color="#ffffff" />
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.35rem' }}>
            <span style={{
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              fontWeight: 800,
              fontSize: '1.2rem',
              color: '#ffffff',
              letterSpacing: '-0.02em',
            }}>
              GYME
            </span>
            <span style={{
              fontSize: '0.65rem',
              fontWeight: 700,
              color: '#34d399',
              background: 'rgba(16, 185, 129, 0.15)',
              padding: '0.1rem 0.35rem',
              borderRadius: '4px',
              border: '1px solid rgba(16, 185, 129, 0.25)',
            }}>
              ML
            </span>
          </div>
        </Link>

        {/* Navigation */}
        <nav style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.35rem',
          flex: 1,
          overflowX: 'auto',
          scrollbarWidth: 'none',
        }}>
          {NAV_ITEMS.filter(item => !user || item.roles.includes(user.role)).map(item => {
            const Icon = item.icon;
            const isActive = router.pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  padding: '0.45rem 0.75rem',
                  borderRadius: '8px',
                  fontSize: '0.85rem',
                  fontWeight: isActive ? 600 : 500,
                  color: isActive ? '#ffffff' : '#94a3b8',
                  background: isActive ? 'rgba(99, 102, 241, 0.15)' : 'transparent',
                  border: isActive ? '1px solid rgba(99, 102, 241, 0.3)' : '1px solid transparent',
                  whiteSpace: 'nowrap',
                  transition: 'all 0.15s ease',
                  textDecoration: 'none',
                }}
                onMouseEnter={e => {
                  if (!isActive) {
                    e.currentTarget.style.color = '#f1f5f9';
                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                  }
                }}
                onMouseLeave={e => {
                  if (!isActive) {
                    e.currentTarget.style.color = '#94a3b8';
                    e.currentTarget.style.background = 'transparent';
                  }
                }}
              >
                <Icon size={16} color={isActive ? '#818cf8' : '#94a3b8'} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* User Account Menu */}
        <div style={{ position: 'relative', flexShrink: 0 }}>
          <button
            onClick={() => setMenuOpen(o => !o)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.55rem',
              background: 'rgba(15, 23, 42, 0.7)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '9999px',
              padding: '0.3rem 0.75rem 0.3rem 0.35rem',
              cursor: 'pointer',
              transition: 'border-color 0.2s ease',
            }}
            onMouseEnter={e => (e.currentTarget.style.borderColor = 'rgba(99, 102, 241, 0.5)')}
            onMouseLeave={e => (e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)')}
          >
            <div style={{
              width: '1.85rem',
              height: '1.85rem',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #4f46e5, #06b6d4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              fontSize: '0.75rem',
              color: '#fff',
              flexShrink: 0,
            }}>
              {initials}
            </div>
            <span style={{
              fontSize: '0.85rem',
              fontWeight: 500,
              color: '#e2e8f0',
              maxWidth: '120px',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}>
              {displayName}
            </span>
            <ChevronDown size={14} color="#94a3b8" />
          </button>

          {menuOpen && (
            <>
              {/* Backdrop */}
              <div style={{ position: 'fixed', inset: 0, zIndex: 10 }} onClick={() => setMenuOpen(false)} />
              
              {/* Dropdown Menu */}
              <div style={{
                position: 'absolute',
                top: 'calc(100% + 0.5rem)',
                right: 0,
                background: '#0f172a',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                borderRadius: '14px',
                padding: '0.5rem',
                minWidth: '220px',
                boxShadow: '0 20px 40px rgba(0, 0, 0, 0.6)',
                zIndex: 20,
              }}>
                <div style={{ padding: '0.65rem 0.75rem', marginBottom: '0.25rem' }}>
                  <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#f8fafc' }}>{displayName}</div>
                  <div style={{ fontSize: '0.75rem', color: '#94a3b8', wordBreak: 'break-all' }}>{user?.email}</div>
                  <span className="badge badge-info" style={{ marginTop: '0.45rem' }}>
                    {user?.role === 'ADMIN' ? 'Administrateur' : user?.role === 'MANAGER' ? 'Manager Club' : 'Adhérent'}
                  </span>
                </div>
                <hr style={{ border: 'none', borderTop: '1px solid rgba(255, 255, 255, 0.08)', margin: '0.25rem 0' }} />
                
                <Link href="/dashboard/settings" style={{ textDecoration: 'none' }} onClick={() => setMenuOpen(false)}>
                  <button
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.55rem',
                      padding: '0.55rem 0.75rem',
                      background: 'none',
                      border: 'none',
                      color: '#cbd5e1',
                      cursor: 'pointer',
                      borderRadius: '8px',
                      fontSize: '0.85rem',
                      fontWeight: 500,
                      transition: 'all 0.15s ease',
                      textAlign: 'left',
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.background = 'rgba(255, 255, 255, 0.06)';
                      e.currentTarget.style.color = '#ffffff';
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.background = 'none';
                      e.currentTarget.style.color = '#cbd5e1';
                    }}
                  >
                    <Settings size={15} />
                    <span>Paramètres du compte</span>
                  </button>
                </Link>

                <button
                  onClick={() => { setMenuOpen(false); logout(); }}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.55rem',
                    padding: '0.55rem 0.75rem',
                    background: 'none',
                    border: 'none',
                    color: '#f87171',
                    cursor: 'pointer',
                    borderRadius: '8px',
                    fontSize: '0.85rem',
                    fontWeight: 500,
                    transition: 'all 0.15s ease',
                    textAlign: 'left',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'rgba(239, 68, 68, 0.12)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'none')}
                >
                  <LogOut size={15} />
                  <span>Se déconnecter</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
