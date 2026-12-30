// src/components/Header.tsx — Crisp White Daylight Navigation (LegitFit-inspired) + ⌘K Search
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useContext, useEffect, useState } from 'react';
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
  ChevronDown,
  Search,
  Command,
  ArrowRight,
  X,
  CreditCard,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react';
import { AuthContext } from '../pages/_app';
import { api } from '../utils/api';

const NAV_ITEMS = [
  { href: '/super-admin', label: 'Super Admin', group: 'Plateforme', icon: ShieldCheck, roles: ['SUPER_ADMIN'] },
  { href: '/dashboard', label: 'Accueil', group: 'Tableau de bord', icon: LayoutDashboard, roles: ['ADMIN', 'MANAGER', 'MEMBER'] },
  { href: '/dashboard/calendar', label: 'Planning', group: 'Mon espace', icon: Calendar, roles: ['MEMBER'] },
  { href: '/dashboard/gyms', label: 'Mes Salles', group: 'Gestion', icon: Building2, roles: ['ADMIN', 'MANAGER'] },
  { href: '/dashboard/classes', label: 'Cours', group: 'Gestion', icon: Layers, roles: ['ADMIN', 'MANAGER'] },
  { href: '/dashboard/memberships', label: 'Membres & Paiements', group: 'Gestion', icon: Users, roles: ['ADMIN', 'MANAGER'] },
  { href: '/dashboard/bookings', label: 'Réservations', group: 'Gestion', icon: Ticket, roles: ['ADMIN', 'MANAGER', 'MEMBER'] },
  { href: '/dashboard/billing', label: 'Mon Abonnement', group: 'Facturation SaaS', icon: CreditCard, roles: ['ADMIN', 'MANAGER'] },
];

