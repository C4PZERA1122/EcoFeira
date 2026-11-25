import {
  FairLocation,
  Vendor,
  Product,
  ReservationOrder,
  ImpactMetrics,
  OrderStatus,
  AppUser,
} from '../types';
import {
  INITIAL_FAIRS,
  INITIAL_VENDORS,
  INITIAL_PRODUCTS,
  INITIAL_ORDERS,
} from '../data/mockData';
import { db } from '../lib/firebase';
import { collection, doc, setDoc, onSnapshot } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from './authDatabaseService';
import { evaluateFairAutoClose } from '../utils/fairSchedule';

const STORAGE_KEYS = {
  FAIRS: 'ecofeira_fairs_v1',
  VENDORS: 'ecofeira_vendors_v1',
  PRODUCTS: 'ecofeira_products_v1',
  ORDERS: 'ecofeira_orders_v1',
  OFFLINE_QUEUE: 'ecofeira_offline_queue_v1',
  ACTIVE_FAIR_ID: 'ecofeira_active_fair_id',
  ACTIVE_VENDOR_ID: 'ecofeira_active_vendor_id',
  SIMULATED_OFFLINE: 'ecofeira_simulated_offline',
};

const FAIR_COORDINATES_MAP: Record<string, { lat: number; lon: number }> = {
  'fair-mt-1': { lat: -15.5861, lon: -56.0545 }, // Cuiabá (Parque Tia Nair)
  'fair-mt-vg-1': { lat: -15.665414, lon: -56.091845 }, // Várzea Grande (Parque do Lago)
  'fair-mt-vg-2': { lat: -15.665414, lon: -56.091845 }, // Várzea Grande (Cristo Rei)
  'fair-1': { lat: -22.8988, lon: -43.2238 }, // RJ São Cristóvão
  'fair-2': { lat: -22.9202, lon: -43.1764 }, // RJ Glória
  'fair-rj-3': { lat: -22.9838, lon: -43.1986 }, // RJ Ipanema
  'fair-3': { lat: -23.5558, lon: -46.6896 }, // SP Vila Madalena
  'fair-sp-2': { lat: -23.5283, lon: -46.6694 }, // SP Água Branca
  'fair-sp-3': { lat: -23.5595, lon: -46.6814 }, // SP Pinheiros
  'fair-mg-1': { lat: -19.9388, lon: -43.9338 }, // BH Savassi
  'fair-mg-2': { lat: -19.9142, lon: -43.9189 }, // BH Santa Tereza
  'fair-df-1': { lat: -15.7533, lon: -47.8841 }, // Brasília 315 Norte
  'fair-df-2': { lat: -15.8089, lon: -47.9042 }, // Brasília Asa Sul
  'fair-ba-1': { lat: -13.0139, lon: -38.4892 }, // Salvador Rio Vermelho
  'fair-ba-2': { lat: -13.0039, lon: -38.5089 }, // Salvador Ondina
  'fair-pr-1': { lat: -25.4261, lon: -49.2669 }, // Curitiba Passeio Público
  'fair-pr-2': { lat: -25.4128, lon: -49.2575 }, // Curitiba Juvevê
  'fair-rs-1': { lat: -30.0381, lon: -51.2133 }, // Porto Alegre Bom Fim
  'fair-pe-1': { lat: -8.0433, lon: -34.9011 }, // Recife Graças
  'fair-ce-1': { lat: -3.7439, lon: -38.5369 }, // Fortaleza Benfica
  'fair-sc-1': { lat: -27.5969, lon: -48.5089 }, // Florianópolis Córrego Grande
  'fair-go-1': { lat: -16.6961, lon: -49.2558 }, // Goiânia Setor Sul
  'fair-pa-1': { lat: -1.4394, lon: -48.4842 }, // Belém Praça Brasil
  'fair-am-1': { lat: -3.0831, lon: -60.0281 }, // Manaus Arena
  'fair-es-1': { lat: -20.2869, lon: -40.2981 }, // Vitória Jardim da Penha
  'fair-rn-1': { lat: -5.7908, lon: -35.1994 }, // Natal Petrópolis
  'fair-pb-1': { lat: -7.1189, lon: -34.8258 }, // João Pessoa Tambaú
  'fair-ma-1': { lat: -2.5292, lon: -44.3056 }, // São Luís Praia Grande
  'fair-al-1': { lat: -9.6547, lon: -35.7333 }, // Maceió Farol
  'fair-pi-1': { lat: -5.0592, lon: -42.7917 }, // Teresina UFPI
  'fair-se-1': { lat: -10.9231, lon: -37.0542 }, // Aracaju São José
  'fair-ms-1': { lat: -20.4619, lon: -54.6133 }, // Campo Grande Praça do Rádio
  'fair-ro-1': { lat: -8.7656, lon: -63.9069 }, // Porto Velho Baixa da União
  'fair-to-1': { lat: -10.1989, lon: -48.3308 }, // Palmas 304 Sul
  'fair-ac-1': { lat: -9.9769, lon: -67.8081 }, // Rio Branco Gameleira
  'fair-ap-1': { lat: 0.0289, lon: -51.0603 }, // Macapá Trem
  'fair-rr-1': { lat: 2.8189, lon: -60.6811 }, // Boa Vista São Vicente
};

