import React from 'react';
import { UserRole, AppUser } from '../../types';
import {
  ShoppingBag,
  Store,
  Truck,
  PackageCheck,
  Tag,
  Layers,
  ArrowRightLeft,
  Apple,
  User,
  Activity,
  ShieldCheck,
} from 'lucide-react';

interface MobileBottomNavProps {
  currentRole: UserRole;
  onRoleChange: (role: UserRole) => void;
  cartCount: number;
  onOpenCart: () => void;
  reservationsCount: number;
  showMyReservations: boolean;
  onToggleReservations: (show: boolean) => void;
  farmerTab: 'forecast' | 'orders' | 'products';
  onFarmerTabChange: (tab: 'forecast' | 'orders' | 'products') => void;
  pendingOrdersCount: number;
  currentUser?: AppUser | null;
  onOpenAuthModal?: (tab?: 'login' | 'register' | 'database' | 'stats' | 'profile') => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentRole,
  onRoleChange,
  cartCount,
  onOpenCart,
  reservationsCount,
  showMyReservations,
  onToggleReservations,
  farmerTab,
  onFarmerTabChange,
  pendingOrdersCount,
  currentUser,
  onOpenAuthModal,
}) => {
  const scrollToSection = (sectionId: string) => {
    onToggleReservations(false);
    setTimeout(() => {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }, 50);
  };

  const isFarmerOrConsumer = currentUser && (currentUser.role === 'farmer' || currentUser.role === 'consumer');
  const isAdmin = currentUser?.role === 'admin';

  // Determine grid columns based on active role and user access
  let gridColsClass = 'grid-cols-3';
  if (currentRole === 'farmer') {
    gridColsClass = 'grid-cols-4';
  } else if (isFarmerOrConsumer) {
    gridColsClass = 'grid-cols-5';
  } else if (isAdmin) {
    gridColsClass = 'grid-cols-3';
  } else {
    gridColsClass = 'grid-cols-3';
  }

  return (
    <nav
      id="mobile-bottom-navigation"
      aria-label="Navegação Mobile"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-stone-200/90 shadow-[0_-4px_12px_rgba(0,0,0,0.06)] pb-[env(safe-area-inset-bottom,0px)]"
    >
      <div className={`grid ${gridColsClass} h-16 max-w-lg mx-auto px-1 items-center`}>
        {currentRole === 'consumer' ? (
          isFarmerOrConsumer ? (
            /* Logged in farmer or consumer account: Has Cesta, Reservas and Feirante tab */
            <>
              {/* Tab 1: Alimentos / Catálogo */}
              <button
                id="mobile-nav-catalog"
                onClick={() => scrollToSection('catalogo-section')}
                className={`flex flex-col items-center justify-center h-full py-1 text-center transition-colors cursor-pointer ${
                  !showMyReservations
                    ? 'text-emerald-800 font-bold'
                    : 'text-stone-500 hover:text-stone-900'
                }`}
              >
                <Apple className="w-5 h-5 mb-0.5" />
                <span className="text-[10px] leading-tight">Alimentos</span>
              </button>

              {/* Tab 2: Bancas */}
              <button
                id="mobile-nav-stalls"
                onClick={() => scrollToSection('bancas-section')}
                className="flex flex-col items-center justify-center h-full py-1 text-center text-stone-500 hover:text-stone-900 transition-colors cursor-pointer"
              >
                <Store className="w-5 h-5 mb-0.5 text-stone-600" />
                <span className="text-[10px] leading-tight">Bancas</span>
              </button>

              {/* Tab 3: Cesta de Pré-Reserva */}
              <button
                id="mobile-nav-cart"
                onClick={onOpenCart}
                className="flex flex-col items-center justify-center h-full py-1 text-center relative text-emerald-800 font-bold transition-colors cursor-pointer"
              >
                <div className="relative">
                  <div className="w-8 h-8 rounded-xl bg-emerald-700 text-white flex items-center justify-center shadow-xs">
                    <ShoppingBag className="w-4 h-4" />
                  </div>
                  {cartCount > 0 && (
                    <span
                      id="mobile-cart-badge"
                      className="absolute -top-1 -right-1.5 min-w-[18px] h-[18px] px-1 bg-amber-400 text-stone-950 text-[10px] font-black rounded-full flex items-center justify-center border-2 border-white shadow-2xs animate-pulse"
                    >
                      {cartCount}
                    </span>
                  )}
                </div>
                <span className="text-[10px] leading-tight text-emerald-900 mt-0.5">Cesta</span>
              </button>

              {/* Tab 4: Minhas Reservas */}
              <button
                id="mobile-nav-reservations"
                onClick={() => onToggleReservations(true)}
                className={`flex flex-col items-center justify-center h-full py-1 text-center relative transition-colors cursor-pointer ${
                  showMyReservations
                    ? 'text-emerald-800 font-bold'
                    : 'text-stone-500 hover:text-stone-900'
                }`}
              >
                <div className="relative">
                  <Layers className="w-5 h-5 mb-0.5" />
                  {reservationsCount > 0 && (
                    <span className="absolute -top-1 -right-2 w-4 h-4 bg-emerald-100 text-emerald-900 border border-emerald-300 text-[9px] font-extrabold rounded-full flex items-center justify-center">
                      {reservationsCount}
                    </span>
                  )}
                </div>
                <span className="text-[10px] leading-tight">Reservas</span>
              </button>

              {/* Tab 5: Alternar p/ Modo Feirante (Apenas para conta de feirante/consumidor) */}
              <button
                id="mobile-nav-switch-farmer"
                onClick={() => onRoleChange('farmer')}
                className="flex flex-col items-center justify-center h-full py-1 text-center text-stone-500 hover:text-emerald-800 transition-colors cursor-pointer"
                title="Acessar o Painel do Feirante"
              >
                <ArrowRightLeft className="w-5 h-5 mb-0.5 text-stone-600" />
                <span className="text-[10px] leading-tight">
                  {currentUser.role === 'farmer' ? 'Feirante' : 'Feirante'}
                </span>
              </button>
            </>
          ) : isAdmin ? (
            /* Admin Account: Shows Alimentos, Bancas and Admin Center (No Feirante tab) */
            <>
              {/* Tab 1: Alimentos / Catálogo */}
              <button
                id="mobile-nav-catalog"
                onClick={() => scrollToSection('catalogo-section')}
                className="flex flex-col items-center justify-center h-full py-1 text-center text-emerald-800 font-bold transition-colors cursor-pointer"
              >
                <Apple className="w-5 h-5 mb-0.5" />
                <span className="text-[10px] leading-tight">Alimentos</span>
              </button>

              {/* Tab 2: Bancas */}
              <button
                id="mobile-nav-stalls"
                onClick={() => scrollToSection('bancas-section')}
                className="flex flex-col items-center justify-center h-full py-1 text-center text-stone-500 hover:text-stone-900 transition-colors cursor-pointer"
              >
                <Store className="w-5 h-5 mb-0.5 text-stone-600" />
                <span className="text-[10px] leading-tight">Bancas</span>
              </button>

              {/* Tab 3: Admin Controle / Estatísticas */}
              <button
                id="mobile-nav-admin"
                onClick={() => onOpenAuthModal?.('stats')}
                className="flex flex-col items-center justify-center h-full py-1 text-center text-purple-800 font-bold transition-colors cursor-pointer"
                title="Painel de Controle e Estatísticas do Administrador"
              >
                <div className="w-7 h-7 rounded-lg bg-purple-100 border border-purple-300 text-purple-900 flex items-center justify-center mb-0.5">
                  <Activity className="w-4 h-4 text-purple-700" />
                </div>
                <span className="text-[10px] leading-tight font-extrabold text-purple-900">Admin</span>
              </button>
            </>
          ) : (
            /* Unauthenticated visitor: No Feirante tab and no Cesta/Reservas! Clean 3-tab bar */
            <>
              {/* Tab 1: Alimentos / Catálogo */}
              <button
                id="mobile-nav-catalog"
                onClick={() => scrollToSection('catalogo-section')}
                className="flex flex-col items-center justify-center h-full py-1 text-center text-emerald-800 font-bold transition-colors cursor-pointer"
              >
                <Apple className="w-5 h-5 mb-0.5" />
                <span className="text-[10px] leading-tight">Alimentos</span>
              </button>

              {/* Tab 2: Bancas */}
              <button
                id="mobile-nav-stalls"
                onClick={() => scrollToSection('bancas-section')}
                className="flex flex-col items-center justify-center h-full py-1 text-center text-stone-500 hover:text-stone-900 transition-colors cursor-pointer"
              >
                <Store className="w-5 h-5 mb-0.5 text-stone-600" />
                <span className="text-[10px] leading-tight">Bancas</span>
              </button>

              {/* Tab 3: Entrar / Cadastro */}
              <button
                id="mobile-nav-auth"
                onClick={() => onOpenAuthModal?.('login')}
                className="flex flex-col items-center justify-center h-full py-1 text-center text-stone-600 hover:text-emerald-800 transition-colors cursor-pointer"
              >
                <div className="w-7 h-7 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center mb-0.5">
                  <User className="w-4 h-4" />
                </div>
                <span className="text-[10px] leading-tight font-semibold text-emerald-900">Entrar</span>
              </button>
            </>
          )
        ) : (
          /* Farmer Navigation on Mobile */
          <>
            {/* Tab 1: Carga & Colheita */}
            <button
              id="mobile-nav-farmer-forecast"
              onClick={() => onFarmerTabChange('forecast')}
              className={`flex flex-col items-center justify-center h-full py-1 text-center transition-colors cursor-pointer ${
                farmerTab === 'forecast'
                  ? 'text-emerald-800 font-bold'
                  : 'text-stone-500 hover:text-stone-900'
              }`}
            >
              <Truck className="w-5 h-5 mb-0.5" />
              <span className="text-[10px] leading-tight">Carga</span>
            </button>

            {/* Tab 2: Entregas na Barraca */}
            <button
              id="mobile-nav-farmer-orders"
              onClick={() => onFarmerTabChange('orders')}
              className={`flex flex-col items-center justify-center h-full py-1 text-center relative transition-colors cursor-pointer ${
                farmerTab === 'orders'
                  ? 'text-emerald-800 font-bold'
                  : 'text-stone-500 hover:text-stone-900'
              }`}
            >
              <div className="relative">
                <PackageCheck className="w-5 h-5 mb-0.5" />
                {pendingOrdersCount > 0 && (
                  <span className="absolute -top-1 -right-2 px-1 min-w-[16px] h-4 bg-amber-400 text-stone-950 text-[9px] font-black rounded-full flex items-center justify-center">
                    {pendingOrdersCount}
                  </span>
                )}
              </div>
              <span className="text-[10px] leading-tight">Entregas</span>
            </button>

            {/* Tab 3: Gestão de Preços */}
            <button
              id="mobile-nav-farmer-products"
              onClick={() => onFarmerTabChange('products')}
              className={`flex flex-col items-center justify-center h-full py-1 text-center transition-colors cursor-pointer ${
                farmerTab === 'products'
                  ? 'text-emerald-800 font-bold'
                  : 'text-stone-500 hover:text-stone-900'
              }`}
            >
              <Tag className="w-5 h-5 mb-0.5" />
              <span className="text-[10px] leading-tight">Preços</span>
            </button>

            {/* Tab 4: Alternar p/ Modo Consumidor */}
            <button
              id="mobile-nav-switch-consumer"
              onClick={() => onRoleChange('consumer')}
              className="flex flex-col items-center justify-center h-full py-1 text-center text-stone-500 hover:text-emerald-800 transition-colors cursor-pointer"
              title="Mudar para visão do Consumidor"
            >
              <ArrowRightLeft className="w-5 h-5 mb-0.5 text-stone-600" />
              <span className="text-[10px] leading-tight">Consumidor</span>
            </button>
          </>
        )}
      </div>
    </nav>
  );
};
