import { useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Dumbbell,
  Calendar,
  ArrowRight,
  QrCode,
  Building2,
  TrendingUp,
  Check,
  Smartphone,
  MessageSquare,
  Banknote,
  WifiOff,
  MapPin,
  ShieldCheck,
  ChevronDown,
  Clock,
} from 'lucide-react';

const FAQS = [
  {
    q: 'Comment les membres paient-ils leur abonnement au Mali et dans le Sahel ?',
    a: 'GymeFit prend en charge les paiements locaux : Orange Money Mali, Wave, Moov Africa Malitel, Sama Money et les règlements en espèces au guichet avec reçu WhatsApp/SMS instantané, ainsi que les cartes Visa/Mastercard.',
  },
  {
    q: 'Que se passe-t-il en cas de coupure de connexion Internet ?',
    a: 'Le contrôle d’accès et le pointage QR Code fonctionnent même sur connexion mobile instable. Les validations se synchronisent automatiquement dès le rétablissement du réseau.',
  },
  {
    q: 'Puis-je gérer plusieurs salles à Bamako ou dans les régions ?',
    a: 'Oui. L’architecture multi-tenant permet de piloter une salle unique ou un réseau de clubs (ACI 2000, Badalabougou, Hippodrome, Sikasso, Ségou, Dakar, Ouagadougou) avec des accès séparés par gérant.',
  },
  {
    q: 'Comment réduire les retards de cotisation mensuelle ?',
    a: 'Le tableau de bord identifie automatiquement les abonnements arrivant à échéance dans 3 jours pour déclencher une relance WhatsApp/SMS avec les coordonnées Mobile Money du club.',
  },
  {
    q: 'Est-ce facile à prendre en main pour le personnel d’accueil ?',
    a: 'Oui : l’interface est volontairement épurée en français simple. Un agent d’accueil peut encaisser un abonnement en 2 clics et vérifier une entrée QR Code en 1 seconde.',
  },
];

const PLANS = [
  {
    name: 'Essentiel',
    desc: 'Pour les salles indépendantes qui quittent le cahier papier.',
    monthly: 15000,
    annual: 12500,
    featured: false,
    items: [
      'Jusqu’à 200 adhérents actifs',
      '1 salle de sport',
      'Encaissements Orange Money, Wave & Espèces',
      'Pointage QR Code à l’accueil',
      'Support WhatsApp 6j/7',
    ],
  },
  {
    name: 'Club Pro',
    desc: 'La référence des complexes fitness modernes à Bamako & au Sahel.',
    monthly: 30000,
    annual: 25000,
    featured: true,
    items: [
      'Adhérents illimités',
      'Jusqu’à 3 salles connectées',
      'Relances d’échéances WhatsApp & SMS',
      'Planning des cours collectifs & réservations',
      'Rapports financiers en FCFA en temps réel',
      'Accès multi-rôles (Admin, Manager, Coach)',
    ],
  },
  {
    name: 'Réseau Sahel',
    desc: 'Pour les franchises et groupes multi-villes en zone UEMOA.',
    monthly: 50000,
    annual: 42000,
    featured: false,
    items: [
      'Salles & adhérents illimités',
      'Cartographie GPS de tout votre réseau',
      'API dédiée & exports comptables SYSCOHADA',
      'Hébergement haute disponibilité VPS dédié',
      'Formation sur site incluse',
    ],
  },
];

function formatFcfa(value: number) {
  return new Intl.NumberFormat('fr-FR').format(value);
}

