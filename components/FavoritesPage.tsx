
import React from 'react';
import { Heart, ArrowLeft, ShoppingCart, Star, Info, Ban } from 'lucide-react';
import { Product } from '../App';

interface FavoritesPageProps {
  // Use string[] to match Firestore IDs
  favoriteIds: string[];
  // Use string to match Firestore IDs
  onToggleFavorite: (id: string) => void;
  onAddToCart: (product: Product) => void;
  onProductClick: (product: Product) => void;
  onContinueShopping: () => void;
  allProducts: Product[];
}

const FavoritesPage: React.FC<FavoritesPageProps> = ({ favoriteIds, onToggleFavorite, onAddToCart, onProductClick, onContinueShopping, allProducts }) => {
  const favoriteProducts = allProducts.filter(p => favoriteIds.includes(p.id));

  if (favoriteProducts.length === 0) {
    return (
      <div className="flex-grow flex flex-col items-center justify-center py-24 px-4 text-center">
        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-6">
          <Heart className="w-10 h-10 text-gray-300" />
        </div>
        <h2 className="text-3xl font-black text-gray-900 tracking-tighter uppercase mb-4">Sua lista está vazia</h2>
        <p className="text-gray-500 max-w-sm mb-8 font-medium">
          Você ainda não favoritou nenhum produto.
        </p>
        <button 
          onClick={onContinueShopping}
          className="bg-black text-white px-8 py-4 font-black uppercase tracking-widest text-xs hover:bg-gray-800 transition-colors flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" /> Explorar Loja
        </button>
      </div>
    );
  }

  return (
    <main className="flex-grow container mx-auto px-4 py-12">
      <header className="mb-10 flex items-center justify-between border-b border-gray-100 pb-6">
        <div>
          <h1 className="text-4xl font-black text-gray-900 tracking-tighter uppercase">Meus Favoritos</h1>
          <p className="text-gray-500 font-medium text-sm mt-1">Você salvou {favoriteProducts.length} item(s)</p>
        </div>
        <button 
          onClick={onContinueShopping}
          className="text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-black transition-colors flex items-center gap-2"
        >
          <ArrowLeft className="w-3 h-3" /> Voltar
        </button>
      </header>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6 justify-center">
        {favoriteProducts.map(product => {
          const isOutOfStock = product.isOutOfStock || !product.stock || product.stock <= 0;
          return (
            <div 
              key={product.id} 
              onClick={() => onProductClick(product)}
              className="bg-white group cursor-pointer border border-gray-200 transition-all duration-300 rounded-sm overflow-hidden flex flex-col hover:border-zinc-400"
            >
              <div className="relative aspect-square overflow-hidden bg-white">
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleFavorite(product.id);
                  }}
                  className="absolute top-2 right-2 z-10 p-1.5 rounded-full bg-white/90 border border-gray-100 shadow-sm transition-transform hover:scale-110 active:scale-95"
                >
                  <Heart className="w-3.5 h-3.5 md:w-4 md:h-4 fill-red-500 text-red-500" />
                </button>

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
    </main>
  );
};

export default FavoritesPage;
