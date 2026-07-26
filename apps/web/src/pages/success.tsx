import Head from 'next/head';
import Link from 'next/link';

export default function SuccessPage() {
  return (
    <>
      <Head><title>Paiement Réussi 🎉 — Gyme SAAS</title></Head>
      <div className="page-wrapper" style={{ justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <div className="auth-card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🎉</div>
          <h1 className="auth-title" style={{ color: 'var(--color-success)' }}>Paiement réussi !</h1>
          <p className="auth-subtitle" style={{ marginTop: '0.5rem', marginBottom: '2rem' }}>
            Merci pour votre confiance. Votre abonnement a bien été activé.
          </p>
          <Link href="/dashboard" className="btn btn-lg" style={{ width: '100%', justifyContent: 'center' }}>
            Retour au tableau de bord
          </Link>
        </div>
      </div>
    </>
  );
}
