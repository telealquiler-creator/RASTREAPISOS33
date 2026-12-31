import { useEffect, useRef, useState } from 'react';
import { Coins, LogOut, Play, ShoppingCart } from 'lucide-react';
import { AppView, UserPlan, UserRole } from '../types';
import { formatPremiumDaysLabel, formatPremiumRemainingLabel } from '../lib/billing';
import { PROPERTY_GUIDES_CATALOG } from '../lib/propertyGuidesCatalog';
import { APP_FAQ_ITEMS } from '../lib/appFaq';
import { getTourCatalogForRole, resolveTourRole } from '../lib/guidedTour';
import {
  getRoleBadgeClasses,
  getRoleDotClass,
  getRoleTextClass,
} from '../lib/roleStyles';
import { LanguageSwitcher } from './LanguageSwitcher';

interface HeaderProps {
  isAuthenticated: boolean;
  isAdmin: boolean;
  canAccessCrm?: boolean;
  canAccessVerifier?: boolean;
  currentView: AppView;
  favoritesCount: number;
  counts: {
    contacted: number;
    noAnswer?: number;
    discarded: number;
    unavailable: number;
    rejected?: number;
    rented: number;
    hiddenAgencies?: number;
    pendingInvoices?: number;
    totalInvoices?: number;
    savedFilters?: number;
    alerts?: number;
  };
  onNavigate: (view: AppView) => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onLogout: () => void;
  cartCount?: number;
  visitsCount?: number;
  unlockCredits?: number;
  creditsEnabled?: boolean;
  legalAiEnabled?: boolean;
  rasAvailable?: number;
  onOpenCart?: () => void;
  onOpenRentalGuides?: () => void;
  hasPremiumGuides?: boolean;
  onOpenTour?: () => void;
  onOpenFullTour?: () => void;
  userEmail: string | null;
  lastNewItemsAt?: string | null;
  premiumDaysRemaining?: number | null;
  premiumRemainingMs?: number | null;
  canToggleClientPreview?: boolean;
  isClientPreview?: boolean;
  onToggleClientPreview?: () => void;
  canToggleFreemiumPreview?: boolean;
  isFreemiumPreview?: boolean;
  onToggleFreemiumPreview?: () => void;
  userInfo?: {
    displayName: string;
    email: string;
    roleLabel: string;
    planLabel: string;
    badgeLabel?: string;
    isPremium: boolean;
  } | null;
  adminRoleSwitch?: {
    value: string;
    onChange: (role: UserRole, plan: UserPlan) => void;
  } | null;
}

const BUSCAR_BANNER_PHRASES = [
  '¡Aquí solo verás particulares!',
  '¡Deja de perder el tiempo y llega antes que el resto!',
  '¡Sin comisiones de agencia ni intermediarios!',
  '¡Directo con el propietario, actualizado cada día!',
  '¡Filtra rápido, contacta por WhatsApp y agenda visitas!',
] as const;

const VIEW_TITLES: Record<AppView, string> = {
  buscar: BUSCAR_BANNER_PHRASES[0],
  perfil: 'Perfil y copias de seguridad en Google Drive',
  facturas: 'Facturas',
  favoritos: 'Mis favoritos',
  contactados: 'Anuncios contactados',
  'no-contesta': 'Anuncios sin respuesta (No contesta)',
  descartados: 'Anuncios descartados',
  'no-disponibles': 'Anuncios no disponibles',
  'me-rechaza': 'Anuncios donde me rechazan',
  alquilados: 'Anuncios alquilados',
  tienda: 'Tienda virtual · Compra a la carta',
  certificado: 'Certificado de Inquilino Solvente · Declaración jurada (A+ a G)',
  guias: `Guías Premium · ${PROPERTY_GUIDES_CATALOG.length} guías por tipo de inmueble y operación`,
  historia: 'Historia de… · Provincia, localidad, distrito y barrio',
  faq: 'FAQ´S inmobiliarias · 44 dudas legales de alquiler y compra en España',
  'faq-app': 'FAQS de aplicacion · Guía completa de la plataforma',
  recorridos: 'Recorridos y guías de ayuda en la interfaz',
  blogs: 'Blogs inmobiliarios · 17 referencias, portales y bloques por comprador',
  'asesoria-ia': 'Asesoría jurídica (IA) · Recursos externos independientes',
  crm: 'CRM y Red Comercial · Jerarquía, actividad y comisiones',
  verificador: 'Panel de Verificador · Jornada, acceso y capturas de prueba',
  visitas: 'Mi agenda y calendario de visitas',
  contactar: 'Contactar con RastreaPisos',
  'prueba-gratis': 'Prueba gratis · Alquiler directo de particular verificado',
  'mis-propiedades': 'CRM Propietario · Publicar piso',
  'inmobiliarias-encubiertas': 'Son inmobiliaria/s encubiertas · Lista negra',
  'filtros-preferidos': 'Mis filtros preferidos · Búsquedas guardadas',
  'mis-alertas': 'Mis alertas · Avisos de nuevos anuncios',
  'que-me-dira': 'Juego ¿QUÉ ME DIRÁ? · Apuesta con RAS',
};

