import React from 'react';
import { Heart, Home, Search, User } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

interface StorefrontBottomNavProps {
  activeTab: 'home' | 'search' | 'wishlist' | 'profile';
  onHome: () => void;
  onSearch: () => void;
  onToggleWishlist: () => void;
  onProfile: () => void;
}

export const StorefrontBottomNav: React.FC<StorefrontBottomNavProps> = ({
  activeTab,
  onHome,
  onSearch,
  onToggleWishlist,
  onProfile,
}) => {
  const { wishlist } = useStore();

  return (
    <div className="md:hidden fixed bottom-3 inset-x-0 z-40 flex justify-center px-5 pointer-events-none">
      <nav
        aria-label="Navegação inferior"
        className="pointer-events-auto w-full max-w-[310px] bg-[#F7F7F7]/95 backdrop-blur-md rounded-full border border-black/[0.08] shadow-[0_12px_32px_rgba(0,0,0,0.12)] h-[54px] px-2.5 flex items-center justify-between"
      >
        <button
          type="button"
          onClick={onHome}
          aria-label="Início"
          className={`w-10 h-10 flex items-center justify-center rounded-full transition-all cursor-pointer ${
            activeTab === 'home'
              ? 'bg-[#2D2D2F] text-white shadow-sm'
              : 'text-[#88888C] hover:text-[#111111]'
          }`}
        >
          <Home className="w-[18px] h-[18px]" strokeWidth={activeTab === 'home' ? 2.1 : 1.75} />
        </button>

        <button
          type="button"
          onClick={onSearch}
          aria-label="Pesquisar"
          className={`w-10 h-10 flex items-center justify-center rounded-full transition-all cursor-pointer ${
            activeTab === 'search'
              ? 'bg-[#2D2D2F] text-white shadow-sm'
              : 'text-[#88888C] hover:text-[#111111]'
          }`}
        >
          <Search className="w-[18px] h-[18px]" strokeWidth={activeTab === 'search' ? 2.1 : 1.75} />
        </button>

        <button
          type="button"
          onClick={onToggleWishlist}
          aria-label={`Favoritos (${wishlist.length})`}
          className={`relative w-10 h-10 flex items-center justify-center rounded-full transition-all cursor-pointer ${
            activeTab === 'wishlist'
              ? 'bg-[#2D2D2F] text-white shadow-sm'
              : 'text-[#88888C] hover:text-[#111111]'
          }`}
        >
          <Heart
            className="w-[18px] h-[18px]"
            strokeWidth={activeTab === 'wishlist' ? 2.1 : 1.75}
            fill={activeTab === 'wishlist' ? 'currentColor' : 'none'}
          />
          {wishlist.length > 0 && activeTab !== 'wishlist' && (
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#2D2D2F]" />
          )}
        </button>

        <button
          type="button"
          onClick={onProfile}
          aria-label="Perfil e Rastreio"
          className={`w-10 h-10 flex items-center justify-center rounded-full transition-all cursor-pointer ${
            activeTab === 'profile'
              ? 'bg-[#2D2D2F] text-white shadow-sm'
              : 'text-[#88888C] hover:text-[#111111]'
          }`}
        >
          <User className="w-[18px] h-[18px]" strokeWidth={activeTab === 'profile' ? 2.1 : 1.75} />
        </button>
      </nav>
    </div>
  );
};
