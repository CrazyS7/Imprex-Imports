import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, User, Camera, CheckCircle, Loader2, LogOut, ChevronRight, Mail, Phone, CreditCard, ShieldCheck } from 'lucide-react';
import { auth, db } from '../firebase';
import { updateProfile, deleteUser, User as FirebaseUser } from "firebase/auth";
import { doc, getDoc, setDoc, deleteDoc } from "firebase/firestore";

interface ProfileSettingsProps {
  user: FirebaseUser;
  onBack: () => void;
  onUpdate: () => void;
  onLogout: () => void;
  confirmAction: (config: { title: string, message: string, onConfirm: () => void, type?: 'danger' | 'info' }) => void;
  showNotification: (message: string, type?: 'success' | 'error') => void;
}

const formatPhone = (value: string) => {
  const v = value.replace(/\D/g, '').slice(0, 11);
  if (v.length > 10) return v.replace(/^(\d{2})(\d{5})(\d{4}).*/, '($1) $2-$3');
  if (v.length > 6) return v.replace(/^(\d{2})(\d{4})(\d{0,4}).*/, '($1) $2-$3');
  if (v.length > 2) return v.replace(/^(\d{2})(\d{0,5})/, '($1) $2');
  return v.length > 0 ? `(${v}` : '';
};

const formatCPF = (value: string) => {
  const v = value.replace(/\D/g, '').slice(0, 11);
  if (v.length > 9) return v.replace(/^(\d{3})(\d{3})(\d{3})(\d{2}).*/, '$1.$2.$3-$4');
  if (v.length > 6) return v.replace(/^(\d{3})(\d{3})(\d{0,3}).*/, '$1.$2.$3');
  if (v.length > 3) return v.replace(/^(\d{3})(\d{0,3}).*/, '$1.$2');
  return v;
};

