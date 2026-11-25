import React, { useMemo, useState, useEffect } from 'react';
import { FairLocation, AppUser } from '../../types';
import { BRAZILIAN_STATES, POPULAR_CAPITALS_UF } from '../../data/brazilLocations';
import {
  MapPin,
  Navigation,
  Loader2,
  LocateFixed,
  Lock,
} from 'lucide-react';
import { geolocationService } from '../../services/geolocationService';
import { getFairLocalTimeInfo } from '../../utils/fairSchedule';

interface FairSelectorProps {
  fairs: FairLocation[];
  activeFair: FairLocation;
  onSelectFair: (fairId: string) => void;
  onOpenGpsModal?: () => void;
  currentUser?: AppUser | null;
  onUpdateFairStatus?: (fairId: string, status: FairLocation['status']) => void;
}

export const FairSelector: React.FC<FairSelectorProps> = ({
  fairs,
  activeFair,
  onSelectFair,
  onOpenGpsModal,
  currentUser,
  onUpdateFairStatus,
}) => {
  const [isDetecting, setIsDetecting] = useState(false);
  const [detectionFeedback, setDetectionFeedback] = useState<string | null>(null);
  const [detectionSuccess, setDetectionSuccess] = useState(false);

  const isFarmer = currentUser?.role === 'farmer';
  const isFairOpen = activeFair.status !== 'encerrada';
  const localTimeInfo = getFairLocalTimeInfo(activeFair.state);

  // Current state UF based on active fair
  const currentUf = activeFair.state || 'RJ';

  // Available fairs in the currently selected state
  const stateFairs = useMemo(() => {
    const list = fairs.filter((f) => f.state === currentUf);
    return list.length > 0 ? list : [activeFair];
  }, [fairs, currentUf, activeFair]);

  // Current city based on active fair
  const currentCity = activeFair.city;

  // Available fairs in the currently selected city (capital)
  const cityFairs = useMemo(() => {
    const list = stateFairs.filter((f) => f.city === currentCity);
    return list.length > 0 ? list : stateFairs;
  }, [stateFairs, currentCity]);

  // Auto-detect user geolocation and recommend fair
  const handleAutoDetectLocation = async (silent = false) => {
    setIsDetecting(true);
    if (!silent) setDetectionFeedback(null);

    try {
      const result = await geolocationService.detectAndMatchFair(fairs);
      if (result.success && result.recommendedFair) {
        onSelectFair(result.recommendedFair.id);
        setDetectionSuccess(true);
        const cityStr = result.city ? `${result.city} (${result.uf})` : result.uf;
        setDetectionFeedback(
          `Localização detectada com sucesso: ${cityStr}! A feira mais próxima foi selecionada automaticamente.`
        );
      } else {
        setDetectionSuccess(false);
        if (!silent) {
          setDetectionFeedback(
            result.message || 'Não foi possível obter sua localização. Por favor, selecione seu estado e cidade manualmente.'
          );
        }
      }
    } catch {
      setDetectionSuccess(false);
      if (!silent) {
        setDetectionFeedback('Não foi possível acessar a localização do dispositivo. Selecione manualmente nos campos abaixo.');
      }
    } finally {
      setIsDetecting(false);
    }
  };

  // If the browser already has granted geolocation permission, auto-detect once seamlessly
  useEffect(() => {
    if (typeof window !== 'undefined' && 'permissions' in navigator) {
      navigator.permissions
        .query({ name: 'geolocation' })
        .then((permissionStatus) => {
          if (permissionStatus.state === 'granted') {
            const alreadyAutoDetected = sessionStorage.getItem('ecofeira_auto_detected_this_session');
            if (!alreadyAutoDetected) {
              sessionStorage.setItem('ecofeira_auto_detected_this_session', 'true');
              handleAutoDetectLocation(true);
            }
          }
        })
        .catch(() => {});
    }
  }, []);

  // Handle changing state (UF)
  const handleStateChange = (newUf: string) => {
    const targetFairs = fairs.filter((f) => f.state === newUf);
    if (targetFairs.length > 0) {
      onSelectFair(targetFairs[0].id);
    }
  };

  // Handle changing city / capital
  const handleCityChange = (newCity: string) => {
    const targetFairs = stateFairs.filter((f) => f.city === newCity);
    if (targetFairs.length > 0) {
      onSelectFair(targetFairs[0].id);
    }
  };

  // Quick switch by clicking popular capital chip
  const handleQuickCapitalSelect = (uf: string) => {
    handleStateChange(uf);
  };

  const [isChangingFair, setIsChangingFair] = useState(false);

  return (
    <section id="feiras-section" className="mb-6">
      {/* Clean, Simple Fair Header Bar */}
      <div className="bg-white rounded-2xl border border-stone-200/90 p-4 sm:p-5 shadow-2xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3.5">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-emerald-800 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-emerald-700" />
                <span>Feira Atual:</span>
              </span>
              <h1 className="font-serif font-bold text-stone-900 text-base sm:text-lg">
                {activeFair.name}
              </h1>
              <span className="text-xs text-stone-500 font-medium">
                ({activeFair.city} · {activeFair.state})
              </span>

              {/* Clear Open/Closed Fair Status */}
              <span
                id="active-fair-status-badge"
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                  isFairOpen
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-rose-50 text-rose-800 border-rose-200'
                }`}
                title={isFarmer ? 'Você pode alterar este status como feirante' : 'Status definido pelo feirante'}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    isFairOpen ? 'bg-emerald-600' : 'bg-rose-500'
                  }`}
                />
                <span>{isFairOpen ? 'Aberta' : 'Fechada'}</span>
              </span>
            </div>

            <div className="text-xs text-stone-600 flex flex-wrap items-center gap-y-1 gap-x-2.5">
              <span>📅 {activeFair.nextDate}</span>
              <span className="text-stone-300">·</span>
              <span>⏰ {activeFair.timeWindow}</span>
              <span className="text-stone-300">·</span>
              <span className="text-stone-500">{activeFair.address}</span>
              <span className="text-stone-300">·</span>
              <span className="text-stone-500" title={localTimeInfo.timeZoneLabel}>
                {activeFair.autoClosedReason
                  ? `Fechada automaticamente às 13h00 (local ${localTimeInfo.formattedTime})`
                  : `Fecha às 13h00 · Agora (${activeFair.state}): ${localTimeInfo.formattedTime}`}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {/* Farmer-only fair status control */}
            {isFarmer && onUpdateFairStatus && (
              <div
                className="flex items-center gap-1 bg-stone-100 p-1 rounded-xl border border-stone-200/80"
                role="group"
                aria-label="Status da feira (somente feirante)"
              >
                <button
                  id="fair-status-open-btn"
                  type="button"
                  onClick={() => onUpdateFairStatus(activeFair.id, 'reservas_abertas')}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    isFairOpen
                      ? 'bg-emerald-700 text-white shadow-2xs'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  Aberta
                </button>
                <button
                  id="fair-status-closed-btn"
                  type="button"
                  onClick={() => onUpdateFairStatus(activeFair.id, 'encerrada')}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    !isFairOpen
                      ? 'bg-rose-700 text-white shadow-2xs'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  Fechada
                </button>
              </div>
            )}

            <button
              id="toggle-change-fair-btn"
              type="button"
              onClick={() => setIsChangingFair(!isChangingFair)}
              className="px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-semibold transition cursor-pointer"
            >
              {isChangingFair ? 'Fechar Seleção' : 'Mudar Cidade / Feira'}
            </button>

            {onOpenGpsModal && (
              <button
                id="open-gps-panel-selector-btn"
                type="button"
                onClick={onOpenGpsModal}
                className="px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 text-xs font-semibold transition cursor-pointer flex items-center gap-1.5"
                title="Abrir mapa com coordenadas e rotas"
              >
                <Navigation className="w-3.5 h-3.5 text-emerald-700" />
                <span>Mapa & GPS</span>
              </button>
            )}
          </div>
        </div>

        {/* Expandable Simple 3-Step Selection Dropdowns */}
        {isChangingFair && (
          <div className="mt-4 pt-4 border-t border-stone-200/80 space-y-3 animate-in fade-in duration-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="text-xs font-semibold text-stone-700">
                Selecione seu estado, cidade e feira:
              </span>

              <button
                id="auto-detect-location-btn"
                type="button"
                onClick={() => handleAutoDetectLocation(false)}
                disabled={isDetecting}
                className="inline-flex items-center gap-1.5 text-xs text-emerald-800 hover:text-emerald-950 font-semibold cursor-pointer underline disabled:opacity-50"
              >
                {isDetecting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Detectando sua localização...</span>
                  </>
                ) : (
                  <>
                    <LocateFixed className="w-3.5 h-3.5" />
                    <span>Preencher automaticamente pelo meu GPS</span>
                  </>
                )}
              </button>
            </div>

            {detectionFeedback && (
              <div
                className={`p-2.5 rounded-xl text-xs flex items-center justify-between gap-2 ${
                  detectionSuccess
                    ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                    : 'bg-amber-50 text-amber-900 border border-amber-200'
                }`}
              >
                <span>{detectionFeedback}</span>
                <button
                  type="button"
                  onClick={() => setDetectionFeedback(null)}
                  className="text-stone-400 hover:text-stone-700 text-xs cursor-pointer p-0.5"
                >
                  ✕
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Step 1: Estado */}
              <div>
                <label htmlFor="state-select-input" className="block text-xs text-stone-500 mb-1">
                  1. Estado (UF)
                </label>
                <select
                  id="state-select-input"
                  value={currentUf}
                  onChange={(e) => handleStateChange(e.target.value)}
                  className="w-full bg-stone-50 text-stone-900 text-xs font-semibold py-2 px-3 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-emerald-600 cursor-pointer"
                >
                  {BRAZILIAN_STATES.map((state) => (
                    <option key={state.uf} value={state.uf}>
                      {state.name} ({state.uf})
                    </option>
                  ))}
                </select>
              </div>

              {/* Step 2: Cidade */}
              <div>
                <label htmlFor="city-select-input" className="block text-xs text-stone-500 mb-1">
                  2. Cidade
                </label>
                <select
                  id="city-select-input"
                  value={currentCity}
                  onChange={(e) => handleCityChange(e.target.value)}
                  className="w-full bg-stone-50 text-stone-900 text-xs font-semibold py-2 px-3 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-emerald-600 cursor-pointer"
                >
                  {Array.from(new Set(stateFairs.map((f) => f.city))).map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>

              {/* Step 3: Feira */}
              <div>
                <label htmlFor="fair-select-input" className="block text-xs text-stone-500 mb-1">
                  3. Feira Livre
                </label>
                <select
                  id="fair-select-input"
                  value={activeFair.id}
                  onChange={(e) => {
                    onSelectFair(e.target.value);
                    setIsChangingFair(false);
                  }}
                  className="w-full bg-stone-50 text-stone-900 text-xs font-semibold py-2 px-3 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-emerald-600 cursor-pointer"
                >
                  {cityFairs.map((fair) => (
                    <option key={fair.id} value={fair.id}>
                      {fair.name} ({fair.neighborhood}) — {fair.status === 'encerrada' ? 'Fechada' : 'Aberta'}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {!isFarmer && (
              <div className="flex items-center gap-1.5 text-[11px] text-stone-500 pt-1">
                <Lock className="w-3 h-3 text-stone-400 shrink-0" />
                <span>Apenas o usuário feirante pode aplicar ou alterar o status (aberta/fechada) das feiras.</span>
              </div>
            )}

            {/* Quick city shortcuts */}
            <div className="pt-2 flex items-center gap-1.5 overflow-x-auto pb-1 text-xs text-stone-500 scrollbar-none">
              <span className="shrink-0 text-[11px]">Cidades rápidas:</span>
              {POPULAR_CAPITALS_UF.slice(0, 8).map((uf) => {
                const sObj = BRAZILIAN_STATES.find((s) => s.uf === uf);
                if (!sObj) return null;
                return (
                  <button
                    key={uf}
                    type="button"
                    onClick={() => handleQuickCapitalSelect(uf)}
                    className="shrink-0 px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs cursor-pointer font-medium"
                  >
                    {sObj.capital} {uf === 'MT' ? '/ VG' : ''} ({uf})
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
