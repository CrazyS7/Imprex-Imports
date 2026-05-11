
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { ArrowLeft as ArrowIcon, Inbox as EmptyIcon, Tag as TagIcon, Filter as FilterIcon, X as CloseIcon, Menu as MenuIcon, Pencil, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ProductGrid from './ProductGrid';
import { Product } from '../App';

interface CategoryPageViewProps {
  category: string;
  subnames?: string;
  bannerUrl?: string;
  products: Product[];
  initialTag?: string | null;
  onAddToCart: (p: Product) => void;
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  onProductClick: (p: Product) => void;
  onBack: () => void;
  reviewCounts: Record<string, number>;
  clubLogos?: Record<string, string>;
  clubBanners?: Record<string, string>;
  isAdmin?: boolean;
  onUpdateClubLogo?: (club: string, url: string) => void;
  onUpdateClubBanner?: (club: string, url: string) => void;
}

const CategoryPageView: React.FC<CategoryPageViewProps> = ({ 
  category, 
  subnames,
  bannerUrl,
  products, 
  initialTag,
  onAddToCart, 
  favorites, 
  onToggleFavorite, 
  onProductClick,
  onBack,
  reviewCounts,
  clubLogos = {},
  clubBanners = {},
  isAdmin,
  onUpdateClubLogo,
  onUpdateClubBanner
}) => {
  // Transforma a string salva no banco em array de tags
  const tags = useMemo(() => {
    if (!subnames) return [];
    return subnames.split(',').map(s => s.trim()).filter(s => s !== '');
  }, [subnames]);

  const [selectedTag, setSelectedTag] = useState<string | null>(initialTag || null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(false);

  const checkScroll = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setShowLeftArrow(scrollLeft > 5);
      setShowRightArrow(scrollLeft < scrollWidth - clientWidth - 5);
    }
  };

  useEffect(() => {
    // Pequeno delay para garantir que o DOM renderizou as larguras corretamente
    const timer = setTimeout(checkScroll, 300);
    window.addEventListener('resize', checkScroll);
    return () => {
      window.removeEventListener('resize', checkScroll);
      clearTimeout(timer);
    };
  }, [tags]);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = scrollRef.current.clientWidth * 0.8;
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  // Reinicia o filtro se mudar de categoria
  useEffect(() => {
    setSelectedTag(initialTag || null);
  }, [category, initialTag]);

  // Filtra produtos pela tag selecionada
  const filteredProducts = useMemo(() => {
    if (!selectedTag) return products;
    const normalize = (str: string) => str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    const searchNormalized = normalize(selectedTag);
    
    return products.filter(p => 
      normalize(p.name).includes(searchNormalized) || 
      (p.description && normalize(p.description).includes(searchNormalized))
    );
  }, [products, selectedTag]);

  const hasTags = tags.length > 0;

  return (
    <div className="flex-grow">
      {bannerUrl && !selectedTag && (
        <div className="w-full h-[300px] md:h-[450px] relative overflow-hidden">
          <img 
            src={bannerUrl} 
            alt={category} 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end">
            <div className="container mx-auto px-4 pb-12">
              <h2 className="text-white text-3xl md:text-5xl font-black uppercase tracking-tighter italic">{category}</h2>
            </div>
          </div>
        </div>
      )}

      {selectedTag && clubBanners[selectedTag] && (
        <div className="w-full h-[300px] md:h-[450px] relative overflow-hidden animate-fade-in">
          <img 
            src={clubBanners[selectedTag]} 
            alt={selectedTag} 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex items-end">
            <div className="container mx-auto px-4 pb-12 flex items-center gap-6">
              {clubLogos[selectedTag] && (
                <div className="w-20 h-20 md:w-32 md:h-32 bg-white rounded-2xl p-4 shadow-2xl flex items-center justify-center shrink-0 animate-scale-in">
                  <img src={clubLogos[selectedTag]} alt={selectedTag} className="w-full h-full object-contain" />
                </div>
              )}
              <div className="flex flex-col">
                <h2 className="text-white text-4xl md:text-7xl font-black uppercase tracking-tighter italic drop-shadow-lg">{selectedTag}</h2>
                <div className="h-1 w-24 bg-red-600 mt-2"></div>
              </div>
            </div>
          </div>
          
          {isAdmin && (
            <button
              onClick={() => {
                const newUrl = window.prompt(`Digite a URL do banner para ${selectedTag}:`, clubBanners[selectedTag]);
                if (newUrl !== null && newUrl !== clubBanners[selectedTag] && onUpdateClubBanner) {
                  onUpdateClubBanner(selectedTag, newUrl);
                }
              }}
              className="absolute top-8 right-8 z-20 p-3 bg-black/50 backdrop-blur-md text-white rounded-xl border border-white/20 hover:bg-black transition-all flex items-center gap-2 text-xs font-bold uppercase tracking-widest"
            >
              <Pencil className="w-4 h-4" /> Alterar Banner
            </button>
          )}
        </div>
      )}

      <div className="container mx-auto px-4 py-8 md:py-12">
        <header className="mb-12">
          {!selectedTag && (
            <div className="flex flex-col items-center text-center mb-8">
              <h1 className="text-4xl md:text-7xl font-black text-gray-900 tracking-tighter uppercase mb-4 italic scale-y-110 drop-shadow-sm">
                {category}
              </h1>
              <div className="h-1 w-24 bg-red-600 mb-6"></div>
              
              <button 
                onClick={onBack}
                className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-400 hover:text-black transition-colors flex items-center gap-2 mb-8"
              >
                <ArrowIcon className="w-3 h-3" /> Voltar para o Início
              </button>
            </div>
          )}

          {hasTags && (
            <div className="mb-12 relative group/carousel">
              <div className="flex flex-col items-center mb-8">
                <h2 className="text-xl md:text-2xl font-black text-gray-900 tracking-tighter uppercase italic">ESCOLHA POR</h2>
                <div className="h-0.5 w-12 bg-gray-200 mt-2"></div>
              </div>
              
              <div className="relative px-2 md:px-10">
                <AnimatePresence>
                  {showLeftArrow && (
                    <motion.button 
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      onClick={() => scroll('left')}
                      className="absolute left-0 md:-left-4 top-[40%] -translate-y-1/2 z-20 w-10 h-10 md:w-12 md:h-12 bg-white text-black border border-gray-100 rounded-full shadow-[0_8px_30px_rgb(0,0,0,0.12)] flex items-center justify-center hover:bg-black hover:text-white transition-all active:scale-90 border-none"
                    >
                      <ChevronLeft className="w-6 h-6 md:w-8 md:h-8" />
                    </motion.button>
                  )}
                </AnimatePresence>

                <div 
                  ref={scrollRef}
                  onScroll={checkScroll}
                  className="flex overflow-x-auto gap-6 md:gap-12 pt-6 pb-8 px-6 md:px-10 scrollbar-hide snap-x snap-mandatory scroll-px-4 md:scroll-px-14 no-scrollbar"
                  style={{ 
                    scrollbarWidth: 'none', 
                    msOverflowStyle: 'none',
                    WebkitOverflowScrolling: 'touch'
                  }}
                >
                  <style>{`
                    .no-scrollbar::-webkit-scrollbar {
                      display: none;
                    }
                  `}</style>
                  <div className="snap-center shrink-0">
                    <button
                      onClick={() => setSelectedTag(null)}
                      className={`flex flex-col items-center gap-3 group transition-all ${!selectedTag ? 'scale-110' : 'opacity-60 hover:opacity-100'}`}
                    >
                      <div className={`w-16 h-16 md:w-24 md:h-24 rounded-full bg-white border-2 flex items-center justify-center p-4 transition-all ${!selectedTag ? 'border-red-600 shadow-xl' : 'border-gray-100'}`}>
                        <EmptyIcon className="w-12 h-12 md:w-16 md:h-16 text-gray-200" />
                      </div>
                      <span className={`text-[10px] font-black uppercase tracking-widest ${!selectedTag ? 'text-red-600' : 'text-gray-400'}`}>Todos</span>
                    </button>
                  </div>

                  {tags.map((tag, i) => {
                    const logo = clubLogos[tag] || 'https://img.icons8.com/?size=100&id=1361&format=png';
                    const isSelected = selectedTag === tag;
                    
                    return (
                      <div key={i} className="relative group snap-center shrink-0">
                        <button
                          onClick={() => setSelectedTag(isSelected ? null : tag)}
                          className={`flex flex-col items-center gap-3 transition-all ${isSelected ? 'scale-110' : 'opacity-60 hover:opacity-100'}`}
                        >
                          <div className={`w-16 h-16 md:w-24 md:h-24 rounded-full bg-white border-2 flex items-center justify-center p-4 transition-all ${isSelected ? 'border-red-600 shadow-xl' : 'border-gray-100'}`}>
                            <img 
                              src={logo} 
                              alt={tag} 
                              className="w-full h-full object-contain"
                              referrerPolicy="no-referrer"
                            />
                          </div>
                          <span className={`text-[10px] font-black uppercase tracking-widest ${isSelected ? 'text-red-600' : 'text-gray-400'}`}>{tag}</span>
                        </button>

                        {isAdmin && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              const newUrl = window.prompt(`Digite a nova URL do logo para ${tag}:`, logo);
                              if (newUrl !== null && newUrl !== logo && onUpdateClubLogo) {
                                onUpdateClubLogo(tag, newUrl);
                              }
                            }}
                            className="absolute -top-1 -right-1 z-20 p-1.5 bg-black text-white rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity active:scale-90"
                            title="Editar Logo"
                          >
                            <Pencil className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>

                <AnimatePresence>
                  {showRightArrow && (
                    <motion.button 
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 10 }}
                      onClick={() => scroll('right')}
                      className="absolute right-0 md:-right-4 top-[40%] -translate-y-1/2 z-20 w-10 h-10 md:w-12 md:h-12 bg-white text-black border border-gray-100 rounded-full shadow-[0_8px_30px_rgb(0,0,0,0.12)] flex items-center justify-center hover:bg-black hover:text-white transition-all active:scale-90 border-none"
                    >
                      <ChevronRight className="w-6 h-6 md:w-8 md:h-8" />
                    </motion.button>
                  )}
                </AnimatePresence>
              </div>
            </div>
          )}
          
          {selectedTag && !clubBanners[selectedTag] && (
            <div className="flex items-center gap-4 mb-8 p-6 bg-gray-50 rounded-2xl border border-gray-100">
              <div className="w-16 h-16 bg-white rounded-xl p-3 shadow-sm border border-gray-100">
                <img src={clubLogos[selectedTag] || 'https://img.icons8.com/?size=100&id=1361&format=png'} className="w-full h-full object-contain" />
              </div>
              <div className="flex flex-col">
                <h2 className="text-2xl font-black uppercase italic tracking-tighter text-gray-900">{selectedTag}</h2>
                <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Produtos Filtrados</span>
              </div>
              {isAdmin && (
                <button
                  onClick={() => {
                    const newUrl = window.prompt(`Digite a URL do banner para ${selectedTag}:`);
                    if (newUrl !== null && onUpdateClubBanner) {
                      onUpdateClubBanner(selectedTag, newUrl);
                    }
                  }}
                  className="ml-auto p-2 bg-black text-white rounded-lg text-[9px] uppercase font-black tracking-widest"
                >
                  Adicionar Banner
                </button>
              )}
            </div>
          )}

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8 px-2">
            <div className="flex flex-col gap-2">
              <p className="text-gray-400 font-bold uppercase text-[9px] tracking-[0.2em]">
                {filteredProducts.length} {filteredProducts.length === 1 ? 'Ativo Disponível' : 'Ativos Disponíveis'}
                {selectedTag && <span className="text-black ml-2">• {selectedTag}</span>}
              </p>
            </div>
            {selectedTag && (
              <button 
                onClick={() => setSelectedTag(null)}
                className="text-[9px] font-black uppercase tracking-[0.2em] text-red-600 hover:underline"
              >
                Limpar Filtro
              </button>
            )}
          </div>
        </header>

      <div className="flex flex-col md:flex-row gap-8">
        <div className="flex-grow">
          {filteredProducts.length > 0 ? (
            <ProductGrid 
              products={filteredProducts}
              filter="" 
              onAddToCart={onAddToCart} 
              favorites={favorites}
              onToggleFavorite={onToggleFavorite}
              onProductClick={onProductClick}
              reviewCounts={reviewCounts}
              showRating={false}
              isSearchResultsPage={true}
              hideFavorites={true}
            />
          ) : (
            <div className="py-24 flex flex-col items-center justify-center text-center bg-white">
              <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-6">
                <EmptyIcon className="w-8 h-8 text-gray-200" />
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">Nenhum resultado encontrado</h2>
              <p className="text-gray-500 max-w-xs text-sm px-4 leading-relaxed">
                Não encontramos produtos que correspondam ao filtro "{selectedTag}" nesta categoria.
              </p>
              <button 
                onClick={() => setSelectedTag(null)}
                className="mt-6 text-red-600 font-semibold hover:underline"
              >
                Limpar filtros
              </button>
            </div>
          )}
        </div>
      </div>
      </div>
    </div>
  );
};

export default CategoryPageView;
