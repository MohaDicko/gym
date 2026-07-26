// src/components/Footer.tsx
export default function Footer() {
  return (
    <footer style={{
      borderTop: '1px solid var(--color-border)',
      padding: '1rem 2rem',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      color: 'var(--color-text-faint)',
      fontSize: '0.8rem',
      background: 'var(--color-bg-elevated)',
    }}>
      <span>© {new Date().getFullYear()} Gyme SAAS — Gestion de gym multi-tenant</span>
      <span style={{ color: 'var(--color-text-faint)' }}>v1.0</span>
    </footer>
  );
}
