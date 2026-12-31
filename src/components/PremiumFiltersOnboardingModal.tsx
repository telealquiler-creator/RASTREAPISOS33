import { useEffect, useMemo, useState } from 'react';
import { Bell, Filter, RotateCcw, Search, Sparkles, X } from 'lucide-react';
import type { FilterState, PropertyListing } from '../types';
import {
  BATHROOM_FILTER_OPTIONS,
  ELEVATOR_FILTER_OPTIONS,
  FEATURE_FILTER_OPTIONS,
  OPERATION_TYPE_FILTER_OPTIONS,
  RESIDENTIAL_PROPERTY_FILTER_OPTIONS,
  ROOM_FILTER_OPTIONS,
  togglePropertyTypeSelection,
} from '../lib/listingFilters';
import { countMatchingListingsForAlert } from '../lib/alerts';

interface PremiumFiltersOnboardingModalProps {
  open: boolean;
  listings: ReadonlyArray<PropertyListing>;
  provinces: string[];
  cities: string[];
  initialFilters: FilterState;
  initialOperations: string[];
  initialPropertyTypes: string[];
  userEmail: string;
  alertsAvailable: boolean;
  onSaveAndApply: (payload: {
    filters: FilterState;
    selectedOperations: string[];
    selectedPropertyTypes: string[];
    createAlert: boolean;
    alertEmail: string;
  }) => void;
  onSkip: () => void;
}

function toggleInList(list: string[] | undefined, value: string): string[] {
  const current = list ?? [];
  return current.includes(value)
    ? current.filter((item) => item !== value)
    : [...current, value];
}

