
import React, { useState } from 'react';
import { 
  Package, 
  ArrowLeft, 
  Clock, 
  Truck, 
  CheckCircle, 
  XCircle,
  ShoppingBag,
  Trash2,
  ChevronRight,
  Search,
  ExternalLink
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Order, Product } from '../App';

interface OrdersPageProps {
  orders: Order[];
  onContinueShopping: () => void;
  onProductClick: (product: Product) => void;
  onDeleteOrder: (orderId: string) => void;
}

const OrdersPage: React.FC<OrdersPageProps> = ({ orders, onContinueShopping, onProductClick, onDeleteOrder }) => {
  const [orderToDelete, setOrderToDelete] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<'Todos' | Order['status']>('Todos');

  const getStatusInfo = (status: Order['status']) => {
    switch (status) {
      case 'Pendente': return { text: 'Pendente', icon: <Clock className="w-3.5 h-3.5" />, color: 'text-orange-500', bg: 'bg-orange-50', border: 'border-orange-100' };
      case 'Em Rota': return { text: 'A caminho', icon: <Truck className="w-3.5 h-3.5" />, color: 'text-blue-500', bg: 'bg-blue-50', border: 'border-blue-100' };
      case 'Finalizado': return { text: 'Entregue', icon: <CheckCircle className="w-3.5 h-3.5" />, color: 'text-green-500', bg: 'bg-green-50', border: 'border-green-100' };
      case 'Anulado': return { text: 'Cancelado', icon: <XCircle className="w-3.5 h-3.5" />, color: 'text-gray-400', bg: 'bg-gray-50', border: 'border-gray-100' };
      default: return { text: 'Em processamento', icon: <Clock className="w-3.5 h-3.5" />, color: 'text-gray-500', bg: 'bg-gray-50', border: 'border-gray-200' };
    }
  };

  const filteredOrders = activeFilter === 'Todos' 
    ? orders 
    : orders.filter(order => order.status === activeFilter);

  const confirmDelete = () => {
    if (orderToDelete) {
      onDeleteOrder(orderToDelete);
      setOrderToDelete(null);
    }
  };

  if (orders.length === 0) {
    return (
      <div className="flex-grow flex flex-col items-center justify-center py-32 px-4 text-center bg-[#f5f5f5]">
        <div className="w-32 h-32 bg-white rounded-full flex items-center justify-center mb-8 shadow-sm border border-gray-100">
          <ShoppingBag className="w-16 h-16 text-gray-200" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Você ainda não fez compras</h2>
        <p className="text-gray-500 mb-8 max-w-xs mx-auto">Encontre as melhores ofertas e comece a comprar agora mesmo!</p>
        <button 
          onClick={onContinueShopping} 
          className="bg-[#3483fa] hover:bg-[#2968c8] text-white px-12 py-4 rounded-md font-semibold text-sm transition-all shadow-md active:scale-95"
        >
          Ir às compras
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5f5f5] pb-20">
      {/* Mercado Livre Style Header */}
      <div className="bg-[#f2f2f2] pt-8 pb-14 shadow-sm border-b border-gray-200">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="flex items-center justify-between mb-10">
            <button 
              onClick={onContinueShopping} 
              className="flex items-center gap-2 text-gray-500 hover:text-black font-bold text-xs uppercase tracking-[0.1em] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Voltar</span>
            </button>
            <div className="flex items-center gap-2 text-gray-400">
              <Package className="w-4 h-4" />
              <span className="text-[10px] font-black uppercase tracking-[0.2em]">Histórico de Compras</span>
            </div>
          </div>
          <h1 className="text-5xl font-black text-gray-900 tracking-tighter uppercase leading-none">Meus pedidos</h1>
        </div>
      </div>

      <main className="container mx-auto px-4 max-w-5xl -mt-8">
        {/* Filters Box */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6 sticky top-20 z-10 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-2 min-w-max">
            {['Todos', 'Pendente', 'Em Rota', 'Finalizado', 'Anulado'].map((filter) => (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter as any)}
                className={`px-6 py-2.5 rounded-full text-sm font-semibold transition-all whitespace-nowrap ${
                  activeFilter === filter 
                    ? 'bg-[#3483fa] text-white shadow-md' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {filter === 'Todos' ? 'Todos os pedidos' : filter}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <AnimatePresence mode="popLayout">
            {filteredOrders.length > 0 ? (
              filteredOrders.map((order) => {
                const s = getStatusInfo(order.status);
                return (
                  <motion.div 
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    key={order.id} 
                    className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden group hover:shadow-md transition-shadow"
                  >
                    {/* Header do Card */}
                    <div className="px-6 py-4 bg-white border-b border-gray-100 flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-bold ${s.color} ${s.bg} ${s.border} border`}>
                          {s.icon}
                          {s.text}
                        </div>
                        <span className="text-xs text-gray-400 font-medium hidden sm:inline">
                          Pedido #{order.id.slice(0, 8).toUpperCase()} • {order.date}
                        </span>
                      </div>
                      <div className="flex items-center gap-4">
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            setOrderToDelete(order.id);
                          }} 
                          className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-full transition-all"
                          title="Remover do histórico"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Itens do Pedido */}
                    <div className="divide-y divide-gray-50">
                      {order.items.map((item, idx) => (
                        <div 
                          key={`${order.id}-${idx}`} 
                          onClick={() => onProductClick(item)}
                          className="p-6 flex flex-col sm:flex-row gap-6 hover:bg-gray-50 cursor-pointer transition-colors relative"
                        >
                          <div className="w-24 h-24 bg-white border border-gray-100 rounded-lg overflow-hidden shrink-0 flex items-center justify-center group-hover:scale-105 transition-transform">
                            {(item.selectedImage || item.image) && (
                              <img 
                                src={item.selectedImage || item.image} 
                                alt={item.name} 
                                className="w-full h-full object-cover" 
                              />
                            )}
                          </div>
                          
                          <div className="flex-grow flex flex-col justify-center gap-2">
                            <h4 className="font-bold text-lg text-gray-900 leading-tight">
                              {item.name}
                            </h4>
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                              <span className="text-sm font-medium text-gray-500">Qtd: {item.quantity}</span>
                              {item.selectedSize && <span className="text-sm font-medium text-gray-500">Tamanho: {item.selectedSize}</span>}
                              <span className="text-sm font-bold text-[#00a650]">Entrega grátis</span>
                            </div>
                          </div>

                          <div className="flex flex-col items-start sm:items-end justify-center min-w-[120px] gap-2">
                            <span className="font-bold text-2xl text-gray-900">
                              {(item.price * item.quantity).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                            </span>
                            <button className="text-[#3483fa] text-sm font-semibold hover:underline flex items-center gap-1 group/link">
                              Ver detalhe
                              <ChevronRight className="w-4 h-4 group-hover/link:translate-x-0.5 transition-transform" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Footer do Card */}
                    <div className="px-6 py-5 bg-[#fcfcfc] border-t border-gray-100 flex flex-col sm:flex-row justify-between items-center gap-4">
                      <div className="flex items-center gap-6">
                        <div className="flex flex-col">
                          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-[0.15em] leading-none mb-2">Total Pago</span>
                          <span className="text-2xl font-black text-gray-900 tracking-tighter uppercase">{order.total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-100/50">Pagamento Confirmado</span>
                      </div>
                    </div>
                  </motion.div>
                );
              })
            ) : (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="py-32 text-center bg-white rounded-lg border border-dashed border-gray-300"
              >
                <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Search className="w-8 h-8 text-gray-200" />
                </div>
                <p className="text-gray-400 font-bold text-sm">Nenhum pedido encontrado neste filtro</p>
                <button 
                  onClick={() => setActiveFilter('Todos')}
                  className="text-[#3483fa] font-bold text-sm mt-2 hover:underline"
                >
                  Limpar todos os filtros
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Delete Confirmation Modal - ML Style */}
      <AnimatePresence>
        {orderToDelete && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white p-10 rounded-xl shadow-2xl w-full max-w-sm text-center"
            >
              <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
                <Trash2 className="w-10 h-10 text-red-500" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Excluir registro?</h3>
              <p className="text-gray-500 text-sm mb-8">Essa ação irá remover permanentemente o registro deste pedido do seu histórico.</p>
              
              <div className="flex flex-col gap-3">
                <button 
                  onClick={confirmDelete}
                  className="w-full py-4 bg-red-500 text-white font-bold rounded-md hover:bg-red-600 transition-colors shadow-lg shadow-red-500/20"
                >
                  Sim, excluir agora
                </button>
                <button 
                  onClick={() => setOrderToDelete(null)}
                  className="w-full py-4 bg-white text-[#3483fa] font-bold hover:bg-gray-50 transition-colors"
                >
                  Manter no histórico
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default OrdersPage;
