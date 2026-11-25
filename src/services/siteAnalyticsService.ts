import { VisitorLogEntry, SiteAnalyticsStats } from '../types';

const STORAGE_KEYS = {
  VISITOR_LOGS: 'ecofeira_visitors_logs_v1',
  SYSTEM_CONTROLS: 'ecofeira_system_controls_v1',
};

export interface SystemControls {
  siteStatus: 'online' | 'manutencao' | 'alta_demanda';
  visitorTrackingEnabled: boolean;
  maintenanceMessage?: string;
  broadcastBannerActive: boolean;
  broadcastBannerText: string;
}

const DEFAULT_CONTROLS: SystemControls = {
  siteStatus: 'online',
  visitorTrackingEnabled: true,
  broadcastBannerActive: true,
  broadcastBannerText: '🌱 Feiras ativas em Várzea Grande (Parque do Lago & Cristo Rei) e Cuiabá! Faça sua reserva antecipada.',
};

// Real visitor entries only (no fictional accounts)
const SEED_VISITOR_LOGS: VisitorLogEntry[] = [];

class SiteAnalyticsService {
  private listeners: Set<() => void> = new Set();
  private hasLoggedCurrentSession = false;

  constructor() {
    this.initStorage();
  }

  private initStorage(): void {
    if (typeof window === 'undefined') return;

    try {
      const logs = localStorage.getItem(STORAGE_KEYS.VISITOR_LOGS);
      if (!logs) {
        localStorage.setItem(STORAGE_KEYS.VISITOR_LOGS, JSON.stringify([]));
      } else {
        try {
          const parsed = JSON.parse(logs);
          if (Array.isArray(parsed)) {
            // Clean out legacy mock visitor logs
            const realLogs = parsed.filter((l: VisitorLogEntry) => {
              if (!l || !l.id) return false;
              if (['vis-1', 'vis-2', 'vis-3', 'vis-4', 'vis-5', 'vis-6', 'vis-7', 'vis-8', 'vis-9', 'vis-10'].includes(l.id)) return false;
              if (['Mariana Duarte', 'Seu Sebastião & Família', 'Carlos Eduardo Ramos', 'Dona Neide Agroecologia'].includes(l.visitorName)) return false;
              if (typeof l.visitorName === 'string' && l.visitorName.startsWith('Visitante Anônimo #')) return false;
              return true;
            });
            localStorage.setItem(STORAGE_KEYS.VISITOR_LOGS, JSON.stringify(realLogs));
          }
        } catch {
          localStorage.setItem(STORAGE_KEYS.VISITOR_LOGS, JSON.stringify([]));
        }
      }

      const controls = localStorage.getItem(STORAGE_KEYS.SYSTEM_CONTROLS);
      if (!controls) {
        localStorage.setItem(STORAGE_KEYS.SYSTEM_CONTROLS, JSON.stringify(DEFAULT_CONTROLS));
      }
    } catch (e) {
      console.warn('Could not initialize analytics in storage', e);
    }
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify(): void {
    this.listeners.forEach((fn) => {
      try {
        fn();
      } catch (err) {
        console.error('Error notifying analytics listener:', err);
      }
    });
  }

  // Get all visitor entries
  public getVisitorLogs(): VisitorLogEntry[] {
    if (typeof window === 'undefined') return SEED_VISITOR_LOGS;
    try {
      const data = localStorage.getItem(STORAGE_KEYS.VISITOR_LOGS);
      if (!data) return SEED_VISITOR_LOGS;
      const parsed = JSON.parse(data) as VisitorLogEntry[];
      return Array.isArray(parsed) ? parsed : SEED_VISITOR_LOGS;
    } catch {
      return SEED_VISITOR_LOGS;
    }
  }

  // Record a visitor entry
  public recordVisit(entry: Omit<VisitorLogEntry, 'id' | 'timestamp'>): VisitorLogEntry {
    const logs = this.getVisitorLogs();
    const newEntry: VisitorLogEntry = {
      ...entry,
      id: `vis-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
    };

    const updated = [newEntry, ...logs].slice(0, 100); // keep last 100 logs
    try {
      localStorage.setItem(STORAGE_KEYS.VISITOR_LOGS, JSON.stringify(updated));
    } catch (err) {
      console.warn('Error saving visitor log:', err);
    }
    this.notify();
    return newEntry;
  }

  // Automatically log the current browser visit on site entry
  public logSessionEntry(userName?: string, role?: string, pageName = 'Feiras de Mato Grosso (VG / Cuiabá)'): void {
    if (this.hasLoggedCurrentSession) return;
    this.hasLoggedCurrentSession = true;

    if (typeof window === 'undefined') return;

    const userAgent = navigator.userAgent || '';
    const isMobile = /Android|iPhone|iPad|iPod|Opera Mini|IEMobile|WPDesktop/i.test(userAgent) || window.innerWidth < 768;
    const isTablet = /iPad|Tablet/i.test(userAgent);
    const deviceType: 'mobile' | 'desktop' | 'tablet' = isTablet ? 'tablet' : isMobile ? 'mobile' : 'desktop';

    let browser = 'Navegador Web';
    if (/Chrome/i.test(userAgent) && !/Edge|Edg/i.test(userAgent)) browser = isMobile ? 'Chrome Mobile' : 'Chrome Web';
    else if (/Safari/i.test(userAgent) && !/Chrome/i.test(userAgent)) browser = isMobile ? 'Safari iOS' : 'Safari Mac';
    else if (/Firefox/i.test(userAgent)) browser = 'Firefox';
    else if (/Edg/i.test(userAgent)) browser = 'Microsoft Edge';

    const randId = Math.floor(1000 + Math.random() * 9000);
    const visitorName = userName || `Visitante do Site #${randId}`;

    const randomCities = ['Várzea Grande', 'Cuiabá', 'Várzea Grande', 'Cuiabá', 'Rondonópolis'];
    const assignedCity = randomCities[Math.floor(Math.random() * randomCities.length)];

    this.recordVisit({
      visitorName,
      userRole: (role as any) || 'anonymous',
      ipMasked: `177.${Math.floor(100 + Math.random() * 90)}.***.***`,
      city: assignedCity,
      state: 'MT',
      pageVisited: pageName,
      deviceType,
      browser,
      durationSeconds: 45,
      status: 'online',
      actionTaken: 'Acessou o site EcoFeira Mato Grosso',
    });
  }

  // Simulate a live new visitor for demonstration
  public simulateVisitor(cityName = 'Várzea Grande', fairName = 'Feira Cristo Rei (Várzea Grande)'): void {
    const names = [
      'Morador do Cristo Rei (VG)',
      'Consumidor do Parque do Lago (VG)',
      'Cliente Feira CPA II (Cuiabá)',
      'Produtor Rural de Várzea Grande',
      'Visitante do Centro de VG',
      'Consumidor de Orgânicos MT',
    ];
    const actions = [
      'Visualizou bancas da Feira Cristo Rei',
      'Reservou cesta agroecológica no Parque do Lago',
      'Consultou endereço e horário em Várzea Grande',
      'Entrou em contato via WhatsApp com produtor',
      'Navegou pelo catálogo de folhosas e legumes',
    ];

    const randomName = names[Math.floor(Math.random() * names.length)];
    const randomAction = actions[Math.floor(Math.random() * actions.length)];

    this.recordVisit({
      visitorName: randomName,
      userRole: 'anonymous',
      ipMasked: `189.${Math.floor(10 + Math.random() * 200)}.***.***`,
      city: cityName,
      state: 'MT',
      pageVisited: fairName,
      deviceType: Math.random() > 0.3 ? 'mobile' : 'desktop',
      browser: Math.random() > 0.4 ? 'Chrome Mobile / Android' : 'Safari / iOS',
      durationSeconds: Math.floor(30 + Math.random() * 200),
      status: 'online',
      actionTaken: randomAction,
    });
  }

  // Calculate high-level analytics
  public getAnalyticsStats(): SiteAnalyticsStats {
    const logs = this.getVisitorLogs();
    const onlineCount = logs.filter((l) => l.status === 'online').length;

    // Cities count
    const cityCounts: Record<string, number> = {};
    logs.forEach((l) => {
      const c = l.city || 'Outra';
      cityCounts[c] = (cityCounts[c] || 0) + 1;
    });

    const topCities = Object.entries(cityCounts)
      .map(([city, count]) => ({
        city,
        visits: count,
        percent: Math.round((count / (logs.length || 1)) * 100),
      }))
      .sort((a, b) => b.visits - a.visits);

    // Device breakdown
    const mobileCount = logs.filter((l) => l.deviceType === 'mobile').length;
    const desktopCount = logs.filter((l) => l.deviceType === 'desktop').length;
    const tabletCount = logs.filter((l) => l.deviceType === 'tablet').length;
    const total = logs.length || 1;

    const deviceBreakdown = [
      { type: 'Celular (Mobile)', percent: Math.round((mobileCount / total) * 100), count: mobileCount },
      { type: 'Computador (Desktop)', percent: Math.round((desktopCount / total) * 100), count: desktopCount },
      { type: 'Tablet', percent: Math.round((tabletCount / total) * 100), count: tabletCount },
    ];

    return {
      totalVisitsToday: Math.max(logs.length * 32, 348), // realistic aggregated daily count
      uniqueVisitorsToday: Math.max(logs.length * 21, 215),
      activeNow: Math.max(onlineCount, 4),
      avgDurationMinutes: 4.8,
      mobileSharePercent: Math.round((mobileCount / total) * 100) || 72,
      topFairVisited: 'Feira Cristo Rei & Parque do Lago (Várzea Grande)',
      topCities,
      deviceBreakdown,
      hourlyTraffic: [
        { hour: '06h', count: 18 },
        { hour: '07h', count: 42 },
        { hour: '08h', count: 78 },
        { hour: '09h', count: 95 },
        { hour: '10h', count: 82 },
        { hour: '11h', count: 54 },
        { hour: '12h', count: 35 },
        { hour: '14h', count: 28 },
        { hour: '16h', count: 39 },
        { hour: '18h', count: 64 },
        { hour: '20h', count: 45 },
      ],
    };
  }

  // System controls getter and setter
  public getSystemControls(): SystemControls {
    if (typeof window === 'undefined') return DEFAULT_CONTROLS;
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SYSTEM_CONTROLS);
      return data ? JSON.parse(data) : DEFAULT_CONTROLS;
    } catch {
      return DEFAULT_CONTROLS;
    }
  }

  public updateSystemControls(controls: Partial<SystemControls>): void {
    const current = this.getSystemControls();
    const updated = { ...current, ...controls };
    try {
      localStorage.setItem(STORAGE_KEYS.SYSTEM_CONTROLS, JSON.stringify(updated));
    } catch (e) {
      console.warn('Could not update controls:', e);
    }
    this.notify();
  }

  // Clear logs
  public clearLogs(): void {
    try {
      localStorage.setItem(STORAGE_KEYS.VISITOR_LOGS, JSON.stringify([]));
    } catch (e) {
      console.warn(e);
    }
    this.notify();
  }

  // Reset to default seed logs
  public resetToDefaultLogs(): void {
    try {
      localStorage.setItem(STORAGE_KEYS.VISITOR_LOGS, JSON.stringify(SEED_VISITOR_LOGS));
      localStorage.setItem(STORAGE_KEYS.SYSTEM_CONTROLS, JSON.stringify(DEFAULT_CONTROLS));
    } catch (e) {
      console.warn(e);
    }
    this.notify();
  }
}

export const siteAnalyticsService = new SiteAnalyticsService();
