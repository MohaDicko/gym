import Head from 'next/head';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function Legal() {
  return (
    <>
      <Head>
        <title>Mentions Légales & Confidentialité — Gyme SAAS</title>
      </Head>
      <div style={{ minHeight: '100vh', background: 'var(--color-bg)', color: 'var(--color-text)', padding: '2rem' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          
          <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-text-muted)', textDecoration: 'none', marginBottom: '2rem' }}>
            <ArrowLeft size={20} /> Retour à l'accueil
          </Link>

          <h1 style={{ fontFamily: 'Outfit, sans-serif', fontSize: '2.5rem', fontWeight: 800, marginBottom: '2rem' }}>
            Mentions Légales & Politique de Confidentialité
          </h1>

          <section style={{ marginBottom: '3rem', lineHeight: 1.7, color: 'var(--color-text-muted)' }}>
            <h2 style={{ color: '#fff', fontSize: '1.5rem', marginBottom: '1rem' }}>1. Mentions Légales</h2>
            <p><strong>Éditeur du site :</strong> Gyme SAAS Inc.</p>
            <p><strong>Hébergement :</strong> AWS (Amazon Web Services) & Vercel Inc.</p>
            <p>Conformément aux dispositions de l'article 6 III-1 de la loi n° 2004-575 du 21 juin 2004 pour la confiance dans l'économie numérique, nous vous informons que le présent site est édité par l'équipe Gyme SAAS.</p>
          </section>

          <section style={{ marginBottom: '3rem', lineHeight: 1.7, color: 'var(--color-text-muted)' }}>
            <h2 style={{ color: '#fff', fontSize: '1.5rem', marginBottom: '1rem' }}>2. Politique de Confidentialité (RGPD)</h2>
            <p>Nous nous engageons à ce que la collecte et le traitement de vos données soient conformes au règlement général sur la protection des données (RGPD) et à la loi Informatique et Libertés.</p>
            
            <h3 style={{ color: '#fff', fontSize: '1.1rem', marginTop: '1.5rem', marginBottom: '0.5rem' }}>Données collectées</h3>
            <ul style={{ paddingLeft: '1.5rem', marginBottom: '1rem' }}>
              <li>Informations de compte : nom, prénom, adresse email.</li>
              <li>Données financières : gérées exclusivement et de manière sécurisée par notre partenaire Stripe. Gyme SAAS ne stocke aucun numéro de carte bancaire.</li>
              <li>Données d'utilisation : statistiques de fréquentation (cookies analytiques) pour améliorer notre service.</li>
            </ul>

            <h3 style={{ color: '#fff', fontSize: '1.1rem', marginTop: '1.5rem', marginBottom: '0.5rem' }}>Durée de conservation</h3>
            <p>Vos données sont conservées pendant toute la durée de votre abonnement et supprimées ou anonymisées dans un délai de 30 jours après la résiliation définitive de votre compte (Droit à l'oubli).</p>
            
            <h3 style={{ color: '#fff', fontSize: '1.1rem', marginTop: '1.5rem', marginBottom: '0.5rem' }}>Vos droits</h3>
            <p>Vous disposez d'un droit d'accès, de rectification, de portabilité et d'effacement de vos données (Article 17 du RGPD). Pour exercer ce droit, vous pouvez nous contacter via le support ou utiliser l'option de suppression présente dans les paramètres de votre tableau de bord.</p>
          </section>

          <section style={{ marginBottom: '3rem', lineHeight: 1.7, color: 'var(--color-text-muted)' }}>
            <h2 style={{ color: '#fff', fontSize: '1.5rem', marginBottom: '1rem' }}>3. Gestion des Cookies</h2>
            <p>Un "cookie" est un petit fichier texte déposé sur votre terminal lors de la visite d'un site. Gyme SAAS utilise des cookies strictement nécessaires au fonctionnement de l'application (authentification, sécurité) qui sont exemptés de consentement, ainsi que des cookies de mesure d'audience pour lesquels votre consentement est requis.</p>
          </section>

        </div>
      </div>
    </>
  );
}
