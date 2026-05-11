
import React from 'react';
import { Trash2, Plus, Minus, ArrowLeft, ShoppingCart, CreditCard } from 'lucide-react';
import { CartItem } from '../App';

interface CartPageProps {
  cart: CartItem[];
  onRemove: (id: string, selectedImage?: string, selectedSize?: string) => void;
  onUpdateQuantity: (id: string, delta: number, selectedImage?: string, selectedSize?: string) => void;
  onContinueShopping: () => void;
  onGoToCheckout: () => void;
  onProductClick: (product: CartItem) => void;
}

const CartPage: React.FC<CartPageProps> = ({ cart, onRemove, onUpdateQuantity, onContinueShopping, onGoToCheckout, onProductClick }) => {
  const subtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);
  const total = subtotal;

  if (cart.length === 0) {
    return (
      <div className="flex-grow flex flex-col items-center justify-center py-32 px-4 text-center">
        <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6">
          <ShoppingCart className="w-8 h-8 text-gray-300" />
        </div>
        <h2 className="text-2xl font-black text-gray-900 tracking-tight uppercase mb-3">Seu carrinho está vazio</h2>
        <p className="text-gray-500 mb-10 max-w-sm mx-auto text-sm">Parece que você ainda não adicionou nada. Que tal dar uma olhada nas novidades?</p>
        <button 
          onClick={onContinueShopping} 
          className="bg-black text-white px-8 py-4 rounded-full font-black uppercase tracking-widest text-[10px] flex items-center gap-3 hover:bg-gray-800 transition-all active:scale-95"
        >
          <ArrowLeft className="w-4 h-4" /> Voltar para a Loja
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5f5f5] selection:bg-black selection:text-white pb-20">
      <main className="container mx-auto px-4 py-8 md:py-12 max-w-6xl">
        <div className="flex flex-col lg:flex-row gap-6 items-start">
          {/* Product List Section */}
          <div className="flex-grow w-full space-y-4">
            <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
              <header className="px-6 py-5 border-b border-gray-50 flex items-center justify-between">
                <h1 className="text-xl font-black italic uppercase tracking-tighter text-gray-900 flex items-center gap-2">
                  <ShoppingCart className="w-5 h-5 text-blue-600" />
                  Produtos no Carrinho
                </h1>
              </header>

              <div className="divide-y divide-gray-50">
                {cart.map((item) => (
                  <div 
                    key={item.id + (item.selectedImage || '') + (item.selectedSize || '')} 
                    className="group flex gap-4 md:gap-8 p-6 hover:bg-gray-50/50 transition-colors"
                  >
                    {/* Product Image */}
                    <div 
                      onClick={() => onProductClick(item)}
                      className="w-24 h-24 md:w-32 md:h-32 bg-white rounded-md overflow-hidden shrink-0 cursor-pointer border border-gray-100 flex items-center justify-center"
                    >
                      {(item.selectedImage || item.image) && (
                        <img 
                          src={item.selectedImage || item.image} 
                          alt={item.name} 
                          className="w-full h-full object-cover mix-blend-multiply group-hover:scale-110 transition-transform duration-500" 
                          referrerPolicy="no-referrer"
                        />
                      )}
                    </div>
                    
                    {/* Product Details */}
                    <div className="flex-grow flex flex-col pt-1">
                      <div className="flex justify-between items-start gap-4">
                        <div className="space-y-1">
                          <h3 
                            onClick={() => onProductClick(item)}
                            className="font-semibold text-gray-900 text-sm md:text-base leading-tight cursor-pointer hover:text-blue-600 transition-colors line-clamp-2"
                          >
                            {item.name}
                          </h3>
                          {item.selectedSize && (
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Tipo: {item.selectedSize}</p>
                          )}
                          <div className="flex items-center gap-4 mt-2">
                             <button 
                              onClick={() => onRemove(item.id, item.selectedImage, item.selectedSize)} 
                              className="text-xs font-bold text-blue-500 hover:text-blue-600 transition-colors"
                            >
                              Excluir
                            </button>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <div className="flex flex-col items-end">
                             <p className="font-bold text-lg md:text-xl text-gray-900 tracking-tight">
                              {(item.price * item.quantity).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 2 })}
                            </p>
                            {item.oldPrice && (
                              <p className="text-[10px] text-gray-400 line-through font-medium">
                                {(item.oldPrice * item.quantity).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 2 })}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Quantity Selector - Mercado Livre Style */}
                      <div className="mt-auto flex items-center gap-3 pt-4">
                        <div className="flex items-center border border-gray-200 rounded-md bg-white">
                          <button 
                            onClick={() => onUpdateQuantity(item.id, -1, item.selectedImage, item.selectedSize)} 
                            className="w-8 h-8 flex items-center justify-center text-blue-500 hover:bg-gray-50 transition-colors disabled:opacity-20"
                            disabled={item.quantity <= 1}
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-10 text-center font-semibold text-xs text-gray-900">{item.quantity}</span>
                          <button 
                            onClick={() => onUpdateQuantity(item.id, 1, item.selectedImage, item.selectedSize)} 
                            className="w-8 h-8 flex items-center justify-center text-blue-500 hover:bg-gray-50 transition-colors"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <span className="text-[10px] text-gray-400 font-medium">Disponível em estoque</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>


          </div>

          {/* Sticky Summary Section */}
          <div className="w-full lg:w-[380px] shrink-0 lg:sticky lg:top-24">
            <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-bold text-gray-900 border-b border-gray-50 pb-4 mb-5">Resumo da compra</h2>
              
              <div className="space-y-4 mb-6">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-500">Produtos ({totalItems})</span>
                  <span className="text-gray-900">{subtotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 2 })}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-500">Frete</span>
                  <span className="text-[#00a650] font-semibold">Grátis</span>
                </div>
                <div className="pt-5 border-t border-gray-50 flex justify-between items-center">
                  <span className="font-bold text-gray-900">Total</span>
                  <div className="text-right">
                    <span className="text-2xl font-bold text-gray-900 block">
                      {total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <button 
                  onClick={onContinueShopping}
                  className="w-full bg-black text-white h-12 rounded-md font-bold uppercase tracking-widest text-[10px] flex items-center justify-center gap-3 hover:bg-zinc-800 transition-all shadow-md shadow-black/10"
                >
                  Continuar comprando
                </button>
                <p className="text-[10px] text-gray-400 text-center px-4 leading-tight">
                  Os preços e frete podem ser alterados no checkout dependendo da sua localização.
                </p>
              </div>

              <div className="mt-6 flex flex-col gap-3">
                <div className="flex items-center gap-3 text-[10px] text-gray-500 font-medium">
                  <CreditCard className="w-4 h-4 text-gray-400" />
                  <span>Pagamento seguro via Mercado Pago</span>
                </div>
              </div>
            </div>
            
            <button 
              onClick={onContinueShopping}
              className="w-full flex items-center justify-center gap-2 mt-6 text-sm font-bold text-blue-500 hover:text-blue-600 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Voltar ao início
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default CartPage;
