
import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Trash2, Plus, Minus, ShoppingCart, CreditCard } from 'lucide-react';
import { CartItem } from '../App';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  onRemove: (id: string, selectedImage?: string, selectedSize?: string) => void;
  onUpdateQuantity: (id: string, delta: number, selectedImage?: string, selectedSize?: string) => void;
  onGoToCheckout: () => void;
  onViewCart: () => void;
  onProductClick: (product: CartItem) => void;
}

const CartDrawer: React.FC<CartDrawerProps> = ({ 
  isOpen, 
  onClose, 
  cart, 
  onRemove, 
  onUpdateQuantity, 
  onGoToCheckout, 
  onViewCart,
  onProductClick 
}) => {
  const subtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 z-[100] backdrop-blur-sm"
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 h-full w-full max-w-lg bg-white z-[101] shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <div>
                <h2 className="text-xl font-black italic text-gray-900 tracking-tighter uppercase flex items-center gap-2">
                  <ShoppingCart className="w-5 h-5 text-blue-600" />
                  Seu Carrinho
                </h2>
                <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mt-1">
                  {totalItems} {totalItems === 1 ? 'item' : 'itens'}
                </p>
              </div>
              <button 
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6">
                    <ShoppingCart className="w-10 h-10 text-gray-200" />
                  </div>
                  <h3 className="text-lg font-black text-gray-900 tracking-tighter uppercase mb-2">Carrinho Vazio</h3>
                  <p className="text-sm text-gray-500 mb-8 max-w-[200px]">
                    Adicione alguns produtos para começar sua compra.
                  </p>
                  <button 
                    onClick={onClose}
                    className="bg-black text-white px-10 py-3 rounded-full font-black uppercase tracking-widest text-[10px] hover:bg-gray-800 transition-all"
                  >
                    Continuar comprando
                  </button>
                </div>
              ) : (
                cart.map((item) => (
                  <div key={item.id + (item.selectedImage || '')} className="flex gap-4 group">
                    <div 
                      onClick={() => { onProductClick(item); onClose(); }}
                      className="w-20 h-20 bg-gray-50 rounded-lg overflow-hidden shrink-0 border border-gray-100 cursor-pointer"
                    >
                      <img 
                        src={item.selectedImage || item.image} 
                        alt={item.name} 
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="flex-grow flex flex-col justify-between py-0.5">
                      <div className="flex justify-between items-start gap-2">
                        <h4 
                          onClick={() => { onProductClick(item); onClose(); }}
                          className="font-normal text-gray-900 text-sm tracking-tight leading-tight cursor-pointer hover:text-gray-600 transition-colors line-clamp-2 uppercase"
                        >
                          {item.name}
                        </h4>
                        {item.selectedSize && (
                          <p className="text-[9px] font-black uppercase text-gray-400 mt-1 tracking-[0.1em]">Tipo: {item.selectedSize}</p>
                        )}
                        <button 
                          onClick={() => onRemove(item.id, item.selectedImage, item.selectedSize)}
                          className="text-gray-300 hover:text-red-500 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center bg-gray-50 rounded-full p-0.5 border border-gray-100">
                          <button 
                            onClick={() => onUpdateQuantity(item.id, -1, item.selectedImage, item.selectedSize)}
                            disabled={item.quantity <= 1}
                            className="w-5 h-5 flex items-center justify-center rounded-full hover:bg-white hover:shadow-sm transition-all disabled:opacity-30"
                          >
                            <Minus className="w-2 h-2" />
                          </button>
                          <span className="w-6 text-center font-black text-[10px] text-gray-900">{item.quantity}</span>
                          <button 
                            onClick={() => onUpdateQuantity(item.id, 1, item.selectedImage, item.selectedSize)}
                            className="w-5 h-5 flex items-center justify-center rounded-full hover:bg-white hover:shadow-sm transition-all"
                          >
                            <Plus className="w-2 h-2" />
                          </button>
                        </div>
                        <p className="font-black text-sm text-black tracking-tighter">
                          {(item.price * item.quantity).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 2 })}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            {cart.length > 0 && (
              <div className="p-6 border-t border-gray-100 bg-gray-50/50">
                <div className="flex justify-between items-end mb-6">
                  <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Subtotal</span>
                  <span className="text-2xl font-black tracking-tighter text-black leading-none">
                    {subtotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="space-y-3">
                  <button 
                    onClick={() => { onViewCart(); onClose(); }}
                    className="w-full bg-black text-white h-14 rounded-full font-black uppercase tracking-widest text-[10px] flex items-center justify-center gap-3 hover:bg-zinc-800 transition-all shadow-lg shadow-black/10"
                  >
                    <ShoppingCart className="w-4 h-4" /> Ver seu Carrinho
                  </button>
                </div>
                <p className="text-center mt-4 text-[8px] font-black uppercase tracking-widest text-gray-400">
                  Frete Grátis em todos os pedidos
                </p>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default CartDrawer;