const ROLE_SWITCH_OPTIONS: {
  value: string;
  role: UserRole;
  plan: UserPlan;
  label: string;
  roleLabel: string;
  isPremium: boolean;
}[] = [
  {
    value: 'central:premium',
    role: 'central',
    plan: 'premium',
    label: 'Central (Admin)',
    roleLabel: 'Central',
    isPremium: true,
  },
  {
    value: 'distribuidor:premium',
    role: 'distribuidor',
    plan: 'premium',
    label: 'Distribuidor',
    roleLabel: 'Distribuidor',
    isPremium: true,
  },
  {
    value: 'afiliado:premium',
    role: 'afiliado',
    plan: 'premium',
    label: 'Afiliado',
    roleLabel: 'Afiliado',
    isPremium: true,
  },
  {
    value: 'verificador:premium',
    role: 'verificador',
    plan: 'premium',
    label: 'Verificador',
    roleLabel: 'Verificador',
    isPremium: true,
  },
  {
    value: 'captador:premium',
    role: 'captador',
    plan: 'premium',
    label: 'Captador',
    roleLabel: 'Captador',
    isPremium: true,
  },
  {
    value: 'propietario:premium',
    role: 'propietario',
    plan: 'premium',
    label: 'Propietario',
    roleLabel: 'Propietario',
    isPremium: true,
  },
  {
    value: 'cliente:premium',
    role: 'cliente',
    plan: 'premium',
    label: 'Cliente · Premium',
    roleLabel: 'Cliente',
    isPremium: true,
  },
  {
    value: 'cliente:freemium',
    role: 'cliente',
    plan: 'freemium',
    label: 'Cliente · Freemium',
    roleLabel: 'Cliente',
    isPremium: false,
  },
];

