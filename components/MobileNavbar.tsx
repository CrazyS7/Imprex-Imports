
import React from 'react';
import { Home, Search, ShoppingCart, Heart, User, LayoutGrid } from 'lucide-react';

interface MobileNavbarProps {
  currentView: string;
  onViewChange: (view: any) => void;
  cartCount: number;
  favoritesCount: number;
  user: any;
}

const MobileNavbar: React.FC<MobileNavbarProps> = ({ 
  currentView, 
  onViewChange, 
  cartCount, 
  favoritesCount,
  user 
}) => {
  const navItems = [
    { id: 'home', icon: Home, label: 'Início' },
    { id: 'categories', icon: LayoutGrid, label: 'Categorias' },
    { id: 'cart', icon: ShoppingCart, label: 'Carrinho', badge: cartCount, isCenter: true },
    { id: 'favorites', icon: Heart, label: 'Favoritos', badge: favoritesCount },
    { id: 'profile', icon: User, label: 'Perfil' },
  ];

  const handleNavClick = (id: string) => {
    if (id === 'profile' && !user) {
      onViewChange('customer-login');
      return;
    }

    onViewChange(id);
  };

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-[100] bg-white border-t border-gray-100 py-1 flex items-end justify-around shadow-[0_-2px_10px_rgba(0,0,0,0.05)] pb-safe">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = currentView === item.id;
        
        if (item.isCenter) {
          return (
            <div key={item.id} className="relative -top-3">
              <button
                onClick={() => handleNavClick(item.id)}
                className={`flex flex-col items-center justify-center p-3 rounded-full shadow-lg transition-all active:scale-90 ${
                  isActive ? 'bg-[#3483fa] text-white' : 'bg-white text-gray-500 border border-gray-100'
                }`}
              >
                <div className="relative">
                  <Icon className="w-8 h-8 stroke-[1.5]" />
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="absolute -top-3 -right-3 bg-black text-white text-[10px] font-black min-w-[20px] h-5 px-1 flex items-center justify-center rounded-sm border border-white/20 shadow-sm">
                      {item.badge}
                    </span>
                  )}
                </div>
              </button>
            </div>
          );
        }

        return (
          <button
            key={item.id}
            onClick={() => handleNavClick(item.id)}
            className={`flex flex-col items-center justify-center gap-0.5 w-full py-1.5 transition-all relative ${
              isActive ? 'text-[#3483fa]' : 'text-gray-500'
            }`}
          >
            <div className="p-0.5">
              <Icon className={`w-5.5 h-5.5 ${isActive ? 'stroke-[2]' : 'stroke-[1.5]'}`} />
            </div>
            <span className={`text-[9px] font-bold transition-colors ${isActive ? 'text-[#3483fa]' : 'text-gray-500'}`}>
              {item.label}
            </span>
            {item.badge !== undefined && item.badge > 0 && (
              <span className="absolute -top-2 right-1/2 translate-x-3 bg-red-600 text-white text-[9px] font-black min-w-[14px] h-[14px] px-0.5 flex items-center justify-center rounded-sm shadow-sm ring-1 ring-white">
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};

export default MobileNavbar;
