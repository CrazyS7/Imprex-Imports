
import React, { useState, useEffect } from 'react';
import { ChevronUp } from 'lucide-react';

interface ScrollToTopProps {
  bottom?: string;
}

const ScrollToTop: React.FC<ScrollToTopProps> = ({ bottom = 'bottom-8' }) => {
  const [isVisible, setIsVisible] = useState(false);

  // Show button when page is scrolled down
  const toggleVisibility = () => {
    if (window.pageYOffset > 300) {
      setIsVisible(true);
    } else {
      setIsVisible(false);
    }
  };

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  useEffect(() => {
    window.addEventListener('scroll', toggleVisibility);
    return () => window.removeEventListener('scroll', toggleVisibility);
  }, []);

  return (
    <div className={`fixed ${bottom} right-8 z-50 transition-all duration-500`}>
      <button
        type="button"
        onClick={scrollToTop}
        className={`
          p-3 rounded-none bg-black text-white shadow-2xl transition-all duration-300 transform
          hover:bg-gray-800 hover:scale-110 active:scale-95
          ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10 pointer-events-none'}
        `}
        aria-label="Voltar ao topo"
      >
        <ChevronUp className="w-5 h-5 stroke-[3]" />
      </button>
    </div>
  );
};

export default ScrollToTop;
