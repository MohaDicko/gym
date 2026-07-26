import Head from 'next/head';
import Link from 'next/link';

export default function CancelPage() {
  return (
    <>
      <Head><title>Paiement Annulé — Gyme SAAS</title></Head>
      <div className="page-wrapper" style={{ justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <div className="auth-card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>❌</div>
          <h1 className="auth-title" style={{ color: 'var(--color-danger)' }}>Paiement annulé</h1>
          <p className="auth-subtitle" style={{ marginTop: '0.5rem', marginBottom: '2rem' }}>
            Le paiement a été annulé ou une erreur est survenue. Aucun montant n'a été débité.
          </p>
          <Link href="/dashboard" className="btn btn-ghost btn-lg" style={{ width: '100%', justifyContent: 'center' }}>
            Retour au tableau de bord
          </Link>
        </div>
      </div>
    </>
  );
}
