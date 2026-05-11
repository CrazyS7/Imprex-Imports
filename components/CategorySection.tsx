
import React, { useRef, useState, useEffect } from 'react';
import { Category } from '../App';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';

interface CategorySectionProps {
  categories: Category[];
  onCategoryClick: (category: string) => void;
}

const CategorySection: React.FC<CategorySectionProps> = ({ categories, onCategoryClick }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(true);

  const checkScroll = () => {
    if (!scrollRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
    setShowLeftArrow(scrollLeft > 0);
    setShowRightArrow(scrollLeft < scrollWidth - clientWidth - 10);
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener('resize', checkScroll);
    return () => window.removeEventListener('resize', checkScroll);
  }, [categories]);

  const scroll = (direction: 'left' | 'right') => {
    if (!scrollRef.current) return;
    const scrollAmount = 300;
    scrollRef.current.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth'
    });
  };

  return (
    <section className="bg-white border-b border-gray-100 relative overflow-hidden">
      <div className="container mx-auto px-4 pt-4 pb-4 md:pt-8 md:pb-16 flex flex-col items-center relative">
        
        {/* Header Esportivo Refined */}
        <div className="mb-10 text-center relative w-full flex flex-col items-center">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex items-center gap-3 mb-3"
          >
            <div className="h-[2px] w-8 md:w-16 bg-red-600" />
            <span className="text-[10px] md:text-[12px] font-black uppercase tracking-[0.4em] text-red-600">
              Coleção Exclusiva
            </span>
            <div className="h-[2px] w-8 md:w-16 bg-red-600" />
          </motion.div>
          
          <h2 className="text-4xl md:text-6xl font-black italic uppercase tracking-tighter text-black flex items-center justify-center gap-3 leading-tight">
            Categorias <span className="text-gray-200 scale-y-125">/</span> <span className="text-red-600">Destaque</span>
          </h2>
          
          <p className="mt-4 text-gray-400 text-[10px] md:text-xs font-bold uppercase tracking-[0.2em] max-w-lg mx-auto">
            Explore nossa seleção especial de produtos divididos por categorias para facilitar sua escolha
          </p>
        </div>
        
        {/* Carousel de Categorias */}
        <div className="w-full relative max-w-7xl mx-auto group/carousel">
          <button 
            onClick={() => scroll('left')}
            className={`absolute left-0 top-1/2 -translate-y-1/2 -ml-6 z-20 w-12 h-12 bg-black/40 backdrop-blur-md text-white rounded-full shadow-2xl items-center justify-center hover:bg-black hover:scale-110 active:scale-95 transition-all duration-300 ${showLeftArrow ? 'flex opacity-100' : 'hidden md:hidden opacity-0'}`}
          >
            <ChevronLeft className="w-6 h-6 stroke-[3]" />
          </button>

          <div 
            ref={scrollRef}
            onScroll={checkScroll}
            className="w-full overflow-x-auto pb-10 hide-scrollbar scroll-smooth"
          >
            <motion.div 
              className="flex flex-nowrap gap-x-8 w-max px-8"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={{
                hidden: { opacity: 0 },
                visible: {
                  opacity: 1,
                  transition: {
                    staggerChildren: 0.1
                  }
                }
              }}
            >
              {categories.length > 0 ? (
                categories.map((cat) => (
                  <motion.button
                    variants={{
                      hidden: { opacity: 0, scale: 0.8, y: 30 },
                      visible: { opacity: 1, scale: 1, y: 0 }
                    }}
                    key={cat.id}
                    onClick={() => onCategoryClick(cat.name)}
                    className="group flex flex-col items-start shrink-0 transition-all duration-300"
                  >
                    {cat.image && (
                      <div className="w-40 h-56 md:w-52 md:h-72 rounded-2xl overflow-hidden border border-gray-100 bg-[#f9f9f9] shadow-[0_10px_30px_-15px_rgba(0,0,0,0.1)] md:group-hover:shadow-[0_20px_40px_-15px_rgba(220,38,38,0.25)] transition-all duration-500 relative flex items-center justify-center">
                        <img 
                          src={cat.image} 
                          alt={cat.name} 
                          className="w-full h-full object-cover transition-all duration-700 md:group-hover:scale-110" 
                          referrerPolicy="no-referrer"
                        />
                        
                        {/* Overlay Gradiente Layered */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent md:opacity-40 group-hover:opacity-100 transition-opacity duration-500 z-10" />
                        
                        {/* Refined Badge if it exists or just category text */}
                        <div className="absolute top-4 left-4 z-20">
                          <div className="w-1.5 h-6 bg-red-600 rounded-full scale-0 group-hover:scale-100 transition-transform duration-500 origin-top" />
                        </div>

                        {/* Indicador de Hover Refined */}
                        <div className="absolute bottom-6 left-6 right-6 z-20 translate-y-2 opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 transition-all duration-500 flex flex-col gap-1">
                          <span className="text-white text-[10px] font-black uppercase tracking-[0.2em] opacity-70">Coleção</span>
                          <div className="flex items-center justify-between">
                            <span className="text-white text-lg font-black italic uppercase tracking-tighter leading-none">{cat.name}</span>
                            <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30 group-hover:bg-red-600 group-hover:border-red-600 transition-all duration-300">
                              <ChevronRight className="w-4 h-4 text-white" />
                            </div>
                          </div>
                        </div>

                        {/* Mobile label inside image */}
                        <div className="absolute bottom-4 left-4 right-4 z-20 md:hidden flex justify-between items-center">
                           <span className="text-white text-xs font-black italic uppercase tracking-tighter shadow-sm">{cat.name}</span>
                           <ChevronRight className="w-3 h-3 text-white" />
                        </div>
                      </div>
                    )}
                    <div className="hidden md:flex flex-col items-start mt-4 px-1">
                      <span className="text-[12px] font-black italic uppercase tracking-widest text-gray-400 md:group-hover:text-red-600 transition-all duration-300">
                        {cat.name}
                      </span>
                      <div className="w-0 md:group-hover:w-full h-[1px] bg-red-600 transition-all duration-500 mt-1" />
                    </div>
                  </motion.button>
                ))
              ) : (
                <div className="flex gap-6">
                  {[1,2,3,4,5,6].map(i => (
                    <motion.div 
                      key={i} 
                      variants={{
                        hidden: { opacity: 0, scale: 0.8 },
                        visible: { opacity: 1, scale: 1 }
                      }}
                      className="w-40 h-56 md:w-52 md:h-72 bg-gray-100 rounded-2xl animate-pulse border border-gray-50" 
                    />
                  ))}
                </div>
              )}
            </motion.div>
          </div>
          
          <button 
            onClick={() => scroll('right')}
            className={`absolute right-0 top-1/2 -translate-y-1/2 -mr-6 z-20 w-12 h-12 bg-black/40 backdrop-blur-md text-white rounded-full shadow-2xl items-center justify-center hover:bg-black hover:scale-110 active:scale-95 transition-all duration-300 ${showRightArrow ? 'flex opacity-100' : 'hidden md:hidden opacity-0'}`}
          >
            <ChevronRight className="w-6 h-6 stroke-[3]" />
          </button>
        </div>
      </div>
    </section>
  );
};

export default CategorySection;
