
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  UserCircle, 
  Heart, 
  ShoppingCart, 
  Package, 
  LogOut, 
  ChevronDown,
  User as UserIcon,
  Menu,
  X,
  ShieldCheck
} from 'lucide-react';
import { User } from "firebase/auth";
import { db } from '../firebase';
import { doc, getDoc } from "firebase/firestore";

interface NavbarProps {
  onSearch: (term: string) => void;
  onViewChange: (view: any) => void;
  onGoHome: () => void;
  onLogoClick?: () => void;
  cartCount: number;
  favoritesCount: number;
  user: User | null;
  onLogout: () => void;
  profileVersion: number;
  masterEmail: string;
  logoUrl?: string;
  logoSize?: number;
  navbarColor?: string;
  storeName?: string;
  useExternalButton?: boolean;
  onToggleExternalButton?: (value: boolean) => void;
  onMenuToggle?: (isOpen: boolean) => void;
  suggestions?: string[];
  isOffset?: boolean;
}

const Navbar: React.FC<NavbarProps> = ({ 
  onSearch, 
  onViewChange,
  onGoHome,
  onLogoClick,
  cartCount, 
  favoritesCount, 
  user, 
  onLogout,
  profileVersion,
  masterEmail,
  logoUrl,
  logoSize = 64,
  navbarColor,
  storeName,
  useExternalButton,
  onToggleExternalButton,
  onMenuToggle,
  suggestions = [],
  isOffset = false
}) => {
  const [inputValue, setInputValue] = useState('');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [filteredSuggestions, setFilteredSuggestions] = useState<string[]>([]);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (inputValue.trim().length > 1) {
      const normalize = (str: string) => str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
      const inputNormalized = normalize(inputValue);
      
      const filtered = suggestions
        .filter(s => normalize(s).includes(inputNormalized))
        .slice(0, 8);
      setFilteredSuggestions(filtered);
      setShowSuggestions(filtered.length > 0);
    } else {
      setShowSuggestions(false);
    }
  }, [inputValue, suggestions]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (suggestionsRef.current && !suggestionsRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    onMenuToggle?.(isMenuOpen);
  }, [isMenuOpen, onMenuToggle]);
  const [localUserData, setLocalUserData] = useState<{ name: string | null, photo: string | null }>({ name: null, photo: null });
  const menuRef = useRef<HTMLDivElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const [showTopNav, setShowTopNav] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

  const getContrastColor = (hexColor: string) => {
    if (!hexColor) return '#000000';
    const hex = hexColor.replace('#', '');
    const r = parseInt(hex.substr(0, 2), 16) || 255;
    const g = parseInt(hex.substr(2, 2), 16) || 255;
    const b = parseInt(hex.substr(4, 2), 16) || 255;
    const yiq = ((r * 299) + (g * 587) + (b * 114)) / 1000;
    return yiq >= 128 ? '#000000' : '#ffffff';
  };

  const contentColor = getContrastColor(navbarColor || '#ffffff');

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      
      if (currentScrollY < lastScrollY) {
        // Scrolling up
        setShowTopNav(true);
      } else if (currentScrollY > 50 && currentScrollY > lastScrollY) {
        // Scrolling down
        setShowTopNav(false);
      }
      
      setLastScrollY(currentScrollY);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(inputValue);
    // Force a reload with the search term in the URL as requested
    const url = new URL(window.location.href);
    if (inputValue) {
      url.searchParams.set('q', inputValue);
    } else {
      url.searchParams.delete('q');
    }
    // We set href which causes a reload but stays on the same page structure because of URL params
    window.location.href = url.toString();
  };

  useEffect(() => {
    if (user) {
      const fetchProfile = async () => {
        try {
          const userDoc = await getDoc(doc(db, "users", user.uid));
          if (userDoc.exists()) {
            const data = userDoc.data();
            setLocalUserData({ name: data.displayName, photo: data.photoURL });
          } else {
            const saved = localStorage.getItem(`ahama_profile_${user.uid}`);
            if (saved) {
              const parsed = JSON.parse(saved);
              setLocalUserData({ name: parsed.displayName, photo: parsed.photoURL });
            } else {
              setLocalUserData({ name: user.displayName, photo: user.photoURL });
            }
          }
        } catch (err) {
          console.error("Erro ao buscar perfil no Navbar:", err);
        }
      };
      fetchProfile();
    } else {
      setLocalUserData({ name: null, photo: null });
    }
  }, [user, profileVersion]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        menuRef.current && !menuRef.current.contains(event.target as Node) &&
        (!mobileMenuRef.current || !mobileMenuRef.current.contains(event.target as Node))
      ) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getInitials = (name: string | null) => {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
  };

  const menuItems = [
    { label: 'Meu Perfil', icon: <UserIcon className="w-4 h-4" />, action: () => onViewChange('profile') },
    ...(user?.email?.toLowerCase() === masterEmail.toLowerCase() ? [{ label: 'Terminal Master', icon: <ShieldCheck className="w-4 h-4 text-red-600" />, action: () => window.open('?view=terminal', '_blank') }] : []),
    ...(user?.email?.toLowerCase() === masterEmail.toLowerCase() ? [{ 
      label: 'Botão Externo (Master)', 
      icon: <ShieldCheck className={`w-4 h-4 ${useExternalButton ? 'text-green-600' : 'text-gray-400'}`} />, 
      action: () => onToggleExternalButton?.(!useExternalButton),
      isToggle: true,
      checked: useExternalButton
    }] : []),
    ...(!useExternalButton ? [{ label: 'Meus Pedidos', icon: <Package className="w-4 h-4" />, action: () => onViewChange('orders') }] : []),
  ];

  const displayName = localUserData.name || user?.displayName || 'Visitante';
  const displayPhoto = localUserData.photo || user?.photoURL;

  return (
    <div className={`fixed ${isOffset ? 'top-8' : 'top-0'} left-0 right-0 z-50 w-full transition-all duration-300`}>
      <nav className="hidden md:block w-full border-b border-gray-200 shadow-sm" style={{ backgroundColor: navbarColor || '#ffffff' }}>
        <div className="container mx-auto px-4 lg:px-8">
          {/* Top Row: Logo and Icons */}
          <div className={`hidden md:block transition-all duration-300 overflow-hidden md:overflow-visible`}>
            <div className="min-h-[64px] md:min-h-[80px] py-2 flex items-center justify-between gap-4">
            <div 
              onClick={onLogoClick || onGoHome}
            className="flex items-center shrink-0 cursor-pointer gap-3"
          >
            {logoUrl && (
              <img 
                src={logoUrl} 
                alt="Logo" 
                style={{ height: `${logoSize}px` }} 
                className="object-contain select-none pointer-events-none" 
                draggable="false"
                onContextMenu={(e) => e.preventDefault()}
              />
            )}
            <span className="font-black tracking-tighter text-xl sm:text-2xl md:text-4xl uppercase" style={{ color: contentColor }}>
              {storeName && storeName !== 'LOGOTIPO' ? storeName : ''}
            </span>
          </div>

          {/* Desktop Search */}
          <form onSubmit={handleSubmit} className="hidden md:flex flex-grow max-w-[480px] items-center mx-8 relative" ref={suggestionsRef}>
            <div className="relative w-full flex items-center bg-gray-100 rounded-lg pl-5 pr-1 border border-gray-200">
              <input
                type="text"
                placeholder="O que você está procurando?"
                value={inputValue}
                onFocus={() => inputValue.trim().length > 1 && setShowSuggestions(true)}
                onChange={(e) => setInputValue(e.target.value)}
                className="flex-grow py-2.5 text-black bg-transparent outline-none text-sm font-medium placeholder:text-gray-400 placeholder:font-normal focus:ring-0"
              />
              <button type="submit" className="bg-black text-white p-2.5 rounded-lg border-[3px] border-zinc-800/50 transition-all shrink-0 active:scale-95">
                <Search className="w-4 h-4" />
              </button>
            </div>

            {/* Suggestions Dropdown Desktop */}
            <AnimatePresence>
              {showSuggestions && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 shadow-xl rounded-sm overflow-hidden z-[100]"
                >
                  {filteredSuggestions.map((suggestion, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => {
                        setInputValue(suggestion);
                        setShowSuggestions(false);
                        onSearch(suggestion);
                        const url = new URL(window.location.href);
                        url.searchParams.set('q', suggestion);
                        window.location.href = url.toString();
                      }}
                      className="w-full text-left px-5 py-3 text-sm hover:bg-gray-50 flex items-center gap-3 transition-colors border-b border-gray-50 last:border-0"
                    >
                      <Search className="w-3.5 h-3.5 text-gray-400" />
                      <span className="text-gray-700 font-medium">{suggestion}</span>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </form>

          {/* Icons */}
          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <div className="hidden md:flex items-center h-full" style={{ color: contentColor }}>
              <button 
                onClick={() => onViewChange('cart')} 
                className="relative px-3 py-2 flex items-center justify-center transition-all hover:bg-black/5 active:scale-95 group"
              >
                <ShoppingCart className="w-6 h-6 stroke-[1.5]" />
                {cartCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-black text-white text-[10px] font-black min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-sm shadow-sm border border-white/20 z-10">
                    {cartCount}
                  </span>
                )}
              </button>
              <div className="w-[1px] h-6 bg-current opacity-20 mx-1"></div>
              <button 
                onClick={() => onViewChange('favorites')} 
                className="relative px-3 py-2 flex items-center justify-center transition-all hover:bg-black/5 active:scale-95 group"
                title="Favoritos"
              >
                <Heart className={`w-6 h-6 stroke-[1.5] transition-colors ${favoritesCount > 0 ? 'fill-red-600 text-red-600' : ''}`} />
                {favoritesCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-red-600 text-white text-[10px] font-black min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-sm shadow-sm z-10">
                    {favoritesCount}
                  </span>
                )}
              </button>
              <div className="w-[1px] h-6 bg-current opacity-20 mx-1"></div>
            </div>

            {!user ? (
              <button 
                onClick={() => onViewChange('customer-login')}
                className="hidden md:flex items-center gap-2 text-[13px] font-light transition-opacity hover:opacity-80"
                style={{ color: contentColor }}
              >
                Entrar / Cadastrar
              </button>
            ) : (
              <div className="relative" ref={menuRef}>
                <button 
                  onClick={() => setIsMenuOpen(!isMenuOpen)}
                  className={`hidden md:flex items-center gap-1 md:gap-2 p-1 hover:bg-white/90 transition-colors rounded-full md:rounded-full ${isMenuOpen ? 'bg-white/90' : ''}`}
                >
                  <div className="hidden md:flex w-10 h-10 md:w-14 md:h-14 rounded-full overflow-hidden border-2 border-gray-200 bg-white items-center justify-center shrink-0 shadow-sm">
                    {displayPhoto ? (
                      <img src={displayPhoto} alt="Perfil" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-[10px] md:text-xs font-black text-gray-600">{getInitials(displayName)}</span>
                    )}
                  </div>
                  <ChevronDown className={`hidden md:block w-3 h-3 md:w-4 md:h-4 transition-transform duration-200 ${isMenuOpen ? 'rotate-180' : ''}`} style={{ color: contentColor }} />
                </button>

                {/* Desktop Dropdown */}
                <AnimatePresence>
                  {isMenuOpen && (
                    <motion.div 
                      key="desktop-user-menu"
                      initial={{ x: 40, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      exit={{ x: 40, opacity: 0 }}
                      transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
                      className="hidden md:block absolute right-0 mt-4 w-80 bg-white border border-gray-100 rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.1)] overflow-hidden z-[60] origin-top-right"
                    >
                      <div className="px-6 py-8 border-b border-gray-50 bg-gradient-to-b from-gray-50/80 to-white">
                        <div className="flex items-center gap-4">
                          <div className="w-16 h-16 rounded-full overflow-hidden border-4 border-white bg-white flex items-center justify-center shrink-0 shadow-lg ring-1 ring-gray-100">
                            {displayPhoto ? (
                              <img src={displayPhoto} alt="Perfil" className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full bg-black flex items-center justify-center">
                                <span className="text-sm font-bold text-white">{getInitials(displayName)}</span>
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.1em] mb-0.5">Olá, bem-vindo</p>
                            <p className="text-base font-bold text-gray-900 truncate tracking-tight">{displayName}</p>
                            <p className="text-[11px] font-medium text-gray-400 truncate opacity-80">{user.email}</p>
                          </div>
                        </div>
                      </div>
                      
                      <div className="py-3 px-2">
                        {menuItems.map((item: any, index: number) => (
                          <React.Fragment key={index}>
                            {item.divider && <div className="h-px bg-gray-50 my-2 mx-4" />}
                            <button
                              onClick={() => { 
                                item.action(); 
                                if (!item.isToggle) setIsMenuOpen(false); 
                              }}
                              className="w-full flex items-center justify-between px-4 py-2.5 rounded-lg text-sm transition-all hover:bg-gray-50 group mb-0.5"
                            >
                              <div className="flex items-center gap-3.5">
                                <span className={`w-8 h-8 flex items-center justify-center rounded-lg transition-all ${item.isToggle ? 'bg-gray-100 text-gray-400 group-hover:bg-gray-200' : 'bg-gray-50 text-gray-400 group-hover:bg-black group-hover:text-white'}`}>
                                  {React.cloneElement(item.icon as React.ReactElement, { className: "w-4 h-4" })}
                                </span>
                                <span className={`font-semibold transition-colors ${item.isToggle ? 'text-gray-500 group-hover:text-black' : 'text-gray-600 group-hover:text-black'}`}>
                                  {item.label}
                                </span>
                              </div>
                              {item.isToggle ? (
                                <div className={`w-10 h-5 rounded-full p-1 transition-all duration-300 ${item.checked ? 'bg-green-500 shadow-inner' : 'bg-gray-200'}`}>
                                  <div className={`bg-white w-3 h-3 rounded-full shadow-md transition-transform duration-300 ${item.checked ? 'translate-x-5 scale-110' : 'translate-x-0'}`} />
                                </div>
                              ) : (
                                item.badge !== undefined && item.badge > 0 && (
                                  <span className="text-[10px] font-bold bg-yellow-400 text-black px-2 py-0.5 rounded-full">
                                    {item.badge}
                                  </span>
                                )
                              )}
                            </button>
                          </React.Fragment>
                        ))}
                      </div>

                      <div className="p-3 mt-1">
                        <button 
                          onClick={() => { onLogout(); setIsMenuOpen(false); }}
                          className="w-full py-3.5 flex items-center justify-center gap-2 font-bold text-[11px] uppercase tracking-wider text-red-500 hover:bg-red-50 transition-all rounded-lg border border-transparent hover:border-red-100"
                        >
                          <LogOut className="w-4 h-4" /> Sair da Conta
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>
          </div>
        </div>
        </div>
      </nav>

      {/* Mobile User Sidebar Drawer */}
      <AnimatePresence>
        {(isMenuOpen && typeof window !== 'undefined' && window.innerWidth < 768) && (
          <div className="md:hidden fixed inset-0 z-[120] flex justify-end">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
              onClick={() => setIsMenuOpen(false)}
            />
            <motion.div 
              ref={mobileMenuRef}
              initial={{ x: '100% '}}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="relative w-full max-w-[320px] bg-white h-full shadow-2xl flex flex-col overflow-hidden rounded-l-2xl z-[121]"
            >
              <div className="flex items-center justify-between px-6 py-8 border-b border-gray-50">
                <span className="font-black tracking-tighter text-2xl uppercase">Conta</span>
                <button onClick={() => setIsMenuOpen(false)} className="w-10 h-10 flex items-center justify-center bg-gray-50 hover:bg-gray-100 rounded-full transition-all">
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto">
                <div className="px-8 py-12 border-b border-gray-50 bg-gradient-to-br from-gray-50 to-white">
                  <div className="flex flex-col items-center text-center">
                    <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-white bg-white flex items-center justify-center shrink-0 shadow-2xl mb-6 relative ring-1 ring-gray-100">
                      {displayPhoto ? (
                        <img src={displayPhoto} alt="Perfil" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full bg-black flex items-center justify-center">
                          <span className="text-4xl font-bold text-white">{getInitials(displayName)}</span>
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold text-gray-400 uppercase tracking-[0.2em] mb-2">Seja bem-vindo</p>
                      <p className="text-3xl font-black text-gray-900 tracking-tighter leading-tight mb-2">{displayName}</p>
                      <p className="text-sm font-medium text-gray-400 opacity-80">{user?.email}</p>
                    </div>
                  </div>
                </div>
                             <div className="py-6 px-4">
                  {menuItems.map((item: any, index: number) => (
                    <React.Fragment key={index}>
                      {item.divider && <div className="h-px bg-gray-50 my-4 mx-4" />}
                      <button
                        onClick={() => { 
                          item.action(); 
                          if (!item.isToggle) setIsMenuOpen(false); 
                        }}
                        className="w-full flex items-center justify-between px-6 py-4 rounded-xl text-sm transition-all hover:bg-gray-50 group mb-1"
                      >
                        <div className="flex items-center gap-5">
                          <span className={`w-10 h-10 flex items-center justify-center rounded-xl transition-all shadow-sm ${item.isToggle ? 'bg-gray-100 text-gray-400' : 'bg-gray-50 text-gray-400 group-hover:bg-black group-hover:text-white'}`}>
                            {React.cloneElement(item.icon as React.ReactElement, { className: "w-5 h-5" })}
                          </span>
                          <span className={`font-bold transition-colors tracking-tight text-base ${item.isToggle ? 'text-gray-500' : 'text-gray-600 group-hover:text-black'}`}>
                            {item.label}
                          </span>
                        </div>
                        {item.isToggle ? (
                          <div className={`w-12 h-6 rounded-full p-1 transition-all duration-300 ${item.checked ? 'bg-green-500' : 'bg-gray-200'}`}>
                            <div className={`bg-white w-4 h-4 rounded-full shadow-md transition-transform duration-300 ${item.checked ? 'translate-x-6' : 'translate-x-0'}`} />
                          </div>
                        ) : (
                          item.badge !== undefined && item.badge > 0 && (
                            <span className="text-[11px] font-bold bg-yellow-400 text-black px-2.5 py-1 rounded-full shadow-sm">
                              {item.badge}
                            </span>
                          )
                        )}
                      </button>
                    </React.Fragment>
                  ))}
                  
                  <div className="mt-8 pt-6 border-t border-gray-50 uppercase tracking-widest text-[10px] font-black text-gray-400 px-6 mb-2">Conta</div>
                  <button 
                    onClick={() => { onLogout(); setIsMenuOpen(false); }}
                    className="w-full flex items-center gap-5 px-6 py-4 rounded-xl text-sm transition-all hover:bg-red-50 group text-red-500"
                  >
                    <span className="w-10 h-10 flex items-center justify-center rounded-xl transition-all shadow-sm bg-red-50 text-red-400 group-hover:bg-red-500 group-hover:text-white">
                      <LogOut className="w-5 h-5" />
                    </span>
                    <span className="font-bold tracking-tight text-base">Sair da Conta</span>
                  </button>
                </div>
              </div>
              
              <div className="p-6 border-t border-gray-50 bg-gray-50/30 md:hidden">
                <p className="text-[10px] text-center text-gray-400 font-bold uppercase tracking-widest">Arraste para fechar</p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Mobile Search Row */}
      <div className="md:hidden w-full border-b border-gray-200 shadow-sm px-4 py-3 relative" style={{ backgroundColor: navbarColor || '#ffffff' }}>
        <div className="flex items-center gap-3">
          <form onSubmit={handleSubmit} className="flex-grow relative">
            <div className="relative w-full flex items-center px-4 py-1.5 bg-gray-100 rounded-lg border border-gray-200">
              <input
                type="text"
                placeholder="O que você está procurando?"
                value={inputValue}
                onFocus={() => inputValue.trim().length > 1 && setShowSuggestions(true)}
                onChange={(e) => setInputValue(e.target.value)}
                className="flex-grow py-1.5 text-black bg-transparent outline-none text-sm font-medium placeholder:text-gray-400 focus:ring-0"
              />
              <button type="submit" className="bg-black text-white p-2 rounded-lg border-[3px] border-zinc-800/50 transition-colors shrink-0">
                <Search className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Suggestions Dropdown Mobile */}
            <AnimatePresence>
              {showSuggestions && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 shadow-xl rounded-sm overflow-hidden z-[100]"
                >
                  {filteredSuggestions.map((suggestion, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => {
                        setInputValue(suggestion);
                        setShowSuggestions(false);
                        onSearch(suggestion);
                        const url = new URL(window.location.href);
                        url.searchParams.set('q', suggestion);
                        window.location.href = url.toString();
                      }}
                      className="w-full text-left px-5 py-3 text-sm hover:bg-gray-50 flex items-center gap-3 transition-colors border-b border-gray-50 last:border-0"
                    >
                      <Search className="w-3.5 h-3.5 text-gray-400" />
                      <span className="text-gray-700 font-medium">{suggestion}</span>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </form>
          
          <button 
            onClick={() => !user ? onViewChange('customer-login') : setIsMenuOpen(!isMenuOpen)}
            className="shrink-0"
          >
            <div className="w-12 h-12 rounded-full overflow-hidden border border-gray-200 bg-white flex items-center justify-center shadow-sm">
              {displayPhoto ? (
                <img src={displayPhoto} alt="Perfil" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                  <UserCircle className="w-6 h-6 text-gray-400" />
                </div>
              )}
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Navbar;