class StorageService {
  private listeners: Set<() => void> = new Set();

  constructor() {
    this.initDefaults();
    this.initFirestoreListeners();
    this.initAutoCloseScheduler();
  }

  private initAutoCloseScheduler() {
    if (typeof window === 'undefined') return;
    // Check immediately and every 15 seconds if any fair hit 13:00 in its local timezone
    this.applyAutoCloseCheck();
    window.setInterval(() => {
      this.applyAutoCloseCheck();
    }, 15000);
  }

  private applyAutoCloseCheck() {
    if (typeof window === 'undefined') return;
    try {
      const data = localStorage.getItem(STORAGE_KEYS.FAIRS);
      if (!data) return;
      const fairs: FairLocation[] = JSON.parse(data);
      const now = new Date();
      let changed = false;
      const updated = fairs.map((f) => {
        const evaluated = evaluateFairAutoClose(f, now);
        if (evaluated.status !== f.status || evaluated.autoClosedReason !== f.autoClosedReason) {
          changed = true;
        }
        return evaluated;
      });
      if (changed) {
        localStorage.setItem(STORAGE_KEYS.FAIRS, JSON.stringify(updated));
        this.notify();
      }
    } catch {
      // ignore storage parse error
    }
  }

  private initFirestoreListeners() {
    if (typeof window === 'undefined') return;
    try {
      const fairStatusesCol = collection(db, 'fair_statuses');
      onSnapshot(
        fairStatusesCol,
        (snapshot) => {
          if (snapshot.empty) return;
          const updatesByFairId = new Map<
            string,
            { status: FairLocation['status']; statusUpdatedAt?: string; statusUpdatedBy?: string }
          >();
          snapshot.forEach((docSnap) => {
            const data = docSnap.data() as {
              fairId?: string;
              status?: FairLocation['status'];
              updatedAt?: string;
              updatedByName?: string;
              updatedByRole?: string;
            };
            if (
              data &&
              data.fairId &&
              data.updatedByRole === 'farmer' &&
              (data.status === 'reservas_abertas' ||
                data.status === 'em_separacao' ||
                data.status === 'em_andamento' ||
                data.status === 'encerrada')
            ) {
              updatesByFairId.set(data.fairId, {
                status: data.status,
                statusUpdatedAt: data.updatedAt,
                statusUpdatedBy: data.updatedByName,
              });
            }
          });

          if (updatesByFairId.size > 0) {
            const currentFairs = this.getFairs();
            let changed = false;
            const merged = currentFairs.map((fair) => {
              const cloudUpdate = updatesByFairId.get(fair.id);
              if (!cloudUpdate) return fair;
              if (
                fair.status !== cloudUpdate.status ||
                fair.statusUpdatedAt !== cloudUpdate.statusUpdatedAt
              ) {
                changed = true;
                return {
                  ...fair,
                  status: cloudUpdate.status,
                  statusUpdatedAt: cloudUpdate.statusUpdatedAt,
                  statusUpdatedBy: cloudUpdate.statusUpdatedBy,
                };
              }
              return fair;
            });

            if (changed) {
              const now = new Date();
              const evaluated = merged.map((f) => evaluateFairAutoClose(f, now));
              localStorage.setItem(STORAGE_KEYS.FAIRS, JSON.stringify(evaluated));
              this.notify();
            }
          }
        },
        (error) => {
          handleFirestoreError(error, OperationType.LIST, 'fair_statuses');
        }
      );
    } catch (err) {
      console.warn('Could not initialize fair_statuses Firestore listener:', err);
    }
  }

