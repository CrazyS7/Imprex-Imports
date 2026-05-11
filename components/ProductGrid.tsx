
import React, { useState } from 'react';
import { Heart, ShoppingCart, Ban, Star, Info } from 'lucide-react';
import { Product } from '../App';
import { formatCompactNumber } from '../utils';

interface ProductGridProps {
  products: Product[];
  filter: string;
  onAddToCart: (p: Product) => void;
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  onProductClick: (p: Product) => void;
  reviewCounts: Record<string, number>;
  showRating?: boolean;
  isSearchResultsPage?: boolean;
  hideFavorites?: boolean;
}

const ProductGrid: React.FC<ProductGridProps> = ({ 
  products, 
  filter, 
  onAddToCart, 
  favorites, 
  onToggleFavorite, 
  onProductClick, 
  reviewCounts, 
  showRating = true,
  isSearchResultsPage = false,
  hideFavorites = false
}) => {
  const [visibleCount, setVisibleCount] = useState(30);

  const filteredProducts = products.filter(p => {
    const normalize = (str: string) => str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    
    const filterNormalized = normalize(filter);
    const searchTerms = filterNormalized.split(/\s+/).filter(word => word.length > 2 || !['do', 'da', 'de', 'o', 'a', 'com', 'para'].includes(word));
    
    // Fallback if filter is empty or all words were removed
    if (searchTerms.length === 0) {
      return normalize(p.name).includes(filterNormalized) || 
             normalize(p.category).includes(filterNormalized);
    }

    const nameNormalized = normalize(p.name);
    const categoryNormalized = normalize(p.category);

    // Must match all terms in the search query
    return searchTerms.every(term => 
      nameNormalized.includes(term) || categoryNormalized.includes(term)
    );
  });

  if (filteredProducts.length === 0) {
    return (
      <div className="text-center py-20 bg-white">
        <p className="text-gray-500 text-sm px-4">Nenhum produto encontrado para "{filter}".</p>
      </div>
    );
  }

  const visibleProducts = filteredProducts.slice(0, visibleCount);
  const hasMore = visibleCount < filteredProducts.length;

  const handleLoadMore = () => {
    setVisibleCount(prev => prev + 30);
  };

  return (
    <div>
      <div className={`grid grid-cols-2 sm:grid-cols-4 ${isSearchResultsPage ? 'md:grid-cols-4 lg:grid-cols-5' : 'md:grid-cols-5 lg:grid-cols-6'} gap-3 md:gap-4 justify-center`}>
        {visibleProducts.map(product => {
        const isFavorite = favorites.includes(product.id);
        const isOutOfStock = product.isOutOfStock || !product.stock || product.stock <= 0;
        
        return (
          <div 
            key={product.id} 
            onClick={() => onProductClick(product)}
            className="bg-white group cursor-pointer border border-gray-200 transition-all duration-300 rounded-sm overflow-hidden flex flex-col hover:border-zinc-400"
          >
            <div className="relative aspect-square overflow-hidden bg-white">
              {!hideFavorites && (
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleFavorite(product.id);
                  }}
                  className="absolute top-2 right-2 z-10 p-1.5 rounded-full bg-white/90 border border-gray-100 shadow-sm transition-transform hover:scale-110 active:scale-95"
                >
                  <Heart 
                    className={`w-3.5 h-3.5 md:w-4 md:h-4 transition-colors ${isFavorite ? 'fill-red-500 text-red-500' : 'text-gray-400'}`} 
                  />
                </button>
              )}

              {isOutOfStock && (
                <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] z-10 flex items-center justify-center">
                   <div className="bg-red-600 text-white text-[8px] md:text-[10px] font-black px-3 py-1 uppercase tracking-[0.2em] shadow-lg">Esgotado</div>
                </div>
              )}

              {product.image && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <img 
                    src={product.image} 
                    alt={product.name} 
                    draggable="false"
                    onContextMenu={(e) => e.preventDefault()}
                    className={`w-full h-full object-cover transition-opacity duration-500 select-none pointer-events-none ${!isOutOfStock && (product.extraImages?.length || (product.galleryImages && product.galleryImages.length > 0)) ? 'group-hover:opacity-0' : ''} ${isOutOfStock ? 'grayscale-[0.5]' : ''}`}
                    referrerPolicy="no-referrer"
                  />
                  {!isOutOfStock && (product.extraImages?.[0]?.image || (product.galleryImages && product.galleryImages[0])) && (
                    <img 
                      src={product.extraImages?.[0]?.image || product.galleryImages?.[0]} 
                      alt={product.name} 
                      draggable="false"
                      onContextMenu={(e) => e.preventDefault()}
                      className="w-full h-full object-cover absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 select-none pointer-events-none"
                      referrerPolicy="no-referrer"
                    />
                  )}
                </div>
              )}
            </div>
            
            <div className="p-2 md:p-2.5 flex flex-col flex-grow">
              <div className="flex-grow">
                <h3 className={`font-normal line-clamp-2 text-xs md:text-[13px] leading-snug h-8 md:h-9 ${isOutOfStock ? 'text-gray-400 line-through' : 'text-gray-800'}`}>{product.name}</h3>
                
                <div className="mt-2 flex flex-col">
                  {!isOutOfStock && product.oldPrice ? (
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-gray-400 line-through leading-none">
                        {product.oldPrice.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                      </span>
                      {product.oldPrice > product.price && (
                        <span className="text-[10px] font-semibold text-[#ee4d2d] font-sans">
                          {Math.round((1 - (product.price / product.oldPrice)) * 100)}% OFF
                        </span>
                      )}
                    </div>
                  ) : (
                    <div className="h-[10px]" /> 
                  )}
                  
                  <div className={`flex items-baseline font-bold ${isOutOfStock ? 'text-gray-300' : 'text-black'} mt-0.5`}>
                    <span className="text-xs mr-0.5 font-medium">R$</span>
                    <span className="text-xl md:text-2xl leading-none">{Math.floor(product.price).toLocaleString('pt-BR')}</span>
                    <span className="text-xs md:text-sm ml-0.5">,{product.price.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).split(',')[1]}</span>
                    <span className="text-[10px] font-bold text-gray-400 uppercase ml-2 select-none">no PIX</span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 mt-2 h-4">
                </div>

                {!isOutOfStock && product.shippingText && (
                  <div className="mt-2 inline-flex items-center bg-blue-50 px-1 py-0.5 rounded-sm">
                    <span className="text-[9px] font-bold text-blue-600 uppercase">
                      {product.shippingText}
                    </span>
                  </div>
                )}
              </div>
              
              {(isOutOfStock || product.externalCheckoutLink || product.whatsappCheckoutLink) && (
                <div className="md:hidden mt-3">
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!isOutOfStock) {
                        onProductClick(product);
                      }
                    }}
                    disabled={isOutOfStock}
                    className={`w-full py-2.5 font-bold rounded-sm transition-colors duration-300 uppercase text-[9px] tracking-wider flex items-center justify-center gap-1.5 active:scale-95 ${
                      isOutOfStock 
                      ? 'bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed' 
                      : 'bg-zinc-800 text-white hover:bg-black'
                    }`}
                  >
                    {isOutOfStock ? <Ban className="w-3 h-3" /> : <ShoppingCart className="w-3 h-3" />}
                    {isOutOfStock ? 'Esgotado' : 'Comprar agora'}
                  </button>
                </div>
              )}
            </div>
          </div>
        );
      })}
      </div>
      
      {hasMore && (
        <div className="mt-10 flex justify-center">
          <button 
            onClick={handleLoadMore}
            className="bg-white border-2 border-black text-black px-10 py-3.5 md:py-0 md:h-14 rounded-full md:rounded-sm font-black uppercase tracking-widest text-xs hover:bg-black hover:text-white transition-all active:scale-95 shadow-lg shadow-black/5"
          >
            Ver mais
          </button>
        </div>
      )}
    </div>
  );
};

export default ProductGrid;
