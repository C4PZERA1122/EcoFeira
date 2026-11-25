export type UserRole = 'consumer' | 'farmer' | 'admin';

export type ProductCategory =
  | 'todos'
  | 'folhas_verduras'
  | 'frutas'
  | 'legumes_raizes'
  | 'temperos_ervas'
  | 'artesanal';

export interface Product {
  id: string;
  vendorId: string;
  name: string;
  category: ProductCategory;
  price: number;
  unit: 'kg' | 'maço' | 'bandeja' | 'dúzia' | 'unidade' | 'pote';
  description: string;
  isOrganic?: boolean;
  isFamilyFarm?: boolean;
  harvestNotice?: string;
  imageEmoji: string;
  harvestLimitKg: number; // Maximum batch harvestable
  currentReservedKg: number;
  isActive: boolean;
}

export interface FairLocation {
  id: string;
  name: string;
  state: string; // UF, ex: 'SP', 'RJ', 'MG', 'DF'
  stateName: string; // Ex: 'São Paulo', 'Rio de Janeiro'
  city: string; // Capital, ex: 'São Paulo', 'Rio de Janeiro'
  neighborhood: string;
  address: string;
  nextDate: string; // e.g., "Próximo Sábado, 26 de Setembro"
  timeWindow: string; // e.g., "06:30 às 12:30"
  status: 'reservas_abertas' | 'em_separacao' | 'em_andamento' | 'encerrada';
  statusUpdatedAt?: string;
  statusUpdatedBy?: string;
  autoClosedReason?: string;
  description?: string;
  latitude?: number;
  longitude?: number;
}

export interface Vendor {
  id: string;
  name: string;
  stallNumber: string; // e.g. "Banca 14 - Setor Hortifrúti"
  ownerName: string;
  community: string; // e.g., "Sítio Vista Alegre - Teresópolis"
  rating: number;
  reviewCount: number;
  fairId: string;
  avatarEmoji: string;
  description: string;
  specialties: string[];
  pixKeyType: string;
  pixKey: string;
}

export type OrderStatus = 'pendente' | 'separado' | 'retirado' | 'cancelado';

export interface OrderItem {
  productId: string;
  productName: string;
  unit: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
  imageEmoji: string;
}

export interface ReservationOrder {
  id: string;
  code: string; // e.g. "ECO-7821"
  createdAt: string;
  fairId: string;
  fairName: string;
  vendorId: string;
  vendorName: string;
  stallNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  items: OrderItem[];
  totalAmount: number;
  estimatedWeightKg: number;
  status: OrderStatus;
  pickupTimeEstimate?: string; // e.g. "Entre 08h e 09h30"
  paymentMethod: 'pix_na_retirada' | 'dinheiro_na_retirada' | 'cartao_na_retirada';
  notes?: string;
  offlineSynced?: boolean;
}

export interface ImpactMetrics {
  foodSavedKg: number; // Alimentos salvos do desperdício
  co2AvoidedKg: number; // Emissões de CO2 equivalentes evitadas
  guaranteedRevenue: number; // R$ assegurados antes de sair de casa
  activeProducersCount: number;
  totalOrdersCount: number;
}

export interface AppUser {
  id: string;
  name: string;
  email: string;
  role: UserRole; // 'consumer' | 'farmer'
  phone: string;
  state?: string;
  city?: string;
  farmOrStallName?: string;
  vendorId?: string;
  avatarEmoji?: string;
  createdAt: string;
  lastLoginAt: string;
}

export interface UserSession {
  token: string;
  user: AppUser;
  expiresAt: number;
}

export interface VisitorLogEntry {
  id: string;
  timestamp: string;
  visitorName: string;
  userRole?: UserRole | 'anonymous';
  ipMasked: string;
  city: string;
  state: string;
  pageVisited: string;
  deviceType: 'mobile' | 'desktop' | 'tablet';
  browser: string;
  durationSeconds: number;
  status: 'online' | 'finalizado';
  actionTaken?: string;
}

export interface SiteAnalyticsStats {
  totalVisitsToday: number;
  uniqueVisitorsToday: number;
  activeNow: number;
  avgDurationMinutes: number;
  mobileSharePercent: number;
  topFairVisited: string;
  topCities: { city: string; visits: number; percent: number }[];
  deviceBreakdown: { type: string; percent: number; count: number }[];
  hourlyTraffic: { hour: string; count: number }[];
}

export interface LoginAuditEntry {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  role: UserRole;
  timestamp: string;
  deviceType: 'mobile' | 'desktop' | 'tablet';
  browser: string;
  action: 'login' | 'register' | 'admin_login';
  status: 'sucesso' | 'falha';
  city?: string;
  state?: string;
}
