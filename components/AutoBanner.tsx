import React, { useState, useCallback } from 'react';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { Banner } from '../App';
import { motion, AnimatePresence } from 'motion/react';

interface AutoBannerProps {
  banners: Banner[];
}

const DEFAULT_SLIDES = [
  {
    id: '1',
    image: '/banners/banner-cori_001.png',
    title: '',
    subtitle: ' ',
    link: '#categories-section',
    buttonText: 'Ver Categorias'
  },
  {
    id: '2',
    image: '/banners/banner_001.png',
    title: '',
    subtitle: '',
    link: '#featured-products-section',
    buttonText: 'Explorar Oferta'
  },
  {
    id: '3',
    image: '/banners/banner_002.png',
    title: '',
    subtitle: '',
    link: '#flash-offers-section',
    buttonText: 'Ofertas Relâmpago'
  },
  {
    id: '4',
    image: '/banners/banner_03.png',
    title: '',
    subtitle: '',
    link: '#footer-section',
    buttonText: 'Nossas Redes'
  }
];

const AutoBanner: React.FC<AutoBannerProps> = ({ banners }) => {
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState(0); // 1 for next, -1 for prev

  const slides = banners.length > 0 ? banners : DEFAULT_SLIDES;

  const nextSlide = useCallback(() => {
    setDirection(1);
    setCurrent((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
  }, [slides.length]);

  const prevSlide = useCallback(() => {
    setDirection(-1);
    setCurrent((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  }, [slides.length]);

  const handleManualChange = (index: number) => {
    if (index === current) return;
    setDirection(index > current ? 1 : -1);
    setCurrent(index);
  };

  const variants = {
    enter: (direction: number) => ({
      x: direction > 0 ? '100%' : '-100%',
      opacity: 0
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1
    },
    exit: (direction: number) => ({
      zIndex: 0,
      x: direction < 0 ? '100%' : '-100%',
      opacity: 0
    })
  };

  return (
    <div className="relative w-full h-[450px] md:h-[580px] lg:h-[650px] overflow-hidden bg-black group">
      <div className="relative w-full h-full">
        <AnimatePresence initial={false} custom={direction} mode="popLayout">
          <motion.div
            key={current}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{
              x: { type: "spring", stiffness: 300, damping: 30 },
              opacity: { duration: 0.5 }
            }}
            className="absolute inset-0 w-full h-full"
          >
            <div className="absolute inset-0 z-0">
              {slides[current].image && (
                <img
                  src={slides[current].image}
                  alt={slides[current].title}
                  draggable="false"
                  onContextMenu={(e) => e.preventDefault()}
                  className="w-full h-full object-cover object-center select-none pointer-events-none"
                />
              )}
            </div>

            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-black/60 z-10" />
            
            <div className="absolute inset-0 z-20 flex items-center justify-center md:justify-start text-center md:text-left px-6 md:px-20 lg:px-32">
              <div className="max-w-4xl">
                {slides[current].title && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                  >
                    <div className="overflow-hidden mb-1">
                      <span className="block text-yellow-400 text-[10px] md:text-xs font-black uppercase tracking-[0.4em]">
                        Lançamento Exclusivo
                      </span>
                    </div>
                    
                    <div className="overflow-hidden mb-4">
                      <h2 className="text-white text-2xl md:text-5xl lg:text-6xl font-black tracking-tighter leading-none uppercase">
                        {slides[current].title}
                      </h2>
                    </div>
                  </motion.div>
                )}

                {slides[current].subtitle && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="overflow-hidden"
                  >
                    <p className="text-white/80 text-xs md:text-base lg:text-lg font-medium max-w-xl mx-auto md:mx-0">
                      {slides[current].subtitle}
                    </p>
                  </motion.div>
                )}

                {/* Botão de Ação */}
                {slides[current].link && slides[current].buttonText && (
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                    className="mt-8 flex justify-center md:justify-start"
                  >
                    {slides[current].link.startsWith('#') ? (
                      <button 
                        onClick={(e) => {
                          e.preventDefault();
                          const element = document.getElementById(slides[current].link!.substring(1));
                          if (element) {
                            const offset = -100;
                            const bodyRect = document.body.getBoundingClientRect().top;
                            const elementRect = element.getBoundingClientRect().top;
                            const elementPosition = elementRect - bodyRect;
                            const offsetPosition = elementPosition + offset;

                            window.scrollTo({
                              top: offsetPosition,
                              behavior: 'smooth'
                            });
                          }
                        }}
                        className="inline-flex bg-white/20 hover:bg-white backdrop-blur-md text-white hover:text-black border border-white/20 px-8 py-3.5 rounded-full font-black uppercase text-[10px] tracking-[0.2em] transition-all items-center gap-3 active:scale-95 group shadow-2xl cursor-pointer"
                      >
                        {slides[current].buttonText}
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                      </button>
                    ) : (
                      <a 
                        href={slides[current].link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex bg-white/20 hover:bg-white backdrop-blur-md text-white hover:text-black border border-white/20 px-8 py-3.5 rounded-full font-black uppercase text-[10px] tracking-[0.2em] transition-all items-center gap-3 active:scale-95 group shadow-2xl"
                      >
                        {slides[current].buttonText}
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                      </a>
                    )}
                  </motion.div>
                )}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="absolute inset-0 z-30 hidden md:flex items-center justify-between px-4 md:px-8 pointer-events-none">
        <button onClick={prevSlide} className="w-12 h-12 flex items-center justify-center bg-white/10 hover:bg-white text-white hover:text-black rounded-full backdrop-blur-md transition-all duration-300 pointer-events-auto opacity-0 group-hover:opacity-100">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <button onClick={nextSlide} className="w-12 h-12 flex items-center justify-center bg-white/10 hover:bg-white text-white hover:text-black rounded-full backdrop-blur-md transition-all duration-300 pointer-events-auto opacity-0 group-hover:opacity-100">
          <ChevronRight className="w-6 h-6" />
        </button>
      </div>

      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 flex gap-3">
        {slides.map((_, idx) => (
          <button 
            key={idx} 
            onClick={() => handleManualChange(idx)} 
            className={`h-1 rounded-full transition-all duration-300 ${idx === current ? 'w-10 md:w-14 bg-white' : 'w-2 bg-white/30 hover:bg-white/50'}`}
            aria-label={`Ir para slide ${idx + 1}`}
          />
        ))}
      </div>
    </div>
  );
};

export default AutoBanner;