  private initDefaults() {
    if (typeof window === 'undefined') return;

    const storedFairs = localStorage.getItem(STORAGE_KEYS.FAIRS);
    let shouldRefreshFairs = false;
    if (!storedFairs) {
      shouldRefreshFairs = true;
    } else {
      try {
        const parsed = JSON.parse(storedFairs) as FairLocation[];
        if (
          !parsed[0]?.state ||
          !parsed.some((f) => f.id === 'fair-mt-vg-1') ||
          !parsed.some((f) => f.latitude !== undefined) ||
          parsed.find((f) => f.id === 'fair-mt-vg-1')?.latitude !== -15.665414
        ) {
          shouldRefreshFairs = true;
        }
      } catch {
        shouldRefreshFairs = true;
      }
    }

    if (shouldRefreshFairs) {
      const enrichedFairs = INITIAL_FAIRS.map((f) => {
        const coords = FAIR_COORDINATES_MAP[f.id];
        return {
          ...f,
          latitude: coords?.lat ?? f.latitude ?? -15.5861,
          longitude: coords?.lon ?? f.longitude ?? -56.0545,
        };
      });
      localStorage.setItem(STORAGE_KEYS.FAIRS, JSON.stringify(enrichedFairs));
    }
    if (!localStorage.getItem(STORAGE_KEYS.VENDORS)) {
      localStorage.setItem(STORAGE_KEYS.VENDORS, JSON.stringify(INITIAL_VENDORS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.PRODUCTS)) {
      localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(INITIAL_PRODUCTS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.ORDERS)) {
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(INITIAL_ORDERS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.ACTIVE_FAIR_ID)) {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_FAIR_ID, INITIAL_FAIRS[0].id);
    }
    if (!localStorage.getItem(STORAGE_KEYS.ACTIVE_VENDOR_ID)) {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_VENDOR_ID, INITIAL_VENDORS[0].id);
    }
  }

  public subscribe(listener: () => void) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    this.listeners.forEach((l) => l());
  }

  // Getters
  public getFairs(): FairLocation[] {
    const now = new Date();
    try {
      const data = localStorage.getItem(STORAGE_KEYS.FAIRS);
      const fairs: FairLocation[] = data ? JSON.parse(data) : INITIAL_FAIRS;
      return fairs.map((f) => {
        const coords = FAIR_COORDINATES_MAP[f.id];
        return evaluateFairAutoClose(
          {
            ...f,
            latitude: coords?.lat ?? f.latitude ?? -15.5861,
            longitude: coords?.lon ?? f.longitude ?? -56.0545,
          },
          now
        );
      });
    } catch {
      return INITIAL_FAIRS.map((f) => {
        const coords = FAIR_COORDINATES_MAP[f.id];
        return evaluateFairAutoClose(
          {
            ...f,
            latitude: coords?.lat ?? f.latitude ?? -15.5861,
            longitude: coords?.lon ?? f.longitude ?? -56.0545,
          },
          now
        );
      });
    }
  }

  public getVendors(fairId?: string): Vendor[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.VENDORS);
      const vendors: Vendor[] = data ? JSON.parse(data) : INITIAL_VENDORS;
      if (fairId) {
        return vendors.filter((v) => v.fairId === fairId);
      }
      return vendors;
    } catch {
      return INITIAL_VENDORS;
    }
  }

  public getProducts(vendorId?: string): Product[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
      const products: Product[] = data ? JSON.parse(data) : INITIAL_PRODUCTS;
      if (vendorId) {
        return products.filter((p) => p.vendorId === vendorId);
      }
      return products;
    } catch {
      return INITIAL_PRODUCTS;
    }
  }

  public getOrders(vendorId?: string): ReservationOrder[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.ORDERS);
      const orders: ReservationOrder[] = data ? JSON.parse(data) : INITIAL_ORDERS;
      if (vendorId) {
        return orders.filter((o) => o.vendorId === vendorId);
      }
      return orders;
    } catch {
      return INITIAL_ORDERS;
    }
  }

  public getActiveFairId(): string {
    return localStorage.getItem(STORAGE_KEYS.ACTIVE_FAIR_ID) || INITIAL_FAIRS[0].id;
  }

  public setActiveFairId(fairId: string) {
    localStorage.setItem(STORAGE_KEYS.ACTIVE_FAIR_ID, fairId);
    this.notify();
  }

  public getActiveVendorId(): string {
    return localStorage.getItem(STORAGE_KEYS.ACTIVE_VENDOR_ID) || INITIAL_VENDORS[0].id;
  }

  public setActiveVendorId(vendorId: string) {
    localStorage.setItem(STORAGE_KEYS.ACTIVE_VENDOR_ID, vendorId);
    this.notify();
  }

  // Simulated Offline Mode for Pitch/Demonstration
  public isSimulatedOffline(): boolean {
    return localStorage.getItem(STORAGE_KEYS.SIMULATED_OFFLINE) === 'true';
  }

  public setSimulatedOffline(val: boolean) {
    localStorage.setItem(STORAGE_KEYS.SIMULATED_OFFLINE, val ? 'true' : 'false');
    this.notify();
  }

  // Mutations
  public createOrder(order: Omit<ReservationOrder, 'id' | 'code' | 'createdAt' | 'status' | 'offlineSynced'>): ReservationOrder {
    const orders = this.getOrders();
    const isSimOffline = this.isSimulatedOffline();

    const newOrder: ReservationOrder = {
      ...order,
      id: `ord-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      code: `ECO-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toISOString(),
      status: 'pendente',
      offlineSynced: !isSimOffline,
    };

    const updated = [newOrder, ...orders];
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(updated));

    // Update product currentReservedKg
    const products = this.getProducts();
    order.items.forEach((item) => {
      const prod = products.find((p) => p.id === item.productId);
      if (prod) {
        prod.currentReservedKg += item.quantity;
      }
    });
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));

    this.notify();
    return newOrder;
  }

  public updateOrderStatus(orderId: string, status: OrderStatus): void {
    const orders = this.getOrders();
    const isSimOffline = this.isSimulatedOffline();

    const updated = orders.map((o) => {
      if (o.id === orderId) {
        return {
          ...o,
          status,
          offlineSynced: !isSimOffline,
        };
      }
      return o;
    });

    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(updated));
    this.notify();
  }

  public updateProduct(updatedProduct: Product): void {
    const products = this.getProducts();
    const updated = products.map((p) => (p.id === updatedProduct.id ? updatedProduct : p));
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(updated));
    this.notify();
  }

  public updateFairStatus(
    fairId: string,
    status: FairLocation['status'],
    actor: AppUser | null
  ): { success: boolean; error?: string } {
    if (!actor || actor.role !== 'farmer') {
      return {
        success: false,
        error: 'Operação bloqueada: apenas usuários feirantes podem alterar o status da feira.',
      };
    }

    const validStatuses: FairLocation['status'][] = [
      'reservas_abertas',
      'em_separacao',
      'em_andamento',
      'encerrada',
    ];
    if (!validStatuses.includes(status)) {
      return { success: false, error: 'Status de feira inválido.' };
    }

    const nowIso = new Date().toISOString();
    const fairs = this.getFairs();
    const updated = fairs.map((f) => {
      if (f.id !== fairId) return f;
      const next: FairLocation = {
        ...f,
        status,
        statusUpdatedAt: nowIso,
        statusUpdatedBy: actor.name,
      };
      if (status !== 'encerrada') {
        delete next.autoClosedReason;
      } else {
        delete next.autoClosedReason;
      }
      return next;
    });

    localStorage.setItem(STORAGE_KEYS.FAIRS, JSON.stringify(updated));
    this.notify();

    try {
      setDoc(doc(db, 'fair_statuses', fairId), {
        fairId,
        status,
        updatedById: actor.id.slice(0, 128),
        updatedByName: actor.name.slice(0, 120),
        updatedByRole: 'farmer',
        updatedAt: nowIso,
      }).catch((err) => {
        handleFirestoreError(err, OperationType.WRITE, `fair_statuses/${fairId}`);
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `fair_statuses/${fairId}`);
    }

    return { success: true };
  }

  // Calculate ODS 2 and Environmental Impact
  public calculateImpact(vendorId?: string): ImpactMetrics {
    const orders = this.getOrders(vendorId).filter((o) => o.status !== 'cancelado');
    const vendors = this.getVendors();

    const totalOrdersCount = orders.length;
    const guaranteedRevenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);

    // Sum of estimated weights
    const totalWeightKg = orders.reduce((sum, o) => sum + (o.estimatedWeightKg || 2), 0);

    // Food saved: in conventional fairs without pre-booking, ~35% of stock is discarded or spoiled.
    // Pre-orders eliminate this 35% waste fraction because produce is harvested to demand.
    const foodSavedKg = Math.round(totalWeightKg * 0.85);

    // Avoided CO2: approx 2.5 kg CO2e per kg of avoided organic waste decomposition
    const co2AvoidedKg = Math.round(foodSavedKg * 2.5);

    return {
      foodSavedKg: Math.max(12, foodSavedKg),
      co2AvoidedKg: Math.max(30, co2AvoidedKg),
      guaranteedRevenue,
      activeProducersCount: vendors.length,
      totalOrdersCount,
    };
  }

  // Reset to original prototype state
  public resetToDefaults() {
    localStorage.setItem(STORAGE_KEYS.FAIRS, JSON.stringify(INITIAL_FAIRS));
    localStorage.setItem(STORAGE_KEYS.VENDORS, JSON.stringify(INITIAL_VENDORS));
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(INITIAL_PRODUCTS));
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(INITIAL_ORDERS));
    localStorage.setItem(STORAGE_KEYS.ACTIVE_FAIR_ID, INITIAL_FAIRS[0].id);
    localStorage.setItem(STORAGE_KEYS.ACTIVE_VENDOR_ID, INITIAL_VENDORS[0].id);
    localStorage.setItem(STORAGE_KEYS.SIMULATED_OFFLINE, 'false');
    this.notify();
  }
}

export const storageService = new StorageService();
