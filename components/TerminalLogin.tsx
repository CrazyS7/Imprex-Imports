
import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  Lock, 
  Mail, 
  ShieldAlert, 
  Loader2,
  AlertCircle,
  HelpCircle,
  ShieldCheck
} from 'lucide-react';
import { auth } from '../firebase';
import { signInWithEmailAndPassword, signOut, onAuthStateChanged } from "firebase/auth";

interface TerminalLoginProps {
  onLogin: () => void;
  logoUrl?: string;
  bannerUrl?: string;
}

const TerminalLogin: React.FC<TerminalLoginProps> = ({ onLogin, logoUrl, bannerUrl }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    document.title = "Envazzy Terminal";
    return () => {
      document.title = "Envazzy";
    };
  }, []);

  // E-MAIL MASTER CONFIGURADO PELO PROPRIETÁRIO
  const MASTER_EMAIL = "kwaigames2000@gmail.com";

  // Verifica se já está logado com o e-mail master
  React.useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user && user.email?.toLowerCase() === MASTER_EMAIL.toLowerCase()) {
        onLogin();
      }
    });
    return () => unsubscribe();
  }, [onLogin]);

  const handleTerminalAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      // 1. Tenta autenticar no Firebase
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      
      // 2. Verifica se o e-mail logado é exatamente o e-mail MASTER
      if (userCredential.user.email?.toLowerCase() !== MASTER_EMAIL.toLowerCase()) {
        await signOut(auth);
        throw new Error('unauthorized-email');
      }

      // 3. Sucesso
      onLogin(); 
    } catch (err: any) {
      console.error("Erro de Acesso Master:", err.code || err.message);
      
      // Mapeamento de erros para mensagens amigáveis e ações corretivas
      if (err.message === 'unauthorized-email') {
        setError('ACESSO BLOQUEADO: Este e-mail não tem privilégios de Proprietário Master.');
      } else if (err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password' || err.code === 'auth/user-not-found') {
        setError('CREDENCIAIS INVÁLIDAS: Verifique se o e-mail e a senha estão corretos no seu Firebase Auth.');
      } else if (err.code === 'auth/operation-not-allowed') {
        setError('ERRO DE CONFIGURAÇÃO: O provedor "E-mail/Senha" está desativado no console do Firebase.');
      } else if (err.code === 'auth/too-many-requests') {
        setError('SEGURANÇA: Muitas tentativas bloqueadas. Tente novamente em alguns minutos.');
      } else {
        setError(`FALHA TÉCNICA: ${err.code || 'Erro desconhecido'}. Verifique sua conexão.`);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center p-4 bg-gray-50 overflow-hidden">
      {/* Background Decorativo */}
      <div 
        className="absolute inset-0 z-0 bg-cover bg-center opacity-20 grayscale scale-110 blur-[2px]"
        style={{ backgroundImage: `url("${bannerUrl || 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=2000&auto=format&fit=crop'}")`, zoom: 1 / 0.9 }}
      ></div>
      <div className="absolute inset-0 z-1 bg-gradient-to-t from-white via-transparent to-white"></div>

      <div className="w-full max-w-md relative z-20">
        <div className="bg-white/90 backdrop-blur-2xl border border-gray-200 rounded-sm shadow-2xl p-8 md:p-10 relative">
          <div className="absolute top-0 right-0 p-4 opacity-5">
            <ShieldAlert className="w-24 h-24 text-red-600" />
          </div>

          <div className="text-center mb-10">
            {logoUrl ? (
              <img 
                src={logoUrl} 
                alt="Logo" 
                className="h-14 mx-auto mb-4 object-contain select-none pointer-events-none" 
                draggable="false"
                onContextMenu={(e) => e.preventDefault()}
              />
            ) : (
              <div className="inline-flex items-center justify-center w-14 h-14 bg-red-600/10 border border-red-600/20 rounded-full mb-4">
                <ShieldCheck className="w-8 h-8 text-red-600" />
              </div>
            )}
            <h1 className="text-2xl font-black uppercase tracking-[0.2em] text-gray-900">Acesso Restrito</h1>
            <p className="text-[9px] font-bold text-gray-500 uppercase tracking-[0.3em] mt-2">Terminal de Proprietário Master</p>
          </div>

          <form onSubmit={handleTerminalAuth} className="space-y-6">
            {error && (
              <div className="bg-red-950/30 border border-red-500/30 text-red-600 text-[10px] font-bold uppercase tracking-widest p-4 rounded-sm flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
                <button 
                  type="button" 
                  onClick={() => setShowHelp(!showHelp)}
                  className="text-[8px] text-red-300/60 hover:text-red-300 underline text-left mt-1"
                >
                  {showHelp ? "Ocultar Ajuda" : "Como resolver este erro?"}
                </button>
              </div>
            )}

            {showHelp && (
              <div className="bg-gray-50 border border-gray-200 p-4 rounded-sm">
                <p className="text-[9px] font-bold text-gray-700 uppercase tracking-widest mb-2 flex items-center gap-1">
                  <HelpCircle className="w-3 h-3" /> Guia de Resolução:
                </p>
                <ul className="text-[8px] text-gray-400 space-y-1.5 uppercase font-bold tracking-wider">
                  <li>• Verifique se o e-mail "{MASTER_EMAIL}" existe no console do Firebase.</li>
                  <li>• Certifique-se que o método "E-mail/Senha" está ativo no Firebase Auth.</li>
                  <li>• A senha deve ser a mesma cadastrada manualmente por você no console.</li>
                </ul>
              </div>
            )}

            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2">ID do Proprietário</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" />
                <input 
                  type="email" 
                  name="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e-mail@autorizado.com"
                  className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-sm text-gray-900 focus:outline-none focus:border-red-500 transition-colors font-medium text-sm"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2">Chave Criptográfica</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" />
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-sm text-gray-900 focus:outline-none focus:border-red-500 transition-colors font-medium text-sm"
                  required
                />
              </div>
            </div>

            <button 
              type="submit"
              disabled={isLoading}
              className="w-full bg-red-600 text-white py-5 rounded-sm font-black uppercase tracking-widest text-sm hover:bg-red-700 transition-all flex items-center justify-center gap-3 disabled:bg-gray-200 disabled:text-gray-400 shadow-xl shadow-red-600/10 active:scale-[0.98]"
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>Sincronizar Terminal</>
              )}
            </button>
          </form>

          <div className="mt-10 pt-8 border-t border-white/5 text-center">
             <p className="text-[8px] text-gray-700 uppercase tracking-[0.4em] font-black flex items-center justify-center gap-2">
               <ShieldAlert className="w-3 h-3" /> Acesso Monitorado por Protocolo de Segurança
             </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TerminalLogin;