export default function Header() {
  const { user, logout } = useContext(AuthContext);
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState('');
  const [billingAlert, setBillingAlert] = useState<{
    effectiveStatus: string;
    daysRemaining: number;
    daysOverdue: number;
    isOverdue: boolean;
    isExpiringSoon: boolean;
  } | null>(null);

  // Rappel automatique de statut d'abonnement SaaS pour les gérants/admins de salle
  useEffect(() => {
    if (!user || (user.role !== 'ADMIN' && user.role !== 'MANAGER')) {
      setBillingAlert(null);
      return;
    }
    api<{ subscription: any }>('/billing/status')
      .then((res) => {
        if (res?.subscription && (res.subscription.isOverdue || res.subscription.isExpiringSoon)) {
          setBillingAlert(res.subscription);
        } else {
          setBillingAlert(null);
        }
      })
      .catch(() => {});
  }, [user]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setCmdOpen(false);
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const visibleNav = NAV_ITEMS.filter((item) => !user || item.roles.includes(user.role));
  const filteredCmd = visibleNav.filter((item) =>
    item.label.toLowerCase().includes(cmdQuery.toLowerCase()) ||
    item.group.toLowerCase().includes(cmdQuery.toLowerCase())
  );

  const initials = user
    ? (user.firstName?.[0] ?? user.email[0]).toUpperCase()
    : 'U';

  const displayName = user?.firstName
    ? `${user.firstName} ${user.lastName ?? ''}`.trim()
    : user?.email ?? 'Utilisateur';

  return (
    <>
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-[#E4E9EC]">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 h-[64px] flex items-center justify-between gap-4">
          {/* Left: Brand & Clean Nav */}
          <div className="flex items-center gap-5 shrink-0">
            <Link href="/dashboard" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#052026] flex items-center justify-center">
                <Dumbbell size={17} className="text-[#E91E78]" strokeWidth={2.5} />
              </div>
              <span className="font-display font-extrabold text-lg tracking-tight text-[#052026]">
                GYME<span className="text-[#E91E78]">FIT</span>
              </span>
            </Link>

            <span className="hidden lg:block h-5 w-px bg-[#E4E9EC]" />

            <nav className="hidden md:flex items-center gap-1">
              {visibleNav.map((item) => {
                const Icon = item.icon;
                const isActive = router.pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-[13px] font-bold transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-[#FDF2F7] text-[#E91E78]'
                        : 'text-[#4B5E64] hover:text-[#052026] hover:bg-[#F6F8F9]'
                    }`}
                  >
                    <Icon size={14} className={isActive ? 'text-[#E91E78]' : 'text-[#7A8B90]'} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Right: Search + Account */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              className="hidden sm:inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#F6F8F9] border border-[#E4E9EC] hover:border-[#CBD5DC] text-xs font-semibold text-[#4B5E64] transition-colors cursor-pointer"
            >
              <Search size={13} />
              <span>Rechercher…</span>
              <kbd className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-white border border-[#E4E9EC] font-mono text-[10px] text-[#7A8B90]">
                <Command size={10} />K
              </kbd>
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                className="flex items-center gap-2 bg-white border border-[#E4E9EC] hover:border-[#052026] rounded-full px-2.5 py-1.5 transition-colors cursor-pointer"
              >
                <div className="w-6 h-6 rounded-full bg-[#052026] text-white font-bold text-xs flex items-center justify-center">
                  {initials}
                </div>
                <span className="hidden sm:inline text-xs font-bold text-[#052026] max-w-[110px] truncate">
                  {displayName}
                </span>
                <ChevronDown size={13} className="text-[#7A8B90]" />
              </button>

              {menuOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                  <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white border border-[#E4E9EC] shadow-[0_16px_40px_rgba(5,32,38,0.14)] p-1.5 z-20">
                    <div className="px-3 py-2">
                      <div className="text-xs font-bold text-[#052026] truncate">{displayName}</div>
                      <div className="text-[11px] text-[#4B5E64] truncate">{user?.email}</div>
                      <span className="badge badge-info mt-1.5">
                        {user?.role === 'ADMIN' ? 'Administrateur' : user?.role === 'MANAGER' ? 'Manager' : 'Adhérent'}
                      </span>
                    </div>
                    <div className="my-1 border-t border-[#E4E9EC]" />
                    <Link
                      href="/dashboard/settings"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-[#052026] hover:bg-[#F6F8F9] transition-colors"
                    >
                      <Settings size={14} className="text-[#7A8B90]" />
                      Paramètres du compte
                    </Link>
                    <button
                      type="button"
                      onClick={() => { setMenuOpen(false); logout(); }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-[#DC2626] hover:bg-[#FEF2F2] transition-colors cursor-pointer text-left"
                    >
                      <LogOut size={14} />
                      Se déconnecter
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Mobile horizontal nav */}
        <div className="flex md:hidden items-center gap-1 px-4 pb-2 overflow-x-auto border-t border-[#F1F5F7] pt-2">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const isActive = router.pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap ${
                  isActive ? 'bg-[#FDF2F7] text-[#E91E78]' : 'text-[#4B5E64]'
                }`}
              >
                <Icon size={13} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </header>

      {/* Bandeau de rappel automatique pour les gérants dont l'abonnement SaaS est en retard ou expire bientôt */}
      {billingAlert && (
        <div
          className={`px-4 py-2.5 text-xs sm:text-sm font-semibold flex items-center justify-center gap-3 flex-wrap border-b ${
            billingAlert.isOverdue
              ? 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]'
              : 'bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]'
          }`}
        >
          <span className="inline-flex items-center gap-1.5">
            <AlertTriangle size={15} />
            {billingAlert.effectiveStatus === 'SUSPENDED'
              ? 'Votre compte salle est suspendu pour impayé.'
              : billingAlert.isOverdue
                ? `Votre abonnement GymeFit est en retard de ${billingAlert.daysOverdue} jour(s).`
                : `Votre abonnement / essai GymeFit expire dans ${billingAlert.daysRemaining} jour(s).`}
          </span>
          <Link
            href="/dashboard/billing"
            className="px-3 py-1 rounded-full bg-[#E91E78] text-white text-xs font-bold hover:bg-[#D11468] transition-colors"
          >
            Régulariser maintenant →
          </Link>
        </div>
      )}

      {/* ⌘K Quick Search Modal */}
      {cmdOpen && (
        <div className="fixed inset-0 z-[100] bg-[#052026]/45 backdrop-blur-sm flex items-start justify-center pt-[14vh] px-4">
          <div className="fixed inset-0" onClick={() => setCmdOpen(false)} />
          <div className="relative z-10 w-full max-w-lg rounded-2xl bg-white border border-[#E4E9EC] shadow-[0_24px_64px_rgba(5,32,38,0.2)] overflow-hidden">
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#E4E9EC]">
              <Search size={16} className="text-[#7A8B90]" />
              <input
                autoFocus
                type="text"
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                placeholder="Où voulez-vous aller ? (Salles, Cours, Membres…)"
                className="flex-1 bg-transparent border-none outline-none text-sm font-medium text-[#052026] placeholder:text-[#7A8B90]"
              />
              <button
                type="button"
                onClick={() => setCmdOpen(false)}
                className="text-[#7A8B90] hover:text-[#052026] cursor-pointer"
                aria-label="Fermer"
              >
                <X size={15} />
              </button>
            </div>
            <div className="p-2 max-h-72 overflow-y-auto">
              {filteredCmd.length === 0 ? (
                <div className="py-8 text-center text-xs text-[#7A8B90]">Aucun résultat.</div>
              ) : (
                filteredCmd.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.href}
                      type="button"
                      onClick={() => {
                        setCmdOpen(false);
                        setCmdQuery('');
                        router.push(item.href);
                      }}
                      className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm text-[#052026] hover:bg-[#F6F8F9] transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-3">
                        <Icon size={15} className="text-[#E91E78]" />
                        <span className="font-bold">{item.label}</span>
                        <span className="text-xs text-[#7A8B90]">{item.group}</span>
                      </span>
                      <ArrowRight size={14} className="text-[#7A8B90]" />
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
