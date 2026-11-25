import React, { useState, useEffect } from 'react';
import { UserRole, Product, ReservationOrder, OrderStatus, AppUser, FairLocation } from './types';
import { storageService } from './services/storageService';
import { authDatabaseService } from './services/authDatabaseService';
import { Header } from './components/common/Header';
import { OfflineBanner } from './components/common/OfflineBanner';
import { ProjectModal } from './components/common/ProjectModal';
import { GpsCoordinatesModal } from './components/common/GpsCoordinatesModal';
import { MobileBottomNav } from './components/common/MobileBottomNav';
import { AuthModal } from './components/auth/AuthModal';
import { FairSelector } from './components/consumer/FairSelector';
import { VendorSelector } from './components/consumer/VendorSelector';
import { ProductCatalog } from './components/consumer/ProductCatalog';
import { CartDrawer } from './components/consumer/CartDrawer';
import { VoucherModal } from './components/consumer/VoucherModal';
import { MyReservationsView } from './components/consumer/MyReservationsView';
import { FarmerDashboard } from './components/farmer/FarmerDashboard';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { siteAnalyticsService } from './services/siteAnalyticsService';
import { ShoppingBag, ArrowRight, Sparkles, CheckCircle2, ShieldCheck, HeartHandshake, Database, Lock, Activity } from 'lucide-react';