export function PremiumFiltersOnboardingModal({
  open,
  listings,
  provinces,
  cities,
  initialFilters,
  initialOperations,
  initialPropertyTypes,
  userEmail,
  alertsAvailable,
  onSaveAndApply,
  onSkip,
}: PremiumFiltersOnboardingModalProps) {
  const [filters, setFilters] = useState<FilterState>(initialFilters);
  const [operations, setOperations] = useState<string[]>(initialOperations);
  const [propertyTypes, setPropertyTypes] = useState<string[]>(initialPropertyTypes);
  const [alertEmail, setAlertEmail] = useState<string>(userEmail);

  useEffect(() => {
    if (!open) return;
    setFilters(JSON.parse(JSON.stringify(initialFilters)) as FilterState);
    setOperations([...initialOperations]);
    setPropertyTypes([...initialPropertyTypes]);
    setAlertEmail(userEmail);
  }, [open, initialFilters, initialOperations, initialPropertyTypes, userEmail]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onSkip();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onSkip]);

  const matchCount = useMemo(
    () =>
      countMatchingListingsForAlert(listings, {
        filters,
        selectedOperations: operations,
        selectedPropertyTypes: propertyTypes,
      }),
    [listings, filters, operations, propertyTypes]
  );

  const filteredCities = useMemo(() => {
    if (filters.provinces.length === 0) return cities;
    const allowed = new Set(
      listings
        .filter((l) => filters.provinces.includes(l.province))
        .map((l) => l.city)
        .filter(Boolean)
    );
    return cities.filter((c) => allowed.has(c));
  }, [cities, filters.provinces, listings]);

  if (!open) return null;

  const handleReset = () => {
    setFilters({
      ...initialFilters,
      type: '',
      provinces: [],
      cities: [],
      neighborhoods: [],
      minPrice: '',
      maxPrice: '',
      rooms: [],
      bathrooms: [],
      elevator: [],
      areaRanges: [],
      features: [],
      onlyFavorites: false,
      onlyVerified: false,
    });
    setOperations([]);
    setPropertyTypes([]);
  };

  return (
    <div
      data-testid="premium-filters-onboarding-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="premium-onboarding-title"
      className="fixed inset-0 z-[115] flex items-center justify-center bg-[#06143d]/65 p-3 backdrop-blur-[2px] sm:p-5"
    >
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#dce3ec] bg-white shadow-2xl">
        {/* Top bar */}
        <div className="flex items-start justify-between gap-3 border-b border-[#e2e8f0] bg-[#0f2342] px-5 py-3 text-white">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-extrabold tracking-wide text-[#fde047] uppercase">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Bienvenido a Premium</span>
            </p>
            <h2
              id="premium-onboarding-title"
              className="mt-0.5 font-display text-lg font-extrabold sm:text-xl"
            >
              Configura tus filtros antes de empezar
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#cbd5e1]">
              Rellena lo que buscas para guardar tu búsqueda. Si ahora mismo no hay resultados,
              podrás crear una alerta por correo para cuando entren anuncios similares.
            </p>
          </div>
          <button
            type="button"
            aria-label="Cerrar asistente de filtros"
            onClick={onSkip}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#cbd5e1] hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable filters body */}
        <div className="flex-1 space-y-3.5 overflow-y-auto px-5 py-3.5">
          {/* Operation */}
          <div>
            <p className="flex items-center gap-1.5 text-xs font-extrabold text-[#06143d]">
              <Filter className="h-3.5 w-3.5 text-[#ff4d36]" aria-hidden="true" />
              <span>Tipo de operación</span>
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {OPERATION_TYPE_FILTER_OPTIONS.map((op) => {
                const active = operations.includes(op);
                return (
                  <button
                    key={op}
                    type="button"
                    onClick={() => setOperations((prev) => toggleInList(prev, op))}
                    className={`rounded-lg border px-3.5 py-2 text-xs font-bold transition-colors ${
                      active
                        ? 'border-[#0f2342] bg-[#0f2342] text-white'
                        : 'border-[#d6dee8] bg-white text-[#334155] hover:bg-[#f8fafc]'
                    }`}
                  >
                    {op}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Property type */}
          <div>
            <p className="text-xs font-extrabold text-[#06143d]">Tipo de inmueble</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {RESIDENTIAL_PROPERTY_FILTER_OPTIONS.map((typeOpt) => {
                const active = propertyTypes.includes(typeOpt);
                return (
                  <button
                    key={typeOpt}
                    type="button"
                    onClick={() =>
                      setPropertyTypes((prev) => togglePropertyTypeSelection(prev, typeOpt))
                    }
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? 'border-[#ff4d36] bg-[#fff3f1] text-[#b91c1c]'
                        : 'border-[#d6dee8] bg-white text-[#334155] hover:bg-[#f8fafc]'
                    }`}
                  >
                    {typeOpt}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Location + Price */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <label className="block">
              <span className="text-xs font-extrabold text-[#06143d]">Provincia</span>
              <select
                value={filters.provinces[0] ?? ''}
                onChange={(e) => {
                  const val = e.target.value;
                  setFilters((prev) => ({
                    ...prev,
                    provinces: val ? [val] : [],
                    cities: [],
                    neighborhoods: [],
                  }));
                }}
                className="mt-1 h-9 w-full rounded-lg border border-[#d6dee8] bg-white px-2.5 text-xs font-semibold text-[#06143d]"
              >
                <option value="">Todas</option>
                {provinces.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-xs font-extrabold text-[#06143d]">Localidad</span>
              <select
                value={filters.cities[0] ?? ''}
                onChange={(e) => {
                  const val = e.target.value;
                  setFilters((prev) => ({
                    ...prev,
                    cities: val ? [val] : [],
                    neighborhoods: [],
                  }));
                }}
                className="mt-1 h-9 w-full rounded-lg border border-[#d6dee8] bg-white px-2.5 text-xs font-semibold text-[#06143d]"
              >
                <option value="">Todas</option>
                {filteredCities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-xs font-extrabold text-[#06143d]">Precio mín. (€)</span>
              <input
                type="number"
                min={0}
                value={filters.minPrice}
                onChange={(e) => setFilters((prev) => ({ ...prev, minPrice: e.target.value }))}
                placeholder="Ej.: 400"
                className="mt-1 h-9 w-full rounded-lg border border-[#d6dee8] px-2.5 text-xs font-semibold text-[#06143d]"
              />
            </label>

            <label className="block">
              <span className="text-xs font-extrabold text-[#06143d]">Precio máx. (€)</span>
              <input
                type="number"
                min={0}
                value={filters.maxPrice}
                onChange={(e) => setFilters((prev) => ({ ...prev, maxPrice: e.target.value }))}
                placeholder="Ej.: 1000"
                className="mt-1 h-9 w-full rounded-lg border border-[#d6dee8] px-2.5 text-xs font-semibold text-[#06143d]"
              />
            </label>
          </div>

          {/* Rooms & Bathrooms & Elevator */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <p className="text-xs font-extrabold text-[#06143d]">Habitaciones</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {ROOM_FILTER_OPTIONS.filter((r) => r !== 'Sin especificar').map((r) => {
                  const active = (filters.rooms ?? []).includes(r);
                  return (
                    <button
                      key={r}
                      type="button"
                      onClick={() =>
                        setFilters((prev) => ({
                          ...prev,
                          rooms: toggleInList(prev.rooms, r),
                        }))
                      }
                      className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold ${
                        active
                          ? 'border-[#1d4ed8] bg-[#eff6ff] text-[#1d4ed8]'
                          : 'border-[#d6dee8] bg-white text-[#475569] hover:bg-[#f8fafc]'
                      }`}
                    >
                      {r}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="text-xs font-extrabold text-[#06143d]">Baños</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {BATHROOM_FILTER_OPTIONS.filter((b) => b !== 'Sin especificar').map((b) => {
                  const active = (filters.bathrooms ?? []).includes(b);
                  return (
                    <button
                      key={b}
                      type="button"
                      onClick={() =>
                        setFilters((prev) => ({
                          ...prev,
                          bathrooms: toggleInList(prev.bathrooms, b),
                        }))
                      }
                      className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold ${
                        active
                          ? 'border-[#1d4ed8] bg-[#eff6ff] text-[#1d4ed8]'
                          : 'border-[#d6dee8] bg-white text-[#475569] hover:bg-[#f8fafc]'
                      }`}
                    >
                      {b}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="text-xs font-extrabold text-[#06143d]">Ascensor</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {ELEVATOR_FILTER_OPTIONS.map((el) => {
                  const active = (filters.elevator ?? []).includes(el);
                  return (
                    <button
                      key={el}
                      type="button"
                      onClick={() =>
                        setFilters((prev) => ({
                          ...prev,
                          elevator: toggleInList(prev.elevator, el),
                        }))
                      }
                      className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold ${
                        active
                          ? 'border-[#1d4ed8] bg-[#eff6ff] text-[#1d4ed8]'
                          : 'border-[#d6dee8] bg-white text-[#475569] hover:bg-[#f8fafc]'
                      }`}
                    >
                      {el}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Extras */}
          <div>
            <p className="text-xs font-extrabold text-[#06143d]">Características extra</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {FEATURE_FILTER_OPTIONS.map((feat) => {
                const active = (filters.features ?? []).includes(feat);
                return (
                  <button
                    key={feat}
                    type="button"
                    onClick={() =>
                      setFilters((prev) => ({
                        ...prev,
                        features: toggleInList(prev.features, feat),
                      }))
                    }
                    className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold ${
                      active
                        ? 'border-[#0b7a4b] bg-[#e6f7ee] text-[#0b7a4b]'
                        : 'border-[#d6dee8] bg-white text-[#475569] hover:bg-[#f8fafc]'
                    }`}
                  >
                    {feat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Zero results alert offer */}
          {matchCount === 0 && alertsAvailable && (
            <div
              data-testid="onboarding-zero-results-alert-box"
              className="rounded-xl border border-[#fcd34d] bg-[#fffbeb] px-4 py-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 text-sm font-extrabold text-[#92400e]">
                    <Bell className="h-4 w-4 shrink-0 text-[#b45309]" aria-hidden="true" />
                    <span>Ahora mismo hay 0 anuncios con estos filtros</span>
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#78350f]">
                    Guarda esta búsqueda como alerta y te avisaremos por correo en cuanto entren
                    anuncios similares de particulares.
                  </p>
                </div>
                <label className="block w-full shrink-0 sm:w-64">
                  <span className="text-[11px] font-bold text-[#78350f]">
                    Correo para recibir la alerta
                  </span>
                  <input
                    type="email"
                    value={alertEmail}
                    onChange={(e) => setAlertEmail(e.target.value)}
                    placeholder="tu@correo.com"
                    className="mt-1 h-9 w-full rounded-lg border border-[#fcd34d] bg-white px-3 text-xs text-[#06143d]"
                  />
                </label>
              </div>
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#e2e8f0] bg-[#f8fafc] px-5 py-3.5">
          <div className="flex items-center gap-3">
            <span
              data-testid="onboarding-match-count"
              className={`rounded-lg px-2.5 py-1 text-xs font-extrabold tabular-nums ${
                matchCount > 0
                  ? 'bg-[#e6f7ee] text-[#0b7a4b]'
                  : 'bg-[#fef3c7] text-[#92400e]'
              }`}
            >
              {matchCount} resultado{matchCount === 1 ? '' : 's'}
            </span>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#64748b] hover:text-[#0f2342]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Limpiar</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onSkip}
              className="h-9 rounded-lg border border-[#d6dee8] bg-white px-3.5 text-xs font-bold text-[#475569] hover:bg-[#f1f5f9]"
            >
              Saltar y ver todos
            </button>
            {alertsAvailable && matchCount === 0 && (
              <button
                type="button"
                data-testid="onboarding-create-alert-btn"
                onClick={() =>
                  onSaveAndApply({
                    filters,
                    selectedOperations: operations,
                    selectedPropertyTypes: propertyTypes,
                    createAlert: true,
                    alertEmail: alertEmail || userEmail,
                  })
                }
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#ff4d36] px-4 text-xs font-extrabold text-white hover:bg-[#e63e28]"
              >
                <Bell className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Guardar y crear alerta</span>
              </button>
            )}
            <button
              type="button"
              data-testid="onboarding-save-filters-btn"
              onClick={() =>
                onSaveAndApply({
                  filters,
                  selectedOperations: operations,
                  selectedPropertyTypes: propertyTypes,
                  createAlert: false,
                  alertEmail: alertEmail || userEmail,
                })
              }
              className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-4 text-xs font-extrabold transition-colors ${
                matchCount === 0 && alertsAvailable
                  ? 'border border-[#0f2342] bg-white text-[#0f2342] hover:bg-[#f1f5f9]'
                  : 'bg-[#ff4d36] text-white hover:bg-[#e63e28]'
              }`}
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Guardar filtros</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
