import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { ProductCategory } from '../../types/store';

interface StorefrontFooterProps {
  onNavigateCategory: (cat: ProductCategory | 'Todos') => void;
}

export const StorefrontFooter: React.FC<StorefrontFooterProps> = ({ onNavigateCategory }) => {
  const { subscribeNewsletter, settings } = useStore();
  const [email, setEmail] = useState('');
  const [done, setDone] = useState(false);

  const cfg = settings.storefrontConfig;
  const ft = cfg.footer;
  const wordmark = cfg.headerWordmark || settings.storeName.toUpperCase();

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (await subscribeNewsletter(email)) {
      setDone(true);
      setEmail('');
    }
  };

  return (
    <footer className="bg-white border-t border-black/[0.06] pt-10 lg:pt-12 pb-28 md:pb-12 text-[#111111]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-black/[0.06]">
          <div className="md:col-span-5 space-y-2.5">
            <p className="font-serif text-xl tracking-[0.14em] uppercase font-semibold">{wordmark}</p>
            <p className="text-xs leading-relaxed text-[#71717A] max-w-sm">{ft.tagline}</p>
          </div>

          <div className="md:col-span-3 space-y-2">
            <p className="text-xs font-semibold text-[#111111]">Categorias</p>
            <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-[#71717A]">
              {[
                'Todos',
                ...(cfg.categoryStripItems || [])
                  .slice(0, 6)
                  .map((c) => c.category)
                  .filter(Boolean),
              ].map((cat, idx) => (
                <button
                  key={`${cat}-${idx}`}
                  type="button"
                  onClick={() => onNavigateCategory(cat)}
                  className="hover:text-[#111111] cursor-pointer"
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="md:col-span-4 space-y-2.5">
            <p className="text-xs font-semibold text-[#111111]">{ft.newsletterTitle}</p>
            <p className="text-xs text-[#71717A]">{ft.newsletterDescription}</p>
            {done ? (
              <p className="text-xs font-medium text-[#111111]">Obrigado pela sua subscrição.</p>
            ) : (
              <form
                onSubmit={handleSubscribe}
                className="flex items-center bg-[#F5F5F5] rounded-[6px] overflow-hidden p-1 border border-black/[0.05]"
              >
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="O seu email"
                  className="flex-1 bg-transparent px-3 py-1.5 text-xs text-[#111111] placeholder:text-[#8E8E93] focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Subscrever"
                  className="w-8 h-8 rounded-[4px] bg-[#111111] text-white flex items-center justify-center hover:bg-[#27272A] transition-colors cursor-pointer shrink-0"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="pt-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#71717A]">
          <p>{ft.copyrightText}</p>
          <p>{ft.locationText}</p>
        </div>
      </div>
    </footer>
  );
};
