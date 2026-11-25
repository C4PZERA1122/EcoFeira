import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import {
  Download,
  Smartphone,
  Check,
  X,
  Share,
  Monitor,
  ExternalLink,
  Copy,
  Sparkles,
  Zap,
  WifiOff,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, isIframe, install } = usePWAInstall();
  const [showModal, setShowModal] = useState(false);
  const [activePlatform, setActivePlatform] = useState<'android' | 'ios' | 'desktop'>(
    isIOS ? 'ios' : 'android'
  );
  const [copiedLink, setCopiedLink] = useState(false);

  // Standalone public URL for the app (works directly outside of any iframe)
  const standaloneUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}`
      : '';

  // Prevent background scrolling and handle ESC key when modal is open
  useEffect(() => {
    if (!showModal) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowModal(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [showModal]);

  const handleCopyLink = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(standaloneUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const handleOpenStandalone = () => {
    window.open(standaloneUrl, '_blank', 'noopener,noreferrer');
  };

  const handleInstallClick = async () => {
    if (isInstallable) {
      const success = await install();
      if (!success) {
        setShowModal(true);
      }
    } else {
      setShowModal(true);
    }
  };

  // If already running in standalone mode (already installed as PWA)
  if (isInstalled) {
    return (
      <div
        id="pwa-installed-badge"
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-emerald-100 text-emerald-900 border border-emerald-300"
        title="EcoFeira instalado e ativo como aplicativo (PWA Standalone)"
      >
        <Check className="w-3.5 h-3.5 text-emerald-700" />
        <span className="hidden sm:inline">PWA Instalado</span>
        <span className="sm:hidden">PWA</span>
      </div>
    );
  }

  return (
    <>
      {/* Trigger Button in Header */}
      <button
        id="pwa-main-install-btn"
        type="button"
        onClick={handleInstallClick}
        className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50/90 hover:bg-emerald-100 text-emerald-950 px-2.5 sm:px-3 py-1.5 text-xs font-bold transition-all shadow-2xs cursor-pointer"
        title="Instalar EcoFeira no celular ou computador"
      >
        {isInstallable ? (
          <>
            <Download className="w-3.5 h-3.5 text-emerald-700 animate-bounce" />
            <span className="hidden sm:inline">Instalar App</span>
            <span className="sm:hidden text-[11px]">Instalar</span>
          </>
        ) : (
          <>
            <Smartphone className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
            <span className="hidden md:inline">Instalar App (PWA)</span>
            <span className="md:hidden text-[11px]">Instalar PWA</span>
          </>
        )}
      </button>

      {/* Responsive PWA Installation Guide Modal rendered via React Portal directly into document.body */}
      {showModal &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            id="pwa-install-modal-overlay"
            className="fixed inset-0 z-[9999] overflow-y-auto bg-stone-950/75 backdrop-blur-sm p-3 sm:p-6 flex items-center justify-center animate-in fade-in duration-150"
            onClick={() => setShowModal(false)}
          >
            <div
              className="relative w-full max-w-lg max-h-[90vh] flex flex-col rounded-2xl sm:rounded-3xl bg-white shadow-2xl border border-stone-200 overflow-hidden my-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header (Fixed at top) */}
              <div className="bg-gradient-to-r from-emerald-800 to-teal-800 p-4 sm:p-5 text-white shrink-0">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center text-xl border border-white/20 shrink-0 shadow-inner">
                    🌱
                  </div>
                  <div>
                    <h3 className="text-sm sm:text-base font-black leading-tight text-white">
                      Instalar EcoFeira como Aplicativo (PWA)
                    </h3>
                    <p className="text-[11px] text-emerald-100 mt-0.5">
                      Roda em tela cheia e funciona 100% offline
                    </p>
                  </div>
                </div>

                <button
                  id="close-pwa-modal-btn"
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="p-1.5 text-white/80 hover:text-white rounded-lg hover:bg-white/10 cursor-pointer"
                  title="Fechar"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Platform Selector Tabs */}
              <div className="grid grid-cols-3 gap-1.5 mt-3.5 p-1 bg-emerald-950/40 rounded-xl border border-emerald-600/40 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setActivePlatform('android')}
                  className={`py-1.5 rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer ${
                    activePlatform === 'android'
                      ? 'bg-white text-emerald-950 shadow-xs'
                      : 'text-emerald-100 hover:text-white'
                  }`}
                >
                  <span>🤖 Android</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActivePlatform('ios')}
                  className={`py-1.5 rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer ${
                    activePlatform === 'ios'
                      ? 'bg-white text-emerald-950 shadow-xs'
                      : 'text-emerald-100 hover:text-white'
                  }`}
                >
                  <span>🍏 iPhone / iPad</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActivePlatform('desktop')}
                  className={`py-1.5 rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer ${
                    activePlatform === 'desktop'
                      ? 'bg-white text-emerald-950 shadow-xs'
                      : 'text-emerald-100 hover:text-white'
                  }`}
                >
                  <span>💻 PC / Mac</span>
                </button>
              </div>
            </div>

            {/* Modal Body (Scrollable container so content is never clipped) */}
            <div className="p-4 sm:p-5 space-y-4 text-xs text-stone-700 overflow-y-auto flex-1 overscroll-contain">
              {/* Special Warning if inside AI Studio iframe preview */}
              {isIframe && (
                <div className="p-3 bg-amber-50 border border-amber-300 rounded-xl text-amber-950 space-y-2">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-extrabold text-xs block">
                        Por que não instala direto nesta janela de teste?
                      </span>
                      <p className="text-[11px] text-amber-900 leading-snug mt-0.5">
                        Os navegadores bloqueiam a instalação de PWAs quando a página está dentro do quadro (iframe) do editor. Para instalar, abra o link oficial diretamente em uma nova aba ou no seu celular:
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleOpenStandalone}
                    className="w-full py-2 bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-stone-950 font-black rounded-lg text-xs flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Abrir App em Nova Aba para Instalar</span>
                  </button>
                </div>
              )}

              {/* Native Install Prompt if available */}
              {isInstallable && (
                <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl space-y-2">
                  <span className="font-bold text-emerald-950 block text-xs">
                    Instalação rápida disponível no seu navegador:
                  </span>
                  <button
                    type="button"
                    onClick={install}
                    className="w-full py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-lg text-xs flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Confirmar Instalação Agora</span>
                  </button>
                </div>
              )}

              {/* Step-by-step instructions for Android */}
              {activePlatform === 'android' && (
                <div className="space-y-2.5">
                  <span className="font-bold text-stone-900 text-xs block">
                    Passo a passo no Android (Chrome):
                  </span>

                  <div className="flex items-start gap-3 p-3 rounded-xl bg-stone-50 border border-stone-200">
                    <span className="shrink-0 w-6 h-6 rounded-full bg-emerald-100 text-emerald-900 flex items-center justify-center font-black text-xs">
                      1
                    </span>
                    <div>
                      Abra o EcoFeira no <strong>Google Chrome</strong> do seu celular.
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 rounded-xl bg-stone-50 border border-stone-200">
                    <span className="shrink-0 w-6 h-6 rounded-full bg-emerald-100 text-emerald-900 flex items-center justify-center font-black text-xs">
                      2
                    </span>
                    <div>
                      Toque no menu de <strong>três pontinhos (⋮)</strong> no canto superior direito da tela.
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 rounded-xl bg-stone-50 border border-stone-200">
                    <span className="shrink-0 w-6 h-6 rounded-full bg-emerald-100 text-emerald-900 flex items-center justify-center font-black text-xs">
                      3
                    </span>
                    <div>
                      Toque em <strong>"Instalar aplicativo"</strong> ou <strong>"Adicionar à tela inicial"</strong>. Pronto! O app abrirá em tela cheia como se tivesse sido baixado da loja.
                    </div>
                  </div>
                </div>
              )}

              {/* Step-by-step instructions for iOS */}
              {activePlatform === 'ios' && (
                <div className="space-y-2.5">
                  <span className="font-bold text-stone-900 text-xs block">
                    Passo a passo no iPhone ou iPad (Safari):
                  </span>

                  <div className="flex items-start gap-3 p-3 rounded-xl bg-stone-50 border border-stone-200">
                    <span className="shrink-0 w-6 h-6 rounded-full bg-emerald-100 text-emerald-900 flex items-center justify-center font-black text-xs">
                      1
                    </span>
                    <div>
                      Abra o link do EcoFeira no navegador <strong>Safari</strong> da Apple.
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 rounded-xl bg-stone-50 border border-stone-200">
                    <span className="shrink-0 w-6 h-6 rounded-full bg-emerald-100 text-emerald-900 flex items-center justify-center font-black text-xs">
                      2
                    </span>
                    <div>
                      Toque no ícone de <strong>Compartilhar</strong> (quadrado com seta para cima <Share className="w-3.5 h-3.5 inline text-emerald-700 mx-0.5" />) na barra inferior do Safari.
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 rounded-xl bg-stone-50 border border-stone-200">
                    <span className="shrink-0 w-6 h-6 rounded-full bg-emerald-100 text-emerald-900 flex items-center justify-center font-black text-xs">
                      3
                    </span>
                    <div>
                      Role as opções e toque em <strong>"Adicionar à Tela de Início"</strong>, depois confirme em <strong>Adicionar</strong>.
                    </div>
                  </div>
                </div>
              )}

              {/* Step-by-step instructions for Desktop */}
              {activePlatform === 'desktop' && (
                <div className="space-y-2.5">
                  <span className="font-bold text-stone-900 text-xs block">
                    Passo a passo no Computador (Google Chrome ou Edge):
                  </span>

                  <div className="flex items-start gap-3 p-3 rounded-xl bg-stone-50 border border-stone-200">
                    <span className="shrink-0 w-6 h-6 rounded-full bg-emerald-100 text-emerald-900 flex items-center justify-center font-black text-xs">
                      1
                    </span>
                    <div className="space-y-1.5 flex-1">
                      <div>
                        Abra o EcoFeira em uma aba normal do navegador (fora do quadro de testes):
                      </div>
                      <button
                        type="button"
                        onClick={handleOpenStandalone}
                        className="w-full py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-lg text-xs flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Abrir EcoFeira em Nova Aba para Instalar</span>
                      </button>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 rounded-xl bg-stone-50 border border-stone-200">
                    <span className="shrink-0 w-6 h-6 rounded-full bg-emerald-100 text-emerald-900 flex items-center justify-center font-black text-xs">
                      2
                    </span>
                    <div>
                      Na nova aba, clique no ícone de <strong>instalar aplicativo</strong> (<Download className="w-3.5 h-3.5 inline text-emerald-700 mx-0.5" /> ou computador com seta) localizado no lado direito da <strong>barra de endereço (onde fica a URL do site)</strong>.
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 rounded-xl bg-stone-50 border border-stone-200">
                    <span className="shrink-0 w-6 h-6 rounded-full bg-emerald-100 text-emerald-900 flex items-center justify-center font-black text-xs">
                      3
                    </span>
                    <div>
                      <em>Opção alternativa:</em> Clique nos <strong>três pontinhos (⋮)</strong> no canto superior direito do Chrome &rarr; <strong>Salvar e Compartilhar</strong> &rarr; <strong>Instalar EcoFeira como aplicativo</strong>.
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 rounded-xl bg-stone-50 border border-stone-200">
                    <span className="shrink-0 w-6 h-6 rounded-full bg-emerald-100 text-emerald-900 flex items-center justify-center font-black text-xs">
                      4
                    </span>
                    <div>
                      Clique em <strong>"Instalar"</strong>. Um atalho é criado na sua área de trabalho e o app passa a funcionar em janela própria e offline!
                    </div>
                  </div>
                </div>
              )}

              {/* Direct Standalone Link with copy button */}
              <div className="p-3 bg-stone-50 border border-stone-200 rounded-xl space-y-2">
                <span className="font-bold text-stone-900 block text-xs">
                  Link oficial para abrir ou mandar para o WhatsApp:
                </span>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={standaloneUrl}
                    className="flex-1 px-2.5 py-1.5 bg-white border border-stone-300 rounded-lg text-[11px] font-mono text-stone-700 truncate select-all"
                  />
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs flex items-center gap-1 shrink-0 cursor-pointer shadow-xs transition-colors"
                  >
                    {copiedLink ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-white" />
                        <span>Copiado!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copiar</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Offline & Performance Feature Highlights */}
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div className="flex items-center gap-1.5 text-stone-600 bg-emerald-50/60 p-2 rounded-lg border border-emerald-200/80">
                  <Zap className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  <span>Abre sem travar</span>
                </div>
                <div className="flex items-center gap-1.5 text-stone-600 bg-emerald-50/60 p-2 rounded-lg border border-emerald-200/80">
                  <WifiOff className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Funciona Offline</span>
                </div>
              </div>
            </div>

            {/* Modal Footer (Fixed at bottom so close button is always visible) */}
            <div className="p-3 bg-stone-50 border-t border-stone-200 flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleOpenStandalone}
                className="flex-1 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Abrir em Nova Aba</span>
              </button>

              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="px-4 py-2 bg-stone-200 hover:bg-stone-300 text-stone-800 rounded-xl text-xs font-bold transition cursor-pointer"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
};
