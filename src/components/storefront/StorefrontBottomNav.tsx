import React from 'react';
import { Heart, Home, ShoppingBag, User } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

interface StorefrontBottomNavProps {
  activeTab: 'home' | 'bag' | 'wishlist' | 'profile';
  onHome: () => void;
  onToggleWishlist: () => void;
  onProfile: () => void;
}

export const StorefrontBottomNav: React.FC<StorefrontBottomNavProps> = ({
  activeTab,
  onHome,
  onToggleWishlist,
  onProfile,
}) => {
  const { wishlist, cart, setIsCartOpen } = useStore();
  const bagCount = cart.reduce((s, item) => s + item.quantity, 0);

  return (
    <div className="md:hidden fixed bottom-3 inset-x-0 z-40 flex justify-center px-5 pointer-events-none">
      <nav
        aria-label="Navegação inferior"
        className="pointer-events-auto w-full max-w-[330px] bg-[#666666]/72 backdrop-blur-xl rounded-full border border-white/25 shadow-[0_14px_34px_rgba(0,0,0,0.22)] h-[60px] px-4 flex items-center justify-between text-white"
      >
        <button
          type="button"
          onClick={onHome}
          aria-label="Início"
          className={`flex flex-col items-center justify-center gap-0.5 min-w-[56px] transition-opacity cursor-pointer ${
            activeTab === 'home' ? 'opacity-100' : 'opacity-75 hover:opacity-100'
          }`}
        >
          <span
            className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors ${
              activeTab === 'home' ? 'bg-white text-[#111111] shadow-xs' : 'text-white'
            }`}
          >
            <Home
              className="w-4 h-4"
              strokeWidth={activeTab === 'home' ? 2.2 : 1.75}
            />
          </span>
          <span className="text-[10px] font-medium leading-none tracking-tight">Início</span>
        </button>

        <button
          type="button"
          onClick={() => setIsCartOpen(true)}
          aria-label={`Saco (${bagCount})`}
          className={`relative flex flex-col items-center justify-center gap-0.5 min-w-[56px] transition-opacity cursor-pointer ${
            activeTab === 'bag' ? 'opacity-100' : 'opacity-75 hover:opacity-100'
          }`}
        >
          <span
            className={`relative w-7 h-7 rounded-full flex items-center justify-center transition-colors ${
              activeTab === 'bag' ? 'bg-white text-[#111111] shadow-xs' : 'text-white'
            }`}
          >
            <ShoppingBag
              className="w-4 h-4"
              strokeWidth={activeTab === 'bag' ? 2.2 : 1.75}
            />
            {bagCount > 0 && (
              <span className="absolute -top-1 -right-1.5 min-w-[15px] h-[15px] px-1 rounded-full bg-[#111111] text-white border border-white/60 text-[8.5px] font-mono font-bold flex items-center justify-center tabular-nums">
                {bagCount}
              </span>
            )}
          </span>
          <span className="text-[10px] font-medium leading-none tracking-tight">Saco</span>
        </button>

        <button
          type="button"
          onClick={onToggleWishlist}
          aria-label={`Favoritos (${wishlist.length})`}
          className={`relative flex flex-col items-center justify-center gap-0.5 min-w-[56px] transition-opacity cursor-pointer ${
            activeTab === 'wishlist' ? 'opacity-100' : 'opacity-75 hover:opacity-100'
          }`}
        >
          <span
            className={`relative w-7 h-7 rounded-full flex items-center justify-center transition-colors ${
              activeTab === 'wishlist' ? 'bg-white text-[#111111] shadow-xs' : 'text-white'
            }`}
          >
            <Heart
              className="w-4 h-4"
              strokeWidth={activeTab === 'wishlist' ? 2.2 : 1.75}
              fill={activeTab === 'wishlist' ? 'currentColor' : 'none'}
            />
            {wishlist.length > 0 && activeTab !== 'wishlist' && (
              <span className="absolute top-0.5 right-0.5 w-2 h-2 rounded-full bg-[#EF4444] ring-1 ring-white/80" />
            )}
          </span>
          <span className="text-[10px] font-medium leading-none tracking-tight">Favoritos</span>
        </button>

        <button
          type="button"
          onClick={onProfile}
          aria-label="Perfil e Rastreio"
          className={`flex flex-col items-center justify-center gap-0.5 min-w-[56px] transition-opacity cursor-pointer ${
            activeTab === 'profile' ? 'opacity-100' : 'opacity-75 hover:opacity-100'
          }`}
        >
          <span
            className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors ${
              activeTab === 'profile'
                ? 'bg-white text-[#111111] shadow-xs'
                : 'bg-white/20 text-white'
            }`}
          >
            <User
              className="w-4 h-4"
              strokeWidth={activeTab === 'profile' ? 2.2 : 1.8}
            />
          </span>
          <span className="text-[10px] font-medium leading-none tracking-tight">Perfil</span>
        </button>
      </nav>
    </div>
  );
};
