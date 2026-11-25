import { AppUser, UserRole } from '../../types';
import { PWAInstallButton } from './PWAInstallButton';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import {
  ShoppingBag,
  Store,
  User,
  Wifi,
  WifiOff,
  Info,
  Layers,
  Database,
  Lock,
  Navigation,
} from 'lucide-react';

interface HeaderProps {
  currentRole: UserRole;
  onRoleChange: (role: UserRole) => void;
  cartCount: number;
  onOpenCart: () => void;
  onOpenProjectModal: () => void;
  onOpenMyReservations?: () => void;
  onOpenGpsModal?: () => void;
  reservationsCount: number;
  currentUser?: AppUser | null;
  onOpenAuthModal?: (tab?: 'login' | 'register' | 'database' | 'stats' | 'profile') => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentRole,
  onRoleChange,
  cartCount,
  onOpenCart,
  onOpenProjectModal,
  onOpenMyReservations,
  onOpenGpsModal,
  reservationsCount,
  currentUser,
  onOpenAuthModal,
}) => {
  const { isOnline, isSimulatedOffline, toggleSimulatedOffline } = useOnlineStatus();

  return (
    <header className="sticky top-0 z-40 bg-[#FBF9F5]/90 backdrop-blur-md border-b border-stone-200/80 shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Navbar Row */}
        <div className="flex items-center justify-between h-15 sm:h-17 gap-3">
          {/* Logo & Project Identity */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <div
              className="flex items-center gap-2.5 cursor-pointer select-none group"
              onClick={() => onRoleChange('consumer')}
            >
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#1E3A2B] text-amber-200 flex items-center justify-center font-bold text-lg shadow-xs shrink-0 group-hover:scale-105 transition-transform">
                🌱
              </div>
              <div className="min-w-0">
                <span className="font-serif font-bold text-stone-900 text-lg sm:text-xl tracking-tight block leading-tight">
                  EcoFeira
                </span>
                <span className="hidden sm:block text-[11px] text-stone-500 font-medium tracking-wide">
                  Colheita fresca & feira sem desperdício
                </span>
              </div>
            </div>
          </div>

          {/* Center: Persona Toggle (Desktop Only: hidden md:flex) - ONLY shown for farmer or consumer accounts */}
          {currentUser && (currentUser.role === 'farmer' || currentUser.role === 'consumer') && (
            <div className="hidden md:flex items-center bg-stone-100 p-1 rounded-xl border border-stone-200/80">
              <button
                id="role-switch-consumer"
                onClick={() => onRoleChange('consumer')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  currentRole === 'consumer'
                    ? 'bg-white text-emerald-900 shadow-xs border border-stone-200/60'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <User className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Sou Consumidor</span>
              </button>
              <button
                id="role-switch-farmer"
                onClick={() => onRoleChange('farmer')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  currentRole === 'farmer'
                    ? 'bg-white text-emerald-900 shadow-xs border border-stone-200/60'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <Store className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>{currentUser.role === 'farmer' ? 'Sou Feirante / Produtor' : 'Painel Feirante'}</span>
              </button>
            </div>
          )}

          {/* Right Action Tools: User Account & Cart */}
          <div className="flex items-center gap-2 shrink-0">

            {/* Login / Register / User Account Button */}
            {onOpenAuthModal && (
              currentUser ? (
                <button
                  id="open-auth-profile-btn"
                  onClick={() => onOpenAuthModal(currentUser.role === 'admin' ? 'stats' : 'profile')}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-bold transition-all shadow-2xs cursor-pointer ${
                    currentUser.role === 'admin'
                      ? 'border-purple-300 bg-purple-50/90 hover:bg-purple-100 text-purple-950'
                      : 'border-emerald-300 bg-emerald-50/90 hover:bg-emerald-100 text-emerald-950'
                  }`}
                  title={`Conectado como ${currentUser.name} (${
                    currentUser.role === 'admin' ? 'Administrador' : currentUser.role === 'farmer' ? 'Feirante' : 'Consumidor'
                  })`}
                >
                  <span className="text-sm shrink-0">{currentUser.avatarEmoji || (currentUser.role === 'admin' ? '🛡️' : '👤')}</span>
                  <span className="hidden sm:inline max-w-[90px] truncate">{currentUser.name.split(' ')[0]}</span>
                  <span
                    className={`hidden md:inline px-1 py-0.2 rounded text-[9px] font-extrabold uppercase ${
                      currentUser.role === 'admin'
                        ? 'bg-purple-200 text-purple-900 border border-purple-300'
                        : 'bg-emerald-200 text-emerald-900'
                    }`}
                  >
                    {currentUser.role === 'admin' ? 'Admin' : currentUser.role === 'farmer' ? 'Produtor' : 'Consumidor'}
                  </span>
                </button>
              ) : (
                <button
                  id="open-auth-login-btn"
                  onClick={() => onOpenAuthModal('login')}
                  className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-stone-700 hover:text-emerald-800 text-xs font-bold transition-all shadow-2xs cursor-pointer"
                  title="Acessar ou Criar Conta"
                >
                  <User className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="hidden sm:inline">Entrar / Cadastro</span>
                  <span className="sm:hidden text-[11px]">Entrar</span>
                </button>
              )
            )}

            {/* Consumer Reservations List trigger (Desktop) - Only when logged in */}
            {currentUser && currentRole === 'consumer' && onOpenMyReservations && reservationsCount > 0 && (
              <button
                id="my-reservations-button"
                onClick={onOpenMyReservations}
                className="hidden lg:flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-stone-200 text-stone-700 hover:bg-stone-50 text-xs font-medium cursor-pointer"
                title="Minhas Pré-reservas"
              >
                <Layers className="w-3.5 h-3.5 text-emerald-600" />
                <span>Minhas Reservas ({reservationsCount})</span>
              </button>
            )}

            {/* Shopping Cart Drawer Trigger (Consumer Mode) - Only when logged in */}
            {currentUser && currentRole === 'consumer' && (
              <button
                id="open-cart-drawer-btn"
                onClick={onOpenCart}
                className="relative flex items-center gap-1 bg-emerald-700 hover:bg-emerald-800 text-white px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl text-xs font-bold shadow-xs transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span className="hidden sm:inline">Cesta</span>
                {cartCount > 0 && (
                  <span
                    id="cart-badge-count"
                    className="ml-0.5 sm:ml-1 px-1.5 py-0.2 rounded-full bg-amber-400 text-stone-900 text-[10px] font-black"
                  >
                    {cartCount}
                  </span>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Mobile Persona Switcher Sub-bar (Mobile Only: md:hidden) - ONLY for farmer or consumer accounts */}
        {currentUser && (currentUser.role === 'farmer' || currentUser.role === 'consumer') && (
          <div className="md:hidden pb-2.5 pt-0.5">
            <div className="grid grid-cols-2 bg-stone-100 p-1 rounded-xl border border-stone-200/80 text-xs font-bold text-center gap-1">
              <button
                id="mobile-role-switch-consumer"
                onClick={() => onRoleChange('consumer')}
                className={`flex items-center justify-center gap-1.5 py-2 rounded-lg transition-all cursor-pointer ${
                  currentRole === 'consumer'
                    ? 'bg-white text-emerald-900 shadow-xs border border-stone-200/60 font-black'
                    : 'text-stone-500 hover:text-stone-800 font-semibold'
                }`}
              >
                <User className="w-3.5 h-3.5 text-emerald-600" />
                <span>Sou Consumidor</span>
              </button>

              <button
                id="mobile-role-switch-farmer"
                onClick={() => onRoleChange('farmer')}
                className={`flex items-center justify-center gap-1.5 py-2 rounded-lg transition-all cursor-pointer ${
                  currentRole === 'farmer'
                    ? 'bg-white text-emerald-900 shadow-xs border border-stone-200/60 font-black'
                    : 'text-stone-500 hover:text-stone-800 font-semibold'
                }`}
              >
                <Store className="w-3.5 h-3.5 text-emerald-600" />
                <span>{currentUser.role === 'farmer' ? 'Sou Feirante' : 'Painel Feirante'}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
