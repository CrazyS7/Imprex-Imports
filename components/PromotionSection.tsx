
import React, { useState, useEffect, useRef } from 'react';
import { Timer, Zap, ChevronLeft, ChevronRight, ShoppingCart, ArrowRight, Star } from 'lucide-react';
import { Product } from '../App';
import { formatCompactNumber } from '../utils';

interface PromotionSectionProps {
  products: Product[];
  onAddToCart: (p: Product) => void;
  onProductClick: (p: Product) => void;
  endTime: number | null;
  onSeeAll: () => void;
  reviewCounts: Record<string, number>;
  showRating?: boolean;
}

const PromotionSection: React.FC<PromotionSectionProps> = ({ products, onAddToCart, onProductClick, endTime, onSeeAll, reviewCounts, showRating = true }) => {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0
  });

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const calculateTimeLeft = () => {
      if (!endTime) return;
      const difference = endTime - Date.now();
      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60)
        });
      } else {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      }
    };
    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(timer);
  }, [endTime]);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const { scrollLeft, clientWidth } = scrollRef.current;
      const scrollTo = direction === 'left' ? scrollLeft - clientWidth / 2 : scrollLeft + clientWidth / 2;
      scrollRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' });
    }
  };

  const formatNumber = (num: number) => num.toString().padStart(2, '0');

  return (
    <section id="flash-offers-section" className="bg-white pt-8 pb-4 md:py-12 border-b border-gray-100 overflow-hidden">
      <div className="container mx-auto px-4">
        
        {/* Cabeçalho da Seção */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="flex flex-col gap-2 flex-grow">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-black fill-current" />
              <span className="text-[10px] font-black uppercase tracking-[0.3em] text-black font-space">Ofertas Relâmpago</span>
            </div>
            <div className="flex items-center gap-4">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-gray-900 tracking-tighter uppercase leading-none font-space italic">
                Oportunidades <span className="text-gray-300">Flash</span>
              </h2>
              <div className="h-px bg-gray-100 flex-grow hidden md:block"></div>
            </div>
          </div>

          <div className="flex items-center gap-8 shrink-0">
            {/* Timer Minimalista */}
            <div className="flex flex-col items-center md:items-end gap-2">
              <div className="flex items-center gap-1.5 text-[10px] font-black uppercase text-gray-400 tracking-widest">
                <Timer className="w-3.5 h-3.5" />
                Sessão expira em:
              </div>
              <div className="flex items-center gap-5">
                <div className="flex flex-col items-center">
                  <span className="text-3xl font-black text-black leading-none">{formatNumber(timeLeft.days)}</span>
                  <span className="text-[8px] font-black uppercase text-gray-400 tracking-[0.2em] mt-1.5">Dias</span>
                </div>
                <span className="text-gray-200 text-2xl font-light mb-5">:</span>
                <div className="flex flex-col items-center">
                  <span className="text-3xl font-black text-black leading-none">{formatNumber(timeLeft.hours)}</span>
                  <span className="text-[8px] font-black uppercase text-gray-400 tracking-[0.2em] mt-1.5">Hrs</span>
                </div>
                <span className="text-gray-200 text-2xl font-light mb-5">:</span>
                <div className="flex flex-col items-center">
                  <span className="text-3xl font-black text-black leading-none">{formatNumber(timeLeft.minutes)}</span>
                  <span className="text-[8px] font-black uppercase text-gray-400 tracking-[0.2em] mt-1.5">Min</span>
                </div>
                <span className="text-gray-200 text-2xl font-light mb-5">:</span>
                <div className="flex flex-col items-center">
                  <span className="text-3xl font-black text-red-600 leading-none">{formatNumber(timeLeft.seconds)}</span>
                  <span className="text-[8px] font-black uppercase text-gray-400 tracking-[0.2em] mt-1.5">Seg</span>
                </div>
              </div>
            </div>

            <button 
              onClick={onSeeAll}
              className="hidden sm:flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-black hover:opacity-60 transition-all group"
            >
              Ver Tudo <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-1" />
            </button>
          </div>
        </div>

        {/* Listagem de Produtos Horizontal */}
        <div className="relative group">
          <button 
            onClick={() => scroll('left')}
            className="absolute -left-6 top-[40%] -translate-y-1/2 z-20 bg-white text-[#3483fa] p-3 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-all hover:scale-110 hidden md:flex items-center justify-center border border-gray-100"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button 
            onClick={() => scroll('right')}
            className="absolute -right-6 top-[40%] -translate-y-1/2 z-20 bg-white text-[#3483fa] p-3 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-all hover:scale-110 hidden md:flex items-center justify-center border border-gray-100"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          <div 
            ref={scrollRef}
            className="flex gap-4 overflow-x-auto no-scrollbar pb-8 snap-x snap-mandatory"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {products.map((product) => {
              const isOutOfStock = product.isOutOfStock || !product.stock || product.stock <= 0;
              const discount = product.oldPrice ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100) : 0;
              
              return (
                <div 
                  key={product.id} 
                  onClick={() => onProductClick(product)}
                  className="flex-none w-[180px] md:w-[220px] bg-white group cursor-pointer border border-gray-200 transition-all duration-300 rounded-sm overflow-hidden flex flex-col hover:border-zinc-400 hover:shadow-xl hover:-translate-y-1 h-full"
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
        </div>
      </div>
    </section>
  );
};

export default PromotionSection;