export default function Home() {
  const [annualBilling, setAnnualBilling] = useState(false);
  const [memberCount, setMemberCount] = useState(250);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const revenueGainedPerMonth = Math.round(memberCount * 0.12 * 25000);
  const hoursSavedPerMonth = Math.round(memberCount * 0.08 + 15);

  return (
    <>
      <Head>
        <title>GymeFit — La gestion de salle de sport devenue simple (Mali &amp; Sahel)</title>
        <meta
          name="description"
          content="Le logiciel tout-en-un conçu pour les salles de sport au Mali et dans le Sahel. Abonnements FCFA, Orange Money, Wave, Moov Money, QR Code et relances WhatsApp."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <div className="min-h-screen bg-white text-[#052026] overflow-x-hidden">
        {/* ── Slim Midnight-Teal Top Announcement Bar (LegitFit signature) ─── */}
        <div className="bg-[#052026] text-white text-xs sm:text-sm py-2.5 px-4 text-center">
          <span className="text-white/90">
            Spécial Mali &amp; Sahel : encaissez vos abonnements en FCFA par Orange Money, Wave &amp; Espèces.
          </span>{' '}
          <Link href="/register" className="font-bold text-[#E91E78] hover:underline inline-flex items-center gap-1 ml-1">
            Essai gratuit 14 jours <ArrowRight size={13} />
          </Link>
        </div>

        {/* ── Pure White Navigation ───────────────────────────────────────── */}
        <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-[#E4E9EC]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-[76px] flex items-center justify-between gap-4">
            <Link href="/" className="flex items-center gap-2.5 shrink-0">
              <div className="w-9 h-9 rounded-xl bg-[#052026] text-white flex items-center justify-center">
                <Dumbbell size={19} className="text-[#E91E78]" strokeWidth={2.5} />
              </div>
              <span className="font-display font-extrabold text-xl sm:text-2xl tracking-tight text-[#052026]">
                GYME<span className="text-[#E91E78]">FIT</span>
              </span>
            </Link>

            <nav className="hidden md:flex items-center gap-8 text-[15px] font-semibold text-[#052026]">
              <a href="#features" className="hover:text-[#E91E78] transition-colors">
                Fonctionnalités
              </a>
              <a href="#preview" className="hover:text-[#E91E78] transition-colors">
                Aperçu Club
              </a>
              <a href="#roi" className="hover:text-[#E91E78] transition-colors">
                Simulateur FCFA
              </a>
              <a href="#pricing" className="hover:text-[#E91E78] transition-colors">
                Tarifs
              </a>
            </nav>

            <div className="flex items-center gap-3 sm:gap-5 shrink-0">
              <Link
                href="/login"
                className="text-sm font-bold text-[#052026] hover:text-[#E91E78] transition-colors whitespace-nowrap"
              >
                Connexion
              </Link>
              <Link
                href="/register"
                className="btn-legit-primary px-5 sm:px-6 py-2.5 sm:py-3 text-xs sm:text-sm whitespace-nowrap"
              >
                Essai gratuit
              </Link>
            </div>
          </div>
        </header>

        {/* ── Centered Airy Hero (LegitFit signature) ─────────────────────── */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 pt-16 sm:pt-20 pb-14 text-center">
          <motion.div
            initial={{ opacity: 0.94, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            <h1 className="font-display font-extrabold text-4xl sm:text-6xl lg:text-[4.1rem] leading-[1.07] tracking-[-0.035em] text-[#052026] max-w-4xl mx-auto">
              La gestion de salle de sport devenue simple.
            </h1>

            <p className="mt-6 text-lg sm:text-xl text-[#4B5E64] max-w-2xl mx-auto leading-relaxed font-medium">
              Gérer une salle au Mali ou dans le Sahel demande de suivre les abonnements, réservations et paiements chaque jour. GymeFit réunit tout au même endroit — en <strong className="text-[#052026]">FCFA</strong>.
            </p>

            <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/register"
                className="btn-legit-primary px-8 py-4 text-base inline-flex items-center gap-2"
              >
                Démarrer gratuitement (14 jours) <ArrowRight size={17} />
              </Link>
              <a
                href="#pricing"
                className="btn-legit-secondary px-7 py-4 text-base"
              >
                Voir les tarifs FCFA
              </a>
            </div>
          </motion.div>

          {/* ── Floating Product Showcase with LegitFit Metric Rings ───────── */}
          <motion.div
            id="preview"
            initial={{ opacity: 0.94, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="mt-14 relative max-w-4xl mx-auto"
          >
            {/* Floating Left Green Growth Pill (+24% FCFA) */}
            <div className="hidden lg:flex flex-col items-center justify-center w-24 h-24 rounded-full bg-white border-[5px] border-[#16A36E]/25 shadow-[0_14px_34px_rgba(5,32,38,0.12)] absolute -left-12 -top-12 z-10">
              <span className="font-display font-extrabold text-lg text-[#16A36E] tabular-nums">+24%</span>
              <span className="text-[10px] font-bold text-[#4B5E64]">Recettes</span>
            </div>

            {/* Floating Right Violet Goal Ring (96% À jour) */}
            <div className="hidden lg:flex flex-col items-center justify-center w-24 h-24 rounded-full bg-white border-[5px] border-[#7C5CFC]/25 shadow-[0_14px_34px_rgba(5,32,38,0.12)] absolute -right-12 -top-12 z-10">
              <span className="font-display font-extrabold text-lg text-[#7C5CFC] tabular-nums">96%</span>
              <span className="text-[10px] font-bold text-[#4B5E64]">À jour</span>
            </div>

            {/* Main Crisp White Dashboard Card */}
            <div className="surface-panel rounded-3xl overflow-hidden text-left">
              <div className="px-6 lg:px-14 py-4 bg-[#F6F8F9] border-b border-[#E4E9EC] flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-2.5">
                  <MapPin size={16} className="text-[#E91E78]" />
                  <span className="font-bold text-sm text-[#052026]">Club Bamako — ACI 2000</span>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-[#ECFDF5] text-[#0F7B52] border border-[#A7F3D0]">
                  <span className="w-2 h-2 rounded-full bg-[#16A36E]" /> Caisse en direct · XOF
                </span>
              </div>

              <div className="p-6 sm:p-8 bg-white">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="rounded-2xl bg-[#F6F8F9] border border-[#E4E9EC] p-5">
                    <div className="text-xs font-bold text-[#4B5E64]">Encaissements du mois</div>
                    <div className="mt-2 font-display font-extrabold text-2xl sm:text-3xl tabular-nums text-[#052026]">
                      12 450 000 <span className="text-sm font-mono text-[#E91E78]">FCFA</span>
                    </div>
                    <div className="mt-1.5 inline-flex items-center gap-1 text-xs font-bold text-[#16A36E]">
                      <TrendingUp size={13} /> 78 % via Orange Money &amp; Wave
                    </div>
                  </div>

                  <div className="rounded-2xl bg-[#F6F8F9] border border-[#E4E9EC] p-5">
                    <div className="text-xs font-bold text-[#4B5E64]">Adhérents actifs</div>
                    <div className="mt-2 font-display font-extrabold text-2xl sm:text-3xl tabular-nums text-[#052026]">
                      485
                    </div>
                    <div className="mt-1.5 text-xs font-bold text-[#7C5CFC]">96,5 % à jour de cotisation</div>
                  </div>

                  <div className="rounded-2xl bg-[#F6F8F9] border border-[#E4E9EC] p-5">
                    <div className="text-xs font-bold text-[#4B5E64]">Entrées QR du jour</div>
                    <div className="mt-2 font-display font-extrabold text-2xl sm:text-3xl tabular-nums text-[#052026]">
                      184
                    </div>
                    <div className="mt-1.5 text-xs font-semibold text-[#4B5E64]">Pic 18h00 – 20h30</div>
                  </div>
                </div>

                {/* Live Payments Feed */}
                <div className="mt-6 rounded-2xl border border-[#E4E9EC] divide-y divide-[#E4E9EC]">
                  {[
                    { member: 'Aminata Diallo', method: 'Orange Money Mali', plan: 'Club Pro', amount: '30 000 FCFA' },
                    { member: 'Moussa Traoré', method: 'Wave Mali', plan: 'VIP', amount: '50 000 FCFA' },
                    { member: 'Ibrahim Keïta', method: 'Espèces (Guichet)', plan: 'Essentiel', amount: '15 000 FCFA' },
                  ].map((tx) => (
                    <div key={tx.member} className="px-4 py-3 flex items-center justify-between gap-4">
                      <div>
                        <div className="text-sm font-bold text-[#052026]">{tx.member}</div>
                        <div className="text-xs text-[#4B5E64]">{tx.plan} · {tx.method}</div>
                      </div>
                      <span className="font-mono text-xs font-bold px-3 py-1 rounded-full bg-[#ECFDF5] text-[#0F7B52] tabular-nums">
                        +{tx.amount}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Local Payment Strip */}
          <div className="mt-12 flex flex-wrap items-center justify-center gap-x-10 gap-y-4 text-sm font-bold text-[#4B5E64]">
            {[
              { code: 'OM', label: 'Orange Money', color: '#E57A1A' },
              { code: 'WV', label: 'Wave', color: '#0EA5E9' },
              { code: 'MM', label: 'Moov Money', color: '#2563EB' },
              { code: 'SM', label: 'Sama Money', color: '#D97706' },
              { code: 'XOF', label: 'Espèces Guichet', color: '#16A36E' },
            ].map((p) => (
              <div key={p.code} className="inline-flex items-center gap-2.5">
                <span
                  style={{ backgroundColor: p.color }}
                  className="w-7 h-7 rounded-lg text-white font-mono text-[11px] font-bold flex items-center justify-center"
                >
                  {p.code}
                </span>
                <span className="text-[#052026]">{p.label}</span>
              </div>
            ))}
          </div>
        </section>

        {/* ── Features Section (Soft Mist Background) ─────────────────────── */}
        <section id="features" className="bg-[#F6F8F9] border-y border-[#E4E9EC] py-20 px-4 sm:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-center max-w-2xl mx-auto">
              <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#052026]">
                Tout ce dont votre salle a besoin, sans complexité.
              </h2>
              <p className="mt-4 text-base sm:text-lg text-[#4B5E64]">
                Un seul outil clair et rapide, pensé pour les équipes d&apos;accueil au Mali et dans tout le Sahel.
              </p>
            </div>

            <div className="mt-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                {
                  icon: Smartphone,
                  color: '#E91E78',
                  bg: '#FDF2F7',
                  title: 'Encaissements Mobile Money & Espèces',
                  desc: 'Validez les cotisations Orange Money, Wave, Moov Money, Sama Money et guichet en 2 clics avec reçu automatique en FCFA.',
                },
                {
                  icon: QrCode,
                  color: '#16A36E',
                  bg: '#ECFDF5',
                  title: 'Pointage QR Code en 1 seconde',
                  desc: 'Scannez le pass numérique du membre à l’entrée pour savoir immédiatement s’il est à jour de cotisation.',
                },
                {
                  icon: MessageSquare,
                  color: '#7C5CFC',
                  bg: '#F5F3FF',
                  title: 'Relances WhatsApp automatiques',
                  desc: 'Réduisez drastiquement les impayés grâce aux rappels d’échéance envoyés là où vos membres répondent vraiment.',
                },
                {
                  icon: Building2,
                  color: '#052026',
                  bg: '#EEF2F4',
                  title: 'Gestion Multi-Salles & Carte GPS',
                  desc: 'Pilotez toutes vos salles (Bamako, Sikasso, Ségou, Dakar, Ouagadougou) avec des droits séparés pour chaque gérant.',
                },
                {
                  icon: Calendar,
                  color: '#D97706',
                  bg: '#FFFBEB',
                  title: 'Planning & Capacité des Cours',
                  desc: 'Organisez Musculation, Fitness, Cardio et Boxe avec blocage automatique dès qu’un cours affiche complet.',
                },
                {
                  icon: WifiOff,
                  color: '#0EA5E9',
                  bg: '#F0F9FF',
                  title: 'Rapide sur 3G / 4G',
                  desc: 'Interface légère avec compression réseau intégrée, fluide sur ordinateur d’accueil comme sur smartphone.',
                },
              ].map((feat) => {
                const Icon = feat.icon;
                return (
                  <div key={feat.title} className="surface-card p-7">
                    <div
                      style={{ backgroundColor: feat.bg, color: feat.color }}
                      className="w-12 h-12 rounded-2xl flex items-center justify-center"
                    >
                      <Icon size={22} />
                    </div>
                    <h3 className="mt-5 font-display font-extrabold text-xl text-[#052026]">{feat.title}</h3>
                    <p className="mt-2.5 text-sm text-[#4B5E64] leading-relaxed">{feat.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ── Interactive FCFA ROI Simulator ──────────────────────────────── */}
        <section id="roi" className="max-w-6xl mx-auto px-4 sm:px-6 py-20">
          <div className="rounded-3xl bg-[#052026] text-white p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6">
              <h2 className="font-display font-extrabold text-3xl sm:text-4xl leading-tight">
                Estimez vos gains mensuels en FCFA.
              </h2>
              <p className="mt-3 text-white/75 leading-relaxed">
                Déplacez le curseur selon le nombre d&apos;adhérents de votre salle pour calculer les cotisations récupérées chaque mois.
              </p>

              <div className="mt-8">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-semibold text-white/90">Adhérents dans votre club</span>
                  <span className="font-mono font-bold text-lg text-[#E91E78] tabular-nums">
                    {memberCount} membres
                  </span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={1200}
                  step={25}
                  value={memberCount}
                  onChange={(e) => setMemberCount(Number(e.target.value))}
                  aria-label="Nombre d'adhérents"
                />
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-white/10 border border-white/15 p-6">
                <div className="flex items-center gap-2 text-xs font-bold text-white/75 uppercase tracking-wider">
                  <Banknote size={15} className="text-[#E91E78]" /> Recettes sécurisées
                </div>
                <div className="mt-3 font-display font-extrabold text-3xl tabular-nums text-white">
                  +{formatFcfa(revenueGainedPerMonth)}
                </div>
                <div className="mt-1 font-mono text-xs font-bold text-[#4AD99D]">FCFA / mois</div>
              </div>

              <div className="rounded-2xl bg-white/10 border border-white/15 p-6">
                <div className="flex items-center gap-2 text-xs font-bold text-white/75 uppercase tracking-wider">
                  <Clock size={15} className="text-[#4AD99D]" /> Temps économisé
                </div>
                <div className="mt-3 font-display font-extrabold text-3xl tabular-nums text-white">
                  {hoursSavedPerMonth} h
                </div>
                <div className="mt-1 text-xs font-semibold text-white/75">chaque mois à l&apos;accueil</div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Pricing in FCFA ─────────────────────────────────────────────── */}
        <section id="pricing" className="bg-[#F6F8F9] border-t border-[#E4E9EC] py-20 px-4 sm:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-center max-w-2xl mx-auto">
              <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#052026]">
                Des tarifs clairs en Francs CFA.
              </h2>
              <p className="mt-3 text-[#4B5E64]">
                Essayez gratuitement pendant 14 jours. Sans engagement, sans carte bancaire requise.
              </p>

              <div className="mt-7 inline-flex items-center p-1 rounded-full bg-white border border-[#D5DEE3]">
                <button
                  onClick={() => setAnnualBilling(false)}
                  className={`px-5 py-2 rounded-full text-sm font-bold transition-colors cursor-pointer ${
                    !annualBilling ? 'bg-[#052026] text-white' : 'text-[#4B5E64] hover:text-[#052026]'
                  }`}
                >
                  Mensuel
                </button>
                <button
                  onClick={() => setAnnualBilling(true)}
                  className={`px-5 py-2 rounded-full text-sm font-bold transition-colors cursor-pointer ${
                    annualBilling ? 'bg-[#052026] text-white' : 'text-[#4B5E64] hover:text-[#052026]'
                  }`}
                >
                  Annuel (-17 %)
                </button>
              </div>
            </div>

            <div className="mt-12 grid grid-cols-1 lg:grid-cols-3 gap-6">
              {PLANS.map((plan) => {
                const price = annualBilling ? plan.annual : plan.monthly;
                return (
                  <div
                    key={plan.name}
                    className={`rounded-3xl p-8 flex flex-col justify-between bg-white border ${
                      plan.featured
                        ? 'border-2 border-[#E91E78] shadow-[0_20px_50px_rgba(233,30,120,0.12)]'
                        : 'border-[#E4E9EC]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display font-extrabold text-xl text-[#052026]">{plan.name}</h3>
                        {plan.featured && (
                          <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#FDF2F7] text-[#E91E78]">
                            Populaire
                          </span>
                        )}
                      </div>
                      <p className="mt-2 text-sm text-[#4B5E64]">{plan.desc}</p>

                      <div className="mt-6 flex items-baseline gap-1.5">
                        <span className="font-display font-extrabold text-4xl tabular-nums text-[#052026]">
                          {formatFcfa(price)}
                        </span>
                        <span className="font-mono text-sm font-bold text-[#E91E78]">FCFA</span>
                        <span className="text-sm text-[#4B5E64]">/ mois</span>
                      </div>

                      <ul className="mt-6 space-y-3">
                        {plan.items.map((item) => (
                          <li key={item} className="flex items-start gap-2.5 text-sm text-[#052026]">
                            <Check size={16} className="text-[#16A36E] shrink-0 mt-0.5" strokeWidth={2.5} />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <Link
                      href="/register"
                      className={`mt-8 w-full py-3.5 text-center text-sm font-bold ${
                        plan.featured ? 'btn-legit-primary' : 'btn-legit-secondary'
                      }`}
                    >
                      Choisir {plan.name}
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ── FAQ ─────────────────────────────────────────────────────────── */}
        <section className="max-w-3xl mx-auto px-4 sm:px-6 py-20">
          <h2 className="font-display font-extrabold text-3xl text-center text-[#052026]">
            Questions fréquentes
          </h2>

          <div className="mt-10 space-y-3">
            {FAQS.map((faq, i) => {
              const isOpen = openFaq === i;
              return (
                <div key={faq.q} className="rounded-2xl bg-[#F6F8F9] border border-[#E4E9EC] overflow-hidden">
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : i)}
                    className="w-full px-6 py-5 text-left flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <span className="font-bold text-base text-[#052026]">{faq.q}</span>
                    <ChevronDown
                      size={18}
                      className={`text-[#E91E78] shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-sm text-[#4B5E64] leading-relaxed">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* ── Midnight-Teal Footer ────────────────────────────────────────── */}
        <footer className="bg-[#052026] text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
            <div>
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
                  <Dumbbell size={17} className="text-[#E91E78]" strokeWidth={2.5} />
                </div>
                <span className="font-display font-extrabold text-xl">
                  GYME<span className="text-[#E91E78]">FIT</span>
                </span>
              </div>
              <p className="mt-2 text-sm text-white/70 max-w-md">
                Logiciel simple et complet pour les salles de sport au Mali et dans le Sahel.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-sm text-white/80">
              <span className="inline-flex items-center gap-1.5 text-[#4AD99D] font-semibold">
                <ShieldCheck size={16} /> Hébergé sur VPS OVH
              </span>
              <Link href="/legal" className="hover:text-white">Mentions légales</Link>
              <Link href="/login" className="hover:text-white">Connexion</Link>
              <Link href="/register" className="text-[#E91E78] font-bold hover:underline">
                Créer un compte
              </Link>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}
