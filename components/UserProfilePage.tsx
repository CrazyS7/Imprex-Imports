import React, { useState, useEffect, useRef } from 'react';
import { 
  ArrowLeft, 
  MapPin, 
  Users, 
  UserPlus, 
  UserCheck, 
  Share2, 
  CheckCircle2,
  Loader2,
  CalendarDays
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { auth, db } from '../firebase';
import { 
  doc, 
  onSnapshot,
  increment,
  runTransaction,
  serverTimestamp
} from 'firebase/firestore';

interface UserProfile {
  id: string;
  displayName: string;
  photoURL: string | null;
  bannerUrl: string | null;
  bio?: string;
  followersCount?: number;
  followingCount?: number;
  createdAt?: any;
}

interface UserProfilePageProps {
  userId: string;
  onBack: () => void;
  showNotification: (message: string, type?: 'success' | 'error') => void;
}

const UserProfilePage: React.FC<UserProfilePageProps> = ({ 
  userId, 
  onBack,
  showNotification 
}) => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const [isFollowLoading, setIsFollowLoading] = useState(false);
  const [followers, setFollowers] = useState<number>(0);
  const [following, setFollowing] = useState<number>(0);

  const [showFollowToast, setShowFollowToast] = useState(false);
  const [followToastText, setFollowToastText] = useState("");

  const currentUser = auth.currentUser;

  useEffect(() => {
    if (!userId) return;

    setIsLoading(true);
    const userRef = doc(db, "users", userId);
    
    const unsubscribeProfile = onSnapshot(userRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        setProfile({
          id: snapshot.id,
          displayName: data.displayName || "Usuário sem nome",
          photoURL: data.photoURL || null,
          bannerUrl: data.bannerUrl || null,
          bio: data.bio || "",
          followersCount: data.followersCount || 0,
          followingCount: data.followingCount || 0,
          createdAt: data.createdAt
        });
      } else {
        // Mock fallback or just set generic
        setProfile({
          id: userId,
          displayName: "Usuário Envazzy",
          photoURL: null,
          bannerUrl: null,
          followersCount: 0,
          followingCount: 0
        });
      }
      setIsLoading(false);
    });

    // Check if following
    let unsubscribeFollow = () => {};
    if (currentUser && currentUser.uid !== userId) {
      const followRef = doc(db, "users", userId, "followers", currentUser.uid);
      unsubscribeFollow = onSnapshot(followRef, (snapshot) => {
        setIsFollowing(snapshot.exists());
      });
    }

    return () => {
      unsubscribeProfile();
      unsubscribeFollow();
    };
  }, [userId, currentUser]);

  const handleFollow = async () => {
    if (!currentUser) {
      showNotification("Você precisa estar logado para seguir.", "error");
      return;
    }

    if (currentUser.uid === userId) return;

    setIsFollowLoading(true);
    const followersRef = doc(db, "users", userId, "followers", currentUser.uid);
    const followingRef = doc(db, "users", currentUser.uid, "following", userId);
    const userRef = doc(db, "users", userId);
    const myRef = doc(db, "users", currentUser.uid);

    try {
      if (isFollowing) {
        // Unfollow
        await runTransaction(db, async (transaction) => {
          transaction.delete(followersRef);
          transaction.delete(followingRef);
          transaction.update(userRef, { followersCount: increment(-1) });
          transaction.update(myRef, { followingCount: increment(-1) });
        });
        setFollowToastText("Deixou de seguir");
        setShowFollowToast(true);
        setTimeout(() => setShowFollowToast(false), 2000);
      } else {
        // Follow
        await runTransaction(db, async (transaction) => {
          transaction.set(followersRef, { followedAt: serverTimestamp() });
          transaction.set(followingRef, { followedAt: serverTimestamp() });
          transaction.update(userRef, { followersCount: increment(1) });
          transaction.update(myRef, { followingCount: increment(1) });
        });
        setFollowToastText("Seguindo com sucesso");
        setShowFollowToast(true);
        setTimeout(() => setShowFollowToast(false), 2000);
      }
    } catch (err) {
      console.error("Erro ao seguir:", err);
      showNotification("Erro ao processar solicitação", "error");
    } finally {
      setIsFollowLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <Loader2 className="w-8 h-8 animate-spin text-gray-300" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Dynamic Header */}
      <div className="relative h-48 md:h-64 overflow-hidden group">
        <div className="w-full h-full bg-gradient-to-br from-[#020617] via-[#1e3a8a] to-[#172554] flex items-center justify-center">
          {/* Banner fixo com gradiente azul escuro personalizado */}
        </div>
        
        <button 
          onClick={onBack}
          className="absolute top-4 left-4 z-10 p-2 bg-black/20 backdrop-blur-md rounded-full text-white hover:bg-black/40 transition-all active:scale-95"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>

        <button 
          className="absolute top-4 right-4 z-10 p-2 bg-black/20 backdrop-blur-md rounded-full text-white hover:bg-black/40 transition-all active:scale-95"
        >
          <Share2 className="w-5 h-5" />
        </button>
      </div>

      {/* Profile Info Overlay */}
      <div className="container mx-auto px-4 -mt-16 relative z-20">
        <div className="bg-white rounded-3xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="flex flex-col md:flex-row items-center md:items-end gap-6">
              <div className="relative group/avatar">
                <div className="w-32 h-32 rounded-3xl bg-white p-1 shadow-2xl -mt-20 overflow-hidden border-4 border-white">
                  {profile?.photoURL ? (
                    <img src={profile.photoURL} className="w-full h-full object-cover rounded-2xl" alt="Avatar" />
                  ) : (
                    <div className="w-full h-full bg-gray-50 rounded-2xl flex items-center justify-center text-gray-300">
                      <Users className="w-12 h-12" />
                    </div>
                  )}
                </div>
              </div>
              
              <div className="text-center md:text-left space-y-2">
                <div className="flex items-center justify-center md:justify-start gap-2">
                  <h1 className="text-2xl font-black uppercase text-gray-900 tracking-tight">
                    {profile?.displayName}
                  </h1>
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 fill-emerald-50" />
                </div>
                <div className="flex items-center justify-center md:justify-start gap-4 text-xs font-black uppercase tracking-widest text-gray-400">
                  <div className="flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" />
                    <span className="text-gray-900">{profile?.followersCount || 0}</span> Seguidores
                  </div>
                  <div className="w-1 h-1 bg-gray-200 rounded-full" />
                  <div className="flex items-center gap-1.5">
                    <span className="text-gray-900">{profile?.followingCount || 0}</span> Seguindo
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-center gap-3">
              {currentUser && currentUser.uid !== userId && (
                <button 
                  onClick={handleFollow}
                  disabled={isFollowLoading}
                  className={`flex-1 md:flex-none h-14 px-8 rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all flex items-center justify-center gap-3 active:scale-95 ${
                    isFollowing 
                      ? 'bg-gray-100 text-gray-500 hover:bg-gray-200' 
                      : 'bg-black text-white hover:bg-gray-900 shadow-xl shadow-black/10'
                  }`}
                >
                  {isFollowLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin text-current" />
                  ) : isFollowing ? (
                    <>
                      <UserCheck className="w-4 h-4" />
                      Seguindo
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-4 h-4" />
                      Seguir
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {profile?.bio && (
            <div className="mt-8 pt-8 border-t border-gray-50">
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-3">Sobre</h3>
              <p className="text-sm text-gray-600 leading-relaxed max-w-2xl">
                {profile.bio}
              </p>
            </div>
          )}

          <div className="mt-8 pt-8 border-t border-gray-50 flex flex-wrap gap-6">
            <div className="flex items-center gap-2 text-gray-500">
              <CalendarDays className="w-4 h-4" />
              <span className="text-[10px] font-black uppercase tracking-widest">
                Entrou em {profile?.createdAt?.seconds ? new Date(profile.createdAt.seconds * 1000).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }) : 'Maio de 2026'}
              </span>
            </div>
            <div className="flex items-center gap-2 text-gray-500">
              <MapPin className="w-4 h-4" />
              <span className="text-[10px] font-black uppercase tracking-widest">Brasil</span>
            </div>
          </div>
        </div>
      </div>
      
      {/* Activity Section placeholders */}
      <div className="container mx-auto px-4 mt-8">
        <h3 className="text-xs font-black uppercase tracking-widest text-gray-400 mb-6">Atividade Recente</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1,2,3].map(i => (
            <div key={i} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm opacity-50">
              <div className="h-4 bg-gray-100 rounded w-1/4 mb-4" />
              <div className="h-20 bg-gray-50 rounded mb-4" />
              <div className="h-4 bg-gray-100 rounded w-1/2" />
            </div>
          ))}
        </div>
      </div>

      {/* AliExpress Style Follow Toast */}
      <AnimatePresence>
        {showFollowToast && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-none px-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: -20 }}
              className="bg-black/85 backdrop-blur-md text-white px-8 py-10 rounded-3xl flex flex-col items-center gap-4 shadow-2xl min-w-[200px]"
            >
              <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center">
                <CheckCircle2 className="w-10 h-10 text-white" />
              </div>
              <p className="text-sm font-black uppercase tracking-widest text-center">
                {followToastText}
              </p>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default UserProfilePage;
