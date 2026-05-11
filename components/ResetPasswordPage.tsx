import React, { useState, useEffect } from 'react';
import { ArrowLeft, KeyRound, Eye, EyeOff } from 'lucide-react';
import { auth } from '../firebase';
import { confirmPasswordReset, verifyPasswordResetCode } from 'firebase/auth';

interface ResetPasswordPageProps {
  onBack: () => void;
  oobCode: string;
}

const ResetPasswordPage: React.FC<ResetPasswordPageProps> = ({ onBack, oobCode }) => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isValidating, setIsValidating] = useState(true);
  const [email, setEmail] = useState('');

  useEffect(() => {
    const validateCode = async () => {
      setError('');
      try {
        const email = await verifyPasswordResetCode(auth, oobCode);
        setEmail(email);
      } catch (err: any) {
        setError('O link de recuperação de senha é inválido ou expirou. Por favor, solicite um novo link.');
      } finally {
        setIsValidating(false);
      }
    };

    if (oobCode) {
      validateCode();
    } else {
      setError('Código de recuperação não encontrado.');
      setIsValidating(false);
    }
  }, [oobCode]);

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('As senhas não coincidem.');
      return;
    }

    if (password.length < 6) {
      setError('A senha deve ter pelo menos 6 caracteres.');
      return;
    }

    setIsLoading(true);
    try {
      await confirmPasswordReset(auth, oobCode, password);
      setSuccess(true);
    } catch (err: any) {
      console.error('Error resetting password:', err);
      setError('Ocorreu um erro ao redefinir sua senha. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex bg-white">
      {/* Left Side - Image & Title */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-zinc-900 overflow-hidden">
        <img 
          src="https://images.unsplash.com/photo-1497215728101-856f4ea42174?q=80&w=2000&auto=format&fit=crop" 
          alt="Login Background" 
          className="absolute inset-0 w-full h-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent"></div>
        
        <div className="absolute top-10 left-12">
          <span className="text-2xl font-black tracking-tighter text-white uppercase select-none">ENVAZZY</span>
        </div>

        <div className="absolute bottom-32 left-12 pr-12">
          <h1 className="text-5xl xl:text-6xl font-black uppercase tracking-tighter text-white leading-tight">
            Nova Senha
          </h1>
          <p className="text-sm font-medium text-gray-300 mt-4">
            Crie uma nova senha para sua conta
          </p>
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center px-8 sm:px-16 md:px-24 xl:px-32 relative bg-white">
        <button onClick={onBack} className="absolute top-8 left-8 lg:left-12 text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-black transition-colors flex items-center gap-2">
          <ArrowLeft className="w-3 h-3" /> Voltar para o Login
        </button>

        <div className="w-full max-w-md mx-auto animate-fade-in-up -mt-16 lg:-mt-12">
          {/* Mobile Title (Hidden on Desktop) */}
          <div className="lg:hidden mb-12 text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-black text-white rounded-full mb-4">
              <KeyRound className="w-5 h-5" />
            </div>
            <h1 className="text-3xl font-black uppercase tracking-tighter text-gray-900 leading-tight">
              Nova Senha
            </h1>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-2">
              Crie uma nova senha para sua conta
            </p>
          </div>

          {isValidating ? (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="w-8 h-8 border-4 border-black border-t-transparent rounded-full animate-spin mb-4"></div>
              <p className="text-sm font-medium text-gray-500">Validando link...</p>
            </div>
          ) : success ? (
            <div className="text-center space-y-6">
              <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <KeyRound className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-black uppercase tracking-tighter text-gray-900">
                Senha Redefinida!
              </h2>
              <p className="text-sm text-gray-500">
                Sua senha foi alterada com sucesso. Você já pode acessar sua conta com a nova senha.
              </p>
              <button
                onClick={onBack}
                className="w-full bg-black text-white px-8 py-4 text-[10px] font-black uppercase tracking-widest hover:bg-gray-900 transition-colors"
              >
                Fazer Login
              </button>
            </div>
          ) : (
            <form onSubmit={handleResetPassword} className="space-y-8">
              {error && (
                <div className="bg-red-50 border border-red-100 text-red-600 text-[10px] font-bold uppercase tracking-widest p-4 rounded-sm text-center">
                  {error}
                </div>
              )}

              {email && (
                <div className="text-center mb-6">
                  <p className="text-sm text-gray-500">Redefinindo senha para:</p>
                  <p className="font-bold text-gray-900">{email}</p>
                </div>
              )}

              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">
                  Nova Senha
                </label>
                <div className="relative">
                  <input 
                    type={showPassword ? "text" : "password"} 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Sua nova senha"
                    className="w-full px-0 py-3 pr-10 border-b border-gray-200 focus:outline-none focus:border-black transition-colors font-medium bg-transparent rounded-none text-gray-900"
                    required
                    minLength={6}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-0 top-1/2 -translate-y-1/2 text-gray-400 hover:text-black transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">
                  Confirmar Nova Senha
                </label>
                <div className="relative">
                  <input 
                    type={showConfirmPassword ? "text" : "password"} 
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirme sua nova senha"
                    className="w-full px-0 py-3 pr-10 border-b border-gray-200 focus:outline-none focus:border-black transition-colors font-medium bg-transparent rounded-none text-gray-900"
                    required
                    minLength={6}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-0 top-1/2 -translate-y-1/2 text-gray-400 hover:text-black transition-colors"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button 
                type="submit" 
                disabled={isLoading || !!error && !email}
                className="w-full bg-black text-white px-8 py-4 text-[10px] font-black uppercase tracking-widest hover:bg-gray-900 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Salvando...
                  </>
                ) : (
                  'Redefinir Senha'
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResetPasswordPage;