const ProfileSettings: React.FC<ProfileSettingsProps> = ({ user, onBack, onUpdate, onLogout, confirmAction, showNotification }) => {
  const [name, setName] = useState(user.displayName || '');
  const [photoUrl, setPhotoUrl] = useState(user.photoURL || '');
  const [phone, setPhone] = useState('');
  const [cpf, setCpf] = useState('');
  const [gender, setGender] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [editingField, setEditingField] = useState<string | null>(null);
  const [showFullImage, setShowFullImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const userDoc = await getDoc(doc(db, "users", user.uid));
        if (userDoc.exists()) {
          const data = userDoc.data();
          if (data.displayName) setName(data.displayName);
          if (data.photoURL) setPhotoUrl(data.photoURL);
          if (data.phone) setPhone(data.phone);
          if (data.cpf) setCpf(data.cpf);
          if (data.gender) setGender(data.gender);
        }
      } catch (err) {
        console.error("Erro ao carregar perfil:", err);
      }
    };
    loadProfile();
  }, [user.uid]);

  const resizeImage = (base64Str: string): Promise<string> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.src = base64Str;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX = 300;
        let width = img.width, height = img.height;
        if (width > height) { if (width > MAX) { height *= MAX / width; width = MAX; } }
        else { if (height > MAX) { width *= MAX / height; height = MAX; } }
        canvas.width = width; canvas.height = height;
        canvas.getContext('2d')?.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.7));
      };
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const compressed = await resizeImage(reader.result as string);
        setPhotoUrl(compressed);
        await saveProfileChanges(name, compressed, phone, cpf, gender);
      };
      reader.readAsDataURL(file);
    }
  };

  const saveProfileChanges = async (newName: string, newPhoto: string, newPhone: string, newCpf: string, newGender: string) => {
    setIsLoading(true);
    try {
      if (auth.currentUser) {
        const profileData = {
          uid: user.uid,
          displayName: newName,
          photoURL: newPhoto,
          email: user.email,
          phone: newPhone,
          cpf: newCpf,
          gender: newGender,
          lastUpdated: new Date().getTime()
        };
        await setDoc(doc(db, "users", user.uid), profileData, { merge: true });
        await updateProfile(auth.currentUser, { displayName: newName, photoURL: newPhoto });
        setSuccess(true);
        onUpdate();
        setTimeout(() => setSuccess(false), 3000);
      }
    } catch (err) {
      showNotification('Erro ao salvar cadastros.', 'error');
    } finally {
      setIsLoading(false);
      setEditingField(null);
    }
  };

  const handleDeleteAccount = async () => {
    setIsLoading(true);
    try {
      if (auth.currentUser) {
        const userUid = auth.currentUser.uid;
        // 1. Delete secondary data in Firestore
        await deleteDoc(doc(db, "users", userUid));
        
        // 2. Delete the user account in Firebase Auth
        await deleteUser(auth.currentUser);
        
        showNotification('Sua conta foi excluída com sucesso.', 'success');
        onLogout(); // This will handle the redirect/ui cleanup
      }
    } catch (err: any) {
      console.error("Erro ao excluir conta:", err);
      if (err.code === 'auth/requires-recent-login') {
        showNotification('Para excluir sua conta, você precisa ter feito login recentemente. Saia e entre novamente.', 'error');
      } else {
        showNotification('Não foi possível excluir sua conta. Tente novamente mais tarde.', 'error');
      }
    } finally {
      setIsLoading(false);
      setEditingField(null);
    }
  };

  const handleConfirmAction = () => {
    if (editingField === 'delete') {
      handleDeleteAccount();
    } else {
      saveProfileChanges(name, photoUrl, phone, cpf, gender);
    }
  };

  const handleLogout = () => {
    confirmAction({
      title: 'Sair da conta',
      message: 'Você precisará entrar novamente para acessar seus pedidos.',
      onConfirm: onLogout,
      type: 'info'
    });
  };

  const SectionItem = ({ label, value, icon: Icon, onEdit, isEditable = true }: any) => (
    <div className="flex items-center justify-between py-6 group cursor-pointer hover:bg-gray-50/50 px-4 -mx-4 transition-colors border-b border-gray-50 last:border-0" onClick={onEdit}>
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 group-hover:text-[#3483fa] transition-colors border border-gray-100">
          <Icon className="w-5 h-5" />
        </div>
        <div>
          <p className="text-[13px] text-gray-500 font-normal">{label}</p>
          <p className="text-[15px] text-gray-900 font-normal mt-0.5">{value || 'Adicionar'}</p>
        </div>
      </div>
      {isEditable && (
        <button className="text-[14px] font-medium text-[#3483fa] hover:text-[#2968c8]">
          Alterar
        </button>
      )}
    </div>
  );

  return (
    <div className="flex-grow bg-[#f5f5f5] min-h-screen pb-20 font-sans">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="container mx-auto px-4 max-w-4xl h-16 flex items-center justify-between">
          <button onClick={onBack} className="flex items-center gap-2 text-gray-600 hover:text-black">
            <ArrowLeft className="w-5 h-5" />
            <span className="text-[14px] font-normal">Voltar</span>
          </button>
          <h1 className="text-[16px] font-semibold text-gray-900">Meus dados</h1>
          <div className="w-10" />
        </div>
      </header>

      <div className="container mx-auto px-4 max-w-4xl pt-8">
        <div className="bg-white rounded shadow-sm border border-gray-200 p-6 md:p-10 mb-6 flex flex-col md:flex-row items-center gap-8">
          <div className="relative">
            <div 
              className={`w-24 h-24 rounded-full bg-gray-50 border border-gray-200 shadow-inner overflow-hidden flex items-center justify-center ring-4 ring-white ${photoUrl ? 'cursor-pointer hover:opacity-90 transition-opacity' : ''}`}
              onClick={() => photoUrl && setShowFullImage(true)}
            >
              {photoUrl ? (
                <img src={photoUrl} alt="Perfil" className="w-full h-full object-cover" />
              ) : (
                <User className="w-12 h-12 text-gray-300" />
              )}
            </div>
            <button 
              onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
              className="absolute bottom-0 right-0 p-2 bg-white rounded-full shadow border border-gray-200 text-[#3483fa] hover:bg-gray-50 active:scale-95 transition-all"
            >
              <Camera className="w-4 h-4" />
            </button>
            <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
          </div>
          <div className="text-center md:text-left flex-grow">
            <h2 className="text-[22px] font-semibold text-gray-900 leading-tight">{name || 'Usuário'}</h2>
            <p className="text-[14px] text-gray-500 mt-1">{user.email}</p>
          </div>
        </div>

        <AnimatePresence>
          {success && (
            <motion.div 
              initial={{ opacity: 0, height: 0, marginBottom: 0 }}
              animate={{ opacity: 1, height: 'auto', marginBottom: 24 }}
              exit={{ opacity: 0, height: 0, marginBottom: 0 }}
              className="overflow-hidden"
            >
              <div className="bg-[#E6F8F0] text-[#00A650] p-4 rounded-xl flex items-center gap-3 shadow-sm border border-[#00A650]/10">
                <CheckCircle className="w-5 h-5 flex-shrink-0 fill-current" />
                <span className="text-[14px] font-bold tracking-tight">Dados atualizados com sucesso!</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="space-y-6">
          <div className="bg-white rounded shadow-sm border border-gray-200 overflow-hidden">
            <div className="px-6 md:px-8 py-5 border-b border-gray-100 bg-gray-50/30">
              <h3 className="text-[16px] font-semibold text-gray-900">Informações da conta</h3>
            </div>
            <div className="px-6 md:px-8">
              <SectionItem 
                label="Nome e Sobrenome" 
                value={name} 
                icon={User}
                onEdit={() => setEditingField('name')}
              />
              <SectionItem 
                label="E-mail principal" 
                value={user.email} 
                icon={Mail}
                isEditable={false}
              />
              <SectionItem 
                label="Telefone principal" 
                value={phone} 
                icon={Phone}
                onEdit={() => setEditingField('phone')}
              />
              <SectionItem 
                label="CPF / Identificação" 
                value={cpf} 
                icon={CreditCard}
                onEdit={() => setEditingField('cpf')}
              />
              <SectionItem 
                label="Sexo" 
                value={gender === 'male' ? 'Homem' : gender === 'female' ? 'Mulher' : ''} 
                icon={User}
                onEdit={() => setEditingField('gender')}
              />
            </div>
          </div>

          <div className="bg-white rounded shadow-sm border border-gray-200 overflow-hidden">
            <div className="px-6 md:px-8 py-5 border-b border-gray-100 bg-gray-50/30">
              <h3 className="text-[16px] font-semibold text-gray-900">Privacidade e Acesso</h3>
            </div>
            <div className="px-6 md:px-8">
              <div 
                className="flex items-center justify-between py-6 group cursor-pointer hover:bg-gray-50/50 px-4 -mx-4 transition-colors border-b border-gray-50"
                onClick={handleLogout}
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 group-hover:text-[#3483fa] border border-gray-100">
                    <LogOut className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[15px] text-gray-900 font-normal">Sair da conta</p>
                    <p className="text-[12px] text-gray-500">Terminar sessão neste aparelho</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-[#3483fa] transition-colors" />
              </div>

              <div 
                className="flex items-center justify-between py-6 group cursor-pointer hover:bg-gray-50/50 px-4 -mx-4 transition-colors"
                onClick={() => setEditingField('delete')}
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center text-red-400 border border-red-100">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[15px] text-red-600 font-normal">Excluir conta</p>
                    <p className="text-[12px] text-gray-500">Apagar dados e fechar a sua conta</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-300" />
              </div>
            </div>
          </div>
        </div>

      </div>

      {editingField && (
        <div className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4 md:p-6 animate-fade-in">
          <div className="bg-white w-full max-w-md rounded-lg shadow-2xl overflow-hidden animate-slide-up">
            <div className="p-8">
              <h4 className="text-[20px] font-bold text-gray-900 mb-2">
                {editingField === 'name' ? 'Alterar nome' : 
                 editingField === 'phone' ? 'Mudar telefone' : 
                 editingField === 'cpf' ? 'Adicionar CPF' : 
                 editingField === 'gender' ? 'Escolha seu sexo' : 'Confirmação'}
              </h4>
              <p className="text-[14px] text-gray-500 mb-8 font-normal">
                {editingField === 'name' ? 'Como você prefere ser chamado?' : 
                 editingField === 'phone' ? 'Para mantermos contato sobre seus pedidos.' : 
                 editingField === 'cpf' ? 'Necessário para emissão de nota fiscal.' : 
                 editingField === 'gender' ? 'Isso nos ajuda a personalizar sua experiência.' : 'Esta ação não pode ser desfeita.'}
              </p>
              
              {editingField === 'name' && (
                <div className="space-y-1">
                  <span className="text-[13px] font-medium text-gray-700 ml-1">Nome completo</span>
                  <input 
                    type="text" 
                    value={name} 
                    onChange={(e) => setName(e.target.value)}
                    className="w-full h-12 border-2 border-gray-100 bg-gray-50/50 rounded-lg px-4 focus:border-[#3483fa] focus:bg-white outline-none transition-all text-gray-900 text-base"
                    autoFocus
                  />
                </div>
              )}

              {editingField === 'phone' && (
                <div className="space-y-1">
                  <span className="text-[13px] font-medium text-gray-700 ml-1">Celular</span>
                  <input 
                    type="tel" 
                    value={phone} 
                    onChange={(e) => setPhone(formatPhone(e.target.value))}
                    className="w-full h-12 border-2 border-gray-100 bg-gray-50/50 rounded-lg px-4 focus:border-[#3483fa] focus:bg-white outline-none transition-all text-gray-900 text-base"
                    placeholder="(00) 00000-0000"
                    autoFocus
                  />
                </div>
              )}

              {editingField === 'cpf' && (
                <div className="space-y-1">
                  <span className="text-[13px] font-medium text-gray-700 ml-1">CPF</span>
                  <input 
                    type="text" 
                    value={cpf} 
                    onChange={(e) => setCpf(formatCPF(e.target.value))}
                    className="w-full h-12 border-2 border-gray-100 bg-gray-50/50 rounded-lg px-4 focus:border-[#3483fa] focus:bg-white outline-none transition-all text-gray-900 text-base"
                    placeholder="000.000.000-00"
                    autoFocus
                  />
                </div>
              )}

              {editingField === 'gender' && (
                <div className="grid grid-cols-2 gap-4">
                  <button
                    onClick={() => setGender('male')}
                    className={`flex flex-col items-center justify-center p-6 border-2 rounded-xl transition-all ${
                      gender === 'male' 
                        ? 'border-[#3483fa] bg-blue-50 text-[#3483fa]' 
                        : 'border-gray-100 bg-gray-50/50 text-gray-400 hover:border-gray-200'
                    }`}
                  >
                    <User className="w-8 h-8 mb-2" />
                    <span className="font-bold text-sm">Homem</span>
                  </button>
                  <button
                    onClick={() => setGender('female')}
                    className={`flex flex-col items-center justify-center p-6 border-2 rounded-xl transition-all ${
                      gender === 'female' 
                        ? 'border-[#3483fa] bg-blue-50 text-[#3483fa]' 
                        : 'border-gray-100 bg-gray-50/50 text-gray-400 hover:border-gray-200'
                    }`}
                  >
                    <User className="w-8 h-8 mb-2" />
                    <span className="font-bold text-sm">Mulher</span>
                  </button>
                </div>
              )}

              <div className="mt-10 flex flex-col gap-3">
                <button 
                  onClick={handleConfirmAction}
                  className={`w-full h-12 rounded-lg font-bold text-[15px] flex items-center justify-center transition-all shadow-md disabled:opacity-50 ${
                    editingField === 'delete' 
                      ? 'bg-red-600 hover:bg-red-700 shadow-red-500/20 text-white' 
                      : 'bg-[#3483fa] hover:bg-[#2968c8] shadow-blue-500/20 text-white'
                  }`}
                  disabled={isLoading}
                >
                  {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : (editingField === 'delete' ? 'Excluir permanentemente' : 'Confirmar alterações')}
                </button>
                <button 
                  onClick={() => setEditingField(null)}
                  className="w-full h-12 bg-white text-gray-500 rounded-lg font-bold text-[15px] flex items-center justify-center hover:bg-gray-50 transition-colors"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {showFullImage && photoUrl && (
        <div 
          className="fixed inset-0 z-[300] bg-black/90 flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setShowFullImage(false)}
        >
          <div className="relative max-w-2xl w-full aspect-square rounded-lg overflow-hidden shadow-2xl">
            <img 
              src={photoUrl} 
              alt="Perfil Ampliado" 
              className="w-full h-full object-contain"
              onClick={(e) => e.stopPropagation()}
            />
            <button 
              onClick={() => setShowFullImage(false)}
              className="absolute top-4 right-4 bg-white/10 hover:bg-white/20 text-white rounded-full p-2 transition-colors"
            >
              <ArrowLeft className="w-6 h-6 rotate-90" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfileSettings;
