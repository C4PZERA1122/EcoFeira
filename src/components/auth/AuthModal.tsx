import React, { useState, useEffect } from 'react';
import { AppUser, UserRole, LoginAuditEntry } from '../../types';
import {
  authDatabaseService,
  StoredUserRecord,
} from '../../services/authDatabaseService';
import { BRAZILIAN_STATES } from '../../data/brazilLocations';
import {
  X,
  User,
  Store,
  Lock,
  Mail,
  Phone,
  MapPin,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  Database,
  LogOut,
  ShieldCheck,
  ShieldAlert,
  Search,
  KeyRound,
  UserCheck,
  Trash2,
  RefreshCw,
  Sparkles,
  ArrowRight,
  Activity,
  TrendingUp,
  Navigation,
  Info,
  Clock,
  Laptop,
  Smartphone,
  PlusCircle,
} from 'lucide-react';
import { AdminAnalyticsControlTab } from '../admin/AdminAnalyticsControlTab';
import { geolocationService } from '../../services/geolocationService';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: AppUser | null;
  onUserChange?: (user: AppUser | null) => void;
  onSwitchRole?: (role: UserRole) => void;
  initialTab?: 'login' | 'register' | 'database' | 'stats' | 'profile';
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onUserChange,
  onSwitchRole,
  initialTab = 'login',
}) => {
  const [activeTab, setActiveTab] = useState<'login' | 'register' | 'forgot-password' | 'database' | 'stats' | 'profile'>(
    currentUser?.role === 'admin'
      ? (initialTab === 'profile' ? 'profile' : initialTab === 'database' ? 'database' : 'stats')
      : currentUser
      ? 'profile'
      : initialTab
  );

  // Global loading states
  const [isAuthLoading, setIsAuthLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  // Forgot password form state
  const [forgotStep, setForgotStep] = useState<'verify-email' | 'set-new-password'>('verify-email');
  const [forgotEmail, setForgotEmail] = useState('');
  const [newResetPassword, setNewResetPassword] = useState('');
  const [newResetPasswordConfirm, setNewResetPasswordConfirm] = useState('');
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [forgotSuccess, setForgotSuccess] = useState(false);
  const [forgotSuccessMessage, setForgotSuccessMessage] = useState('');
  const [forgotError, setForgotError] = useState<string | null>(null);

  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginSuccess, setLoginSuccess] = useState(false);

  // Register form state
  const [registerRole, setRegisterRole] = useState<UserRole>('consumer');
  const [registerName, setRegisterName] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPhone, setRegisterPhone] = useState('');
  const [registerState, setRegisterState] = useState('MT');
  const [registerCity, setRegisterCity] = useState('Cuiabá');
  const [registerStallName, setRegisterStallName] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [registerPasswordConfirm, setRegisterPasswordConfirm] = useState('');
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const [registerError, setRegisterError] = useState<string | null>(null);
  const [registerSuccess, setRegisterSuccess] = useState(false);
  const [isDetectingRegisterLocation, setIsDetectingRegisterLocation] = useState(false);

  const handleAutoDetectRegisterLocation = async () => {
    setIsDetectingRegisterLocation(true);
    try {
      const res = await geolocationService.detectAndMatchFair([]);
      if (res.success && res.uf) {
        setRegisterState(res.uf);
        const cities = getCityOptions(res.uf);
        if (res.city && cities.includes(res.city)) {
          setRegisterCity(res.city);
        } else {
          setRegisterCity(cities[0]);
        }
      }
    } catch {
      // Graceful fallback
    } finally {
      setIsDetectingRegisterLocation(false);
    }
  };

  // Profile edit state
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editCity, setEditCity] = useState('');
  const [editState, setEditState] = useState('MT');
  const [editRole, setEditRole] = useState<'consumer' | 'farmer'>('consumer');
  const [editStallName, setEditStallName] = useState('');
  const [isUpdatingRole, setIsUpdatingRole] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [profileSuccessMessage, setProfileSuccessMessage] = useState('Perfil atualizado com sucesso no banco de dados!');
  const [dbActionFeedback, setDbActionFeedback] = useState<string | null>(null);

  // Admin access & Database inspector state
  const [adminKey, setAdminKey] = useState('');
  const [adminError, setAdminError] = useState<string | null>(null);
  const [adminSuccess, setAdminSuccess] = useState(false);
  const [adminSearch, setAdminSearch] = useState('');
  const [adminRoleFilter, setAdminRoleFilter] = useState<'all' | 'consumer' | 'farmer' | 'admin'>('all');
  const [dbUsers, setDbUsers] = useState<StoredUserRecord[]>([]);
  const [loginLogs, setLoginLogs] = useState<LoginAuditEntry[]>([]);
  const [activeDbSubTab, setActiveDbSubTab] = useState<'users' | 'login_history'>('users');

  // Sync on modal open or user change
  useEffect(() => {
    if (isOpen) {
      setDbUsers(authDatabaseService.getAllDatabaseUsers());
      setLoginLogs(authDatabaseService.getLoginAuditLogs());
      setLoginError(null);
      setRegisterError(null);
      setAdminError(null);
      setForgotError(null);
      setForgotSuccess(false);
      setForgotStep('verify-email');
      setNewResetPassword('');
      setNewResetPasswordConfirm('');
      setLoginSuccess(false);
      setRegisterSuccess(false);
      setAdminSuccess(false);
      setAdminKey('');
      setDbActionFeedback(null);

      if (currentUser) {
        if (currentUser.role === 'admin') {
          setActiveTab(initialTab === 'profile' ? 'profile' : initialTab === 'stats' ? 'stats' : 'database');
        } else {
          setActiveTab('profile');
        }
        setEditName(currentUser.name);
        setEditPhone(currentUser.phone);
        setEditCity(currentUser.city || 'Cuiabá');
        setEditState(currentUser.state || 'MT');
        setEditRole(currentUser.role === 'farmer' ? 'farmer' : 'consumer');
        setEditStallName(currentUser.farmOrStallName || '');
      } else {
        setActiveTab(initialTab);
      }
    }
  }, [isOpen, currentUser, initialTab]);

  // Update DB list and login audit logs when auth changes
  useEffect(() => {
    const unsub = authDatabaseService.subscribe(() => {
      setDbUsers(authDatabaseService.getAllDatabaseUsers());
      setLoginLogs(authDatabaseService.getLoginAuditLogs());
    });
    return () => unsub();
  }, []);

  if (!isOpen) return null;

  // Calculate password strength
  const getPasswordStrength = (pwd: string) => {
    if (!pwd) return { score: 0, text: 'Digite sua senha', color: 'bg-stone-200' };
    if (pwd.length < 6) return { score: 1, text: 'Muito curta (mín. 6 caracteres)', color: 'bg-rose-500' };
    let score = 1;
    if (pwd.length >= 8) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd) || /[A-Z]/.test(pwd)) score++;

    if (score === 2) return { score: 2, text: 'Razoável', color: 'bg-amber-500' };
    if (score === 3) return { score: 3, text: 'Boa', color: 'bg-emerald-500' };
    return { score: 4, text: 'Excelente', color: 'bg-emerald-600' };
  };

  const strength = getPasswordStrength(registerPassword);

  // Handlers
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setIsAuthLoading(true);

    const res = await authDatabaseService.login(loginEmail, loginPassword);
    setIsAuthLoading(false);

    if (!res.success || !res.user) {
      setLoginError(res.error || 'Falha ao autenticar.');
      return;
    }

    setLoginSuccess(true);
    if (onUserChange) onUserChange(res.user);
    if (onSwitchRole) onSwitchRole(res.user.role === 'admin' ? 'consumer' : res.user.role);

    setTimeout(() => {
      setActiveTab('profile');
      setLoginSuccess(false);
      onClose();
    }, 700);
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegisterError(null);

    if (registerPassword !== registerPasswordConfirm) {
      setRegisterError('As senhas não coincidem. Digite novamente.');
      return;
    }

    setIsAuthLoading(true);
    const res = await authDatabaseService.register({
      name: registerName,
      email: registerEmail,
      password: registerPassword,
      role: registerRole,
      phone: registerPhone,
      state: registerState,
      city: registerCity,
      farmOrStallName: registerRole === 'farmer' ? registerStallName : undefined,
    });
    setIsAuthLoading(false);

    if (!res.success || !res.user) {
      setRegisterError(res.error || 'Erro ao realizar o cadastro.');
      return;
    }

    setRegisterSuccess(true);
    if (onUserChange) onUserChange(res.user);
    if (onSwitchRole) onSwitchRole(res.user.role === 'admin' ? 'consumer' : res.user.role);

    setTimeout(() => {
      setRegisterSuccess(false);
      setActiveTab('profile');
      onClose();
    }, 900);
  };

  const handleVerifyEmailForReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotError(null);
    setForgotSuccess(false);

    const emailTrimmed = forgotEmail.trim().toLowerCase();
    if (!emailTrimmed || !emailTrimmed.includes('@')) {
      setForgotError('Por favor, informe um endereço de e-mail válido.');
      return;
    }

    setIsAuthLoading(true);
    const { exists } = authDatabaseService.verifyEmailRegistered(emailTrimmed);
    if (!exists) {
      setForgotError('Não encontramos nenhuma conta cadastrada com este e-mail no sistema. Verifique a digitação ou crie sua conta na aba "Cadastrar".');
      setIsAuthLoading(false);
      return;
    }

    // Try official email reset in background
    await authDatabaseService.sendPasswordReset(emailTrimmed);
    setIsAuthLoading(false);

    // Advance to step 2 directly
    setForgotStep('set-new-password');
  };

  const handleSetNewPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotError(null);

    if (newResetPassword.length < 6) {
      setForgotError('A nova senha deve ter no mínimo 6 caracteres.');
      return;
    }

    if (newResetPassword !== newResetPasswordConfirm) {
      setForgotError('As senhas não coincidem. Digite a mesma senha nos dois campos.');
      return;
    }

    setIsAuthLoading(true);
    const res = await authDatabaseService.resetPassword(forgotEmail, newResetPassword);
    setIsAuthLoading(false);

    if (!res.success || !res.user) {
      setForgotError(res.error || 'Erro ao redefinir a senha no banco.');
      return;
    }

    setForgotSuccess(true);
    setForgotSuccessMessage('Sua senha foi redefinida com sucesso no banco de dados! Você já está autenticado.');
    if (onUserChange) onUserChange(res.user);
    if (onSwitchRole) onSwitchRole(res.user.role === 'admin' ? 'consumer' : res.user.role);

    setTimeout(() => {
      setForgotSuccess(false);
      setActiveTab('profile');
      onClose();
    }, 1200);
  };

  const handleGoogleSignIn = async () => {
    setLoginError(null);
    setRegisterError(null);
    setIsGoogleLoading(true);

    const res = await authDatabaseService.loginWithGoogle(
      activeTab === 'register' ? registerRole : 'consumer'
    );
    setIsGoogleLoading(false);

    if (res.success && res.user) {
      setLoginSuccess(true);
      if (onUserChange) onUserChange(res.user);
      if (onSwitchRole) onSwitchRole(res.user.role === 'admin' ? 'consumer' : res.user.role);
      setTimeout(() => {
        setLoginSuccess(false);
        onClose();
      }, 700);
    } else if (res.error) {
      if (activeTab === 'register') {
        setRegisterError(res.error);
      } else {
        setLoginError(res.error);
      }
    }
  };

  const handleProfileUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    const updates: Partial<Omit<AppUser, 'id' | 'email' | 'createdAt'>> = {
      name: editName.trim() || currentUser.name,
      phone: editPhone.trim() || currentUser.phone,
      city: editCity.trim() || currentUser.city,
      state: editState || currentUser.state,
    };

    if (currentUser.role !== 'admin') {
      updates.role = editRole;
      if (editRole === 'farmer') {
        updates.farmOrStallName =
          editStallName.trim() || currentUser.farmOrStallName || `Banca de ${(editName.trim() || currentUser.name).split(' ')[0]}`;
      }
    }

    const res = authDatabaseService.updateProfile(currentUser.id, updates);

    if (res.success && res.user) {
      setProfileSuccessMessage('Perfil atualizado com sucesso no banco de dados!');
      setProfileSuccess(true);
      if (onUserChange) onUserChange(res.user);
      if (onSwitchRole && res.user.role !== 'admin') onSwitchRole(res.user.role);
      setTimeout(() => setProfileSuccess(false), 2500);
    }
  };

  const handleDirectProfileRoleSwitch = async (targetRole: 'consumer' | 'farmer') => {
    if (!currentUser || currentUser.role === 'admin') return;
    setIsUpdatingRole(true);
    const res = await authDatabaseService.updateUserRole(
      currentUser.id,
      targetRole,
      targetRole === 'farmer' ? editStallName : undefined
    );
    setIsUpdatingRole(false);

    if (res.success && res.user) {
      setEditRole(res.user.role === 'farmer' ? 'farmer' : 'consumer');
      setEditStallName(res.user.farmOrStallName || '');
      setProfileSuccessMessage(
        targetRole === 'farmer'
          ? 'Conta alterada para Feirante / Produtor! Agora você pode gerenciar bancas e status das feiras.'
          : 'Conta alterada para Consumidor com sucesso!'
      );
      setProfileSuccess(true);
      if (onUserChange) onUserChange(res.user);
      if (onSwitchRole) onSwitchRole(targetRole);
      setTimeout(() => setProfileSuccess(false), 3000);
    }
  };

  const handleAdminChangeUserRole = async (userId: string, userName: string, newRole: 'consumer' | 'farmer') => {
    const res = await authDatabaseService.updateUserRole(userId, newRole);
    if (res.success) {
      setDbUsers(authDatabaseService.getAllDatabaseUsers());
      setDbActionFeedback(
        `Conta de "${userName}" alterada para ${newRole === 'farmer' ? 'Feirante / Produtor' : 'Consumidor'} no banco de dados.`
      );
      setTimeout(() => setDbActionFeedback(null), 3500);
    }
  };

  const handleLogout = () => {
    authDatabaseService.logout();
    if (onUserChange) onUserChange(null);
    setActiveTab('login');
  };

  const handleDeleteUserFromDb = (userId: string, userName: string) => {
    if (confirm(`Deseja excluir o usuário "${userName}" do banco de dados local?`)) {
      authDatabaseService.deleteUser(userId);
      setDbUsers(authDatabaseService.getAllDatabaseUsers());
    }
  };

  const handleResetDb = () => {
    if (confirm('Deseja restaurar as configurações padrão do administrador e limpar dados de auditoria?')) {
      authDatabaseService.resetDatabaseToDefault();
      setDbUsers(authDatabaseService.getAllDatabaseUsers());
      setLoginLogs(authDatabaseService.getLoginAuditLogs());
      if (onUserChange) onUserChange(null);
      setActiveTab('database');
    }
  };

  const handleClearLoginLogs = () => {
    if (confirm('Deseja limpar o histórico de auditoria de logins e acessos?')) {
      authDatabaseService.clearLoginAuditLogs();
      setLoginLogs([]);
    }
  };

  const handleAdminKeySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAdminError(null);
    const res = authDatabaseService.loginAdminWithKey(adminKey);
    if (!res.success || !res.user) {
      setAdminError(res.error || 'Chave de acesso de administrador inválida.');
      return;
    }
    setAdminSuccess(true);
    setAdminKey('');
    if (onUserChange) onUserChange(res.user);
    setTimeout(() => {
      setAdminSuccess(false);
      setActiveTab((prev) => (prev === 'database' ? 'database' : 'stats'));
    }, 400);
  };

  const handleQuickAdminLogin = () => {
    setAdminError(null);
    const res = authDatabaseService.loginAdminWithKey('admin123');
    if (res.success && res.user) {
      if (onUserChange) onUserChange(res.user);
      setActiveTab((prev) => (prev === 'database' ? 'database' : 'stats'));
    } else {
      setAdminError(res.error || 'Falha ao autenticar administrador.');
    }
  };

  const renderAdminGate = (featureTitle = 'Área Restrita do Administrador') => (
    <div className="py-6 px-2 sm:px-4 max-w-md mx-auto text-center space-y-5 animate-in fade-in duration-200">
      <div className="w-16 h-16 rounded-2xl bg-stone-900 text-purple-400 mx-auto flex items-center justify-center shadow-lg border border-purple-500/30">
        <ShieldAlert className="w-8 h-8 text-purple-400" />
      </div>

      <div>
        <h3 className="text-lg font-black text-stone-900 tracking-tight">
          {featureTitle}
        </h3>
        <p className="text-xs text-stone-500 mt-1.5 leading-relaxed">
          O painel de controle, auditoria de visitantes e banco de dados são restritos e confidenciais.
          Apenas administradores autorizados têm permissão para acessar essas ferramentas.
        </p>
      </div>

      {adminError && (
        <div className="flex items-center gap-2 p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs text-left">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
          <span>{adminError}</span>
        </div>
      )}

      {adminSuccess && (
        <div className="flex items-center gap-2 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold text-left">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>Autenticação de administrador confirmada! Carregando painel...</span>
        </div>
      )}

      <form onSubmit={handleAdminKeySubmit} className="space-y-3.5 text-left">
        <div>
          <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1 flex items-center gap-1.5">
            <KeyRound className="w-3.5 h-3.5 text-purple-600" />
            Chave Mestra ou Senha de Administrador
          </label>
          <input
            id="admin-key-input"
            type="password"
            required
            value={adminKey}
            onChange={(e) => setAdminKey(e.target.value)}
            placeholder="••••••••"
            className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-purple-600 text-sm bg-stone-50 font-mono"
          />
        </div>

        <button
          id="submit-admin-unlock-btn"
          type="submit"
          className="w-full py-2.5 bg-stone-900 hover:bg-black text-white rounded-xl font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer border border-stone-700"
        >
          <ShieldCheck className="w-4 h-4 text-purple-400" />
          <span>Desbloquear Acesso de Administrador</span>
        </button>
      </form>

      {/* Real administrator quick login */}
      <div className="p-3 bg-purple-50/70 border border-purple-200/80 rounded-xl text-left space-y-2">
        <div className="flex items-center gap-1.5 text-xs font-bold text-purple-950">
          <ShieldCheck className="w-3.5 h-3.5 text-purple-600" />
          <span>Credencial do Administrador:</span>
        </div>
        <div className="text-[11px] text-purple-800 font-mono">
          E-mail: <strong>bhlima8@gmail.com</strong> • Chave: <strong>admin123</strong>
        </div>
        <button
          id="quick-admin-login-btn"
          type="button"
          onClick={handleQuickAdminLogin}
          className="w-full py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-xs"
        >
          <span>Entrar como Administrador Autorizado</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="pt-2">
        <button
          type="button"
          onClick={() => {
            setAdminError(null);
            setActiveTab(currentUser ? 'profile' : 'login');
          }}
          className="text-xs text-stone-500 hover:text-stone-800 underline cursor-pointer"
        >
          Voltar para {currentUser ? 'Meu Perfil' : 'Login de Usuário'}
        </button>
      </div>
    </div>
  );

  // State cities helper (Várzea Grande if MT, or capital)
  const getCityOptions = (uf: string) => {
    const stateObj = BRAZILIAN_STATES.find((s) => s.uf === uf);
    const capital = stateObj ? stateObj.capital : 'Capital';
    if (uf === 'MT') {
      return ['Cuiabá', 'Várzea Grande'];
    }
    return [capital];
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative bg-white rounded-2xl max-w-xl w-full shadow-2xl border border-stone-200 overflow-hidden my-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        {/* Header */}
        <div
          className={`p-4 sm:p-5 text-white transition-colors ${
            currentUser?.role === 'admin'
              ? 'bg-gradient-to-r from-stone-900 via-purple-950 to-indigo-950'
              : 'bg-gradient-to-r from-emerald-800 via-emerald-700 to-teal-800'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 text-xl shadow-inner">
                {currentUser?.role === 'admin' ? '🛡️' : currentUser?.avatarEmoji || (activeTab === 'register' ? '✍️' : '🔐')}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg sm:text-xl font-black tracking-tight text-white">
                    {currentUser?.role === 'admin'
                      ? activeTab === 'stats'
                        ? 'Controle & Quem Entra no Site'
                        : activeTab === 'database'
                        ? 'Banco de Dados & Usuários'
                        : 'Perfil do Administrador'
                      : currentUser
                      ? 'Minha Conta EcoFeira'
                      : activeTab === 'database' || activeTab === 'stats'
                      ? 'Área Administrativa Restrita'
                      : 'Acesso & Cadastro'}
                  </h2>
                  {currentUser?.role === 'admin' ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-900/60 text-purple-200 border border-purple-400/40">
                      <ShieldCheck className="w-2.5 h-2.5 text-purple-300" />
                      Acesso Admin
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-950/40 text-emerald-200 border border-emerald-400/30">
                      🌱 EcoFeira MT
                    </span>
                  )}
                </div>
                <p className="text-xs text-white/80 mt-0.5">
                  {currentUser?.role === 'admin'
                    ? activeTab === 'stats'
                      ? 'Acompanhamento em tempo real de acessos, visitantes de MT e métricas do site'
                      : activeTab === 'database'
                      ? 'Acesso irrestrito ao banco de dados e auditoria de usuários'
                      : 'Gerenciamento da sua conta administrativa EcoFeira'
                    : currentUser
                    ? `Sessão ativa como ${currentUser.role === 'farmer' ? 'Feirante / Produtor' : 'Consumidor'}`
                    : activeTab === 'database' || activeTab === 'stats'
                    ? 'Acesso exclusivo para administradores com credencial autorizada'
                    : 'Conecte-se para reservar cestas e gerenciar sua banca'}
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              title="Fechar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Tabs - Database & Stats are ONLY rendered for authenticated admins */}
          <div className="flex gap-1.5 mt-4 p-1 bg-black/25 rounded-xl border border-white/15 overflow-x-auto">
            {currentUser?.role === 'admin' ? (
              <>
                <button
                  id="tab-btn-stats"
                  type="button"
                  onClick={() => setActiveTab('stats')}
                  className={`flex-1 min-w-[150px] py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    activeTab === 'stats'
                      ? 'bg-white text-purple-950 shadow-sm'
                      : 'text-white/80 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <Activity className="w-3.5 h-3.5 text-purple-600" />
                  <span>Controle & Estatísticas (Quem Entra)</span>
                </button>

                <button
                  id="tab-btn-database"
                  type="button"
                  onClick={() => setActiveTab('database')}
                  className={`flex-1 min-w-[120px] py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    activeTab === 'database'
                      ? 'bg-white text-purple-950 shadow-sm'
                      : 'text-white/80 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <Database className="w-3.5 h-3.5 text-purple-600" />
                  <span>Banco de Dados</span>
                </button>

                <button
                  id="tab-btn-profile"
                  type="button"
                  onClick={() => setActiveTab('profile')}
                  className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    activeTab === 'profile'
                      ? 'bg-white text-purple-950 shadow-sm'
                      : 'text-white/80 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <User className="w-3.5 h-3.5" />
                  <span>Perfil Admin</span>
                </button>
              </>
            ) : currentUser ? (
              <button
                id="tab-btn-profile"
                type="button"
                onClick={() => setActiveTab('profile')}
                className="flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer bg-white text-emerald-900 shadow-sm"
              >
                <User className="w-3.5 h-3.5" />
                <span>Meu Perfil ({currentUser.name.split(' ')[0]})</span>
              </button>
            ) : (
              <>
                <button
                  id="tab-btn-login"
                  type="button"
                  onClick={() => {
                    setActiveTab('login');
                    setLoginError(null);
                    setForgotError(null);
                  }}
                  className={`flex-1 min-w-[90px] py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    activeTab === 'login' || activeTab === 'forgot-password'
                      ? 'bg-white text-emerald-900 shadow-sm'
                      : 'text-emerald-100 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>{activeTab === 'forgot-password' ? 'Recuperar Senha' : 'Entrar'}</span>
                </button>

                <button
                  id="tab-btn-register"
                  type="button"
                  onClick={() => {
                    setActiveTab('register');
                    setRegisterError(null);
                  }}
                  className={`flex-1 min-w-[90px] py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    activeTab === 'register'
                      ? 'bg-white text-emerald-900 shadow-sm'
                      : 'text-emerald-100 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>Cadastrar</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 max-h-[75vh] overflow-y-auto">
          {/* TAB 1: LOGIN */}
          {activeTab === 'login' && !currentUser && (
            <div className="space-y-4">
              {loginError && (
                <div className="flex items-start gap-2 p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
                  <span>{loginError}</span>
                </div>
              )}

              {loginSuccess && (
                <div className="flex items-center gap-2 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                  <span>Login efetuado com sucesso! Redirecionando...</span>
                </div>
              )}

              {/* 1-Click Google Sign In */}
              <div>
                <button
                  id="google-signin-btn"
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={isGoogleLoading || isAuthLoading}
                  className="w-full py-2.5 px-4 bg-white hover:bg-stone-50 border border-stone-300 hover:border-emerald-500 text-stone-800 rounded-xl font-bold text-xs shadow-xs transition-all flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-50"
                  title="Entrar com sua conta oficial do Google sem precisar digitar senha"
                >
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                  <span>{isGoogleLoading ? 'Conectando ao Google...' : 'Entrar com a Conta Google (1 clique)'}</span>
                </button>

                <div className="relative flex items-center justify-center my-3.5">
                  <div className="border-t border-stone-200 w-full" />
                  <span className="bg-white px-2.5 text-[10px] uppercase font-bold text-stone-400 absolute">ou com e-mail e senha</span>
                </div>
              </div>

              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-stone-500" />
                    E-mail Cadastrado
                  </label>
                  <input
                    id="login-email-input"
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="seuemail@exemplo.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm bg-stone-50/50"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-stone-500" />
                      Senha
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setForgotEmail(loginEmail);
                        setForgotError(null);
                        setForgotSuccess(false);
                        setActiveTab('forgot-password');
                      }}
                      className="text-[11px] text-emerald-700 hover:text-emerald-800 font-semibold cursor-pointer hover:underline"
                    >
                      Esqueci minha senha
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      id="login-password-input"
                      type={showLoginPassword ? 'text' : 'password'}
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Sua senha secreta"
                      className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm bg-stone-50/50"
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword(!showLoginPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 cursor-pointer"
                    >
                      {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  id="submit-login-btn"
                  type="submit"
                  disabled={isAuthLoading}
                  className="w-full py-3 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isAuthLoading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Verificando credenciais...</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      <span>Acessar Minha Conta</span>
                    </>
                  )}
                </button>

                <div className="text-center pt-2 space-y-2">
                  <p className="text-xs text-stone-500">
                    Ainda não tem cadastro?{' '}
                    <button
                      type="button"
                      onClick={() => setActiveTab('register')}
                      className="text-emerald-700 font-bold hover:underline cursor-pointer"
                    >
                      Cadastre-se gratuitamente
                    </button>
                  </p>

                  <div className="pt-2 border-t border-stone-100">
                    <button
                      id="link-admin-restricted-area"
                      type="button"
                      onClick={() => {
                        setAdminError(null);
                        setActiveTab('database');
                      }}
                      className="inline-flex items-center gap-1.5 text-[11px] text-stone-400 hover:text-stone-700 transition-colors cursor-pointer"
                      title="Acesso restrito para administradores do sistema"
                    >
                      <Lock className="w-3 h-3 text-stone-400" />
                      <span>Acesso Restrito do Administrador</span>
                    </button>
                  </div>
                </div>
              </form>
            </div>
          )}

          {/* TAB: FORGOT PASSWORD (Recuperação de Senha Segura e Direta) */}
          {activeTab === 'forgot-password' && !currentUser && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="text-center space-y-2 pb-1">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 mx-auto flex items-center justify-center border border-emerald-200 shadow-xs">
                  <KeyRound className="w-6 h-6 text-emerald-600" />
                </div>
                <h3 className="text-base font-black text-stone-900 tracking-tight">
                  {forgotStep === 'verify-email' ? 'Recuperação de Senha' : 'Definir Nova Senha'}
                </h3>
                <p className="text-xs text-stone-500 max-w-sm mx-auto leading-relaxed">
                  {forgotStep === 'verify-email'
                    ? 'Informe seu e-mail cadastrado para verificar seus dados e redefinir sua senha imediatamente no sistema.'
                    : 'Cadastre sua nova senha de acesso para entrar na sua conta EcoFeira com total segurança.'}
                </p>
              </div>

              {forgotError && (
                <div className="flex items-start gap-2.5 p-3.5 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
                  <div>
                    <span className="font-bold block">Atenção</span>
                    <span>{forgotError}</span>
                  </div>
                </div>
              )}

              {forgotSuccess ? (
                <div className="p-4 bg-emerald-50 border border-emerald-300 rounded-xl space-y-3 animate-in fade-in">
                  <div className="flex items-start gap-2.5 text-emerald-950">
                    <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600 mt-0.5" />
                    <div className="space-y-1">
                      <span className="font-black text-sm block text-emerald-900">
                        Senha Alterada com Sucesso!
                      </span>
                      <p className="text-xs text-emerald-800 leading-relaxed">
                        {forgotSuccessMessage || `Sua nova senha foi atualizada no banco de dados para a conta ${forgotEmail}.`}
                      </p>
                      <p className="text-[11px] text-emerald-700 leading-relaxed pt-1">
                        Você já está autenticado e sendo redirecionado para seu painel.
                      </p>
                    </div>
                  </div>
                </div>
              ) : forgotStep === 'verify-email' ? (
                <form onSubmit={handleVerifyEmailForReset} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-stone-500" />
                      E-mail Cadastrado na Conta
                    </label>
                    <input
                      id="forgot-email-input"
                      type="email"
                      required
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      placeholder="seuemail@exemplo.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm bg-stone-50/50"
                    />
                  </div>

                  <button
                    id="submit-verify-email-btn"
                    type="submit"
                    disabled={isAuthLoading}
                    className="w-full py-3 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {isAuthLoading ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Verificando no banco de dados...</span>
                      </>
                    ) : (
                      <>
                        <span>Verificar Conta e Avançar</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>

                  <div className="text-center pt-2">
                    <button
                      type="button"
                      onClick={() => setActiveTab('login')}
                      className="text-xs text-stone-500 hover:text-stone-800 underline cursor-pointer"
                    >
                      Lembrou sua senha? Voltar ao Login
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleSetNewPassword} className="space-y-4">
                  <div className="p-3 bg-emerald-50/80 border border-emerald-200 rounded-xl flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 text-emerald-900 font-medium">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span className="truncate max-w-[200px]">{forgotEmail}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setForgotStep('verify-email');
                        setForgotError(null);
                      }}
                      className="text-[11px] font-bold text-emerald-700 hover:underline cursor-pointer"
                    >
                      Trocar e-mail
                    </button>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-stone-500" />
                      Nova Senha
                    </label>
                    <div className="relative">
                      <input
                        id="new-reset-password-input"
                        type={showResetPassword ? 'text' : 'password'}
                        required
                        value={newResetPassword}
                        onChange={(e) => setNewResetPassword(e.target.value)}
                        placeholder="Mínimo de 6 caracteres"
                        className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm bg-stone-50/50"
                      />
                      <button
                        type="button"
                        onClick={() => setShowResetPassword(!showResetPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 cursor-pointer"
                      >
                        {showResetPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-stone-500" />
                      Confirmar Nova Senha
                    </label>
                    <input
                      id="confirm-reset-password-input"
                      type={showResetPassword ? 'text' : 'password'}
                      required
                      value={newResetPasswordConfirm}
                      onChange={(e) => setNewResetPasswordConfirm(e.target.value)}
                      placeholder="Repita a nova senha exatamente"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm bg-stone-50/50"
                    />
                  </div>

                  <button
                    id="submit-new-password-btn"
                    type="submit"
                    disabled={isAuthLoading}
                    className="w-full py-3 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {isAuthLoading ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Atualizando no banco de dados...</span>
                      </>
                    ) : (
                      <>
                        <KeyRound className="w-4 h-4 text-emerald-200" />
                        <span>Salvar Nova Senha e Conectar</span>
                      </>
                    )}
                  </button>

                  <div className="text-center pt-1">
                    <button
                      type="button"
                      onClick={() => setActiveTab('login')}
                      className="text-xs text-stone-500 hover:text-stone-800 underline cursor-pointer"
                    >
                      Cancelar e voltar ao Login
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* TAB 2: REGISTER */}
          {activeTab === 'register' && !currentUser && (
            <div className="space-y-4">
              {registerError && (
                <div className="flex items-center gap-2 p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                  <span>{registerError}</span>
                </div>
              )}

              {registerSuccess && (
                <div className="flex items-center gap-2 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                  <span>Conta criada com sucesso e salva no banco de dados!</span>
                </div>
              )}

              <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
                {/* Role Choice */}
                <div>
                  <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
                    Como você utilizará a plataforma?
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setRegisterRole('consumer')}
                      className={`p-3 rounded-xl border text-left flex flex-col gap-1 transition-all cursor-pointer ${
                        registerRole === 'consumer'
                          ? 'border-emerald-600 bg-emerald-50/70 text-emerald-950 font-bold shadow-xs'
                          : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 text-xs">
                        <User className="w-4 h-4 text-emerald-700" />
                        <span>Sou Consumidor</span>
                      </div>
                      <span className="text-[10px] text-stone-500 font-normal">
                        Fazer reservas prévias de hortifrúti fresco nas feiras
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setRegisterRole('farmer')}
                      className={`p-3 rounded-xl border text-left flex flex-col gap-1 transition-all cursor-pointer ${
                        registerRole === 'farmer'
                          ? 'border-emerald-600 bg-emerald-50/70 text-emerald-950 font-bold shadow-xs'
                          : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 text-xs">
                        <Store className="w-4 h-4 text-emerald-700" />
                        <span>Sou Feirante / Produtor</span>
                      </div>
                      <span className="text-[10px] text-stone-500 font-normal">
                        Gerenciar minha banca, planejar colheita e pedidos
                      </span>
                    </button>
                  </div>
                </div>

                {/* Name */}
                <div>
                  <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                    Nome Completo {registerRole === 'farmer' ? 'do Responsável' : ''}
                  </label>
                  <input
                    id="register-name-input"
                    type="text"
                    required
                    value={registerName}
                    onChange={(e) => setRegisterName(e.target.value)}
                    placeholder="Ex: João da Silva"
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm bg-stone-50/50"
                  />
                </div>

                {/* Stall Name if Farmer */}
                {registerRole === 'farmer' && (
                  <div>
                    <label className="block text-xs font-bold text-emerald-900 uppercase tracking-wider mb-1 flex items-center gap-1">
                      <Store className="w-3.5 h-3.5 text-emerald-700" />
                      Nome da Banca ou Sítio / Chácara
                    </label>
                    <input
                      id="register-stall-input"
                      type="text"
                      required
                      value={registerStallName}
                      onChange={(e) => setRegisterStallName(e.target.value)}
                      placeholder="Ex: Sítio Bela Vista - Hortaliças Orgânicas"
                      className="w-full px-3.5 py-2 rounded-xl border border-emerald-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm bg-emerald-50/30"
                    />
                  </div>
                )}

                {/* Email and Phone */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                      E-mail
                    </label>
                    <input
                      id="register-email-input"
                      type="email"
                      required
                      value={registerEmail}
                      onChange={(e) => setRegisterEmail(e.target.value)}
                      placeholder="voce@email.com"
                      className="w-full px-3.5 py-2 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm bg-stone-50/50"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                      WhatsApp / Telefone
                    </label>
                    <input
                      id="register-phone-input"
                      type="tel"
                      required
                      value={registerPhone}
                      onChange={(e) => setRegisterPhone(e.target.value)}
                      placeholder="(65) 99999-0000"
                      className="w-full px-3.5 py-2 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm bg-stone-50/50"
                    />
                  </div>
                </div>

                {/* Location: State & City */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-stone-700 uppercase tracking-wider">
                      Sua Região / Localização
                    </span>
                    <button
                      type="button"
                      onClick={handleAutoDetectRegisterLocation}
                      disabled={isDetectingRegisterLocation}
                      className="text-[11px] font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 cursor-pointer disabled:opacity-50 transition-colors"
                      title="Usar GPS para definir estado e cidade automaticamente"
                    >
                      <Navigation className="w-3 h-3 text-emerald-600" />
                      <span>{isDetectingRegisterLocation ? 'Detectando GPS...' : 'Puxar meu GPS'}</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                        Estado (UF)
                      </label>
                    <select
                      id="register-state-select"
                      value={registerState}
                      onChange={(e) => {
                        const newUf = e.target.value;
                        setRegisterState(newUf);
                        const cities = getCityOptions(newUf);
                        setRegisterCity(cities[0]);
                      }}
                      className="w-full px-3.5 py-2 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm bg-stone-50/50 cursor-pointer"
                    >
                      {BRAZILIAN_STATES.map((st) => (
                        <option key={st.uf} value={st.uf}>
                          {st.name} ({st.uf})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                      Cidade
                    </label>
                    <select
                      id="register-city-select"
                      value={registerCity}
                      onChange={(e) => setRegisterCity(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm bg-stone-50/50 cursor-pointer"
                    >
                      {getCityOptions(registerState).map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

                {/* Passwords */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                      Senha (mín. 6 dígitos)
                    </label>
                    <div className="relative">
                      <input
                        id="register-password-input"
                        type={showRegisterPassword ? 'text' : 'password'}
                        required
                        value={registerPassword}
                        onChange={(e) => setRegisterPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full px-3.5 py-2 pr-10 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm bg-stone-50/50"
                      />
                      <button
                        type="button"
                        onClick={() => setShowRegisterPassword(!showRegisterPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 cursor-pointer"
                      >
                        {showRegisterPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                      Confirme a Senha
                    </label>
                    <input
                      id="register-password-confirm-input"
                      type={showRegisterPassword ? 'text' : 'password'}
                      required
                      value={registerPasswordConfirm}
                      onChange={(e) => setRegisterPasswordConfirm(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-3.5 py-2 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm bg-stone-50/50"
                    />
                  </div>
                </div>

                {/* Password strength bar */}
                {registerPassword && (
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] text-stone-500 font-medium">
                      <span>Força da senha:</span>
                      <span className="font-bold text-stone-700">{strength.text}</span>
                    </div>
                    <div className="h-1.5 w-full bg-stone-200 rounded-full overflow-hidden flex gap-0.5">
                      <div className={`h-full flex-1 ${strength.score >= 1 ? strength.color : 'bg-stone-200'}`} />
                      <div className={`h-full flex-1 ${strength.score >= 2 ? strength.color : 'bg-stone-200'}`} />
                      <div className={`h-full flex-1 ${strength.score >= 3 ? strength.color : 'bg-stone-200'}`} />
                      <div className={`h-full flex-1 ${strength.score >= 4 ? strength.color : 'bg-stone-200'}`} />
                    </div>
                  </div>
                )}

                <button
                  id="submit-register-btn"
                  type="submit"
                  disabled={isAuthLoading}
                  className="w-full py-3 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer mt-2 disabled:opacity-50"
                >
                  {isAuthLoading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Criando conta e enviando e-mail...</span>
                    </>
                  ) : (
                    <>
                      <Database className="w-4 h-4 text-emerald-200" />
                      <span>Criar Conta e Confirmar no Banco</span>
                    </>
                  )}
                </button>

                <div className="relative flex items-center justify-center my-3">
                  <div className="border-t border-stone-200 w-full" />
                  <span className="bg-white px-2.5 text-[10px] uppercase font-bold text-stone-400 absolute">ou cadastro rápido</span>
                </div>

                <button
                  id="google-register-btn"
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={isGoogleLoading || isAuthLoading}
                  className="w-full py-2.5 px-4 bg-white hover:bg-stone-50 border border-stone-300 hover:border-emerald-500 text-stone-800 rounded-xl font-bold text-xs shadow-xs transition-all flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-50"
                  title="Cadastrar instantaneamente com 1 clique usando a conta oficial do Google"
                >
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                  <span>{isGoogleLoading ? 'Conectando ao Google...' : 'Cadastrar com a Conta Google (1 clique)'}</span>
                </button>

                <p className="text-[11px] text-center text-stone-500">
                  Os dados são sincronizados no Firebase Firestore com e-mail real.
                </p>
              </form>
            </div>
          )}

          {/* TAB 3: USER PROFILE (when authenticated) */}
          {activeTab === 'profile' && currentUser && (
            <div className="space-y-5">
              {/* Profile Card */}
              <div className="p-4 rounded-xl bg-gradient-to-br from-stone-50 to-emerald-50/40 border border-emerald-100 flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-2xl bg-white border border-emerald-200 text-3xl flex items-center justify-center shadow-xs">
                    {currentUser.avatarEmoji || '🌱'}
                  </div>
                  <div>
                    <h3 className="font-black text-stone-900 text-base">{currentUser.name}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          currentUser.role === 'farmer'
                            ? 'bg-amber-100 text-amber-900 border border-amber-300'
                            : 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                        }`}
                      >
                        {currentUser.role === 'farmer' ? '👨‍🌾 Feirante / Produtor' : '🛒 Consumidor'}
                      </span>
                      <span className="text-xs text-stone-500">
                        {currentUser.city} - {currentUser.state}
                      </span>
                    </div>
                    {currentUser.farmOrStallName && (
                      <p className="text-xs text-emerald-800 font-semibold mt-1">
                        🌾 {currentUser.farmOrStallName}
                      </p>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white hover:bg-rose-50 hover:border-rose-300 text-stone-600 hover:text-rose-700 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                  title="Sair da Conta"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sair</span>
                </button>
              </div>

              {profileSuccess && (
                <div className="flex items-center gap-2 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                  <span>{profileSuccessMessage}</span>
                </div>
              )}

              {/* Account Role Switcher (Consumidor <-> Feirante) */}
              {currentUser.role !== 'admin' && (
                <div className="p-4 rounded-xl border border-stone-200 bg-stone-50/70 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h4 className="text-xs font-black text-stone-800 uppercase tracking-wider">
                        Tipo de Conta
                      </h4>
                      <p className="text-[11px] text-stone-500 mt-0.5">
                        Altere entre Consumidor e Feirante / Produtor quando precisar.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      id="profile-role-consumer-btn"
                      type="button"
                      disabled={isUpdatingRole}
                      onClick={() => handleDirectProfileRoleSwitch('consumer')}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2 ${
                        currentUser.role === 'consumer'
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-950 font-bold shadow-2xs'
                          : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
                      }`}
                    >
                      <User className="w-4 h-4 text-emerald-700 shrink-0" />
                      <span className="text-xs">Consumidor</span>
                    </button>

                    <button
                      id="profile-role-farmer-btn"
                      type="button"
                      disabled={isUpdatingRole}
                      onClick={() => handleDirectProfileRoleSwitch('farmer')}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2 ${
                        currentUser.role === 'farmer'
                          ? 'border-amber-600 bg-amber-50 text-amber-950 font-bold shadow-2xs'
                          : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
                      }`}
                    >
                      <Store className="w-4 h-4 text-amber-700 shrink-0" />
                      <span className="text-xs">Feirante / Produtor</span>
                    </button>
                  </div>

                  {(editRole === 'farmer' || currentUser.role === 'farmer') && (
                    <div>
                      <label className="block text-[11px] font-bold text-stone-600 mb-1">
                        Nome da Banca ou Sítio / Chácara
                      </label>
                      <input
                        id="profile-stall-name-input"
                        type="text"
                        value={editStallName}
                        onChange={(e) => setEditStallName(e.target.value)}
                        placeholder="Ex: Banca do Sítio Boa Esperança"
                        className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs bg-white"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Edit form */}
              <form onSubmit={handleProfileUpdate} className="space-y-3">
                <h4 className="text-xs font-black text-stone-800 uppercase tracking-wider">
                  Atualizar Informações de Contato
                </h4>

                <div>
                  <label className="block text-xs font-bold text-stone-600 mb-1">Nome</label>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm bg-stone-50/50"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-xs font-bold text-stone-600 mb-1">WhatsApp / Telefone</label>
                    <input
                      type="tel"
                      value={editPhone}
                      onChange={(e) => setEditPhone(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm bg-stone-50/50"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-600 mb-1">Cidade / Região</label>
                    <input
                      type="text"
                      value={editCity}
                      onChange={(e) => setEditCity(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm bg-stone-50/50"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <span className="text-[11px] text-stone-500">
                    E-mail:{' '}
                    <strong className="text-stone-700">{currentUser.email}</strong>
                  </span>

                  <button
                    type="submit"
                    className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer"
                  >
                    Salvar Alterações
                  </button>
                </div>
              </form>

              {/* Quick Persona Navigation */}
              <div className="pt-2 border-t border-stone-200">
                <div className="text-xs font-bold text-stone-700 mb-2">Alternar visualização rápida:</div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (onSwitchRole) onSwitchRole('consumer');
                      onClose();
                    }}
                    className="p-2.5 rounded-xl border border-stone-200 hover:border-emerald-500 bg-white hover:bg-emerald-50/40 text-left text-xs font-bold text-stone-800 flex items-center justify-between cursor-pointer"
                  >
                    <span>Ir para Catálogo de Feiras</span>
                    <ArrowRight className="w-3.5 h-3.5 text-emerald-600" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (onSwitchRole) onSwitchRole('farmer');
                      onClose();
                    }}
                    className="p-2.5 rounded-xl border border-stone-200 hover:border-emerald-500 bg-white hover:bg-emerald-50/40 text-left text-xs font-bold text-stone-800 flex items-center justify-between cursor-pointer"
                  >
                    <span>{currentUser.role === 'farmer' ? 'Ir para Painel do Feirante' : 'Ver Painel Feirante (Leitura)'}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-emerald-600" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: CONTROLE & ESTATÍSTICAS / QUEM ENTRA NO SITE (Protected: Admin Only) */}
          {activeTab === 'stats' && (
            currentUser?.role !== 'admin' ? (
              renderAdminGate('Acesso ao Controle, Estatísticas e Visitantes')
            ) : (
              <AdminAnalyticsControlTab />
            )
          )}

          {/* TAB 5: DATABASE & ADMIN CONSOLE (Protected: Accessible ONLY by Admin) */}
          {activeTab === 'database' && (
            currentUser?.role !== 'admin' ? (
              renderAdminGate('Área Restrita do Banco de Dados')
            ) : (
              /* ADMIN CONSOLE: Full database inspection and management */
              <div className="space-y-4 animate-in fade-in duration-200">
                {/* Admin Status Banner */}
                <div className="bg-gradient-to-r from-purple-900 to-indigo-950 text-white rounded-xl p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-sm border border-purple-800">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center text-lg border border-white/20">
                      🛡️
                    </div>
                    <div>
                      <h4 className="text-xs font-extrabold text-white flex items-center gap-1.5">
                        <span>Console de Administração do Banco de Dados</span>
                        <span className="px-1.5 py-0.2 rounded text-[9px] font-black uppercase bg-purple-400 text-purple-950">
                          Admin Ativo
                        </span>
                      </h4>
                      <p className="text-[11px] text-purple-200 mt-0.5">
                        Gerenciamento seguro dos dados persistentes em <code className="font-mono">ecofeira_db_users_v2</code>.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={handleResetDb}
                      className="px-2.5 py-1.5 rounded-lg border border-purple-400/30 bg-purple-800/60 hover:bg-purple-700 text-[11px] font-semibold text-white flex items-center gap-1 cursor-pointer transition-colors"
                      title="Restaurar registros padrão de seed"
                    >
                      <RefreshCw className="w-3 h-3 text-purple-300" />
                      <span>Resetar Banco</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="px-2.5 py-1.5 rounded-lg border border-white/20 bg-white/10 hover:bg-white/20 text-[11px] font-semibold text-white flex items-center gap-1 cursor-pointer transition-colors"
                      title="Sair do modo administrador"
                    >
                      <LogOut className="w-3 h-3 text-white/80" />
                      <span>Sair do Admin</span>
                    </button>
                  </div>
                </div>

                {/* Sub-tabs: Usuários Cadastrados vs Histórico de Logins */}
                <div className="grid grid-cols-2 p-1 bg-stone-100 rounded-xl border border-stone-200 text-xs font-bold gap-1">
                  <button
                    type="button"
                    onClick={() => setActiveDbSubTab('users')}
                    className={`py-2 px-3 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      activeDbSubTab === 'users'
                        ? 'bg-white text-purple-950 shadow-xs border border-stone-200/60'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    <User className="w-3.5 h-3.5 text-purple-700" />
                    <span>Usuários Cadastrados ({dbUsers.length})</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveDbSubTab('login_history')}
                    className={`py-2 px-3 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      activeDbSubTab === 'login_history'
                        ? 'bg-white text-purple-950 shadow-xs border border-stone-200/60'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5 text-purple-700" />
                    <span>Histórico de Logins & Acessos ({loginLogs.length})</span>
                  </button>
                </div>

                {/* Cloud Sync Active Banner */}
                <div className="p-3 bg-emerald-50/90 border border-emerald-300 rounded-xl text-xs space-y-1 text-emerald-950">
                  <div className="flex items-start gap-2.5">
                    <div className="w-5 h-5 rounded-md bg-emerald-700 text-white flex items-center justify-center text-[11px] shrink-0 mt-0.5">
                      ☁️
                    </div>
                    <div>
                      <span className="font-extrabold text-xs block text-emerald-900 flex items-center gap-1.5">
                        <span>Banco de Dados em Nuvem Ativo (Firebase Firestore - Plano Gratuito)</span>
                        <span className="px-1.5 py-0.2 rounded text-[9px] font-black uppercase bg-emerald-200 text-emerald-900">
                          Sincronização em Tempo Real
                        </span>
                      </span>
                      <p className="text-[11px] text-emerald-900 leading-relaxed mt-0.5">
                        Agora, qualquer cadastro ou login realizado em <strong>qualquer celular ou computador</strong> é enviado para o Firebase e sincronizado instantaneamente em tempo real nesta tela e em todos os dispositivos conectados.
                      </p>
                    </div>
                  </div>
                </div>



                {/* SUBTAB 1: USUÁRIOS CADASTRADOS */}
                {activeDbSubTab === 'users' && (
                  <div className="space-y-3">
                    {/* Filter and Search Bar */}
                    <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center justify-between">
                      {/* Search */}
                      <div className="relative flex-1">
                        <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                        <input
                          type="text"
                          value={adminSearch}
                          onChange={(e) => setAdminSearch(e.target.value)}
                          placeholder="Buscar por nome, e-mail, telefone..."
                          className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-stone-200 text-xs bg-stone-50 focus:outline-none focus:ring-2 focus:ring-purple-500"
                        />
                      </div>

                      {/* Filter chips */}
                      <div className="flex items-center gap-1 text-[11px] overflow-x-auto shrink-0">
                        <button
                          type="button"
                          onClick={() => setAdminRoleFilter('all')}
                          className={`px-2.5 py-1 rounded-lg font-bold transition-colors cursor-pointer ${
                            adminRoleFilter === 'all'
                              ? 'bg-purple-900 text-white'
                              : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                          }`}
                        >
                          Todos ({dbUsers.length})
                        </button>
                        <button
                          type="button"
                          onClick={() => setAdminRoleFilter('consumer')}
                          className={`px-2.5 py-1 rounded-lg font-bold transition-colors cursor-pointer ${
                            adminRoleFilter === 'consumer'
                              ? 'bg-emerald-700 text-white'
                              : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                          }`}
                        >
                          Consumidores ({dbUsers.filter((u) => u.role === 'consumer').length})
                        </button>
                        <button
                          type="button"
                          onClick={() => setAdminRoleFilter('farmer')}
                          className={`px-2.5 py-1 rounded-lg font-bold transition-colors cursor-pointer ${
                            adminRoleFilter === 'farmer'
                              ? 'bg-amber-600 text-white'
                              : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                          }`}
                        >
                          Feirantes ({dbUsers.filter((u) => u.role === 'farmer').length})
                        </button>
                        <button
                          type="button"
                          onClick={() => setAdminRoleFilter('admin')}
                          className={`px-2.5 py-1 rounded-lg font-bold transition-colors cursor-pointer ${
                            adminRoleFilter === 'admin'
                              ? 'bg-purple-700 text-white'
                              : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                          }`}
                        >
                          Admins ({dbUsers.filter((u) => u.role === 'admin').length})
                        </button>
                      </div>
                    </div>

                    {dbActionFeedback && (
                      <div className="flex items-center gap-2 p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl text-xs font-semibold">
                        <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                        <span>{dbActionFeedback}</span>
                      </div>
                    )}

                    {/* Database Records List */}
                    <div className="space-y-2">
                      {dbUsers
                        .filter((u) => {
                          if (adminRoleFilter !== 'all' && u.role !== adminRoleFilter) return false;
                          if (adminSearch.trim()) {
                            const q = adminSearch.toLowerCase();
                            return (
                              u.name.toLowerCase().includes(q) ||
                              u.email.toLowerCase().includes(q) ||
                              u.phone.toLowerCase().includes(q) ||
                              (u.city && u.city.toLowerCase().includes(q))
                            );
                          }
                          return true;
                        })
                        .map((user) => {
                          const isCurrent = currentUser?.id === user.id;

                          return (
                            <div
                              key={user.id}
                              className={`p-3 rounded-xl border transition-all ${
                                isCurrent
                                  ? 'border-purple-400 bg-purple-50/40 shadow-xs'
                                  : 'border-stone-200 bg-white hover:border-stone-300'
                              }`}
                            >
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                <div className="flex items-center gap-2.5">
                                  <span className="text-2xl">{user.avatarEmoji || (user.role === 'admin' ? '🛡️' : '👤')}</span>
                                  <div>
                                    <div className="flex items-center gap-2">
                                      <span className="text-xs font-bold text-stone-900">{user.name}</span>
                                      <span
                                        className={`px-1.5 py-0.2 rounded text-[9px] font-extrabold uppercase ${
                                          user.role === 'admin'
                                            ? 'bg-purple-100 text-purple-900 border border-purple-300'
                                            : user.role === 'farmer'
                                            ? 'bg-amber-100 text-amber-900'
                                            : 'bg-emerald-100 text-emerald-900'
                                        }`}
                                      >
                                        {user.role === 'admin' ? 'Admin' : user.role === 'farmer' ? 'Feirante' : 'Consumidor'}
                                      </span>
                                      {isCurrent && (
                                        <span className="px-1.5 py-0.2 rounded text-[9px] font-black bg-purple-700 text-white">
                                          Sessão Atual
                                        </span>
                                      )}
                                    </div>
                                    <div className="text-[11px] text-stone-500 flex flex-wrap items-center gap-x-3 gap-y-0.5 mt-0.5">
                                      <span>📧 {user.email}</span>
                                      <span>📞 {user.phone}</span>
                                      <span>📍 {user.city}/{user.state}</span>
                                      {user.farmOrStallName && (
                                        <span className="text-amber-800 font-medium">🌾 {user.farmOrStallName}</span>
                                      )}
                                    </div>
                                  </div>
                                </div>

                                {/* Actions */}
                                <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                                  {user.role !== 'admin' && (
                                    <>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleAdminChangeUserRole(
                                            user.id,
                                            user.name,
                                            user.role === 'farmer' ? 'consumer' : 'farmer'
                                          )
                                        }
                                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer flex items-center gap-1 ${
                                          user.role === 'consumer'
                                            ? 'bg-amber-50 hover:bg-amber-100 text-amber-900 border-amber-300'
                                            : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border-emerald-300'
                                        }`}
                                        title={
                                          user.role === 'consumer'
                                            ? 'Mudar esta conta para Feirante / Produtor'
                                            : 'Mudar esta conta para Consumidor'
                                        }
                                      >
                                        {user.role === 'consumer' ? (
                                          <>
                                            <Store className="w-3 h-3" />
                                            <span>Mudar p/ Feirante</span>
                                          </>
                                        ) : (
                                          <>
                                            <User className="w-3 h-3" />
                                            <span>Mudar p/ Consumidor</span>
                                          </>
                                        )}
                                      </button>

                                      <button
                                        type="button"
                                        onClick={() => handleDeleteUserFromDb(user.id, user.name)}
                                        className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                                        title="Excluir usuário do banco de dados"
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </button>
                                    </>
                                  )}
                                </div>
                              </div>

                              <div className="mt-2 pt-2 border-t border-stone-100 flex flex-wrap items-center justify-between text-[10px] text-stone-500 font-mono gap-1">
                                <span>ID: <strong className="text-stone-700">{user.id}</strong></span>
                                <span>Criado em: {new Date(user.createdAt).toLocaleDateString('pt-BR')}</span>
                                {user.lastLoginAt && (
                                  <span className="text-emerald-700 font-semibold">
                                    Último login: {new Date(user.lastLoginAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })} ({new Date(user.lastLoginAt).toLocaleDateString('pt-BR')})
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  </div>
                )}

                {/* SUBTAB 2: HISTÓRICO DE LOGINS & ACESSOS */}
                {activeDbSubTab === 'login_history' && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="text-xs font-bold text-stone-800 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-purple-700" />
                        <span>Registro de Auditoria de Logins e Sessões ({loginLogs.length}):</span>
                      </div>

                      {loginLogs.length > 0 && (
                        <button
                          type="button"
                          onClick={handleClearLoginLogs}
                          className="text-[11px] text-stone-500 hover:text-rose-700 flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Limpar Histórico</span>
                        </button>
                      )}
                    </div>

                    {loginLogs.length === 0 ? (
                      <div className="p-8 text-center text-stone-400 text-xs rounded-xl border border-dashed border-stone-300">
                        Nenhum registro de login no histórico recente.
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {loginLogs.map((log) => {
                          const isReg = log.action === 'register';
                          const isAdminLog = log.action === 'admin_login';

                          return (
                            <div
                              key={log.id}
                              className="p-3 rounded-xl border border-stone-200 bg-white hover:border-purple-300 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                            >
                              <div className="flex items-start sm:items-center gap-2.5 min-w-0">
                                <div
                                  className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                                    isReg
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : isAdminLog
                                      ? 'bg-purple-100 text-purple-800'
                                      : 'bg-blue-100 text-blue-800'
                                  }`}
                                >
                                  {isReg ? (
                                    <Sparkles className="w-4 h-4 text-emerald-700" />
                                  ) : isAdminLog ? (
                                    <ShieldCheck className="w-4 h-4 text-purple-700" />
                                  ) : (
                                    <KeyRound className="w-4 h-4 text-blue-700" />
                                  )}
                                </div>

                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="text-xs font-bold text-stone-900 truncate">
                                      {log.userName}
                                    </span>
                                    <span
                                      className={`px-1.5 py-0.2 rounded text-[9px] font-black uppercase ${
                                        isReg
                                          ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                                          : isAdminLog
                                          ? 'bg-purple-100 text-purple-900 border border-purple-300'
                                          : 'bg-blue-100 text-blue-900 border border-blue-200'
                                      }`}
                                    >
                                      {isReg ? 'Novo Cadastro' : isAdminLog ? 'Acesso Admin' : 'Login Efetuado'}
                                    </span>
                                    <span className="px-1.5 py-0.2 rounded text-[9px] font-semibold bg-stone-100 text-stone-600">
                                      {log.role === 'admin' ? 'Administrador' : log.role === 'farmer' ? 'Feirante' : 'Consumidor'}
                                    </span>
                                  </div>

                                  <div className="text-[11px] text-stone-500 flex flex-wrap items-center gap-x-3 gap-y-0.5 mt-0.5">
                                    <span>📧 {log.userEmail}</span>
                                    <span className="flex items-center gap-1">
                                      {log.deviceType === 'mobile' ? (
                                        <Smartphone className="w-3 h-3 text-stone-400" />
                                      ) : (
                                        <Laptop className="w-3 h-3 text-stone-400" />
                                      )}
                                      {log.browser}
                                    </span>
                                    {log.city && <span>📍 {log.city}/{log.state || 'MT'}</span>}
                                  </div>
                                </div>
                              </div>

                              <div className="text-right shrink-0 self-end sm:self-center">
                                <div className="text-xs font-bold text-stone-800">
                                  {new Date(log.timestamp).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                                </div>
                                <div className="text-[10px] text-stone-400">
                                  {new Date(log.timestamp).toLocaleDateString('pt-BR')}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
};