export function Header({
  isAuthenticated,
  isAdmin,
  canAccessCrm = false,
  canAccessVerifier = false,
  currentView,
  favoritesCount,
  counts,
  onNavigate,
  onOpenAuth,
  onLogout,
  cartCount = 0,
  visitsCount = 0,
  unlockCredits = 0,
  creditsEnabled = false,
  legalAiEnabled = false,
  rasAvailable,
  onOpenCart,
  onOpenRentalGuides,
  hasPremiumGuides = false,
  onOpenFullTour,
  lastNewItemsAt,
  premiumDaysRemaining = null,
  premiumRemainingMs = null,
  canToggleClientPreview = false,
  isClientPreview = false,
  onToggleClientPreview,
  canToggleFreemiumPreview = false,
  isFreemiumPreview = false,
  onToggleFreemiumPreview,
  userInfo,
  adminRoleSwitch = null,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [guestMenuOpen, setGuestMenuOpen] = useState(false);
  const [roleSwitchOpen, setRoleSwitchOpen] = useState(false);
  const [tickNow, setTickNow] = useState(() => Date.now());
  const dropdownRef = useRef<HTMLDivElement>(null);
  const guestDropdownRef = useRef<HTMLDivElement>(null);
  const roleSwitchRef = useRef<HTMLDivElement>(null);
  const baseMountRef = useRef<{ ms: number | null; at: number }>({
    ms: premiumRemainingMs,
    at: Date.now(),
  });

  useEffect(() => {
    baseMountRef.current = { ms: premiumRemainingMs, at: Date.now() };
    setTickNow(Date.now());
  }, [premiumRemainingMs]);

  useEffect(() => {
    if (typeof premiumRemainingMs !== 'number' || premiumRemainingMs > 24 * 60 * 60 * 1000) {
      return;
    }
    const timer = window.setInterval(() => setTickNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [premiumRemainingMs]);

  const [bannerPhraseIdx, setBannerPhraseIdx] = useState(0);
  useEffect(() => {
    if (currentView !== 'buscar') return;
    const timer = window.setInterval(() => {
      setBannerPhraseIdx((prev) => (prev + 1) % BUSCAR_BANNER_PHRASES.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [currentView]);

  const livePremiumLabel =
    typeof premiumRemainingMs === 'number'
      ? formatPremiumRemainingLabel(
          Math.max(0, (baseMountRef.current.ms ?? premiumRemainingMs) - (tickNow - baseMountRef.current.at))
        )
      : typeof premiumDaysRemaining === 'number'
      ? formatPremiumDaysLabel(premiumDaysRemaining)
      : null;

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
      if (
        guestDropdownRef.current &&
        !guestDropdownRef.current.contains(event.target as Node)
      ) {
        setGuestMenuOpen(false);
      }
      if (
        roleSwitchRef.current &&
        !roleSwitchRef.current.contains(event.target as Node)
      ) {
        setRoleSwitchOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        setGuestMenuOpen(false);
        setRoleSwitchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleSelect = (view: AppView) => {
    if (
      !isAuthenticated &&
      view !== 'buscar' &&
      view !== 'tienda' &&
      view !== 'certificado' &&
      view !== 'guias' &&
      view !== 'historia' &&
      view !== 'faq' &&
      view !== 'faq-app' &&
      view !== 'recorridos' &&
      view !== 'blogs' &&
      view !== 'asesoria-ia' &&
      view !== 'prueba-gratis' &&
      view !== 'inmobiliarias-encubiertas'
    ) {
      setMenuOpen(false);
      setGuestMenuOpen(false);
      onOpenAuth('login');
      return;
    }
    onNavigate(view);
    setMenuOpen(false);
    setGuestMenuOpen(false);
  };

  const isCentralRole = userInfo?.roleLabel === 'Central';
  const isVerifierRole = userInfo?.roleLabel === 'Verificador';
  const isCaptadorRole = userInfo?.roleLabel === 'Captador';
  const isOwnerRole = userInfo?.roleLabel === 'Propietario';
  const isPartnerRestrictedRole =
    userInfo?.roleLabel === 'Distribuidor' ||
    userInfo?.roleLabel === 'Afiliado' ||
    userInfo?.roleLabel === 'Verificador' ||
    userInfo?.roleLabel === 'Captador';
  const isAgendaRole = isCentralRole || isPartnerRestrictedRole;
  const crmLabel = isCentralRole
    ? 'CRM Admin'
    : userInfo?.roleLabel === 'Distribuidor'
    ? 'CRM Distribuidor'
    : userInfo?.roleLabel === 'Afiliado'
    ? 'CRM Afiliado'
    : isVerifierRole
    ? 'CRM Verificador'
    : isCaptadorRole
    ? 'CRM Captador'
    : isOwnerRole
    ? 'CRM Propietario'
    : 'CRM';

  const effectiveHeaderTourRole = resolveTourRole({
    isAuthenticated,
    isEffectiveAdmin: isAdmin,
    role: isCentralRole
      ? 'central'
      : userInfo?.roleLabel === 'Distribuidor'
      ? 'distribuidor'
      : userInfo?.roleLabel === 'Afiliado'
      ? 'afiliado'
      : isVerifierRole
      ? 'verificador'
      : isCaptadorRole
      ? 'captador'
      : isOwnerRole
      ? 'propietario'
      : 'cliente',
    plan:
      isAuthenticated &&
      !hasPremiumGuides &&
      !isAdmin &&
      !isPartnerRestrictedRole
        ? 'freemium'
        : 'premium',
  });
  const toursCount = getTourCatalogForRole(effectiveHeaderTourRole).length + 1;

  const accountMenuItems: {
    label: string;
    view: AppView;
    count?: number;
    showZeroCount?: boolean;
  }[] = [
    { label: 'Perfil', view: 'perfil' },
    {
      label: 'Mis filtros preferidos',
      view: 'filtros-preferidos',
      count: counts.savedFilters ?? 0,
      showZeroCount: true,
    },
    ...(!isPartnerRestrictedRole
      ? [
          {
            label: 'Mis alertas',
            view: 'mis-alertas' as AppView,
            count: counts.alerts ?? 0,
            showZeroCount: true,
          },
        ]
      : []),
    ...(!isPartnerRestrictedRole || isCaptadorRole
      ? [
          {
            label: 'Juego ¿QUÉ ME DIRÁ?',
            view: 'que-me-dira' as AppView,
          },
        ]
      : []),
    {
      label: isPartnerRestrictedRole ? 'Cobros' : 'Facturas',
      view: 'facturas',
      count: counts.totalInvoices ?? counts.pendingInvoices ?? 0,
      showZeroCount: true,
    },
    {
      label: isAgendaRole ? 'Mi agenda' : 'Visitas',
      view: 'visitas',
      count: visitsCount,
    },
    ...(!isPartnerRestrictedRole
      ? [{ label: 'Tienda a la carta', view: 'tienda' as AppView }]
      : []),
    ...(!isPartnerRestrictedRole && canAccessVerifier
      ? [{ label: 'Verificador', view: 'verificador' as AppView }]
      : []),
    ...(canAccessCrm
      ? [
          {
            label: crmLabel,
            view: (isVerifierRole ? 'verificador' : 'crm') as AppView,
          },
        ]
      : []),
    ...(isOwnerRole
      ? [{ label: 'CRM Propietario · Publicar piso', view: 'mis-propiedades' as AppView }]
      : []),
    ...(isAdmin && isCentralRole
      ? [
          { label: 'Cargar propiedad (Admin)', view: 'mis-propiedades' as AppView },
          { label: 'Prueba gratis (Admin)', view: 'prueba-gratis' as AppView },
        ]
      : []),
    { label: 'Contactar', view: 'contactar' },
    { label: 'FAQS de aplicacion', view: 'faq-app', count: APP_FAQ_ITEMS.length },
    { label: 'Recorridos y guías de ayuda', view: 'recorridos', count: toursCount },
  ];

  const utilityMenuItems: {
    label: string;
    view: AppView;
    count?: number;
    accent?: 'emerald' | 'blue';
  }[] = [
    { label: 'Certificado de Solvencia', view: 'certificado', accent: 'emerald' },
    { label: 'Historia de…', view: 'historia', accent: 'blue' },
    { label: 'FAQ´S inmobiliarias', view: 'faq', count: 44, accent: 'blue' },
    { label: 'Blogs inmobiliarios', view: 'blogs', count: 17, accent: 'emerald' },
    ...(legalAiEnabled
      ? [{ label: 'Asesoría jurídica (IA)', view: 'asesoria-ia' as AppView, count: 2 }]
      : []),
  ];

  const listMenuItems: { label: string; view: AppView; count?: number }[] = [
    { label: 'Favoritos', view: 'favoritos', count: favoritesCount },
    { label: 'Contactados', view: 'contactados', count: counts.contacted },
    { label: 'No contesta', view: 'no-contesta', count: counts.noAnswer ?? 0 },
    { label: 'Descartados', view: 'descartados', count: counts.discarded },
    {
      label: 'No disponibles',
      view: 'no-disponibles',
      count: counts.unavailable,
    },
    { label: 'Me rechaza', view: 'me-rechaza', count: counts.rejected ?? 0 },
    { label: 'Alquilados', view: 'alquilados', count: counts.rented },
    {
      label: 'Son inmobiliaria/s encubiertas',
      view: 'inmobiliarias-encubiertas',
      count: counts.hiddenAgencies ?? 0,
    },
  ];

  return (
    <div className="sticky top-0 z-30 print:hidden">
      <header className="border-b border-[#e2e8f0] bg-white">
        <div className="mx-auto flex min-h-14 max-w-6xl items-center justify-between gap-2 px-2.5 py-1 sm:gap-4 sm:px-5 lg:gap-6">
          {/* Left group: Brand logo + Buscar */}
          <div className="flex shrink-0 items-center gap-3 sm:gap-5">
            <button
              type="button"
              onClick={() => handleSelect('buscar')}
              aria-label="Ir al inicio de RastreaPisos"
              className="flex shrink-0 items-center whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f2342]"
            >
              <img
                src="/assets/aistudio/image_99db041c.png"
                alt="RastreaPisos"
                className="h-7 w-auto object-contain sm:h-9"
              />
            </button>

            <nav
              aria-label="Navegación principal"
              className="hidden items-center gap-3 md:flex lg:gap-4"
            >
              <button
                type="button"
                onClick={() => handleSelect('buscar')}
                className={`whitespace-nowrap text-sm font-semibold transition-colors ${
                  currentView === 'buscar'
                    ? 'text-[#ff4d36]'
                    : 'text-[#4f6278] hover:text-[#0f2342]'
                }`}
              >
                Buscar
              </button>
              <button
                type="button"
                data-tour="store-nav"
                onClick={() => handleSelect('tienda')}
                className={`whitespace-nowrap text-sm font-semibold transition-colors ${
                  currentView === 'tienda'
                    ? 'text-[#ff4d36]'
                    : 'text-[#4f6278] hover:text-[#0f2342]'
                }`}
              >
                Tienda
              </button>
              {onOpenCart && (
                <button
                  type="button"
                  data-tour="cart-btn"
                  data-testid="header-cart-desktop-btn"
                  onClick={onOpenCart}
                  aria-label={`Abrir carrito (${cartCount} artículos)`}
                  className="relative inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#d6dee8] bg-white px-2.5 text-xs font-bold text-[#0f2342] transition-colors hover:border-[#ff4d36] hover:text-[#ff4d36]"
                >
                  <ShoppingCart className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Carrito</span>
                  {cartCount > 0 && (
                    <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#ff4d36] px-1 text-[10px] font-extrabold text-white tabular-nums">
                      {cartCount}
                    </span>
                  )}
                </button>
              )}
              {!isAuthenticated && (
                <div className="relative" ref={guestDropdownRef}>
                  <button
                    type="button"
                    data-testid="header-resources-btn"
                    aria-expanded={guestMenuOpen}
                    aria-haspopup="menu"
                    onClick={() => setGuestMenuOpen((prev) => !prev)}
                    className={`inline-flex items-center gap-1 whitespace-nowrap text-sm font-semibold transition-colors ${
                      currentView === 'certificado' ||
                      currentView === 'historia' ||
                      currentView === 'faq' ||
                      currentView === 'faq-app' ||
                      currentView === 'recorridos' ||
                      currentView === 'blogs' ||
                      currentView === 'guias' ||
                      currentView === 'asesoria-ia'
                        ? 'text-[#0073b7]'
                        : 'text-[#4f6278] hover:text-[#0f2342]'
                    }`}
                  >
                    <span>Guías y más</span>
                    <span
                      aria-hidden="true"
                      className={`inline-block text-[10px] text-[#ff4d36] transition-transform duration-150 ${
                        guestMenuOpen ? 'rotate-180' : ''
                      }`}
                    >
                      ▼
                    </span>
                  </button>
                  {guestMenuOpen && (
                    <div
                      role="menu"
                      aria-label="Guías, FAQ y utilidades"
                      className="absolute left-0 mt-2.5 w-72 overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white p-2 shadow-xl"
                    >
                      <div className="space-y-0.5">
                        {utilityMenuItems.map((item) => (
                          <button
                            key={item.view}
                            role="menuitem"
                            type="button"
                            data-testid={`guest-menu-${item.view}`}
                            onClick={() => handleSelect(item.view)}
                            className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-[13px] font-bold transition-colors ${
                              currentView === item.view
                                ? 'bg-[#eff6ff] text-[#0073b7]'
                                : 'text-[#06143d] hover:bg-[#f4f6f9]'
                            }`}
                          >
                            <span className="leading-snug">{item.label}</span>
                            {typeof item.count === 'number' && (
                              <span className="ml-2 shrink-0 rounded bg-[#eef2f6] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#475569] tabular-nums">
                                {item.count}
                              </span>
                            )}
                          </button>
                        ))}
                        {onOpenRentalGuides && (
                          <button
                            role="menuitem"
                            type="button"
                            data-testid="guest-menu-guides-btn"
                            onClick={() => {
                              setGuestMenuOpen(false);
                              onOpenRentalGuides();
                            }}
                            className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-[13px] font-bold transition-colors ${
                              currentView === 'guias'
                                ? 'bg-[#fff3f1] text-[#ff4d36]'
                                : 'text-[#06143d] hover:bg-[#f4f6f9]'
                            }`}
                          >
                            <span className="truncate">Guías Premium</span>
                            <span className="ml-2 shrink-0 rounded bg-[#eef2f6] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#475569] tabular-nums">
                              {PROPERTY_GUIDES_CATALOG.length}
                            </span>
                          </button>
                        )}
                        <button
                          role="menuitem"
                          type="button"
                          data-testid="guest-menu-inmobiliarias-encubiertas"
                          onClick={() => handleSelect('inmobiliarias-encubiertas')}
                          className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-[13px] font-bold transition-colors ${
                            currentView === 'inmobiliarias-encubiertas'
                              ? 'bg-rose-50 text-rose-700'
                              : 'text-rose-800 hover:bg-rose-50'
                          }`}
                        >
                          <span className="leading-snug">Son inmobiliaria/s encubiertas</span>
                          <span className="ml-2 shrink-0 rounded bg-rose-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-rose-800 tabular-nums">
                            {counts.hiddenAgencies ?? 0}
                          </span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </nav>
          </div>

          {/* Center: Last update timestamp (admin) + Premium days countdown */}
          <div className="hidden min-w-0 flex-1 items-center justify-center gap-2 overflow-hidden px-2 lg:flex xl:gap-4">
            {lastNewItemsAt && (
              <p
                data-testid="header-last-updated"
                className="truncate whitespace-nowrap rounded-md border border-[#bbf7d0] bg-[#ecfdf5] px-2.5 py-1 text-center text-[11px] font-bold text-[#0b7a4b] tabular-nums"
              >
                ÚLTIMA ACTUALIZACIÓN:{' '}
                {new Date(lastNewItemsAt).toLocaleString('es-ES', {
                  day: '2-digit',
                  month: '2-digit',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            )}
            {livePremiumLabel && (
              <p className="truncate whitespace-nowrap text-xs font-extrabold tracking-tight text-[#e87a1a] tabular-nums">
                {livePremiumLabel}
              </p>
            )}
          </div>

          {/* Right zone */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-4">
            {creditsEnabled && isAuthenticated && !isPartnerRestrictedRole && (
              <button
                type="button"
                data-tour="credits-badge"
                onClick={() => handleSelect('tienda')}
                title="Ver saldo de créditos y comprar bonos en la Tienda"
                className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-[#fde68a] bg-[#fffbeb] px-2.5 text-xs font-extrabold text-[#92400e] tabular-nums transition-colors hover:bg-[#fef3c7]"
              >
                <Coins className="h-4 w-4 text-[#d97706]" aria-hidden="true" />
                <span>{unlockCredits}</span>
                <span className="hidden lg:inline">
                  {unlockCredits === 1 ? 'crédito' : 'créditos'}
                </span>
              </button>
            )}
            {onOpenCart && (
              <button
                type="button"
                data-tour="cart-btn-mobile"
                onClick={onOpenCart}
                aria-label={`Abrir carrito (${cartCount} artículos)`}
                className="relative inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-[#d6dee8] bg-white px-2.5 text-xs font-bold text-[#0f2342] transition-colors hover:border-[#ff4d36] hover:text-[#ff4d36] md:hidden"
              >
                <ShoppingCart className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Carrito</span>
                {cartCount > 0 && (
                  <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#ff4d36] px-1 text-[11px] font-extrabold text-white tabular-nums">
                    {cartCount}
                  </span>
                )}
              </button>
            )}

            {isAuthenticated ? (
              <div className="flex items-center gap-1.5 sm:gap-2.5 lg:gap-3.5">
                <div className="relative" ref={dropdownRef}>
                  <button
                    type="button"
                    data-tour="header-account-menu"
                    aria-expanded={menuOpen}
                    aria-haspopup="menu"
                    onClick={() => setMenuOpen((prev) => !prev)}
                    className="flex items-center gap-1 whitespace-nowrap rounded-md px-1 py-1 text-[13px] font-bold text-[#06143d] transition-colors hover:text-[#ff4d36] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f2342] sm:gap-1.5 sm:text-sm"
                  >
                    <span className="sm:hidden">Cuenta</span>
                    <span className="hidden sm:inline">Mi cuenta</span>
                    {userInfo && (() => {
                      const activeSwitchOption = adminRoleSwitch
                        ? ROLE_SWITCH_OPTIONS.find(
                            (opt) => opt.value === adminRoleSwitch.value
                          ) ?? null
                        : null;
                      const badgeRoleKey =
                        activeSwitchOption?.roleLabel ?? userInfo.roleLabel;
                      const badgeIsPremium =
                        activeSwitchOption?.isPremium ?? userInfo.isPremium;
                      const badgeText =
                        activeSwitchOption?.label ??
                        userInfo.badgeLabel ??
                        (userInfo.planLabel
                          ? `${userInfo.roleLabel} · ${
                              userInfo.isPremium ? 'Premium' : 'Freemium'
                            }`
                          : userInfo.roleLabel);
                      return (
                        <span
                          data-testid="header-account-role-badge"
                          className={`inline-flex items-center gap-1 whitespace-nowrap rounded-md border px-1.5 py-0.5 text-[10px] font-extrabold leading-none sm:text-[11px] ${getRoleBadgeClasses(
                            badgeRoleKey,
                            badgeIsPremium
                          )}`}
                        >
                          <span
                            aria-hidden="true"
                            className={`h-1.5 w-1.5 shrink-0 rounded-full sm:h-2 sm:w-2 ${getRoleDotClass(
                              badgeRoleKey,
                              badgeIsPremium
                            )}`}
                          />
                          <span>{badgeText}</span>
                        </span>
                      );
                    })()}
                    <span
                      aria-hidden="true"
                      className={`inline-block text-[10px] text-[#ff4d36] transition-transform duration-150 ${
                        menuOpen ? 'rotate-180' : ''
                      }`}
                    >
                      ▼
                    </span>
                  </button>

                  {menuOpen && (
                    <div
                      role="menu"
                      aria-label="Opciones de Mi cuenta"
                      className={`fixed top-[60px] right-2 left-2 z-50 mx-auto overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white shadow-xl sm:right-4 sm:left-4 lg:left-auto lg:right-[max(1.25rem,calc((100vw-72rem)/2+1.25rem))] ${
                        isPartnerRestrictedRole
                          ? 'max-w-[460px] lg:w-[460px]'
                          : 'max-w-[780px] lg:w-[760px]'
                      }`}
                    >
                      {userInfo && (() => {
                        const activeSwitchOption = adminRoleSwitch
                          ? ROLE_SWITCH_OPTIONS.find(
                              (opt) => opt.value === adminRoleSwitch.value
                            ) ?? null
                          : null;
                        const headerRoleKey =
                          activeSwitchOption?.roleLabel ?? userInfo.roleLabel;
                        const headerIsPremium =
                          activeSwitchOption?.isPremium ?? userInfo.isPremium;
                        const headerRoleText =
                          activeSwitchOption?.label ??
                          userInfo.badgeLabel ??
                          (userInfo.planLabel
                            ? `${userInfo.roleLabel} · ${userInfo.planLabel}`
                            : userInfo.roleLabel);
                        return (
                          <div className="border-b border-[#eef2f6] bg-[#f8fafc] px-3 py-1.5 text-[10.5px] text-[#4f6278] sm:px-4 sm:py-2 sm:text-[11px]">
                            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5">
                              <p className="min-w-0 truncate text-[#06143d]">
                                <span className="font-bold">USUARIO:</span>{' '}
                                {userInfo.displayName}
                              </p>
                              <span
                                className={`inline-flex shrink-0 items-center gap-1 font-extrabold ${getRoleTextClass(
                                  headerRoleKey,
                                  headerIsPremium
                                )}`}
                              >
                                <span
                                  aria-hidden="true"
                                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${getRoleDotClass(
                                    headerRoleKey,
                                    headerIsPremium
                                  )}`}
                                />
                                <span>{headerRoleText}</span>
                              </span>
                            </div>
                            <p className="truncate">{userInfo.email}</p>
                          </div>
                        );
                      })()}

                      <div
                        className={`p-2 sm:p-2.5 ${
                          isPartnerRestrictedRole
                            ? 'grid grid-cols-2 gap-2 sm:gap-2.5'
                            : 'grid grid-cols-2 gap-x-2 gap-y-2 sm:grid-cols-3 sm:gap-2.5'
                        }`}
                      >
                        {/* Columna 1: Mi cuenta */}
                        <div className="min-w-0 border-r border-[#eef2f6] pr-2 sm:pr-2.5">
                          <p className="px-1.5 pb-1 text-[9.5px] font-extrabold tracking-wide text-[#64748b] uppercase sm:px-2 sm:text-[10px]">
                            Mi cuenta
                          </p>
                          <div className="space-y-0.5">
                            {accountMenuItems.map((item) => (
                              <button
                                key={item.view}
                                role="menuitem"
                                type="button"
                                data-testid={`account-menu-${item.view}`}
                                onClick={() => handleSelect(item.view)}
                                className={`flex w-full min-w-0 items-center justify-between gap-1 rounded-lg px-1.5 py-1 text-left text-[11px] leading-tight font-bold transition-colors sm:px-2 sm:py-1.5 sm:text-[12.5px] ${
                                  currentView === item.view
                                    ? 'bg-[#fff3f1] text-[#ff4d36]'
                                    : 'text-[#06143d] hover:bg-[#f4f6f9]'
                                }`}
                              >
                                <span className="min-w-0 break-words leading-tight">
                                  {item.label}
                                </span>
                                {typeof item.count === 'number' &&
                                  (item.showZeroCount || item.count > 0) && (
                                    <span className="shrink-0 rounded bg-[#eef2f6] px-1 py-0.5 font-mono text-[9.5px] font-bold text-[#475569] tabular-nums sm:px-1.5 sm:text-[10px]">
                                      {item.count}
                                    </span>
                                  )}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Columna 2: Guías y recursos (en móvil debajo en 2 cols para cero scroll; en tablet/desktop en columna central) */}
                        <div
                          className={`min-w-0 ${
                            isPartnerRestrictedRole
                              ? ''
                              : 'col-span-2 order-3 border-t border-[#eef2f6] pt-1.5 sm:col-span-1 sm:order-2 sm:border-t-0 sm:border-r sm:border-[#eef2f6] sm:pt-0 sm:pr-2.5'
                          }`}
                        >
                          <p className="px-1.5 pb-1 text-[9.5px] font-extrabold tracking-wide text-[#64748b] uppercase sm:px-2 sm:text-[10px]">
                            Guías y recursos
                          </p>
                          <div
                            className={
                              isPartnerRestrictedRole
                                ? 'space-y-0.5'
                                : 'grid grid-cols-2 gap-x-2 gap-y-0.5 sm:block sm:space-y-0.5'
                            }
                          >
                            {utilityMenuItems.map((item) => (
                              <button
                                key={item.view}
                                role="menuitem"
                                type="button"
                                data-testid={`account-menu-${item.view}`}
                                onClick={() => handleSelect(item.view)}
                                className={`flex w-full min-w-0 items-center justify-between gap-1 rounded-lg px-1.5 py-1 text-left text-[11px] leading-tight font-bold transition-colors sm:px-2 sm:py-1.5 sm:text-[12.5px] ${
                                  currentView === item.view
                                    ? item.accent === 'emerald'
                                      ? 'bg-[#ecfdf5] text-[#0b7a4b]'
                                      : 'bg-[#eff6ff] text-[#0073b7]'
                                    : 'text-[#06143d] hover:bg-[#f4f6f9]'
                                }`}
                              >
                                <span className="min-w-0 break-words leading-tight">
                                  {item.label}
                                </span>
                                {typeof item.count === 'number' && (
                                  <span className="shrink-0 rounded bg-[#eef2f6] px-1 py-0.5 font-mono text-[9.5px] font-bold text-[#475569] tabular-nums sm:px-1.5 sm:text-[10px]">
                                    {item.count}
                                  </span>
                                )}
                              </button>
                            ))}
                            {onOpenRentalGuides && (
                              <button
                                role="menuitem"
                                type="button"
                                data-testid="account-menu-guides-btn"
                                onClick={() => {
                                  setMenuOpen(false);
                                  onOpenRentalGuides();
                                }}
                                className={`flex w-full min-w-0 items-center justify-between gap-1 rounded-lg px-1.5 py-1 text-left text-[11px] leading-tight font-bold transition-colors sm:px-2 sm:py-1.5 sm:text-[12.5px] ${
                                  currentView === 'guias'
                                    ? 'bg-[#fff3f1] text-[#ff4d36]'
                                    : 'text-[#06143d] hover:bg-[#f4f6f9]'
                                }`}
                              >
                                <span className="min-w-0 break-words leading-tight">
                                  Guías Premium
                                </span>
                                <span className="shrink-0 rounded bg-[#eef2f6] px-1 py-0.5 font-mono text-[9.5px] font-bold text-[#475569] tabular-nums sm:px-1.5 sm:text-[10px]">
                                  {PROPERTY_GUIDES_CATALOG.length}
                                </span>
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Columna 3: Mis listas (en móvil al lado de Mi cuenta; en tablet/desktop a la derecha) */}
                        {!isPartnerRestrictedRole && (
                          <div className="min-w-0 order-2 sm:order-3">
                            <p className="px-1.5 pb-1 text-[9.5px] font-extrabold tracking-wide text-[#64748b] uppercase sm:px-2 sm:text-[10px]">
                              Mis listas
                            </p>
                            <div className="space-y-0.5">
                              {listMenuItems.map((item) => (
                                <button
                                  key={item.view}
                                  role="menuitem"
                                  type="button"
                                  onClick={() => handleSelect(item.view)}
                                  className={`flex w-full min-w-0 items-center justify-between gap-1 rounded-lg px-1.5 py-1 text-left text-[11px] leading-tight font-bold transition-colors sm:px-2 sm:py-1.5 sm:text-[12.5px] ${
                                    currentView === item.view
                                      ? 'bg-[#fff3f1] text-[#ff4d36]'
                                      : 'text-[#06143d] hover:bg-[#f4f6f9]'
                                  }`}
                                >
                                  <span className="min-w-0 break-words leading-tight">
                                    {item.label}
                                  </span>
                                  {typeof item.count === 'number' &&
                                    item.count > 0 && (
                                      <span className="shrink-0 rounded bg-[#eef2f6] px-1 py-0.5 font-mono text-[9.5px] font-bold text-[#475569] tabular-nums sm:px-1.5 sm:text-[10px]">
                                        {item.count}
                                      </span>
                                    )}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {!isPartnerRestrictedRole && (
                        <div className="flex items-center justify-end border-t border-[#eef2f6] bg-[#f8fafc] px-3 py-1.5 sm:py-2">
                          <button
                            role="menuitem"
                            type="button"
                            onClick={() => {
                              setMenuOpen(false);
                              onLogout();
                            }}
                            className="rounded-lg px-2.5 py-1 text-[11.5px] font-bold text-[#64748b] transition-colors hover:bg-[#e2e8f0]/60 hover:text-[#06143d] sm:text-xs"
                          >
                            Cerrar sesión
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <LanguageSwitcher />

                <button
                  type="button"
                  onClick={onLogout}
                  aria-label="Cerrar sesión y salir"
                  className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#d6dee8] bg-white px-2 text-xs font-bold text-[#0f2342] transition-colors hover:border-[#ff4d36] hover:text-[#ff4d36] sm:px-3"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden lg:inline">Salir</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 sm:gap-3">
                <LanguageSwitcher />
                <button
                  type="button"
                  onClick={() => onOpenAuth('login')}
                  className="whitespace-nowrap text-sm font-bold text-[#06143d] hover:text-[#ff4d36]"
                >
                  Entrar
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAuth('register')}
                  className="hidden h-9 items-center rounded-lg bg-[#ff4d36] px-4 text-xs font-bold text-white transition-colors hover:bg-[#e63e28] whitespace-nowrap sm:inline-flex"
                >
                  Crear cuenta
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Clean navy title band — includes full tour button & persistent admin "Ver como" switcher on all views */}
      <div className="bg-[#06143d] text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-5 gap-y-1.5 px-3 py-2 text-center sm:px-5">
          <p
            key={currentView === 'buscar' ? `buscar-${bannerPhraseIdx}` : currentView}
            data-testid="header-banner-title"
            className={
              currentView === 'buscar'
                ? 'text-center font-display text-[15px] leading-tight font-extrabold tracking-tight text-white transition-opacity duration-300 sm:text-[18px] md:text-[20px] lg:text-[22px]'
                : 'text-center text-xs font-semibold sm:text-[13px]'
            }
          >
            {currentView === 'buscar'
              ? BUSCAR_BANNER_PHRASES[bannerPhraseIdx]
              : currentView === 'perfil' && !isAdmin
              ? 'Perfil de usuario'
              : currentView === 'facturas' && isPartnerRestrictedRole
              ? 'Cobros'
              : currentView === 'visitas' && isAgendaRole
              ? 'Mi agenda'
              : currentView === 'crm'
              ? crmLabel
              : VIEW_TITLES[currentView]}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              data-testid="mobile-faq-btn"
              onClick={() => handleSelect('faq')}
              className="inline-flex h-7 items-center gap-1 whitespace-nowrap rounded-md border border-white/25 bg-white/10 px-2.5 text-[11px] font-bold text-white transition-colors hover:bg-white/20 md:hidden"
            >
              <span>FAQ / Blogs</span>
            </button>
            {onOpenFullTour && (
              <button
                type="button"
                data-testid="header-full-tour-btn"
                onClick={onOpenFullTour}
                title="Abrir el recorrido completo paso a paso de toda la app"
                className="inline-flex h-7 items-center gap-1.5 whitespace-nowrap rounded-md bg-[#0b7a4b] px-2.5 text-[11px] font-extrabold text-white shadow-sm transition-colors hover:bg-[#0e935b]"
              >
                <Play className="h-3 w-3 shrink-0 fill-current" aria-hidden="true" />
                <span>Ver recorrido completo</span>
              </button>
            )}
              {adminRoleSwitch && (() => {
                const activeOption =
                  ROLE_SWITCH_OPTIONS.find((opt) => opt.value === adminRoleSwitch.value) ??
                  ROLE_SWITCH_OPTIONS[0];
                return (
                  <div className="relative flex items-center gap-2" ref={roleSwitchRef}>
                    <span
                      id="admin-view-as-label"
                      className="whitespace-nowrap text-[11px] font-bold tracking-wide text-[#cbd5e1] uppercase"
                    >
                      Ver como:
                    </span>
                    <button
                      id="admin-view-as-select"
                      type="button"
                      data-testid="admin-view-as-trigger"
                      aria-labelledby="admin-view-as-label admin-view-as-select"
                      aria-haspopup="listbox"
                      aria-expanded={roleSwitchOpen}
                      onClick={() => setRoleSwitchOpen((prev) => !prev)}
                      className={`inline-flex h-7 items-center gap-1.5 whitespace-nowrap rounded-md border px-2 text-xs font-extrabold shadow-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${getRoleBadgeClasses(
                        activeOption.roleLabel,
                        activeOption.isPremium
                      )}`}
                    >
                      <span
                        aria-hidden="true"
                        className={`h-2 w-2 shrink-0 rounded-full ${getRoleDotClass(
                          activeOption.roleLabel,
                          activeOption.isPremium
                        )}`}
                      />
                      <span>{activeOption.label}</span>
                      <span
                        aria-hidden="true"
                        className={`ml-0.5 inline-block text-[9px] leading-none transition-transform duration-150 ${
                          roleSwitchOpen ? 'rotate-180' : ''
                        }`}
                      >
                        ▼
                      </span>
                    </button>
                    {roleSwitchOpen && (
                      <div
                        role="listbox"
                        aria-labelledby="admin-view-as-label"
                        data-testid="admin-view-as-listbox"
                        className="absolute top-full left-1/2 z-50 mt-1.5 w-52 -translate-x-1/2 overflow-hidden rounded-xl border border-[#e2e8f0] bg-white p-1.5 text-left shadow-xl sm:left-auto sm:right-0 sm:translate-x-0"
                      >
                        {ROLE_SWITCH_OPTIONS.map((opt) => {
                          const isSelected = opt.value === activeOption.value;
                          return (
                            <button
                              key={opt.value}
                              role="option"
                              aria-selected={isSelected}
                              type="button"
                              data-value={opt.value}
                              data-testid={`admin-view-as-option-${opt.value}`}
                              onClick={() => {
                                setRoleSwitchOpen(false);
                                adminRoleSwitch.onChange(opt.role, opt.plan);
                              }}
                              className={`mb-1 flex w-full items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-xs font-extrabold transition-all last:mb-0 ${getRoleBadgeClasses(
                                opt.roleLabel,
                                opt.isPremium
                              )} ${
                                isSelected
                                  ? 'ring-2 ring-[#0f2342]/35 shadow-sm'
                                  : 'hover:brightness-95'
                              }`}
                            >
                              <span className="flex items-center gap-2">
                                <span
                                  aria-hidden="true"
                                  className={`h-2 w-2 shrink-0 rounded-full ${getRoleDotClass(
                                    opt.roleLabel,
                                    opt.isPremium
                                  )}`}
                                />
                                <span>{opt.label}</span>
                              </span>
                              {isSelected && (
                                <span aria-hidden="true" className="text-[11px] font-black">
                                  ✓
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })()}
          </div>
        </div>
      </div>

      {/* Show admin last update date or orange enjoyment countdown on narrow/preview widths */}
      {lastNewItemsAt && (
        <div className="border-b border-[#bbf7d0] bg-[#ecfdf5] px-3 py-1 text-center lg:hidden">
          <p
            data-testid="header-last-updated-compact"
            className="text-[11px] font-bold tracking-tight text-[#0b7a4b] tabular-nums"
          >
            ÚLTIMA ACTUALIZACIÓN:{' '}
            {new Date(lastNewItemsAt).toLocaleString('es-ES', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </p>
        </div>
      )}
      {livePremiumLabel && (
        <div className="border-b border-[#fed7aa] bg-[#fff7ed] px-3 py-1 text-center lg:hidden">
          <p className="text-xs font-extrabold tracking-tight text-[#e87a1a] tabular-nums">
            {livePremiumLabel}
          </p>
        </div>
      )}
    </div>
  );
}
