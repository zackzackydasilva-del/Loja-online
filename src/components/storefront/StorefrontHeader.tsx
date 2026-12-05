import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Heart,
  Info,
  LayoutGrid,
  PackageCheck,
  RefreshCw,
  Search,
  ShoppingBag,
  Truck,
  User,
  X,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { DEFAULT_STOREFRONT_CONFIG } from '../../data/seedData';
import { ProductCategory } from '../../types/store';
import { formatMoney } from '../../utils/currency';
import { SafeImage } from '../SafeImage';

function normalizeSearchStr(val: string): string {
  return val
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

interface StorefrontHeaderProps {
  onNavigateSection: (sectionId: string, category?: ProductCategory | 'Todos') => void;
  searchOpen: boolean;
  onToggleSearch: () => void;
  onOpenProfile: () => void;
  wishlistOnly?: boolean;
  onToggleWishlist?: () => void;
  onResetWishlist?: () => void;
}

export const StorefrontHeader: React.FC<StorefrontHeaderProps> = ({
  onNavigateSection,
  searchOpen,
  onToggleSearch,
  onOpenProfile,
  wishlistOnly = false,
  onToggleWishlist,
  onResetWishlist,
}) => {
  const {
    cart,
    wishlist,
    products,
    setIsCartOpen,
    setQuickViewProduct,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
    settings,
  } = useStore();

  const [menuOpen, setMenuOpen] = useState(false);

  const cfg = settings.storefrontConfig;
  const wordmark = cfg.headerWordmark || settings.storeName.toUpperCase();
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const rawPolicies = {
    ...DEFAULT_STOREFRONT_CONFIG.policies!,
    ...(cfg.policies || {}),
  };
  const policies = {
    ...rawPolicies,
    returnPolicy:
      rawPolicies.returnPolicy.trim() ===
      'Trocas e devoluções simples até 30 dias após a receção da encomenda, mediante apresentação da fatura e com o artigo nas condições originais com etiqueta.'
        ? DEFAULT_STOREFRONT_CONFIG.policies!.returnPolicy
        : rawPolicies.returnPolicy,
  };

  const shippingFee = typeof cfg.shippingFee === 'number' ? cfg.shippingFee : 0;
  const activePaymentMethods = (cfg.paymentMethods || []).filter((m) => m.enabled);

  const drawerCategories = useMemo(() => {
    const ordered: string[] = [];
    const seen = new Set<string>();
    for (const item of cfg.categoryStripItems || []) {
      const cat = (item.category || item.label || '').trim();
      if (cat && !seen.has(cat)) {
        seen.add(cat);
        ordered.push(cat);
      }
    }
    for (const prod of products) {
      const cat = (prod.category || '').trim();
      if (cat && !seen.has(cat)) {
        seen.add(cat);
        ordered.push(cat);
      }
    }
    return ordered;
  }, [cfg.categoryStripItems, products]);

  const normalizedQuery = normalizeSearchStr(searchQuery);
  const searchResults = useMemo(() => {
    if (!normalizedQuery) {
      return products.filter((p) => p.featured).slice(0, 4);
    }
    const terms = normalizedQuery.split(/\s+/).filter(Boolean);
    return products.filter((p) => {
      const haystack = normalizeSearchStr(
        [p.name, p.category, p.description, p.material, p.sku, ...(p.colors || [])].join(' ')
      );
      return terms.every((term) => haystack.includes(term));
    });
  }, [products, normalizedQuery]);

  const scrollToCatalogResults = () => {
    if (searchOpen) onToggleSearch();
    setSelectedCategory('Todos');
    window.setTimeout(() => {
      const el =
        document.getElementById('catalog-grid') || document.getElementById('catalog');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
  };

  const handleSelectDrawerCategory = (cat: ProductCategory | 'Todos') => {
    setMenuOpen(false);
    onNavigateSection('catalog', cat);
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-black/[0.05]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
          {/* Zone 1 (Left): Circular Atelier Menu / Back from Wishlist + Clean Desktop Nav Links */}
          <div className="min-w-0 justify-self-start flex items-center gap-4">
            {wishlistOnly && onResetWishlist ? (
              <button
                type="button"
                onClick={onResetWishlist}
                aria-label="Voltar para a loja"
                className="w-9 h-9 rounded-full bg-[#F5F5F5] hover:bg-[#EAEAEA] text-[#111111] flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <ArrowLeft className="w-[17px] h-[17px]" strokeWidth={1.8} />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                aria-label="Abrir categorias e informações da loja"
                className="w-9 h-9 rounded-full bg-[#F5F5F5] hover:bg-[#EAEAEA] text-[#111111] flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <LayoutGrid className="w-[16px] h-[16px]" strokeWidth={1.8} />
              </button>
            )}

            <nav className="hidden lg:flex items-center gap-5 text-[13px] font-medium text-[#71717A]">
              <button
                type="button"
                onClick={() => onNavigateSection('top', 'Todos')}
                className="hover:text-[#111111] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {cfg.navLabels.collections}
              </button>
              <button
                type="button"
                onClick={() => onNavigateSection('catalog', 'Mulher')}
                className="hover:text-[#111111] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {cfg.navLabels.apparel}
              </button>
              <button
                type="button"
                onClick={() => onNavigateSection('catalog', 'Malas')}
                className="hover:text-[#111111] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {cfg.navLabels.accessories}
              </button>
              <button
                type="button"
                onClick={() => onNavigateSection('catalog', 'Saldos')}
                className="hover:text-[#111111] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {cfg.navLabels.sale}
              </button>
            </nav>
          </div>

          {/* Zone 2 (Center): High-Contrast Bodoni Wordmark or Screen 2 Wishlist Heading */}
          <button
            type="button"
            onClick={() => {
              if (wishlistOnly && onResetWishlist) onResetWishlist();
              else onNavigateSection('top', 'Todos');
            }}
            className={`justify-self-center whitespace-nowrap truncate max-w-[200px] sm:max-w-[300px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111111] ${
              wishlistOnly
                ? 'font-sans text-[15px] sm:text-base font-medium text-[#111111]'
                : 'font-serif text-[21px] sm:text-[26px] tracking-[0.14em] font-semibold uppercase text-[#111111]'
            }`}
          >
            {wishlistOnly ? 'Favoritos' : wordmark}
          </button>

          {/* Zone 3 (Right): Circular Minimal Actions (Wishlist, Search, Profile PC, Bag) */}
          <div className="justify-self-end flex items-center gap-2 shrink-0">
            {onToggleWishlist && (
              <button
                type="button"
                onClick={onToggleWishlist}
                aria-label={`Favoritos (${wishlist.length})`}
                className={`relative w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                  wishlistOnly
                    ? 'bg-[#111111] text-white'
                    : 'bg-[#F5F5F5] hover:bg-[#EAEAEA] text-[#111111]'
                }`}
              >
                <Heart
                  className={`w-[16px] h-[16px] ${
                    wishlistOnly
                      ? 'fill-white text-white'
                      : wishlist.length > 0
                      ? 'fill-[#EF4444] text-[#EF4444]'
                      : 'text-[#111111]'
                  }`}
                  strokeWidth={1.8}
                />
                {wishlist.length > 0 && !wishlistOnly && (
                  <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#EF4444] ring-2 ring-white" />
                )}
              </button>
            )}

            <button
              type="button"
              onClick={onToggleSearch}
              aria-label="Pesquisar produtos"
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                searchOpen
                  ? 'bg-[#111111] text-white'
                  : 'bg-[#F5F5F5] hover:bg-[#EAEAEA] text-[#111111]'
              }`}
            >
              <Search className="w-[16px] h-[16px]" strokeWidth={1.8} />
            </button>

            <button
              type="button"
              onClick={onOpenProfile}
              aria-label="Perfil e Rastreio"
              className="hidden md:flex w-9 h-9 rounded-full bg-[#F5F5F5] hover:bg-[#EAEAEA] items-center justify-center text-[#111111] transition-colors cursor-pointer"
            >
              <User className="w-[16px] h-[16px]" strokeWidth={1.8} />
            </button>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label={`Abrir saco (${totalItems} artigos)`}
              className="relative w-9 h-9 rounded-full bg-[#F5F5F5] hover:bg-[#EAEAEA] flex items-center justify-center text-[#111111] transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-[16px] h-[16px]" strokeWidth={1.8} />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#111111] text-white text-[9.5px] font-mono font-semibold flex items-center justify-center tabular-nums">
                  {totalItems}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Expandable Crisp Search Bar & Instant Dropdown */}
        {searchOpen && (
          <div className="border-t border-black/[0.06] bg-white px-4 sm:px-6 lg:px-8 py-3 shadow-lg">
            <div className="max-w-[1280px] mx-auto space-y-3">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  scrollToCatalogResults();
                }}
                className="flex items-center gap-2.5 bg-[#F5F5F5] border border-black/[0.06] rounded-full px-4 py-2 focus-within:bg-white focus-within:border-[#111111]"
              >
                <Search className="w-4 h-4 text-[#71717A] shrink-0" />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Pesquisar peças, categorias ou estilos..."
                  className="w-full bg-transparent text-xs sm:text-sm text-[#111111] placeholder:text-[#8E8E93] focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Limpar texto"
                    className="w-6 h-6 rounded-full bg-black/8 hover:bg-black/15 text-[#111111] flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
                {searchQuery.trim() && (
                  <button
                    type="submit"
                    className="px-3.5 py-1 rounded-[4px] bg-[#111111] text-white text-[11px] font-medium hover:bg-[#27272A] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Ver na loja
                  </button>
                )}
              </form>

              <div className="max-h-[48vh] overflow-y-auto space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-[11px] text-[#71717A]">
                  <span className="font-semibold uppercase tracking-wider">
                    {normalizedQuery ? `Resultados (${searchResults.length})` : 'Sugestões da Loja'}
                  </span>
                  <div className="flex items-center gap-3">
                    {normalizedQuery && searchResults.length > 0 && (
                      <button
                        type="button"
                        onClick={scrollToCatalogResults}
                        className="inline-flex items-center gap-1 font-medium text-[#111111] hover:underline cursor-pointer"
                      >
                        <span>Ver todos no catálogo</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={onToggleSearch}
                      className="text-[#71717A] hover:text-[#111111] font-medium cursor-pointer"
                    >
                      Fechar
                    </button>
                  </div>
                </div>

                {searchResults.length === 0 ? (
                  <div className="rounded-xl bg-[#F5F5F5] p-5 text-center space-y-2">
                    <p className="text-xs sm:text-sm font-medium text-[#111111]">
                      Nenhum produto encontrado para &ldquo;{searchQuery.trim()}&rdquo;.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="px-3.5 py-1.5 rounded-[4px] bg-white border border-black/10 text-xs font-medium text-[#111111] hover:bg-black/5 cursor-pointer"
                    >
                      Mostrar sugestões
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pb-1">
                    {searchResults.slice(0, 8).map((product) => (
                      <button
                        key={product.id}
                        type="button"
                        onClick={() => {
                          onToggleSearch();
                          setQuickViewProduct(product);
                        }}
                        className="flex items-center gap-3 p-2.5 rounded-xl bg-[#F5F5F5] hover:bg-[#EAEAEA] text-left transition-colors cursor-pointer"
                      >
                        <div className="w-12 h-14 rounded-lg bg-white p-0.5 overflow-hidden shrink-0 flex items-center justify-center">
                          <SafeImage
                            src={product.image}
                            alt={product.name}
                            className="w-full h-full object-contain object-center"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-[10px] text-[#71717A] truncate">{product.category}</p>
                          <p className="text-xs font-medium text-[#111111] truncate">
                            {product.name}
                          </p>
                          <p className="text-xs font-mono font-semibold text-[#111111] tabular-nums mt-0.5">
                            {formatMoney(product.price, settings.currencySymbol)}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Slide-Over Categories & Store Policies Drawer */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex justify-start"
          onClick={() => setMenuOpen(false)}
        >
          <aside
            aria-label="Categorias e Políticas da Loja"
            className="w-full max-w-sm bg-white h-full shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-5 border-b border-black/8 flex items-center justify-between gap-3">
              <div>
                <p className="font-serif text-lg tracking-[0.14em] font-semibold uppercase text-[#111111]">
                  {wordmark}
                </p>
                <p className="text-[11px] text-[#71717A]">Categorias & Informações</p>
              </div>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Fechar menu"
                className="w-9 h-9 rounded-full bg-[#F5F5F5] text-[#111111] flex items-center justify-center hover:bg-[#EAEAEA] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
              <section className="space-y-2.5">
                <h2 className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#71717A]">
                  Categorias
                </h2>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleSelectDrawerCategory('Todos')}
                    className={`px-3.5 py-2.5 rounded-lg text-xs font-medium text-left transition-colors cursor-pointer ${
                      selectedCategory === 'Todos'
                        ? 'bg-[#111111] text-white'
                        : 'bg-[#F5F5F5] text-[#111111] hover:bg-[#EAEAEA]'
                    }`}
                  >
                    Todos os Artigos
                  </button>
                  {drawerCategories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => handleSelectDrawerCategory(cat)}
                      className={`px-3.5 py-2.5 rounded-lg text-xs font-medium text-left truncate transition-colors cursor-pointer ${
                        selectedCategory === cat
                          ? 'bg-[#111111] text-white'
                          : 'bg-[#F5F5F5] text-[#111111] hover:bg-[#EAEAEA]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </section>

              <section className="rounded-xl bg-[#F7F7F7] p-4 space-y-1.5 border border-black/[0.05]">
                <div className="flex items-center gap-2 text-[#111111]">
                  <Info className="w-4 h-4 shrink-0" />
                  <h3 className="text-xs font-semibold uppercase tracking-wide">
                    {policies.aboutTitle || 'Sobre a Nossa Loja'}
                  </h3>
                </div>
                <p className="text-xs text-[#52525B] leading-relaxed whitespace-pre-line">
                  {policies.aboutBody}
                </p>
                {cfg.footer?.locationText && (
                  <p className="text-[11px] font-medium text-[#111111] pt-1">
                    {cfg.footer.locationText}
                  </p>
                )}
              </section>

              <section className="rounded-xl bg-[#F7F7F7] p-4 space-y-2 border border-black/[0.05]">
                <div className="flex items-center gap-2 text-[#111111]">
                  <Truck className="w-4 h-4 shrink-0" />
                  <h3 className="text-xs font-semibold uppercase tracking-wide">
                    Políticas de Entrega & Pagamento
                  </h3>
                </div>
                <p className="text-xs text-[#52525B] leading-relaxed whitespace-pre-line">
                  {policies.deliveryPolicy}
                </p>
                <div className="pt-1.5 border-t border-black/8 space-y-1 text-[11px] text-[#3F3F46] tabular-nums">
                  <p>
                    <strong className="text-[#111111]">Taxa de entrega:</strong>{' '}
                    {shippingFee > 0
                      ? formatMoney(shippingFee, settings.currencySymbol)
                      : 'Gratuita'}
                  </p>
                  {settings.freeShippingThreshold > 0 && shippingFee > 0 && (
                    <p>
                      <strong className="text-[#111111]">Envio grátis:</strong> acima de{' '}
                      {formatMoney(settings.freeShippingThreshold, settings.currencySymbol)}
                    </p>
                  )}
                  {activePaymentMethods.length > 0 && (
                    <p>
                      <strong className="text-[#111111]">Pagamentos:</strong>{' '}
                      {activePaymentMethods.map((m) => m.label).join(' · ')}
                    </p>
                  )}
                </div>
              </section>

              <section className="rounded-xl bg-[#F7F7F7] p-4 space-y-1.5 border border-black/[0.05]">
                <div className="flex items-center gap-2 text-[#111111]">
                  <RefreshCw className="w-4 h-4 shrink-0" />
                  <h3 className="text-xs font-semibold uppercase tracking-wide">
                    Política de Devolução
                  </h3>
                </div>
                <p className="text-xs text-[#52525B] leading-relaxed whitespace-pre-line">
                  {policies.returnPolicy}
                </p>
              </section>

              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenProfile();
                }}
                className="w-full py-3 px-4 rounded-[6px] bg-[#111111] text-white text-xs font-semibold flex items-center justify-center gap-2 hover:bg-[#27272A] transition-colors cursor-pointer"
              >
                <PackageCheck className="w-4 h-4" />
                <span>Rastrear Encomenda & Enviar Depoimento</span>
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
};
