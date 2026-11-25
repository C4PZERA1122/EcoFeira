import React, { useState, useEffect, useMemo } from 'react';
import { FairLocation } from '../../types';
import {
  geolocationService,
  EnhancedGpsCoordinates,
  calculateDistanceInfo,
  BRAZIL_CITY_COORDINATES,
} from '../../services/geolocationService';
import {
  X,
  Navigation,
  Compass,
  MapPin,
  ExternalLink,
  Copy,
  Check,
  RefreshCw,
  Radio,
  Satellite,
  Gauge,
  Sliders,
  Footprints,
  Car,
  ChevronRight,
  Sparkles,
  Map,
  ShieldCheck,
  Info,
} from 'lucide-react';

interface GpsCoordinatesModalProps {
  isOpen: boolean;
  onClose: () => void;
  fairs: FairLocation[];
  activeFair: FairLocation;
  onSelectFair: (fairId: string) => void;
}

export const GpsCoordinatesModal: React.FC<GpsCoordinatesModalProps> = ({
  isOpen,
  onClose,
  fairs,
  activeFair,
  onSelectFair,
}) => {
  const [gpsData, setGpsData] = useState<EnhancedGpsCoordinates | null>(null);
  const [isLoadingGps, setIsLoadingGps] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [isLiveTracking, setIsLiveTracking] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [showSimulatePreset, setShowSimulatePreset] = useState(false);

  // Manual coordinate input states
  const [manualLat, setManualLat] = useState('');
  const [manualLon, setManualLon] = useState('');

  // Fallback / default coordinates (Cuiabá Tia Nair if nothing else available yet)
  const defaultCoordinates = useMemo<EnhancedGpsCoordinates>(() => {
    return {
      latitude: activeFair.latitude || -15.5861,
      longitude: activeFair.longitude || -56.0545,
      accuracy: 10,
      altitude: 165,
      altitudeAccuracy: 5,
      heading: 45,
      speed: 0,
      timestamp: Date.now(),
      latitudeDMS: '15°35\'09.9"S',
      longitudeDMS: '56°03\'16.2"W',
      formatted: `${(activeFair.latitude || -15.5861).toFixed(6)}°, ${(activeFair.longitude || -56.0545).toFixed(6)}°`,
    };
  }, [activeFair]);

  const currentCoords = gpsData || defaultCoordinates;

  // Request high-accuracy GPS position
  const fetchGpsCoordinates = async () => {
    setIsLoadingGps(true);
    setGpsError(null);
    try {
      const live = await geolocationService.getLiveCoordinates();
      setGpsData(live);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Falha ao sincronizar sinal GPS.';
      setGpsError(msg);
    } finally {
      setIsLoadingGps(false);
    }
  };

  // On modal open, attempt to fetch GPS automatically
  useEffect(() => {
    if (isOpen) {
      fetchGpsCoordinates();
    } else {
      setIsLiveTracking(false);
    }
  }, [isOpen]);

  // Handle continuous live tracking
  useEffect(() => {
    if (!isOpen || !isLiveTracking) return;

    const stopWatching = geolocationService.watchLiveCoordinates(
      (updated) => {
        setGpsData(updated);
        setGpsError(null);
      },
      (err) => {
        setGpsError(err.message);
      }
    );

    return () => stopWatching();
  }, [isOpen, isLiveTracking]);

  // Calculate distance & bearing from current position to active fair
  const activeFairDistanceInfo = useMemo(() => {
    const targetLat = activeFair.latitude || -15.5861;
    const targetLon = activeFair.longitude || -56.0545;
    return calculateDistanceInfo(
      currentCoords.latitude,
      currentCoords.longitude,
      targetLat,
      targetLon
    );
  }, [currentCoords, activeFair]);

  // List of all fairs sorted by distance from current coordinates
  const sortedFairs = useMemo(() => {
    return fairs
      .map((f) => {
        const targetLat = f.latitude || -15.5861;
        const targetLon = f.longitude || -56.0545;
        const info = calculateDistanceInfo(
          currentCoords.latitude,
          currentCoords.longitude,
          targetLat,
          targetLon
        );
        return {
          fair: f,
          distanceInfo: info,
        };
      })
      .sort((a, b) => a.distanceInfo.distanceKm - b.distanceInfo.distanceKm);
  }, [fairs, currentCoords]);

  // Copy helper
  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  // Simulate preset coordinates
  const handleApplyPreset = (lat: number, lon: number, name: string) => {
    const simulated: EnhancedGpsCoordinates = {
      latitude: lat,
      longitude: lon,
      accuracy: 5,
      altitude: 180,
      altitudeAccuracy: 3,
      heading: 90,
      speed: 0,
      timestamp: Date.now(),
      latitudeDMS: `${Math.abs(lat).toFixed(2)}°S`,
      longitudeDMS: `${Math.abs(lon).toFixed(2)}°W`,
      formatted: `${lat.toFixed(6)}°, ${lon.toFixed(6)}°`,
    };
    setGpsData(simulated);
    setGpsError(null);
    setShowSimulatePreset(false);
  };

  const handleApplyManualCoords = (e: React.FormEvent) => {
    e.preventDefault();
    const lat = parseFloat(manualLat.replace(',', '.'));
    const lon = parseFloat(manualLon.replace(',', '.'));
    if (isNaN(lat) || isNaN(lon)) {
      setGpsError('Informe valores válidos para Latitude e Longitude.');
      return;
    }
    handleApplyPreset(lat, lon, 'Coordenadas Manuais');
    setManualLat('');
    setManualLon('');
  };

  if (!isOpen) return null;

  const fairLat = activeFair.latitude || -15.5861;
  const fairLon = activeFair.longitude || -56.0545;

  const googleMapsUrl = geolocationService.getGoogleMapsRouteUrl(
    currentCoords.latitude,
    currentCoords.longitude,
    fairLat,
    fairLon
  );
  const wazeUrl = geolocationService.getWazeRouteUrl(fairLat, fairLon);
  const appleMapsUrl = geolocationService.getAppleMapsRouteUrl(fairLat, fairLon);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-stone-900 border border-stone-800 text-stone-100 rounded-2xl w-full max-w-2xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header HUD */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-emerald-950 via-stone-900 to-stone-900 border-b border-stone-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 relative">
              <Satellite className="w-5 h-5 animate-pulse" />
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-black tracking-tight text-white flex items-center gap-1.5">
                  GPS & Coordenadas Geográficas
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 uppercase tracking-wider">
                  Tempo Real
                </span>
              </div>
              <p className="text-xs text-stone-400">
                Sincronização de satélites e cálculo métrico para rotas de feiras livres
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-stone-400 hover:text-white hover:bg-stone-800 transition-colors cursor-pointer"
            title="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Content */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 divide-y divide-stone-800/80">
          {/* SECTION 1: LIVE COORDINATES HUD CARD */}
          <div className="space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Radio className="w-4 h-4 text-emerald-400 animate-pulse" />
                <span className="text-xs font-bold uppercase tracking-wider text-stone-300">
                  Suas Coordenadas GPS Atuais
                </span>
              </div>

              <div className="flex items-center gap-2">
                {/* Live tracking toggle */}
                <button
                  type="button"
                  onClick={() => setIsLiveTracking(!isLiveTracking)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all cursor-pointer flex items-center gap-1.5 ${
                    isLiveTracking
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50 shadow-xs'
                      : 'bg-stone-800/60 text-stone-400 border-stone-700 hover:text-stone-200'
                  }`}
                  title="Ativar rastreamento contínuo com sensor GPS do aparelho"
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      isLiveTracking ? 'bg-emerald-400 animate-ping' : 'bg-stone-500'
                    }`}
                  />
                  <span>{isLiveTracking ? 'Rastreando Ativo' : 'Rastreamento Contínuo'}</span>
                </button>

                {/* Refresh button */}
                <button
                  type="button"
                  onClick={fetchGpsCoordinates}
                  disabled={isLoadingGps}
                  className="p-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white border border-stone-700 transition-colors cursor-pointer disabled:opacity-50"
                  title="Atualizar GPS Agora"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isLoadingGps ? 'animate-spin' : ''}`} />
                </button>
              </div>
            </div>

            {gpsError && (
              <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-500/30 text-amber-200 text-xs flex items-start gap-2">
                <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block">Aviso de Sinal GPS:</span>
                  <span>{gpsError}</span>
                  <div className="pt-1 text-[11px] text-amber-300/80">
                    Você pode usar o botão "Simular Coordenadas" abaixo para testar com pontos de MT, SP ou RJ.
                  </div>
                </div>
              </div>
            )}

            {/* Coordinates Display Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Latitude Card */}
              <div className="p-3.5 rounded-xl bg-stone-950 border border-stone-800 relative group">
                <div className="text-[10px] font-bold uppercase tracking-wider text-stone-500 flex items-center justify-between">
                  <span>Latitude (Norte / Sul)</span>
                  <span className="text-emerald-400 font-mono text-[11px]">{currentCoords.latitudeDMS}</span>
                </div>
                <div className="mt-1 font-mono text-xl sm:text-2xl font-black text-white tracking-tight">
                  {currentCoords.latitude.toFixed(6)}°
                </div>
                <div className="flex items-center justify-between mt-2 pt-2 border-t border-stone-900 text-[11px] text-stone-400">
                  <span>Graus Decimais (WGS84)</span>
                  <button
                    onClick={() => handleCopy(currentCoords.latitude.toFixed(6), 'lat')}
                    className="flex items-center gap-1 text-emerald-400 hover:text-emerald-300 font-bold transition-colors cursor-pointer"
                  >
                    {copiedKey === 'lat' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedKey === 'lat' ? 'Copiado' : 'Copiar'}</span>
                  </button>
                </div>
              </div>

              {/* Longitude Card */}
              <div className="p-3.5 rounded-xl bg-stone-950 border border-stone-800 relative group">
                <div className="text-[10px] font-bold uppercase tracking-wider text-stone-500 flex items-center justify-between">
                  <span>Longitude (Leste / Oeste)</span>
                  <span className="text-emerald-400 font-mono text-[11px]">{currentCoords.longitudeDMS}</span>
                </div>
                <div className="mt-1 font-mono text-xl sm:text-2xl font-black text-white tracking-tight">
                  {currentCoords.longitude.toFixed(6)}°
                </div>
                <div className="flex items-center justify-between mt-2 pt-2 border-t border-stone-900 text-[11px] text-stone-400">
                  <span>Graus Decimais (WGS84)</span>
                  <button
                    onClick={() => handleCopy(currentCoords.longitude.toFixed(6), 'lon')}
                    className="flex items-center gap-1 text-emerald-400 hover:text-emerald-300 font-bold transition-colors cursor-pointer"
                  >
                    {copiedKey === 'lon' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedKey === 'lon' ? 'Copiado' : 'Copiar'}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* GPS Telemetry Meta Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <div className="p-2.5 rounded-lg bg-stone-950/80 border border-stone-800/80">
                <span className="text-[10px] uppercase font-bold text-stone-500 block">Precisão GPS</span>
                <span className="font-bold text-emerald-300 font-mono">± {currentCoords.accuracy} metros</span>
              </div>
              <div className="p-2.5 rounded-lg bg-stone-950/80 border border-stone-800/80">
                <span className="text-[10px] uppercase font-bold text-stone-500 block">Altitude</span>
                <span className="font-bold text-stone-200 font-mono">
                  {currentCoords.altitude !== null ? `${currentCoords.altitude} m` : 'Nível do Mar'}
                </span>
              </div>
              <div className="p-2.5 rounded-lg bg-stone-950/80 border border-stone-800/80">
                <span className="text-[10px] uppercase font-bold text-stone-500 block">Velocidade</span>
                <span className="font-bold text-stone-200 font-mono">
                  {currentCoords.speed !== null ? `${currentCoords.speed} km/h` : 'Parado (0 km/h)'}
                </span>
              </div>
              <div className="p-2.5 rounded-lg bg-stone-950/80 border border-stone-800/80 flex flex-col justify-between">
                <span className="text-[10px] uppercase font-bold text-stone-500 block">Coordenadas Completas</span>
                <button
                  type="button"
                  onClick={() =>
                    handleCopy(
                      `${currentCoords.latitude.toFixed(6)}, ${currentCoords.longitude.toFixed(6)}`,
                      'all'
                    )
                  }
                  className="text-left text-emerald-400 hover:text-emerald-300 font-bold flex items-center gap-1 cursor-pointer pt-0.5"
                >
                  {copiedKey === 'all' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedKey === 'all' ? 'Copiado!' : 'Copiar Par (Lat, Lon)'}</span>
                </button>
              </div>
            </div>

            {/* Preset & Custom Simulation Toggler */}
            <div className="pt-1">
              <button
                type="button"
                onClick={() => setShowSimulatePreset(!showSimulatePreset)}
                className="text-xs text-stone-400 hover:text-emerald-300 flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Sliders className="w-3.5 h-3.5 text-emerald-400" />
                <span>{showSimulatePreset ? 'Ocultar Simulador de GPS' : 'Simular ou Inserir Coordenadas Manuais'}</span>
              </button>

              {showSimulatePreset && (
                <div className="mt-2.5 p-3.5 rounded-xl bg-stone-950 border border-stone-800 space-y-3 animate-in fade-in">
                  <div className="text-xs font-bold text-stone-300">
                    Pontos de GPS Pré-configurados (Clique para simular):
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleApplyPreset(-15.5861, -56.0545, 'Parque Tia Nair')}
                      className="px-2.5 py-1.5 rounded-lg text-xs bg-stone-800 hover:bg-emerald-900/40 hover:text-emerald-300 text-stone-300 border border-stone-700 transition-colors cursor-pointer font-medium"
                    >
                      📍 Cuiabá (Parque Tia Nair)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleApplyPreset(-15.665414, -56.091845, 'Várzea Grande')}
                      className="px-2.5 py-1.5 rounded-lg text-xs bg-stone-800 hover:bg-emerald-900/40 hover:text-emerald-300 text-stone-300 border border-stone-700 transition-colors cursor-pointer font-medium"
                    >
                      📍 Várzea Grande (Centro / Feiras)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleApplyPreset(-15.601, -56.0979, 'Centro Cuiabá')}
                      className="px-2.5 py-1.5 rounded-lg text-xs bg-stone-800 hover:bg-emerald-900/40 hover:text-emerald-300 text-stone-300 border border-stone-700 transition-colors cursor-pointer font-medium"
                    >
                      📍 Cuiabá (Centro Histórico)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleApplyPreset(-23.5558, -46.6896, 'Vila Madalena SP')}
                      className="px-2.5 py-1.5 rounded-lg text-xs bg-stone-800 hover:bg-emerald-900/40 hover:text-emerald-300 text-stone-300 border border-stone-700 transition-colors cursor-pointer font-medium"
                    >
                      📍 São Paulo (Vila Madalena)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleApplyPreset(-22.8988, -43.2238, 'São Cristóvão RJ')}
                      className="px-2.5 py-1.5 rounded-lg text-xs bg-stone-800 hover:bg-emerald-900/40 hover:text-emerald-300 text-stone-300 border border-stone-700 transition-colors cursor-pointer font-medium"
                    >
                      📍 Rio de Janeiro (Glória/S.Cristóvão)
                    </button>
                  </div>

                  <form onSubmit={handleApplyManualCoords} className="pt-2 border-t border-stone-900 flex flex-wrap gap-2 items-center">
                    <input
                      type="text"
                      placeholder="Latitude (ex: -15.6010)"
                      value={manualLat}
                      onChange={(e) => setManualLat(e.target.value)}
                      className="px-3 py-1.5 rounded-lg bg-stone-900 border border-stone-700 text-xs text-white placeholder-stone-500 focus:outline-none focus:border-emerald-500 flex-1 min-w-[130px]"
                    />
                    <input
                      type="text"
                      placeholder="Longitude (ex: -56.0979)"
                      value={manualLon}
                      onChange={(e) => setManualLon(e.target.value)}
                      className="px-3 py-1.5 rounded-lg bg-stone-900 border border-stone-700 text-xs text-white placeholder-stone-500 focus:outline-none focus:border-emerald-500 flex-1 min-w-[130px]"
                    />
                    <button
                      type="submit"
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-colors cursor-pointer"
                    >
                      Definir Coordenadas
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>

          {/* SECTION 2: ACTIVE FAIR & ROUTE CALCULATION */}
          <div className="pt-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-bold uppercase tracking-wider text-stone-300">
                  Feira Selecionada & Rota GPS
                </span>
              </div>
              <span className="text-xs text-emerald-400 font-mono font-bold">
                {activeFairDistanceInfo.formattedDistance} de você
              </span>
            </div>

            {/* Active Fair Details Card */}
            <div className="p-4 rounded-xl bg-gradient-to-br from-stone-950 via-stone-950 to-emerald-950/40 border border-stone-800 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-bold text-sm sm:text-base text-white">
                    {activeFair.name}
                  </h3>
                  <p className="text-xs text-stone-400 mt-0.5">
                    {activeFair.address} • {activeFair.neighborhood}, {activeFair.city} ({activeFair.state})
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                      activeFair.status !== 'encerrada'
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                        : 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                    }`}
                  >
                    {activeFair.status !== 'encerrada' ? 'Feira Aberta' : 'Feira Fechada'}
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-stone-800 text-stone-300 border border-stone-700">
                    {activeFair.timeWindow}
                  </span>
                </div>
              </div>

              {/* Exact Fair Coordinates Tag */}
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                <div className="px-2.5 py-1 rounded-md bg-stone-900 border border-stone-800 text-stone-300 flex items-center gap-1.5">
                  <span className="text-stone-500 font-sans text-[10px] uppercase font-bold">GPS Feira:</span>
                  <span className="text-emerald-400 font-bold">
                    {fairLat.toFixed(6)}°, {fairLon.toFixed(6)}°
                  </span>
                </div>

                <div className="px-2.5 py-1 rounded-md bg-stone-900 border border-stone-800 text-stone-300 flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Rumo {activeFairDistanceInfo.cardinalDirection} ({activeFairDistanceInfo.bearing}°)</span>
                </div>

                <div className="px-2.5 py-1 rounded-md bg-stone-900 border border-stone-800 text-stone-300 flex items-center gap-1.5">
                  <Car className="w-3.5 h-3.5 text-stone-400" />
                  <span>~ {activeFairDistanceInfo.drivingTimeMin} min de carro</span>
                </div>

                <div className="px-2.5 py-1 rounded-md bg-stone-900 border border-stone-800 text-stone-300 flex items-center gap-1.5">
                  <Footprints className="w-3.5 h-3.5 text-stone-400" />
                  <span>~ {activeFairDistanceInfo.walkingTimeMin} min a pé</span>
                </div>
              </div>

              {/* Navigation Action Buttons with Coordinates */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-stone-800/80">
                <a
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors shadow-xs"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>Rota Google Maps</span>
                  <ExternalLink className="w-3 h-3 shrink-0" />
                </a>

                <a
                  href={wazeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2.5 px-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors shadow-xs"
                >
                  <span>Navegar no Waze</span>
                  <ExternalLink className="w-3 h-3 shrink-0" />
                </a>

                <button
                  type="button"
                  onClick={() => handleCopy(`${fairLat.toFixed(6)}, ${fairLon.toFixed(6)}`, 'fair-coords')}
                  className="py-2.5 px-3 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer border border-stone-700"
                >
                  {copiedKey === 'fair-coords' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedKey === 'fair-coords' ? 'Copiado!' : 'Copiar Coordenadas'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* SECTION 3: NEAREST FAIRS BY GPS DISTANCE */}
          <div className="pt-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Compass className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-bold uppercase tracking-wider text-stone-300">
                  Radar: Feiras Ordenadas por Proximidade GPS
                </span>
              </div>
              <span className="text-[11px] text-stone-500">
                Calculado em tempo real por geodésia (Haversine)
              </span>
            </div>

            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {sortedFairs.slice(0, 8).map(({ fair, distanceInfo }, index) => {
                const isCurrent = fair.id === activeFair.id;
                const fLat = fair.latitude || -15.5861;
                const fLon = fair.longitude || -56.0545;
                const routeUrl = geolocationService.getGoogleMapsRouteUrl(
                  currentCoords.latitude,
                  currentCoords.longitude,
                  fLat,
                  fLon
                );

                return (
                  <div
                    key={fair.id}
                    className={`p-3 rounded-xl border transition-all flex items-center justify-between gap-3 ${
                      isCurrent
                        ? 'bg-emerald-950/50 border-emerald-500/50 text-white'
                        : 'bg-stone-950/70 border-stone-800/80 hover:border-stone-700 text-stone-300'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black font-mono shrink-0 ${
                          index === 0
                            ? 'bg-emerald-500 text-stone-950 font-black'
                            : 'bg-stone-800 text-stone-400'
                        }`}
                      >
                        {index + 1}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-xs truncate text-white">{fair.name}</span>
                          <span
                            className={`px-1.5 py-0.2 rounded text-[9px] font-bold uppercase shrink-0 ${
                              fair.status !== 'encerrada'
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                            }`}
                          >
                            {fair.status !== 'encerrada' ? 'Aberta' : 'Fechada'}
                          </span>
                          {isCurrent && (
                            <span className="px-1.5 py-0.2 rounded text-[9px] font-black bg-emerald-500 text-stone-950 uppercase shrink-0">
                              Ativa
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-[11px] text-stone-400 mt-0.5">
                          <span>{fair.neighborhood}, {fair.city} ({fair.state})</span>
                          <span>•</span>
                          <span className="font-mono text-emerald-400 font-bold">{distanceInfo.formattedDistance}</span>
                          <span>•</span>
                          <span className="font-mono text-stone-500">{fLat.toFixed(4)}°, {fLon.toFixed(4)}°</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <a
                        href={routeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white transition-colors"
                        title="Abrir rota no Google Maps"
                      >
                        <Navigation className="w-3.5 h-3.5 text-emerald-400" />
                      </a>

                      {!isCurrent && (
                        <button
                          type="button"
                          onClick={() => {
                            onSelectFair(fair.id);
                            onClose();
                          }}
                          className="px-2.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs transition-colors cursor-pointer"
                        >
                          Selecionar
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-3.5 sm:p-4 bg-stone-950 border-t border-stone-800 flex items-center justify-between text-xs text-stone-400">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Coordenadas processadas no seu dispositivo com precisão WGS84</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-white font-bold text-xs transition-colors cursor-pointer"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
