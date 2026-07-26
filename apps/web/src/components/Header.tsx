// src/components/Header.tsx
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useContext, useState } from 'react';
import { AuthContext } from '../pages/_app';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Tableau de bord', icon: '📊', roles: ['ADMIN', 'MANAGER', 'MEMBER'] },
  { href: '/dashboard/calendar', label: 'Planning', icon: '🗓', roles: ['MEMBER'] },
  { href: '/dashboard/gyms', label: 'Gyms', icon: '🏋️', roles: ['ADMIN', 'MANAGER'] },
  { href: '/dashboard/classes', label: 'Classes', icon: '🗓', roles: ['ADMIN', 'MANAGER'] },
  { href: '/dashboard/memberships', label: 'Membres', icon: '👥', roles: ['ADMIN', 'MANAGER'] },
  { href: '/dashboard/bookings', label: 'Réservations', icon: '📅', roles: ['ADMIN', 'MANAGER', 'MEMBER'] },
];

export default function Header() {
  const { user, logout } = useContext(AuthContext);
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  const initials = user
    ? (user.firstName?.[0] ?? user.email[0]).toUpperCase()
    : '?';

  const displayName = user?.firstName
    ? `${user.firstName} ${user.lastName ?? ''}`.trim()
    : user?.email ?? '';

  return (
    <header style={{
      background: 'rgba(15, 15, 25, 0.85)',
      backdropFilter: 'blur(16px)',
      borderBottom: '1px solid var(--color-border)',
      position: 'sticky',
      top: 0,
      zIndex: 50,
    }}>
      <div style={{
        maxWidth: '1280px',
        margin: '0 auto',
        padding: '0 1.5rem',
        height: '60px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '1rem',
      }}>
        {/* Logo */}
        <Link href="/dashboard" style={{
          fontFamily: 'Outfit, sans-serif',
          fontWeight: 800,
          fontSize: '1.3rem',
          background: 'linear-gradient(135deg, hsl(250, 84%, 80%), hsl(165, 82%, 51%))',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
          flexShrink: 0,
        }}>
          ⚡ Gyme
        </Link>

        {/* Navigation */}
        <nav style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', flex: 1 }}>
          {NAV_ITEMS.filter(item => !user || item.roles.includes(user.role)).map(item => {
            const isActive = router.pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`nav-link${isActive ? ' active' : ''}`}
                style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', whiteSpace: 'nowrap' }}
              >
                <span style={{ fontSize: '0.85rem' }}>{item.icon}</span>
                <span style={{ fontSize: '0.85rem' }}>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Avatar + Menu */}
        <div style={{ position: 'relative', flexShrink: 0 }}>
          <button
            onClick={() => setMenuOpen(o => !o)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              background: 'var(--color-surface)',
              border: '1px solid var(--color-border)',
              borderRadius: '99px',
              padding: '0.35rem 0.75rem 0.35rem 0.35rem',
              cursor: 'pointer',
              transition: 'border-color var(--transition)',
            }}
            onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--color-primary)')}
            onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--color-border)')}
          >
            <div style={{
              width: '1.75rem',
              height: '1.75rem',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--color-primary), var(--color-accent))',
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
            <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', maxWidth: '120px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {displayName}
            </span>
            <span style={{ fontSize: '0.7rem', color: 'var(--color-text-faint)' }}>▼</span>
          </button>

          {menuOpen && (
            <>
              {/* Backdrop */}
              <div style={{ position: 'fixed', inset: 0, zIndex: 10 }} onClick={() => setMenuOpen(false)} />
              {/* Dropdown */}
              <div style={{
                position: 'absolute',
                top: 'calc(100% + 0.5rem)',
                right: 0,
                background: 'var(--color-surface)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius)',
                padding: '0.5rem',
                minWidth: '200px',
                boxShadow: 'var(--shadow-lg)',
                zIndex: 20,
                animation: 'slideUp 0.15s ease',
              }}>
                <div style={{ padding: '0.5rem 0.75rem', marginBottom: '0.25rem' }}>
                  <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-text)' }}>{displayName}</div>
                  <div style={{ fontSize: '0.775rem', color: 'var(--color-text-faint)' }}>{user?.email}</div>
                  <span className="badge badge-info" style={{ marginTop: '0.35rem' }}>{user?.role}</span>
                </div>
                <hr className="divider" style={{ margin: '0.25rem 0' }} />
                <Link href="/dashboard/settings" style={{ textDecoration: 'none' }} onClick={() => setMenuOpen(false)}>
                  <button
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      padding: '0.5rem 0.75rem',
                      background: 'none',
                      border: 'none',
                      color: 'var(--color-text)',
                      cursor: 'pointer',
                      borderRadius: 'var(--radius-sm)',
                      fontSize: '0.875rem',
                      fontWeight: 500,
                      transition: 'background var(--transition)',
                      textAlign: 'left',
                    }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.05)')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'none')}
                  >
                    ⚙ Paramètres
                  </button>
                </Link>
                <button
                  onClick={() => { setMenuOpen(false); logout(); }}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.5rem 0.75rem',
                    background: 'none',
                    border: 'none',
                    color: 'var(--color-danger)',
                    cursor: 'pointer',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '0.875rem',
                    fontWeight: 500,
                    transition: 'background var(--transition)',
                    textAlign: 'left',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'rgba(239,68,68,0.1)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'none')}
                >
                  🚪 Se déconnecter
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
