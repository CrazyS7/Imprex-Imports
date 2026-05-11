
import React, { useState } from 'react';
import { 
  ArrowLeft, 
  User as UserIcon, 
  Mail, 
  Lock, 
  Loader2, 
  UserPlus, 
  LogIn, 
  KeyRound,
  Eye,
  EyeOff
} from 'lucide-react';
import { auth } from '../firebase';
import { getFooterIcon } from '../utils';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  updateProfile,
  sendPasswordResetEmail 
} from "firebase/auth";

interface UserLoginProps {
  onLogin: () => void;
  onBack: () => void;
  logoUrl?: string;
  bannerUrl?: string;
  footerLinks?: any[];
}

const UserLogin: React.FC<UserLoginProps> = ({ onLogin, onBack, logoUrl, bannerUrl, footerLinks = [] }) => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [isResettingPassword, setIsResettingPassword] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');
    setIsLoading(true);

    let newTab: Window | null = null;

    try {
      if (isResettingPassword) {
        await sendPasswordResetEmail(auth, email);
        setSuccessMessage('Link de recuperação enviado para o seu e-mail!');
      } else if (isRegistering) {
        if (!name) throw new Error('name-required');
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(userCredential.user, {
          displayName: name
        });
        onLogin();
      } else {
        // Verificação para o usuário único do terminal (Dono)
        const MASTER_EMAIL = "kwaigames2000@gmail.com";
        const isMaster = email.toLowerCase() === MASTER_EMAIL.toLowerCase();
        
        // Abre a aba antes do await para evitar bloqueadores de popup
        if (isMaster) {
          newTab = window.open('about:blank', '_blank');
        }

        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        
        if (isMaster && newTab) {
          newTab.location.href = '/?view=terminal';
        }
        
        onLogin();
      }
    } catch (err: any) {
      if (newTab) newTab.close();
      console.error("Erro Auth:", err.code || err.message);
      if (err.message === 'name-required') {
        setError('Por favor, digite seu nome completo.');
      } else {
        switch (err.code) {
          case 'auth/invalid-credential': setError('E-mail ou senha incorretos.'); break;
          case 'auth/user-not-found': setError('Conta não encontrada. Deseja cadastrar?'); break;
          case 'auth/wrong-password': setError('Senha incorreta.'); break;
          case 'auth/email-already-in-use': setError('E-mail já cadastrado.'); break;
          case 'auth/invalid-email': setError('E-mail inválido.'); break;
          case 'auth/too-many-requests': setError('Muitas tentativas. Tente mais tarde.'); break;
          default: setError('Erro ao processar solicitação. Verifique seus dados.');
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  const toggleView = () => {
    setError('');
    setSuccessMessage('');
    if (isResettingPassword) {
      setIsResettingPassword(false);
    } else {
      setIsRegistering(!isRegistering);
    }
  };

  return (
    <div className="min-h-screen w-full flex bg-white relative overflow-x-hidden">
      {/* Left Side - Image & Title */}
      <div className="hidden lg:flex lg:w-[60%] lg:fixed lg:left-0 lg:top-0 lg:h-screen bg-zinc-900 overflow-hidden" style={{ zoom: 1 / 0.9 }}>
        <img 
          src={bannerUrl || "https://images.unsplash.com/photo-1497215728101-856f4ea42174?q=80&w=2000&auto=format&fit=crop"} 
          alt="Login Background" 
          className="absolute inset-0 w-full h-full object-cover opacity-60 select-none pointer-events-none"
          draggable="false"
          onContextMenu={(e) => e.preventDefault()}
        />
        <div className="absolute inset-0 bg-gradient-to-tr from-black/80 via-black/30 to-transparent"></div>
        
        <div className="absolute top-10 left-12">
        </div>

        <div className="absolute bottom-32 left-16 pr-12 lg:max-w-xl">
          <div className="w-16 h-0.5 bg-white/40 mb-10"></div>
          <h1 className="text-3xl xl:text-4xl font-semibold tracking-tight text-white leading-tight">
            {isResettingPassword ? 'Recuperar' : (isRegistering ? 'Nova Conta' : 'Acesso')}
            <br />
            <span className="font-bold tracking-tight text-5xl xl:text-7xl">
              {isResettingPassword ? 'Senha' : (isRegistering ? 'Membro' : 'Exclusivo')}
            </span>
          </h1>
          {isResettingPassword ? (
            <p className="text-sm font-medium text-white/70 mt-6">Protocolo de segurança ativo</p>
          ) : (
            <p className="text-sm font-medium text-white/70 mt-6">
              {isRegistering ? 'Faça parte da nossa comunidade' : 'Sua experiência personalizada começa aqui'}
            </p>
          )}
        </div>

        {/* Socials */}
        <div className="absolute bottom-10 right-10">
          <div className="flex gap-8 text-white/40">
            {footerLinks.map(link => (
              <a 
                key={link.id} 
                href={link.url} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="hover:text-white transition-all cursor-pointer hover:scale-110"
              >
                {getFooterIcon(link.platform)}
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="w-full lg:w-[40%] lg:ml-[60%] flex flex-col px-8 sm:px-16 lg:px-12 xl:px-24 relative bg-white py-12 lg:py-24 min-h-screen">
        <button onClick={onBack} className="absolute top-8 left-8 lg:left-12 text-sm font-medium text-gray-400 hover:text-black transition-colors flex items-center gap-2">
          <ArrowLeft className="w-4 h-4" /> Voltar
        </button>

        <div className="w-full max-w-md lg:ml-auto lg:mr-0 my-auto animate-fade-in-up mt-16 lg:mt-0">
          {logoUrl && (
            <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm py-4 mb-8 flex justify-center border-b border-gray-100 lg:border-none lg:bg-transparent lg:py-0 lg:mb-10 lg:static">
              <img 
                src={logoUrl} 
                alt="Logo" 
                className="h-20 md:h-24 object-contain select-none pointer-events-none" 
                draggable="false"
                onContextMenu={(e) => e.preventDefault()}
              />
            </div>
          )}
          
          {/* Mobile Title (Hidden on Desktop) */}
          <div className="lg:hidden mb-12 text-center pt-8">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-gray-50 text-black rounded-full mb-6 border border-gray-100 shadow-sm">
              {isResettingPassword ? <KeyRound className="w-5 h-5" /> : (isRegistering ? <UserPlus className="w-5 h-5" /> : <LogIn className="w-5 h-5" />)}
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900 leading-tight">
              {isResettingPassword ? 'Recuperar' : (isRegistering ? 'Cadastro' : 'Acesso')}
            </h1>
            <p className="text-xs font-medium text-gray-400 mt-2">{isResettingPassword ? 'Segurança Avançada' : 'Área Privada'}</p>
          </div>

          <form onSubmit={handleAuth} className="space-y-10">
            {error && (
              <div className="bg-red-50 border border-red-100 text-red-600 text-xs font-medium p-4 rounded-md text-center">
                {error}
              </div>
            )}

            {successMessage && (
              <div className="bg-green-50 border border-green-100 text-green-600 text-xs font-medium p-4 rounded-md text-center">
                {successMessage}
              </div>
            )}

            {isRegistering && !isResettingPassword && (
              <div>
                <label className="block text-sm font-normal text-gray-600 mb-2">
                  Nome completo
                </label>
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Seu Nome"
                  className="w-full px-0 py-3 border-b border-gray-200 focus:outline-none focus:border-black transition-colors font-medium bg-transparent rounded-none text-gray-900"
                  required
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-normal text-gray-600 mb-2">
                E-mail
              </label>
              <div className="relative group">
                <input 
                  type="email" 
                  name="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Seu e-mail"
                  className="w-full px-0 py-3 border-b border-gray-100 focus:outline-none focus:border-black transition-all font-medium bg-transparent rounded-none text-gray-900 placeholder:text-gray-300"
                  required
                />
              </div>
            </div>

            {!isResettingPassword && (
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-sm font-normal text-gray-600">
                    Senha
                  </label>
                  {!isRegistering && (
                    <button 
                      type="button" 
                      onClick={() => setIsResettingPassword(true)}
                      className="text-sm font-normal text-[#3483fa] hover:underline transition-colors"
                    >
                      Esqueceu a senha?
                    </button>
                  )}
                </div>
                <div className="relative group">
                  <input 
                    type={showPassword ? "text" : "password"} 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-0 py-3 pr-10 border-b border-gray-100 focus:outline-none focus:border-black transition-all font-medium bg-transparent rounded-none text-gray-900 placeholder:text-gray-300"
                    required={!isResettingPassword}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-0 top-1/2 -translate-y-1/2 text-gray-300 hover:text-black transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            <button 
              type="submit"
              disabled={isLoading}
              className="w-full bg-black text-white py-4 mt-4 rounded-md font-semibold text-base hover:bg-zinc-800 transition-all flex items-center justify-center gap-3 disabled:bg-gray-100 disabled:text-gray-400 shadow-xl hover:shadow-black/20 active:scale-[0.98]"
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                isResettingPassword ? 'Recuperar Acesso' : (isRegistering ? 'Finalizar Cadastro' : 'Entrar')
              )}
            </button>
          </form>

          <div className="mt-12 pt-8 border-t border-gray-100">
            <button 
              onClick={toggleView}
              className="text-sm font-medium text-[#3483fa] hover:underline transition-colors w-full text-center"
            >
              {isResettingPassword ? 'Voltar para o login' : (isRegistering ? 'Já possui conta? Entrar' : 'Novo por aqui? Criar conta')}
            </button>

            <div className="mt-12 text-center space-y-2">
              <p className="text-xs font-medium text-gray-400">
                Todos os direitos reservados
              </p>
              <p className="text-[10px] font-normal text-gray-400">
                Protocolo de segurança avançada • Conexão criptografada
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserLogin;
