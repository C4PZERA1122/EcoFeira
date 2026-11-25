import React, { useState, useEffect } from 'react';
import {
  Users,
  Eye,
  Activity,
  Smartphone,
  Monitor,
  RefreshCw,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Sparkles,
  Download,
  AlertTriangle,
  Radio,
  Sliders,
  MapPin,
  Trash2,
  PlusCircle,
  TrendingUp,
} from 'lucide-react';
import { VisitorLogEntry, SiteAnalyticsStats } from '../../types';
import { siteAnalyticsService, SystemControls } from '../../services/siteAnalyticsService';

interface AdminAnalyticsControlTabProps {
  onSimulateVisit?: () => void;
}

export const AdminAnalyticsControlTab: React.FC<AdminAnalyticsControlTabProps> = () => {
  const [visitorLogs, setVisitorLogs] = useState<VisitorLogEntry[]>([]);
  const [analytics, setAnalytics] = useState<SiteAnalyticsStats | null>(null);
  const [controls, setControls] = useState<SystemControls>(siteAnalyticsService.getSystemControls());
  const [searchFilter, setSearchFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'online' | 'consumer' | 'farmer' | 'anonymous'>('all');
  const [cityFilter, setCityFilter] = useState<'all' | 'Várzea Grande' | 'Cuiabá'>('all');
  const [activeSubTab, setActiveSubTab] = useState<'visitors' | 'stats' | 'controls'>('visitors');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [alertMessage, setAlertMessage] = useState<string | null>(null);

  // Load and subscribe
  const refreshData = () => {
    setVisitorLogs(siteAnalyticsService.getVisitorLogs());
    setAnalytics(siteAnalyticsService.getAnalyticsStats());
    setControls(siteAnalyticsService.getSystemControls());
  };

  useEffect(() => {
    refreshData();
    const unsub = siteAnalyticsService.subscribe(() => {
      refreshData();
    });
    return () => unsub();
  }, []);

  // Auto-pulse effect every 15s to simulate live tracking
  useEffect(() => {
    const timer = setInterval(() => {
      setAnalytics(siteAnalyticsService.getAnalyticsStats());
    }, 15000);
    return () => clearInterval(timer);
  }, []);

  const handleManualRefresh = () => {
    setIsRefreshing(true);
    refreshData();
    setTimeout(() => setIsRefreshing(false), 400);
  };

  const handleSimulateVisitor = (city: 'Várzea Grande' | 'Cuiabá') => {
    const fair =
      city === 'Várzea Grande'
        ? Math.random() > 0.5
          ? 'Feira Cristo Rei (Várzea Grande)'
          : 'Feira do Parque do Lago (Várzea Grande)'
        : 'Feira do CPA II (Cuiabá)';

    siteAnalyticsService.simulateVisitor(city, fair);
    setAlertMessage(`Novo acesso simulado com sucesso de ${city}!`);
    setTimeout(() => setAlertMessage(null), 3000);
  };

  const handleClearLogs = () => {
    if (confirm('Tem certeza de que deseja limpar o histórico de visitantes registrados?')) {
      siteAnalyticsService.clearLogs();
      setAlertMessage('Histórico de acessos limpo.');
      setTimeout(() => setAlertMessage(null), 2500);
    }
  };

  const handleResetLogs = () => {
    if (confirm('Deseja restaurar os registros de visitantes e estatísticas padrão?')) {
      siteAnalyticsService.resetToDefaultLogs();
      setAlertMessage('Registros padrão restaurados.');
      setTimeout(() => setAlertMessage(null), 2500);
    }
  };

  const handleExportCSV = () => {
    const rows = [
      ['ID', 'Data/Hora', 'Visitante', 'Tipo', 'IP_Anonimizado', 'Cidade', 'Estado', 'Pagina_Acessada', 'Dispositivo', 'Acao'],
      ...visitorLogs.map((l) => [
        l.id,
        new Date(l.timestamp).toLocaleString('pt-BR'),
        l.visitorName,
        l.userRole || 'anonymous',
        l.ipMasked,
        l.city,
        l.state,
        `"${l.pageVisited}"`,
        l.deviceType,
        `"${l.actionTaken || ''}"`,
      ]),
    ];

    const csvContent = 'data:text/csv;charset=utf-8,' + rows.map((e) => e.join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `ecofeira_relatorio_acessos_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filter visitors
  const filteredVisitors = visitorLogs.filter((v) => {
    if (roleFilter === 'online' && v.status !== 'online') return false;
    if (roleFilter !== 'all' && roleFilter !== 'online' && v.userRole !== roleFilter) return false;
    if (cityFilter !== 'all' && v.city !== cityFilter) return false;
    if (searchFilter.trim()) {
      const q = searchFilter.toLowerCase();
      return (
        v.visitorName.toLowerCase().includes(q) ||
        v.city.toLowerCase().includes(q) ||
        v.pageVisited.toLowerCase().includes(q) ||
        v.ipMasked.includes(q) ||
        (v.actionTaken && v.actionTaken.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const onlineVisitorsCount = visitorLogs.filter((v) => v.status === 'online').length;

  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      {/* Top Banner: Real-time Live Status */}
      <div className="bg-gradient-to-r from-stone-900 via-purple-950 to-indigo-950 text-white rounded-2xl p-4 sm:p-5 shadow-sm border border-purple-800/80">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-400/40 flex items-center justify-center shrink-0">
              <Activity className="w-5 h-5 text-purple-300 animate-pulse" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm sm:text-base font-black tracking-tight text-white flex items-center gap-1.5">
                  Painel de Controle & Quem Entra no Site
                </h3>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  Monitoramento Ativo
                </span>
              </div>
              <p className="text-xs text-purple-200 mt-1 leading-relaxed">
                Acompanhe em tempo real quem visita a EcoFeira, métricas de tráfego em Mato Grosso (Várzea Grande e Cuiabá) e controle operacional do site.
              </p>
            </div>
          </div>

          {/* Quick simulation & refresh buttons */}
          <div className="flex items-center gap-2 shrink-0 pt-2 md:pt-0">
            <button
              type="button"
              onClick={handleManualRefresh}
              disabled={isRefreshing}
              className="px-2.5 py-1.5 rounded-xl border border-white/20 bg-white/10 hover:bg-white/20 text-xs font-semibold text-white flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Atualizar dados agora"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Atualizar</span>
            </button>

            <button
              type="button"
              onClick={() => handleSimulateVisitor('Várzea Grande')}
              className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer border border-purple-400/50"
              title="Simular uma nova visita vinda de Várzea Grande"
            >
              <PlusCircle className="w-3.5 h-3.5 text-purple-200" />
              <span>+ Simular Acesso VG</span>
            </button>
          </div>
        </div>

        {alertMessage && (
          <div className="mt-3 p-2.5 bg-emerald-500/20 border border-emerald-400/40 rounded-xl text-xs text-emerald-200 flex items-center gap-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
            <span>{alertMessage}</span>
          </div>
        )}
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="bg-white p-3 sm:p-3.5 rounded-xl border border-stone-200 shadow-2xs">
          <div className="flex items-center justify-between text-stone-500 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">Online Agora</span>
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-xl sm:text-2xl font-black text-stone-900">{onlineVisitorsCount}</span>
            <span className="text-[11px] font-semibold text-emerald-600">usuários</span>
          </div>
          <p className="text-[10px] text-stone-400 mt-0.5">Navegando no site neste minuto</p>
        </div>

        <div className="bg-white p-3 sm:p-3.5 rounded-xl border border-stone-200 shadow-2xs">
          <div className="flex items-center justify-between text-stone-500 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">Acessos Hoje</span>
            <Eye className="w-3.5 h-3.5 text-purple-600" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-xl sm:text-2xl font-black text-stone-900">
              {analytics?.totalVisitsToday || 348}
            </span>
            <span className="text-[11px] font-bold text-emerald-600">↑ +18%</span>
          </div>
          <p className="text-[10px] text-stone-400 mt-0.5">Pico nas manhãs de sábado</p>
        </div>

        <div className="bg-white p-3 sm:p-3.5 rounded-xl border border-stone-200 shadow-2xs">
          <div className="flex items-center justify-between text-stone-500 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">Várzea Grande</span>
            <MapPin className="w-3.5 h-3.5 text-amber-600" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-xl sm:text-2xl font-black text-stone-900">62%</span>
            <span className="text-[11px] font-medium text-stone-500">do tráfego</span>
          </div>
          <p className="text-[10px] text-stone-400 mt-0.5">Parque do Lago & Cristo Rei</p>
        </div>

        <div className="bg-white p-3 sm:p-3.5 rounded-xl border border-stone-200 shadow-2xs">
          <div className="flex items-center justify-between text-stone-500 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">Dispositivos</span>
            <Smartphone className="w-3.5 h-3.5 text-indigo-600" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-xl sm:text-2xl font-black text-stone-900">
              {analytics?.mobileSharePercent || 74}%
            </span>
            <span className="text-[11px] font-medium text-stone-500">Mobile</span>
          </div>
          <p className="text-[10px] text-stone-400 mt-0.5">Smartphones Android e iOS</p>
        </div>
      </div>

      {/* Subtabs for Control & Stats */}
      <div className="flex items-center gap-1.5 p-1 bg-stone-100 rounded-xl border border-stone-200">
        <button
          type="button"
          onClick={() => setActiveSubTab('visitors')}
          className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            activeSubTab === 'visitors'
              ? 'bg-white text-purple-950 shadow-xs border border-purple-200'
              : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/60'
          }`}
        >
          <Users className="w-3.5 h-3.5 text-purple-600" />
          <span>Quem Entra no Site ({visitorLogs.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('stats')}
          className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            activeSubTab === 'stats'
              ? 'bg-white text-purple-950 shadow-xs border border-purple-200'
              : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/60'
          }`}
        >
          <TrendingUp className="w-3.5 h-3.5 text-indigo-600" />
          <span>Estatísticas de Tráfego MT</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('controls')}
          className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            activeSubTab === 'controls'
              ? 'bg-white text-purple-950 shadow-xs border border-purple-200'
              : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/60'
          }`}
        >
          <Sliders className="w-3.5 h-3.5 text-stone-700" />
          <span>Controles do Site</span>
        </button>
      </div>

      {/* SUBTAB 1: QUEM ENTRA NO SITE (Visitor Logs) */}
      {activeSubTab === 'visitors' && (
        <div className="space-y-3">
          {/* Filters Bar */}
          <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center justify-between">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
              <input
                type="text"
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                placeholder="Buscar por visitante, cidade, feira ou IP..."
                className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-stone-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-purple-500 shadow-2xs"
              />
            </div>

            {/* Role Filter Chips */}
            <div className="flex items-center gap-1 text-[11px] overflow-x-auto shrink-0">
              <button
                type="button"
                onClick={() => setRoleFilter('all')}
                className={`px-2.5 py-1 rounded-lg font-bold transition-colors cursor-pointer ${
                  roleFilter === 'all' ? 'bg-purple-900 text-white' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                Todos ({visitorLogs.length})
              </button>
              <button
                type="button"
                onClick={() => setRoleFilter('online')}
                className={`px-2.5 py-1 rounded-lg font-bold transition-colors cursor-pointer flex items-center gap-1 ${
                  roleFilter === 'online' ? 'bg-emerald-700 text-white' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                Online ({onlineVisitorsCount})
              </button>
              <button
                type="button"
                onClick={() => setRoleFilter('consumer')}
                className={`px-2.5 py-1 rounded-lg font-bold transition-colors cursor-pointer ${
                  roleFilter === 'consumer' ? 'bg-emerald-800 text-white' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                Consumidores
              </button>
              <button
                type="button"
                onClick={() => setRoleFilter('farmer')}
                className={`px-2.5 py-1 rounded-lg font-bold transition-colors cursor-pointer ${
                  roleFilter === 'farmer' ? 'bg-amber-700 text-white' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                Feirantes
              </button>
            </div>
          </div>

          {/* Location filter pills */}
          <div className="flex items-center justify-between text-xs text-stone-500 pt-0.5">
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-semibold text-stone-600">Filtrar por Município MT:</span>
              <button
                type="button"
                onClick={() => setCityFilter('all')}
                className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer ${
                  cityFilter === 'all' ? 'bg-stone-800 text-white' : 'bg-stone-100 text-stone-600'
                }`}
              >
                Todos
              </button>
              <button
                type="button"
                onClick={() => setCityFilter('Várzea Grande')}
                className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer ${
                  cityFilter === 'Várzea Grande' ? 'bg-amber-700 text-white' : 'bg-stone-100 text-stone-600'
                }`}
              >
                📍 Várzea Grande
              </button>
              <button
                type="button"
                onClick={() => setCityFilter('Cuiabá')}
                className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer ${
                  cityFilter === 'Cuiabá' ? 'bg-emerald-800 text-white' : 'bg-stone-100 text-stone-600'
                }`}
              >
                📍 Cuiabá
              </button>
            </div>

            <button
              type="button"
              onClick={handleExportCSV}
              className="text-[11px] font-bold text-purple-700 hover:text-purple-900 flex items-center gap-1 cursor-pointer"
              title="Baixar planilha CSV com histórico completo"
            >
              <Download className="w-3 h-3" />
              <span>Exportar CSV</span>
            </button>
          </div>

          {/* Visitor entries list */}
          <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
            {filteredVisitors.length === 0 ? (
              <div className="p-8 text-center bg-stone-50 rounded-xl border border-dashed border-stone-200 text-stone-500">
                <Users className="w-8 h-8 text-stone-400 mx-auto mb-2" />
                <p className="text-xs font-bold">Nenhum registro encontrado com estes filtros.</p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchFilter('');
                    setRoleFilter('all');
                    setCityFilter('all');
                  }}
                  className="mt-2 text-xs text-purple-700 hover:underline font-semibold cursor-pointer"
                >
                  Limpar filtros
                </button>
              </div>
            ) : (
              filteredVisitors.map((entry) => {
                const isOnline = entry.status === 'online';
                const timeStr = new Date(entry.timestamp).toLocaleTimeString('pt-BR', {
                  hour: '2-digit',
                  minute: '2-digit',
                });
                const dateStr = new Date(entry.timestamp).toLocaleDateString('pt-BR');

                return (
                  <div
                    key={entry.id}
                    className={`p-3 rounded-xl border transition-all ${
                      isOnline
                        ? 'bg-gradient-to-r from-emerald-50/60 to-white border-emerald-300 shadow-2xs'
                        : 'bg-white border-stone-200 hover:border-stone-300'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-start sm:items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center text-sm shrink-0 border border-stone-200">
                          {entry.userRole === 'admin'
                            ? '🛡️'
                            : entry.userRole === 'farmer'
                            ? '👨‍🌾'
                            : entry.userRole === 'consumer'
                            ? '👩‍🌾'
                            : '🌐'}
                        </div>

                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-xs font-extrabold text-stone-900">{entry.visitorName}</span>

                            {isOnline ? (
                              <span className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded-full text-[9px] font-black uppercase bg-emerald-100 text-emerald-800 border border-emerald-300">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                Online Agora
                              </span>
                            ) : (
                              <span className="px-1.5 py-0.2 rounded text-[9px] font-semibold bg-stone-100 text-stone-500">
                                Concluído
                              </span>
                            )}

                            <span
                              className={`px-1.5 py-0.2 rounded text-[9px] font-bold ${
                                entry.city === 'Várzea Grande'
                                  ? 'bg-amber-100 text-amber-900'
                                  : 'bg-emerald-100 text-emerald-900'
                              }`}
                            >
                              📍 {entry.city}, {entry.state}
                            </span>
                          </div>

                          <div className="text-[11px] text-stone-600 mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                            <span className="font-medium text-stone-800">Visualizou: {entry.pageVisited}</span>
                            {entry.actionTaken && (
                              <span className="text-purple-800 font-semibold">• {entry.actionTaken}</span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="text-[10px] text-stone-400 sm:text-right shrink-0 flex sm:flex-col items-center sm:items-end justify-between gap-1 pt-1 sm:pt-0 border-t sm:border-t-0 border-stone-100">
                        <div className="flex items-center gap-1 font-mono text-stone-500">
                          {entry.deviceType === 'desktop' ? (
                            <Monitor className="w-3 h-3 text-stone-400" />
                          ) : (
                            <Smartphone className="w-3 h-3 text-stone-400" />
                          )}
                          <span>{entry.browser}</span>
                        </div>
                        <div className="text-stone-400">
                          <span>{dateStr} às {timeStr}</span>
                          <span className="mx-1">•</span>
                          <span className="font-mono text-stone-400">{entry.ipMasked}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* SUBTAB 2: ESTATÍSTICAS DE TRÁFEGO */}
      {activeSubTab === 'stats' && (
        <div className="space-y-4">
          {/* Mato Grosso Cities Traffic Breakdown */}
          <div className="bg-white p-4 rounded-xl border border-stone-200 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-stone-800 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                Origem dos Acessos por Cidade (Mato Grosso)
              </h4>
              <span className="text-[11px] text-stone-500">Dados consolidados</span>
            </div>

            <div className="space-y-2.5 pt-1">
              {/* Várzea Grande */}
              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-bold text-stone-800">
                    📍 Várzea Grande (Parque do Lago & Cristo Rei)
                  </span>
                  <span className="font-bold text-purple-900">54% dos acessos</span>
                </div>
                <div className="w-full bg-stone-100 h-2.5 rounded-full overflow-hidden">
                  <div className="bg-gradient-to-r from-purple-700 to-indigo-600 h-full rounded-full" style={{ width: '54%' }} />
                </div>
                <p className="text-[10px] text-stone-400 mt-0.5">Maior concentração de buscas para feiras do Cristo Rei e Parque do Lago</p>
              </div>

              {/* Cuiabá */}
              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-bold text-stone-800">📍 Cuiabá (Capital & Região Metropolitana)</span>
                  <span className="font-bold text-emerald-800">38% dos acessos</span>
                </div>
                <div className="w-full bg-stone-100 h-2.5 rounded-full overflow-hidden">
                  <div className="bg-gradient-to-r from-emerald-600 to-teal-500 h-full rounded-full" style={{ width: '38%' }} />
                </div>
                <p className="text-[10px] text-stone-400 mt-0.5">Feiras no CPA II, Praça Ipiranga e Centro Histórico</p>
              </div>

              {/* Outros MT */}
              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-bold text-stone-800">📍 Outras Cidades de MT (Rondonópolis, Sinop, etc.)</span>
                  <span className="font-bold text-stone-600">8% dos acessos</span>
                </div>
                <div className="w-full bg-stone-100 h-2.5 rounded-full overflow-hidden">
                  <div className="bg-stone-400 h-full rounded-full" style={{ width: '8%' }} />
                </div>
              </div>
            </div>
          </div>

          {/* Horários de Maior Movimento nas Feiras de MT */}
          <div className="bg-white p-4 rounded-xl border border-stone-200 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-stone-800 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-purple-600" />
                Picos de Acesso ao Longo do Dia (Horário de MT)
              </h4>
              <span className="text-[10px] px-2 py-0.5 rounded bg-purple-50 text-purple-800 font-bold border border-purple-200">
                Pico: 08h às 10h da manhã
              </span>
            </div>

            <div className="flex items-end gap-1.5 h-28 pt-4 pb-1 border-b border-stone-100">
              {analytics?.hourlyTraffic.map((item) => {
                const maxCount = 100;
                const heightPercent = Math.min(100, Math.round((item.count / maxCount) * 100));
                const isPeak = item.hour === '09h' || item.hour === '08h';

                return (
                  <div key={item.hour} className="flex-1 flex flex-col items-center gap-1 group relative">
                    <div className="w-full bg-stone-100 rounded-t h-20 flex items-end justify-center overflow-hidden">
                      <div
                        style={{ height: `${heightPercent}%` }}
                        className={`w-full transition-all rounded-t ${
                          isPeak
                            ? 'bg-gradient-to-t from-purple-700 to-indigo-500'
                            : 'bg-purple-300 group-hover:bg-purple-400'
                        }`}
                      />
                    </div>
                    <span className={`text-[9px] font-bold ${isPeak ? 'text-purple-900 font-black' : 'text-stone-400'}`}>
                      {item.hour}
                    </span>
                  </div>
                );
              })}
            </div>
            <p className="text-[10px] text-stone-500 text-center">
              A maioria dos clientes acessa entre as 07h e 10h da manhã para encomendar cestas frescas de feirantes de Várzea Grande.
            </p>
          </div>

          {/* Device & Browser summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-white p-3.5 rounded-xl border border-stone-200">
              <span className="text-xs font-bold text-stone-800 uppercase tracking-wider block mb-2">
                Aparelhos dos Visitantes
              </span>
              <div className="space-y-1.5 text-xs text-stone-600">
                <div className="flex items-center justify-between">
                  <span>📱 Smartphones (Android & iPhone)</span>
                  <span className="font-bold text-stone-900">74%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>💻 Computadores & Notebooks</span>
                  <span className="font-bold text-stone-900">22%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>📟 Tablets</span>
                  <span className="font-bold text-stone-900">4%</span>
                </div>
              </div>
            </div>

            <div className="bg-white p-3.5 rounded-xl border border-stone-200">
              <span className="text-xs font-bold text-stone-800 uppercase tracking-wider block mb-2">
                Feiras com Maior Engajamento
              </span>
              <div className="space-y-1.5 text-xs text-stone-600">
                <div className="flex items-center justify-between">
                  <span>Feira Cristo Rei (Várzea Grande)</span>
                  <span className="font-bold text-emerald-800">41%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Feira Parque do Lago (Várzea Grande)</span>
                  <span className="font-bold text-emerald-800">36%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Feira CPA II (Cuiabá)</span>
                  <span className="font-bold text-stone-700">23%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 3: CONTROLES DO SITE */}
      {activeSubTab === 'controls' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-xl border border-stone-200 shadow-2xs space-y-4">
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-stone-800 flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-purple-600" />
                Configurações & Controle Operacional do Site
              </h4>
              <p className="text-xs text-stone-500 mt-0.5">
                Ajuste o comportamento do site, mensagens de aviso para os visitantes e dados de auditoria.
              </p>
            </div>

            {/* Broadcast Banner control */}
            <div className="p-3 bg-stone-50 rounded-xl border border-stone-200 space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-stone-800 block">Aviso em Destaque no Topo do Site</span>
                  <span className="text-[11px] text-stone-500">
                    Exibe um banner para todos os visitantes que entram no site.
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={controls.broadcastBannerActive}
                  onChange={(e) => {
                    const next = e.target.checked;
                    siteAnalyticsService.updateSystemControls({ broadcastBannerActive: next });
                    setControls((c) => ({ ...c, broadcastBannerActive: next }));
                  }}
                  className="w-4 h-4 accent-purple-600 cursor-pointer"
                />
              </div>

              {controls.broadcastBannerActive && (
                <div className="mt-2">
                  <label className="text-[10px] font-bold text-stone-500 uppercase tracking-wider block mb-1">
                    Texto do Aviso:
                  </label>
                  <input
                    type="text"
                    value={controls.broadcastBannerText}
                    onChange={(e) => {
                      const text = e.target.value;
                      siteAnalyticsService.updateSystemControls({ broadcastBannerText: text });
                      setControls((c) => ({ ...c, broadcastBannerText: text }));
                    }}
                    className="w-full text-xs px-3 py-1.5 rounded-lg border border-stone-300 bg-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              )}
            </div>

            {/* Site Status Mode */}
            <div className="p-3 bg-stone-50 rounded-xl border border-stone-200 space-y-2">
              <span className="text-xs font-bold text-stone-800 block">Status Operacional do Servidor</span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    siteAnalyticsService.updateSystemControls({ siteStatus: 'online' });
                    setControls((c) => ({ ...c, siteStatus: 'online' }));
                  }}
                  className={`p-2.5 rounded-xl border text-left cursor-pointer transition-all ${
                    controls.siteStatus === 'online'
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-950 font-bold'
                      : 'bg-white border-stone-200 text-stone-600'
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-xs">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span>🟢 Operação Normal</span>
                  </div>
                  <p className="text-[10px] text-stone-500 mt-1">Site aberto para todos os visitantes e reservas ativas.</p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    siteAnalyticsService.updateSystemControls({ siteStatus: 'alta_demanda' });
                    setControls((c) => ({ ...c, siteStatus: 'alta_demanda' }));
                  }}
                  className={`p-2.5 rounded-xl border text-left cursor-pointer transition-all ${
                    controls.siteStatus === 'alta_demanda'
                      ? 'bg-amber-50 border-amber-400 text-amber-950 font-bold'
                      : 'bg-white border-stone-200 text-stone-600'
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-xs">
                    <span className="w-2 h-2 rounded-full bg-amber-500" />
                    <span>🟡 Alta Demanda</span>
                  </div>
                  <p className="text-[10px] text-stone-500 mt-1">Avisa feirantes para priorizar separação imediata.</p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    siteAnalyticsService.updateSystemControls({ siteStatus: 'manutencao' });
                    setControls((c) => ({ ...c, siteStatus: 'manutencao' }));
                  }}
                  className={`p-2.5 rounded-xl border text-left cursor-pointer transition-all ${
                    controls.siteStatus === 'manutencao'
                      ? 'bg-purple-50 border-purple-400 text-purple-950 font-bold'
                      : 'bg-white border-stone-200 text-stone-600'
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-xs">
                    <span className="w-2 h-2 rounded-full bg-purple-500" />
                    <span>🟣 Auditoria Admin</span>
                  </div>
                  <p className="text-[10px] text-stone-500 mt-1">Modo de inventário e contagem semanal de estoques.</p>
                </button>
              </div>
            </div>

            {/* Danger / Maintenance Zone */}
            <div className="p-3 bg-rose-50/50 rounded-xl border border-rose-200 space-y-2">
              <span className="text-xs font-bold text-rose-900 block">Gerenciamento de Dados de Auditoria</span>
              <p className="text-[11px] text-rose-700">
                Ações para gerenciamento do banco de registros de visitantes e logs locais.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleClearLogs}
                  className="px-3 py-1.5 rounded-lg border border-rose-300 bg-white hover:bg-rose-100 text-rose-800 text-xs font-bold transition-colors cursor-pointer flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                  <span>Limpar Histórico de Acessos</span>
                </button>

                <button
                  type="button"
                  onClick={handleResetLogs}
                  className="px-3 py-1.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-100 text-stone-700 text-xs font-bold transition-colors cursor-pointer flex items-center gap-1"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-stone-600" />
                  <span>Restaurar Logs de Demonstração</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
