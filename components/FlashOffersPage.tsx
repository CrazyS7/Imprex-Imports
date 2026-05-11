
import React from 'react';
import { ArrowLeft, Zap, Star, Heart } from 'lucide-react';
import { Product } from '../App';
import { formatCompactNumber } from '../utils';

interface FlashOffersPageProps {
  products: Product[];
  onAddToCart: (p: Product) => void;
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  onProductClick: (p: Product) => void;
  onBack: () => void;
  reviewCounts: Record<string, number>;
}

const FlashOffersPage: React.FC<FlashOffersPageProps> = ({ 
  products, 
  onAddToCart, 
  favorites, 
  onToggleFavorite, 
  onProductClick,
  onBack,
  reviewCounts
}) => {
  return (
    <div className="flex-grow container mx-auto px-4 py-12 animate-fade-in-up">
      <header className="mb-12">
        <button 
          onClick={onBack}
          className="mb-8 text-[12px] font-medium text-[#3483fa] hover:underline transition-colors flex items-center gap-1"
        >
          <ArrowLeft className="w-4 h-4" /> Voltar à página anterior
        </button>
        
        <div className="flex items-center gap-3 mb-2">
          <div className="w-2 h-8 bg-yellow-400"></div>
          <h2 className="text-xs font-black uppercase tracking-[0.3em] text-gray-400 font-space italic">Eventos de Tecnologia</h2>
        </div>
        <div className="flex items-center gap-4">
          <h1 className="text-4xl md:text-5xl font-black text-gray-900 tracking-tighter uppercase font-space italic">Ofertas Relâmpago</h1>
          <Zap className="w-8 h-8 text-yellow-400 fill-current" />
        </div>
        <p className="text-gray-500 font-medium mt-2">
          {products.length === 1 ? '1 oferta exclusiva encontrada' : `${products.length} ofertas exclusivas encontradas`}
        </p>
      </header>

      {products.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
          {products.map((product) => {
            const isOutOfStock = product.isOutOfStock || !product.stock || product.stock <= 0;
            const discount = product.oldPrice ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100) : 0;
            const isFavorite = favorites.includes(product.id);
            
            return (
              <div 
                key={product.id} 
                onClick={() => onProductClick(product)}
                className="bg-white group cursor-pointer border border-gray-200 transition-all duration-300 rounded-sm overflow-hidden flex flex-col hover:border-zinc-400 hover:shadow-xl hover:-translate-y-1 h-full"
              >
                <div className="relative aspect-square overflow-hidden bg-white">
                  {/* Flash Offer Badge na parte de cima */}
                  <div className="absolute top-2 left-2 z-10 flex items-center gap-1.5 bg-black px-2 py-1 rounded-sm shadow-xl font-space italic">
                    <Zap className="w-2.5 h-2.5 text-white fill-current" />
                    <span className="text-[8px] font-black text-white uppercase tracking-widest">Flash Offer</span>
                  </div>

                  {isOutOfStock && (
                    <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] z-10 flex items-center justify-center">
                      <div className="bg-red-600 text-white text-[8px] md:text-[10px] font-black px-3 py-1 uppercase tracking-[0.2em] shadow-lg">Esgotado</div>
                    </div>
                  )}

                  {product.image && (
                    <img 
                      src={product.image} 
                      alt={product.name}
                      className={`w-full h-full object-cover transition-all duration-300 ${!isOutOfStock ? 'group-hover:scale-105' : 'grayscale'}`}
                      referrerPolicy="no-referrer"
                    />
                  )}
                </div>

                <div className="p-2 md:p-2.5 flex flex-col flex-grow">
                  <div className="flex-grow">
                    <h3 className={`font-normal line-clamp-2 text-xs md:text-[13px] leading-snug h-8 md:h-9 ${isOutOfStock ? 'text-gray-400 line-through' : 'text-gray-800'}`}>
                      {product.name}
                    </h3>

                    <div className="mt-2 flex flex-col">
                      {!isOutOfStock && product.oldPrice ? (
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-gray-400 line-through leading-none">
                            {product.oldPrice.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                          </span>
                          {discount > 0 && (
                            <span className="text-[10px] font-semibold text-[#ee4d2d] font-sans">
                              {discount}% OFF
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
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 mt-2 h-4">
                      <div className="flex items-center">
                        <Star className="w-2.5 h-2.5 fill-yellow-400 text-yellow-400" />
                        <span className="text-[10px] ml-0.5 text-gray-600 font-medium">
                          {(4.5 + (product.rating ? 0 : Math.random() * 0.5)).toFixed(1)}
                        </span>
                      </div>
                    </div>

                    {!isOutOfStock && product.shippingText && (
                      <div className="mt-2 inline-flex items-center bg-blue-50 px-1 py-0.5 rounded-sm">
                        <span className="text-[9px] font-bold text-blue-600 uppercase">
                          Frete Grátis
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="py-32 flex flex-col items-center justify-center text-center bg-white border border-dashed border-gray-200 rounded-lg">
          <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6">
            <Zap className="w-10 h-10 text-gray-200" />
          </div>
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">Não há ofertas no momento</h2>
          <p className="text-gray-500 max-w-xs text-sm">
            Fique de olho! Novas ofertas relâmpago surgem a qualquer momento com descontos incríveis.
          </p>
          <button 
            onClick={onBack}
            className="mt-8 text-[#3483fa] font-semibold hover:underline"
          >
            Voltar para a página inicial
          </button>
        </div>
      )}
    </div>
  );
};

export default FlashOffersPage;