export default function App() {
  const [currentRole, setCurrentRole] = useState<UserRole>('consumer');
  const [currentUser, setCurrentUser] = useState<AppUser | null>(authDatabaseService.getCurrentUser());
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authInitialTab, setAuthInitialTab] = useState<'login' | 'register' | 'database' | 'stats' | 'profile'>('login');
  const [isGpsModalOpen, setIsGpsModalOpen] = useState(false);

  const [fairs, setFairs] = useState(storageService.getFairs());
  const [vendors, setVendors] = useState(storageService.getVendors());
  const [products, setProducts] = useState(storageService.getProducts());
  const [orders, setOrders] = useState(storageService.getOrders());

  const [activeFairId, setActiveFairId] = useState(storageService.getActiveFairId());
  const [activeFarmerVendorId, setActiveFarmerVendorId] = useState(storageService.getActiveVendorId());
  const [selectedConsumerVendorId, setSelectedConsumerVendorId] = useState<string | 'all'>('all');

  // Consumer cart & modals state
  const [cartItems, setCartItems] = useState<{ [productId: string]: number }>({});
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [activeVoucherOrder, setActiveVoucherOrder] = useState<ReservationOrder | null>(null);
  const [showMyReservations, setShowMyReservations] = useState(false);

  // Farmer tabs state (synchronized with mobile navigation)
  const [farmerTab, setFarmerTab] = useState<'forecast' | 'orders' | 'products'>('forecast');

  const { isOnline } = useOnlineStatus();

  // Listen to auth database changes
  useEffect(() => {
    const unsubAuth = authDatabaseService.subscribe(() => {
      setCurrentUser(authDatabaseService.getCurrentUser());
    });
    return () => unsubAuth();
  }, []);

  // Keep state reactive with local storage and sync
  useEffect(() => {
    const updateFromStorage = () => {
      setFairs(storageService.getFairs());
      setVendors(storageService.getVendors());
      setProducts(storageService.getProducts());
      setOrders(storageService.getOrders());
      setActiveFairId(storageService.getActiveFairId());
      setActiveFarmerVendorId(storageService.getActiveVendorId());
    };

    const unsubscribe = storageService.subscribe(updateFromStorage);
    return () => unsubscribe();
  }, []);

  const activeFair = fairs.find((f) => f.id === activeFairId) || fairs[0];

  // Record visitor session entry for admin analytics
  useEffect(() => {
    siteAnalyticsService.logSessionEntry(
      currentUser?.name,
      currentUser?.role,
      activeFair ? `${activeFair.name} (${activeFair.city})` : undefined
    );
  }, [currentUser, activeFair]);

  // Farmer pending separation orders count for mobile badge
  const pendingOrdersCount = orders.filter(
    (o) => o.vendorId === activeFarmerVendorId && o.status === 'pendente'
  ).length;

  // Cart operations (pre-reservations remain available even when fair is closed)
  const handleAddToCart = (product: Product) => {
    if (!currentUser) {
      setAuthInitialTab('login');
      setIsAuthModalOpen(true);
      return;
    }
    setCartItems((prev) => ({
      ...prev,
      [product.id]: (prev[product.id] || 0) + 1,
    }));
  };

  const handleOpenCart = () => {
    if (!currentUser) {
      setAuthInitialTab('login');
      setIsAuthModalOpen(true);
      return;
    }
    setIsCartOpen(true);
  };

  const handleOpenMyReservations = () => {
    if (!currentUser) {
      setAuthInitialTab('login');
      setIsAuthModalOpen(true);
      return;
    }
    setShowMyReservations(true);
  };

  const handleRemoveFromCart = (productId: string) => {
    setCartItems((prev) => {
      const current = prev[productId] || 0;
      if (current <= 1) {
        const copy = { ...prev };
        delete copy[productId];
        return copy;
      }
      return { ...prev, [productId]: current - 1 };
    });
  };

  const handleUpdateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      setCartItems((prev) => {
        const copy = { ...prev };
        delete copy[productId];
        return copy;
      } );
    } else {
      setCartItems((prev) => ({ ...prev, [productId]: quantity }));
    }
  };

  const handleClearCart = () => {
    setCartItems({});
  };

  const totalCartCount = Object.values(cartItems).reduce((sum, qty) => sum + qty, 0);

  // Calculate cart subtotal for floating banner
  const productMap = new Map(products.map((p) => [p.id, p]));
  const cartSubtotal = Object.entries(cartItems).reduce((sum, [pId, qty]) => {
    const prod = productMap.get(pId);
    return sum + (prod ? prod.price * qty : 0);
  }, 0);

  // Status updates - Strictly protected: only users with 'farmer' role can mutate farmer data
  // Nem o admin nem o consumidor podem mexer nos pedidos ou produtos dos feirantes
  const handleUpdateOrderStatus = (orderId: string, status: OrderStatus) => {
    if (currentUser?.role !== 'farmer') {
      console.warn('Operação bloqueada: Nem administradores nem consumidores podem alterar o status do pedido.');
      return;
    }
    storageService.updateOrderStatus(orderId, status);
  };

  const handleUpdateProduct = (updatedProduct: Product) => {
    if (currentUser?.role !== 'farmer') {
      console.warn('Operação bloqueada: Nem administradores nem consumidores podem alterar preços ou produtos.');
      return;
    }
    storageService.updateProduct(updatedProduct);
  };

  const handleUpdateFairStatus = (fairId: string, status: FairLocation['status']) => {
    if (currentUser?.role !== 'farmer') {
      console.warn('Operação bloqueada: Apenas feirantes podem alterar o status da feira.');
      return;
    }
    storageService.updateFairStatus(fairId, status, currentUser);
  };

  const handleConvertConsumerToFarmer = async () => {
    if (!currentUser || currentUser.role === 'admin') return;
    const res = await authDatabaseService.updateUserRole(currentUser.id, 'farmer');
    if (res.success && res.user) {
      setCurrentUser(res.user);
      setCurrentRole('farmer');
    }
  };

  // Switch active fair
  const handleSelectFair = (fairId: string) => {
    setActiveFairId(fairId);
    storageService.setActiveFairId(fairId);
    setSelectedConsumerVendorId('all');
  };

  // Switch active farmer vendor
  const handleSelectFarmerVendor = (vendorId: string) => {
    setActiveFarmerVendorId(vendorId);
    storageService.setActiveVendorId(vendorId);
  };

  // When a reservation completes successfully
  const handleOrderSuccess = (order: ReservationOrder) => {
    setActiveVoucherOrder(order);
  };

  // Ensure unauthenticated visitors or admins are never in farmer mode
  useEffect(() => {
    if ((!currentUser || currentUser.role === 'admin') && currentRole === 'farmer') {
      setCurrentRole('consumer');
    }
  }, [currentUser, currentRole]);

  // Role switcher with permission check
  const handleRoleChange = (role: UserRole) => {
    if (role === 'farmer' && (!currentUser || currentUser.role === 'admin')) {
      if (!currentUser) {
        setAuthInitialTab('login');
        setIsAuthModalOpen(true);
      }
      return;
    }
    setCurrentRole(role);
    setShowMyReservations(false);
  };

  return (
    <div className="min-h-screen bg-stone-50/60 text-stone-900 flex flex-col selection:bg-emerald-100 selection:text-emerald-900 overflow-x-hidden w-full">
      {/* Offline Status & Simulator Alert */}
      <OfflineBanner />

      {/* Main App Navigation */}
      <Header
        currentRole={currentRole}
        onRoleChange={handleRoleChange}
        cartCount={totalCartCount}
        onOpenCart={handleOpenCart}
        onOpenProjectModal={() => setIsProjectModalOpen(true)}
        onOpenMyReservations={handleOpenMyReservations}
        onOpenGpsModal={() => setIsGpsModalOpen(true)}
        reservationsCount={orders.length}
        currentUser={currentUser}
        onOpenAuthModal={(tab) => {
          setAuthInitialTab(tab || (currentUser ? 'profile' : 'login'));
          setIsAuthModalOpen(true);
        }}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24">
        {currentRole === 'consumer' ? (
          <div>
            {showMyReservations ? (
              <MyReservationsView
                orders={orders}
                onSelectOrder={(order) => setActiveVoucherOrder(order)}
                onBackToCatalog={() => setShowMyReservations(false)}
              />
            ) : (
              <>
                {/* Fair Location & Date Selector */}
                <FairSelector
                  fairs={fairs}
                  activeFair={activeFair}
                  onSelectFair={handleSelectFair}
                  onOpenGpsModal={() => setIsGpsModalOpen(true)}
                  currentUser={currentUser}
                  onUpdateFairStatus={handleUpdateFairStatus}
                />

                {/* Stalls / Family Producers Showcase */}
                <VendorSelector
                  vendors={vendors}
                  selectedVendorId={selectedConsumerVendorId}
                  onSelectVendor={setSelectedConsumerVendorId}
                />

                {/* Produce Catalog */}
                <ProductCatalog
                  products={products}
                  vendors={vendors}
                  selectedVendorId={selectedConsumerVendorId}
                  cartItems={cartItems}
                  onAddToCart={handleAddToCart}
                  onRemoveFromCart={handleRemoveFromCart}
                  currentUser={currentUser}
                  onRequireLogin={() => {
                    setAuthInitialTab('login');
                    setIsAuthModalOpen(true);
                  }}
                  activeFair={activeFair}
                />
              </>
            )}
          </div>
        ) : (
          /* Farmer / Stallholder Dashboard */
          <FarmerDashboard
            vendors={vendors}
            activeVendorId={activeFarmerVendorId}
            onSelectVendor={handleSelectFarmerVendor}
            products={products}
            orders={orders}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onUpdateProduct={handleUpdateProduct}
            isOnline={isOnline}
            activeTab={farmerTab}
            onTabChange={setFarmerTab}
            fairs={fairs}
            activeFair={activeFair}
            onSelectFair={handleSelectFair}
            onUpdateFairStatus={handleUpdateFairStatus}
            currentUser={currentUser}
            onConvertToFarmer={handleConvertConsumerToFarmer}
            onOpenAuthModal={() => {
              setAuthInitialTab(currentUser ? 'profile' : 'login');
              setIsAuthModalOpen(true);
            }}
          />
        )}
      </main>

      {/* Bottom Floating Cart Bar for Mobile & Desktop (Consumer Mode) - ONLY when logged in */}
      {currentUser && currentRole === 'consumer' && totalCartCount > 0 && !isCartOpen && (
        <div className="fixed bottom-20 md:bottom-6 left-0 right-0 z-30 px-4 pointer-events-none">
          <div className="max-w-md mx-auto pointer-events-auto">
            <button
              id="floating-cart-bar-btn"
              onClick={handleOpenCart}
              className="w-full bg-emerald-800 hover:bg-emerald-900 text-white p-3 sm:p-3.5 rounded-2xl shadow-xl flex items-center justify-between transition-transform transform active:scale-98 cursor-pointer border border-emerald-700"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-emerald-700 flex items-center justify-center font-bold">
                  <ShoppingBag className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <span className="block text-xs font-bold leading-tight">
                    {totalCartCount} {totalCartCount === 1 ? 'item na cesta' : 'itens na cesta'}
                  </span>
                  <span className="block text-[11px] text-emerald-200">
                    Pré-reserva para a próxima feira
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-sm font-extrabold">
                  R$ {cartSubtotal.toFixed(2).replace('.', ',')}
                </span>
                <div className="p-1 rounded-lg bg-emerald-700 text-white">
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            </button>
          </div>
        </div>
      )}

      {/* Native-style Mobile Bottom Navigation */}
      <MobileBottomNav
        currentRole={currentRole}
        onRoleChange={handleRoleChange}
        cartCount={totalCartCount}
        onOpenCart={handleOpenCart}
        reservationsCount={orders.length}
        showMyReservations={showMyReservations}
        onToggleReservations={(show) => {
          if (!currentUser) {
            setAuthInitialTab('login');
            setIsAuthModalOpen(true);
            return;
          }
          setShowMyReservations(show);
        }}
        farmerTab={farmerTab}
        onFarmerTabChange={setFarmerTab}
        pendingOrdersCount={pendingOrdersCount}
        currentUser={currentUser}
        onOpenAuthModal={(tab) => {
          setAuthInitialTab(tab || 'login');
          setIsAuthModalOpen(true);
        }}
      />

      {/* Footer */}
      <footer className="border-t border-stone-200/80 bg-white py-8 mt-auto mb-16 md:mb-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500">
          <div className="flex items-center gap-2">
            <span className="font-serif font-bold text-stone-800 text-sm">EcoFeira</span>
            <span>·</span>
            <span>Feiras livres sem desperdício de comida</span>
            <span>·</span>
            <span className="text-emerald-800 font-medium">ODS 2</span>
          </div>

          <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-[11px]">
            {currentUser?.role === 'admin' ? (
              <>
                <button
                  id="footer-admin-stats-btn"
                  onClick={() => {
                    setAuthInitialTab('stats');
                    setIsAuthModalOpen(true);
                  }}
                  className="hover:text-purple-700 underline cursor-pointer font-bold text-purple-900 flex items-center gap-1 bg-purple-50 px-2 py-0.5 rounded border border-purple-200"
                >
                  <Activity className="w-3 h-3 text-purple-600" />
                  <span>Controle & Estatísticas (Quem Entra)</span>
                </button>
                <span>•</span>
                <button
                  id="footer-admin-db-btn"
                  onClick={() => {
                    setAuthInitialTab('database');
                    setIsAuthModalOpen(true);
                  }}
                  className="hover:text-purple-700 underline cursor-pointer font-bold text-purple-900 flex items-center gap-1 bg-purple-50 px-2 py-0.5 rounded border border-purple-200"
                >
                  <Database className="w-3 h-3 text-purple-600" />
                  <span>Banco de Dados</span>
                </button>
                <span>•</span>
              </>
            ) : (
              <>
                <button
                  id="footer-admin-login-btn"
                  onClick={() => {
                    setAuthInitialTab('login');
                    setIsAuthModalOpen(true);
                  }}
                  className="hover:text-stone-700 text-stone-400 cursor-pointer flex items-center gap-1 transition-colors"
                  title="Acesso Administrativo Restrito"
                >
                  <Lock className="w-2.5 h-2.5 text-stone-400" />
                  <span>Acesso Restrito</span>
                </button>
                <span>•</span>
              </>
            )}
            <button
              onClick={() => setIsProjectModalOpen(true)}
              className="hover:text-emerald-700 underline cursor-pointer"
            >
              Visão do Projeto & Pitch
            </button>
            <span>•</span>
            <span>Suporte Offline-First</span>
            <span>•</span>
            <span className="text-emerald-700 font-semibold">Sem Burocracia</span>
          </div>
        </div>
      </footer>

      {/* Cart Drawer Modal - ONLY accessible when logged in */}
      <CartDrawer
        isOpen={isCartOpen && !!currentUser}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        products={products}
        vendors={vendors}
        activeFair={activeFair}
        onUpdateQuantity={handleUpdateQuantity}
        onClearCart={handleClearCart}
        onOrderSuccess={handleOrderSuccess}
        currentUser={currentUser}
        onOpenAuthModal={() => {
          setIsCartOpen(false);
          setAuthInitialTab('login');
          setIsAuthModalOpen(true);
        }}
      />

      {/* Digital Voucher Modal */}
      <VoucherModal
        order={activeVoucherOrder}
        onClose={() => setActiveVoucherOrder(null)}
      />

      {/* Project Overview & ODS 2 Pitch Modal */}
      <ProjectModal
        isOpen={isProjectModalOpen}
        onClose={() => setIsProjectModalOpen(false)}
      />

      {/* GPS & Real-time Coordinates Modal */}
      <GpsCoordinatesModal
        isOpen={isGpsModalOpen}
        onClose={() => setIsGpsModalOpen(false)}
        fairs={fairs}
        activeFair={activeFair}
        onSelectFair={handleSelectFair}
      />

      {/* Auth / Login / Register / Database Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        currentUser={currentUser}
        initialTab={authInitialTab}
        onUserChange={(user) => {
          setCurrentUser(user);
          if (!user) {
            setShowMyReservations(false);
            setIsCartOpen(false);
            setCartItems({});
            setCurrentRole('consumer');
          } else if (user.role === 'farmer') {
            setCurrentRole('farmer');
            if (user.vendorId) {
              setActiveFarmerVendorId(user.vendorId);
            }
          } else {
            setCurrentRole('consumer');
          }
        }}
        onSwitchRole={handleRoleChange}
      />
    </div>
  );
}
