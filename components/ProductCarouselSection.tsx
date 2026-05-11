
import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight, Heart, Star } from 'lucide-react';
import { Product } from '../App';

interface BrasileiraoSectionProps {
  title: string;
  products: Product[];
  onProductClick: (product: Product) => void;
  onSeeMore?: () => void;
  hideFavorites?: boolean;
}

const ProductCarouselSection: React.FC<BrasileiraoSectionProps> = ({ title, products, onProductClick, onSeeMore, hideFavorites }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const { scrollLeft, clientWidth } = scrollRef.current;
      const scrollAmount = clientWidth * 0.8;
      const scrollTo = direction === 'left' ? scrollLeft - scrollAmount : scrollLeft + scrollAmount;
      scrollRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' });
    }
  };

  if (products.length === 0) return null;

  return (
    <section className="bg-white py-10 px-0 md:px-0 border-t border-gray-100">
      <div className="flex items-center justify-between mb-8 px-4 md:px-2">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-6 bg-black"></div>
          <h2 className="text-xl font-black uppercase tracking-tight">{title}</h2>
        </div>
        <div className="flex items-center gap-3">
          {onSeeMore && (
            <button 
              onClick={onSeeMore}
              className="text-sm font-semibold text-black hover:opacity-70 transition-opacity cursor-pointer"
            >
              Ver mais
            </button>
          )}
        </div>
      </div>

      <div 
        ref={scrollRef}
        className={`flex gap-3 overflow-x-auto no-scrollbar pb-6 snap-x snap-mandatory scroll-smooth px-4 md:px-2 ${products.length >= 6 ? 'md:justify-center' : ''}`}
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {products.map((product) => {
          const isOutOfStock = product.isOutOfStock || !product.stock || product.stock <= 0;
          
          return (
            <div 
              key={product.id} 
              onClick={() => onProductClick(product)}
              className="flex-none w-[150px] md:w-[175px] bg-white group cursor-pointer border border-gray-200 transition-all duration-300 rounded-sm overflow-hidden flex flex-col hover:border-zinc-400 snap-start"
            >
              <div className="relative aspect-square overflow-hidden bg-white">
                {!hideFavorites && (
                  <button 
                    className="absolute top-2 right-2 z-10 p-1.5 rounded-full bg-white/90 border border-gray-100 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Heart className="w-4 h-4 text-gray-400" />
                  </button>
                )}

                {isOutOfStock && (
                  <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] z-10 flex items-center justify-center">
                    <div className="bg-red-600 text-white text-[8px] md:text-[10px] font-black px-3 py-1 uppercase tracking-[0.2em] shadow-lg">Esgotado</div>
                  </div>
                )}

                <div className="absolute inset-0 flex items-center justify-center">
                  <img 
                    src={product.image} 
                    alt={product.name} 
                    className={`w-full h-full object-cover transition-opacity duration-500 ${!isOutOfStock && (product.extraImages?.length || (product.galleryImages && product.galleryImages.length > 0)) ? 'group-hover:opacity-0' : ''} ${isOutOfStock ? 'grayscale-[0.5]' : ''}`}
                    referrerPolicy="no-referrer"
                  />
                  {!isOutOfStock && (product.extraImages?.[0]?.image || (product.galleryImages && product.galleryImages[0])) && (
                    <img 
                      src={product.extraImages?.[0]?.image || product.galleryImages?.[0]} 
                      alt={product.name} 
                      className="w-full h-full object-cover absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                      referrerPolicy="no-referrer"
                    />
                  )}
                </div>
              </div>
              
              <div className="p-2 md:p-2.5 flex flex-col flex-grow">
                <div className="flex-grow">
                  <h3 className={`font-normal line-clamp-2 text-xs md:text-[13px] leading-snug h-8 md:h-9 ${isOutOfStock ? 'text-gray-400 line-through' : 'text-gray-800 group-hover:text-black transition-colors'}`}>
                    {product.name}
                  </h3>
                  
                  <div className="mt-2 flex flex-col">
                    {!isOutOfStock && product.oldPrice ? (
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-gray-400 line-through leading-none">
                          {product.oldPrice.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                        </span>
                        {product.oldPrice > product.price && (
                          <span className="text-[10px] font-semibold text-[#ee4d2d]">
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
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default ProductCarouselSection;
