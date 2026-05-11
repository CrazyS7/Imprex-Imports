
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, 
  Truck, 
  ShieldCheck, 
  Loader2, 
  Lock, 
  Zap, 
  AlertCircle, 
  ShoppingBag, 
  CheckCircle2,
  User,
  Mail,
  Phone,
  MapPin
} from 'lucide-react';
import { CartItem } from '../App';

interface CheckoutPageProps {
  cart: CartItem[];
  isLoading?: boolean;
  onBackToCart: () => void;
  onOrderComplete: (data: { name: string, email: string, phone: string, cpf: string, address: any }) => void;
  showNotification: (message: string, type?: 'success' | 'error') => void;
  logoUrl?: string;
  storeName?: string;
  paymentMethods?: {
    pix: string;
    picpay: string;
    nubank: string;
    visa: string;
    mastercard: string;
  };
  checkoutConfig?: {
    bannerUrl: string;
    videoUrl?: string;
  };
}

const CheckoutPage: React.FC<CheckoutPageProps> = ({ 
  cart, 
  isLoading = false,
  onBackToCart, 
  onOrderComplete, 
  showNotification, 
  checkoutConfig,
  logoUrl,
  storeName,
  paymentMethods = {
    pix: 'https://upload.wikimedia.org/wikipedia/commons/a/a2/Logo_pix.png',
    picpay: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b5/PicPay_logo.svg/1280px-PicPay_logo.svg.png',
    nubank: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f7/Nubank_logo_2021.svg/1200px-Nubank_logo_2021.svg.png',
    visa: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Visa_Inc._logo.svg/2560px-Visa_Inc._logo.svg.png',
    mastercard: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/Mastercard-logo.svg/1280px-Mastercard-logo.svg.png'
  }
}) => {
  const [loadingCep, setLoadingCep] = useState(false);
  const [address, setAddress] = useState({ 
    cep: '', 
    logradouro: '', 
    bairro: '', 
    localidade: '', 
    uf: '', 
    numero: '', 
    complemento: '' 
  });
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [cpf, setCpf] = useState('');
  const [triedToFinish, setTriedToFinish] = useState(false);
  const [cepEntered, setCepEntered] = useState(false);
  const [emailFromHistory, setEmailFromHistory] = useState(false);

  React.useEffect(() => {
    const savedEmail = localStorage.getItem('checkout_email');
    if (savedEmail) {
      setEmail(savedEmail);
      setEmailFromHistory(true);
    }
  }, []);

  const total = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const firstItem = cart[0];

  const formatCpf = (value: string) => {
    const cleaned = value.replace(/\D/g, '');
    let formatted = cleaned;
    if (cleaned.length > 3) formatted = cleaned.slice(0, 3) + '.' + cleaned.slice(3);
    if (cleaned.length > 6) formatted = formatted.slice(0, 7) + '.' + formatted.slice(7);
    if (cleaned.length > 9) formatted = formatted.slice(0, 11) + '-' + formatted.slice(11);
    return formatted.slice(0, 14);
  };

  const formatCep = (value: string) => {
    const cleaned = value.replace(/\D/g, '');
    let formatted = cleaned;
    if (cleaned.length > 2) {
      formatted = cleaned.slice(0, 2) + '.' + cleaned.slice(2);
    }
    if (cleaned.length > 5) {
      formatted = cleaned.slice(0, 2) + '.' + cleaned.slice(2, 5) + '-' + cleaned.slice(5);
    }
    return formatted.slice(0, 10);
  };

  const formatPhone = (value: string) => {
    const cleaned = value.replace(/\D/g, '');
    let formatted = cleaned;
    if (cleaned.length > 0) formatted = '(' + cleaned;
    if (cleaned.length > 2) formatted = '(' + cleaned.slice(0, 2) + ') ' + cleaned.slice(2);
    if (cleaned.length > 7) formatted = '(' + cleaned.slice(0, 2) + ') ' + cleaned.slice(2, 7) + '-' + cleaned.slice(7);
    if (cleaned.length === 11) formatted = '(' + cleaned.slice(0, 2) + ') ' + cleaned.slice(2, 7) + '-' + cleaned.slice(7);
    return formatted.slice(0, 15);
  };
  
  const fetchCep = async (cepValue: string) => {
    const cleaned = cepValue.replace(/\D/g, '');
    if (cleaned.length === 8) {
      setLoadingCep(true);
      try {
        const res = await fetch(`https://brasilapi.com.br/api/cep/v1/${cleaned}`);
        const data = await res.json();
        if (data.street) {
          setAddress(prev => ({ 
            ...prev, 
            logradouro: data.street || '', 
            bairro: data.neighborhood || '', 
            localidade: data.city || '', 
            uf: data.state || '', 
            cep: formatCep(data.cep || cepValue) 
          }));
          setCepEntered(true);
        }
      } catch (err) {
        showNotification("CEP não encontrado.", "error");
      } finally { 
        setLoadingCep(false); 
      }
    }
  };

  const handleFinish = () => {
    setTriedToFinish(true);
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const isCpfValid = cpf.replace(/\D/g, '').length === 11;
    const isCepValid = address.cep.replace(/\D/g, '').length === 8;
    
    if(!name || name.length < 3 || !phone || phone.length < 14 || !email || !emailRegex.test(email) || !isCpfValid || !isCepValid) {
      showNotification("Por favor, preencha todos os campos corretamente.", "error");
      return;
    }
    localStorage.setItem('checkout_email', email);
    onOrderComplete({ name, email, phone, cpf, address });
  };

  if (isLoading) {
    return (
      <div className="flex-grow flex flex-col items-center justify-center py-20 px-4 space-y-4">
        <Loader2 className="w-12 h-12 text-black animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Verificando seu carrinho...</p>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="flex-grow flex flex-col items-center justify-center py-20 px-4 text-center">
        <ShoppingBag className="w-20 h-20 text-gray-100 mb-6" />
        <h2 className="text-3xl font-black text-gray-900 tracking-tighter uppercase mb-4">Carrinho Vazio</h2>
        <button onClick={onBackToCart} className="bg-black text-white px-8 py-4 font-black uppercase tracking-widest text-xs">Voltar</button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f2f2f2] font-sans selection:bg-[#fd384f] selection:text-white">
      {/* Top Navigation - AliExpress Minimal Style */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 left-0 right-0 z-[100] h-16 flex items-center">
        <div className="container mx-auto px-4 flex items-center justify-between">
          <div className="flex items-center gap-4 lg:gap-8">
            <button 
              onClick={onBackToCart}
              className="flex items-center gap-1 text-gray-600 hover:text-[#fd384f] transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span className="hidden md:block text-sm font-medium">Voltar</span>
            </button>
            <div className="h-4 w-px bg-gray-200 hidden md:block" />
            <h1 className="text-xl font-bold text-gray-900">Finalizar Compra</h1>
          </div>

          <div className="hidden lg:flex items-center gap-12">
            <div className="flex flex-col items-center">
              <div className="w-8 h-8 rounded-full bg-[#fd384f] text-white flex items-center justify-center text-xs font-bold shadow-md shadow-[#fd384f]/20">1</div>
              <span className="text-[10px] font-bold text-[#fd384f] mt-1 uppercase tracking-tight">Checkout</span>
            </div>
            <div className="w-16 h-0.5 bg-gray-100" />
            <div className="flex flex-col items-center opacity-40">
              <div className="w-8 h-8 rounded-full border-2 border-gray-300 flex items-center justify-center text-xs font-bold text-gray-400">2</div>
              <span className="text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-tight">Pagamento</span>
            </div>
            <div className="w-16 h-0.5 bg-gray-100" />
            <div className="flex flex-col items-center opacity-40">
              <div className="w-8 h-8 rounded-full border-2 border-gray-300 flex items-center justify-center text-xs font-bold text-gray-400">3</div>
              <span className="text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-tight">Concluído</span>
            </div>
          </div>

          <div className="flex items-center gap-2 px-3 py-1.5 bg-green-50 rounded-full border border-green-100">
            <ShieldCheck className="w-4 h-4 text-green-600" />
            <span className="text-[10px] font-bold text-green-600 uppercase tracking-tight">Secure</span>
          </div>
        </div>
      </nav>

      {/* AliExpress Style Notification Banner */}
      <div className="bg-[#fff1f0] border-b border-[#ffccc7] py-2 px-4 shadow-sm">
        <div className="max-w-[1200px] mx-auto flex items-center justify-center gap-2">
          <Zap className="w-3.5 h-3.5 text-[#ff4d4f] fill-[#ff4d4f]" />
          <span className="text-xs text-[#ff4d4f] font-bold">
            Promoção Limitada: Seus itens estão reservados por tempo limitado.
          </span>
        </div>
      </div>

      <div className="max-w-[1200px] mx-auto px-4 lg:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Content */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-8 space-y-6"
        >
          {/* Main Product Feature - AliExpress Style */}
          {firstItem && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 md:p-6 flex flex-col md:flex-row gap-6"
            >
              <div className="w-40 h-40 md:w-32 md:h-32 bg-gray-50 rounded-lg flex items-center justify-center overflow-hidden border border-gray-100 shrink-0 mx-auto md:mx-0">
                <img src={firstItem.selectedImage || firstItem.image} className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 flex flex-col justify-between py-1">
                <div>
                  <h2 className="text-lg font-bold text-gray-900 leading-tight line-clamp-2 mb-2">
                    {firstItem.name}
                  </h2>
                  <div className="flex items-center gap-3">
                    <span className="text-xl font-bold text-[#fd384f]">R$ {firstItem.price.toFixed(2)}</span>
                    <span className="text-sm text-gray-400 line-through">R$ {(firstItem.price * 1.5).toFixed(2)}</span>
                    <span className="text-xs bg-[#fff1f0] text-[#fd384f] px-1.5 py-0.5 rounded font-bold">-33%</span>
                  </div>
                </div>
                
                <div className="flex items-center gap-4 mt-4 md:mt-0 pt-4 border-t border-gray-50 md:border-t-0 md:pt-0">
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase text-gray-400 font-bold tracking-tight">Quantidade</span>
                    <span className="text-sm font-bold text-gray-900">{firstItem.quantity} unidades</span>
                  </div>
                  {firstItem.selectedSize && (
                    <div className="flex flex-col border-l border-gray-200 pl-4">
                      <span className="text-[10px] uppercase text-gray-400 font-bold tracking-tight">Variação</span>
                      <span className="text-sm font-bold text-gray-900">{firstItem.selectedSize}</span>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* Form Card - AliExpress Style */}
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden"
          >
            <div className="bg-gray-50/50 px-6 py-4 border-b border-gray-100 flex items-center gap-3">
              <MapPin className="w-5 h-5 text-gray-600" />
              <h3 className="text-base font-bold text-gray-900">Endereço de Entrega</h3>
            </div>
            
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="md:col-span-2">
                  <label className="text-xs font-bold text-gray-500 mb-1.5 block">Nome Completo</label>
                  <input 
                    type="text" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full h-11 bg-white border border-gray-300 rounded-lg px-4 text-sm font-medium focus:border-[#fd384f] focus:ring-1 focus:ring-[#fd384f] transition-all outline-none"
                    placeholder="Nome completo do destinatário"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-500 mb-1.5 block">CPF</label>
                  <input 
                    type="text" 
                    value={cpf}
                    onChange={(e) => setCpf(formatCpf(e.target.value))}
                    className="w-full h-11 bg-white border border-gray-300 rounded-lg px-4 text-sm font-medium focus:border-[#fd384f] focus:ring-1 focus:ring-[#fd384f] transition-all outline-none"
                    placeholder="000.000.000-00"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-500 mb-1.5 block">WhatsApp / Telefone</label>
                  <input 
                    type="text" 
                    value={phone}
                    onChange={(e) => setPhone(formatPhone(e.target.value))}
                    className="w-full h-11 bg-white border border-gray-300 rounded-lg px-4 text-sm font-medium focus:border-[#fd384f] focus:ring-1 focus:ring-[#fd384f] transition-all outline-none"
                    placeholder="(00) 00000-0000"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="text-xs font-bold text-gray-500 mb-1.5 block">E-mail para Confirmação</label>
                  <input 
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full h-11 bg-white border border-gray-300 rounded-lg px-4 text-sm font-medium focus:border-[#fd384f] focus:ring-1 focus:ring-[#fd384f] transition-all outline-none"
                    placeholder="Ex: seu@email.com"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="text-xs font-bold text-gray-500 mb-1.5 block">CEP</label>
                  <div className="relative">
                    <input 
                      type="text" 
                      value={address.cep}
                      onChange={(e) => {
                        const val = formatCep(e.target.value);
                        setAddress({...address, cep: val});
                        if(val.replace(/\D/g, '').length === 8) fetchCep(val);
                      }}
                      className="w-full h-11 bg-white border border-gray-300 rounded-lg px-4 text-sm font-medium focus:border-[#fd384f] focus:ring-1 focus:ring-[#fd384f] transition-all outline-none"
                      placeholder="00000-000"
                    />
                    {loadingCep && <Loader2 className="absolute right-3 top-3 w-5 h-5 animate-spin text-gray-400" />}
                  </div>
                </div>

                <AnimatePresence>
                  {cepEntered && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-5 pt-2"
                    >
                      <div className="md:col-span-2">
                        <label className="text-xs font-bold text-gray-500 mb-1.5 block">Rua / Logradouro</label>
                        <input 
                          type="text"
                          value={address.logradouro}
                          onChange={(e) => setAddress({...address, logradouro: e.target.value})}
                          className="w-full h-11 bg-white border border-gray-300 rounded-lg px-4 text-sm font-medium focus:border-[#fd384f] focus:ring-1 focus:ring-[#fd384f] outline-none"
                          placeholder="Nome da rua"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-gray-500 mb-1.5 block">Bairro</label>
                        <input 
                          type="text"
                          value={address.bairro}
                          onChange={(e) => setAddress({...address, bairro: e.target.value})}
                          className="w-full h-11 bg-white border border-gray-300 rounded-lg px-4 text-sm font-medium focus:border-[#fd384f] focus:ring-1 focus:ring-[#fd384f] outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-gray-500 mb-1.5 block">Cidade</label>
                        <input 
                          type="text"
                          value={address.localidade}
                          onChange={(e) => setAddress({...address, localidade: e.target.value})}
                          className="w-full h-11 bg-white border border-gray-300 rounded-lg px-4 text-sm font-medium focus:border-[#fd384f] focus:ring-1 focus:ring-[#fd384f] outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-gray-500 mb-1.5 block">Número</label>
                        <input 
                          type="text" 
                          value={address.numero}
                          onChange={(e) => setAddress({...address, numero: e.target.value})}
                          className="w-full h-11 bg-white border border-gray-300 rounded-lg px-4 text-sm font-medium focus:border-[#fd384f] focus:ring-1 focus:ring-[#fd384f] outline-none"
                          placeholder="Nº"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-gray-500 mb-1.5 block">UF (Estado)</label>
                        <input 
                          type="text"
                          maxLength={2}
                          value={address.uf}
                          onChange={(e) => setAddress({...address, uf: e.target.value.toUpperCase()})}
                          className="w-full h-11 bg-white border border-gray-300 rounded-lg px-4 text-sm font-medium focus:border-[#fd384f] focus:ring-1 focus:ring-[#fd384f] outline-none"
                          placeholder="Ex: SP"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="text-xs font-bold text-gray-500 mb-1.5 block">Complemento</label>
                        <input 
                          type="text"
                          value={address.complemento}
                          onChange={(e) => setAddress({...address, complemento: e.target.value})}
                          className="w-full h-11 bg-white border border-gray-300 rounded-lg px-4 text-sm font-medium focus:border-[#fd384f] focus:ring-1 focus:ring-[#fd384f] outline-none"
                          placeholder="Apto, bloco, etc..."
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>

          {/* Payment Card - AliExpress Style */}
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden"
          >
            <div className="bg-gray-50/50 px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Lock className="w-5 h-5 text-gray-600" />
                <h3 className="text-base font-bold text-gray-900">Métodos de Pagamento</h3>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-green-600" />
                <span className="text-[10px] font-bold text-green-600 uppercase">Protegido</span>
              </div>
            </div>

            <div className="p-6">
              <div className="border-2 border-[#fd384f] rounded-xl p-4 bg-[#fff1f0]/20 flex items-center justify-between cursor-pointer group">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center p-2 border border-gray-200 shadow-sm transition-transform group-hover:scale-105">
                    <img src={paymentMethods.pix} className="w-full h-full object-contain" />
                  </div>
                  <div>
                    <p className="font-bold text-gray-900 border-b-2 border-transparent">Pagamento via PIX</p>
                    <p className="text-[10px] text-[#fd384f] font-bold uppercase tracking-tight">Liberação instantânea + Brinde surpresa</p>
                  </div>
                </div>
                <div className="w-6 h-6 rounded-full bg-[#fd384f] flex items-center justify-center ring-4 ring-[#fd384f]/10">
                  <div className="w-2.5 h-2.5 bg-white rounded-full" />
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-6 justify-center md:justify-start opacity-60">
                <img src={paymentMethods.visa} className="h-4 object-contain" />
                <img src={paymentMethods.mastercard} className="h-4 object-contain" />
                <img src={paymentMethods.picpay} className="h-4 object-contain" />
                <img src={paymentMethods.nubank} className="h-4 object-contain" />
              </div>
            </div>
          </motion.div>

          {/* Order Summary Items - AliExpress Style */}
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden"
          >
            <div className="bg-gray-50/50 px-6 py-4 border-b border-gray-100 flex items-center gap-3">
              <ShoppingBag className="w-5 h-5 text-gray-600" />
              <h3 className="text-base font-bold text-gray-900">Revisão do Pedido</h3>
            </div>

            <div className="p-6 divide-y divide-gray-100">
              {cart.map((item, idx) => (
                <div key={idx} className="py-4 first:pt-0 last:pb-0 flex items-start gap-4">
                  <div className="w-20 h-20 bg-gray-50 rounded-lg flex items-center justify-center border border-gray-100 shrink-0 overflow-hidden">
                    <img src={item.selectedImage || item.image} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-sm font-medium text-gray-900 line-clamp-1">{item.name}</h4>
                    <div className="flex items-center gap-3 mt-1">
                      <p className="text-xs text-gray-400">Qtd: {item.quantity}</p>
                      {item.selectedSize && (
                        <>
                          <span className="w-1 h-1 bg-gray-300 rounded-full" />
                          <p className="text-xs text-gray-500 font-medium">Tam: {item.selectedSize}</p>
                        </>
                      )}
                    </div>
                    <div className="flex items-center justify-between mt-2">
                       <span className="text-sm font-bold text-gray-900">R$ {item.price.toFixed(2)}</span>
                       <span className="text-[10px] text-green-600 font-bold bg-green-50 px-1.5 py-0.5 rounded">Frete Grátis</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="bg-gray-50/30 p-4 border-t border-gray-100 flex items-center justify-center gap-2">
              <Truck className="w-4 h-4 text-gray-400" />
              <span className="text-[10px] text-gray-500 font-medium">Prazo estimado de entrega: 10-20 dias úteis</span>
            </div>
          </motion.div>
        </motion.div>

        {/* Sidebar Summary */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-4 lg:pt-32"
        >
          <div className="sticky top-24 space-y-6">
            <motion.div 
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5 }}
              className="bg-white rounded-xl shadow-sm p-6 border border-gray-200"
            >
              <h3 className="text-lg font-bold text-gray-900 mb-6">Resumo do Pedido</h3>
              
              <div className="space-y-4 mb-6">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">Subtotal ({cart.length} item)</span>
                  <span className="text-sm font-bold text-gray-900">R$ {total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">Frete Prioritário</span>
                  <span className="text-sm font-bold text-green-600">Grátis</span>
                </div>
                
                <div className="pt-4 border-t border-gray-100 mt-4">
                  <div className="flex justify-between items-end">
                    <span className="text-base font-bold text-gray-900">Total</span>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-[#fd384f]">R$ {total.toFixed(2)}</p>
                      <p className="text-[10px] text-gray-400">Taxas inclusas</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <button 
                  onClick={handleFinish}
                  className="w-full bg-[#fd384f] hover:bg-[#e63246] text-white h-14 rounded-full font-bold text-base flex items-center justify-center gap-2 transition-all active:scale-[0.98] shadow-lg shadow-[#fd384f]/20"
                >
                  Finalizar Pagamento
                </button>

                <div className="flex flex-col items-center gap-2 pt-4">
                   <div className="flex items-center gap-1.5 grayscale opacity-50">
                    <img src={paymentMethods.visa} className="h-2.5" />
                    <img src={paymentMethods.mastercard} className="h-2.5" />
                  </div>
                  <p className="text-[10px] text-gray-400 text-center font-medium">
                    Pagamento 100% Seguro & Encriptado
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Testimonial / Trust Section */}
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm flex items-center gap-4"
            >
              <div className="w-10 h-10 rounded-full bg-yellow-50 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-6 h-6 text-yellow-600" />
              </div>
              <div>
                <p className="text-xs font-bold text-gray-900">Proteção ao Comprador</p>
                <p className="text-[10px] text-gray-500 leading-tight">Garantia de reembolso caso o produto não seja entregue.</p>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default CheckoutPage;
