import React, { useState, useEffect, useRef } from 'react';
import { 
  ArrowLeft, 
  ShoppingCart, 
  Heart, 
  ShieldCheck, 
  Plus, 
  Minus, 
  CreditCard, 
  Camera, 
  Loader2, 
  Lock, 
  Ban, 
  Star,
  Zap,
  X,
  Timer,
  Truck,
  RotateCcw,
  CheckCircle2,
  Share2,
  ChevronRight,
  ChevronLeft,
  MessageSquare,
  Info,
  ChevronDown,
  Store,
  Package,
  MoreVertical,
  Trash2 as TrashIcon,
  ZoomIn,
  UserCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Product, ProductVariant, Category } from '../App';
import { auth, db } from '../firebase';
import { formatCompactNumber } from '../utils';
import { 
  collection, 
  addDoc, 
  query, 
  where, 
  onSnapshot, 
  serverTimestamp,
  deleteDoc,
  doc,
  setDoc,
  getDoc
} from "firebase/firestore";

interface Review {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  userPhoto: string | null;
  comment: string;
  rating: number;
  image?: string;
  createdAt: any;
}

interface BannerItem {
  imageUrl: string;
  linkUrl: string;
}

interface ProductDetailPageProps {
  product: Product;
  allProducts: Product[];
  categories: Category[];
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onAddToCart: (product: Product, quantity: number, selectedImage?: string, selectedVersionUrl?: string, selectedSize?: string, customPrice?: number) => void;
  onBuyNow: (product: Product, quantity: number, selectedImage?: string, selectedVersionUrl?: string, isExternal?: boolean, selectedSize?: string, customPrice?: number) => void;
  onBack: () => void;
  onCategoryClick: (category: string, tag?: string) => void;
  onProductClick: (product: Product) => void;
  onUserProfileClick: (userId: string) => void;
  reviewCounts: Record<string, number>;
  favorites: string[];
  showNotification: (message: string, type?: 'success' | 'error') => void;
  paymentMethods: {
    pix: string;
    picpay: string;
    nubank: string;
    visa: string;
    mastercard: string;
  };
}

const ProductDetailPage: React.FC<ProductDetailPageProps> = ({ 
  product, 
  allProducts, 
  isFavorite, 
  onToggleFavorite, 
  onAddToCart, 
  onBuyNow, 
  onBack, 
  onCategoryClick,
  onProductClick, 
  onUserProfileClick,
  reviewCounts,
  favorites,
  showNotification,
  paymentMethods,
  categories
}) => {
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [promotionEndTime, setPromotionEndTime] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0
  });
  const carouselRef = useRef<HTMLDivElement>(null);
  const thumbnailsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const settingsDoc = doc(db, "settings", "promotion");
    const unsubscribe = onSnapshot(settingsDoc, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        setPromotionEndTime(data.endTime || null);
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const calculateTimeLeft = () => {
      if (!promotionEndTime) return;
      const difference = promotionEndTime - Date.now();
      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60)
        });
      } else {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      }
    };
    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(timer);
  }, [promotionEndTime]);

  const formatNumber = (num: number) => num.toString().padStart(2, '0');

  const scrollLeft = () => {
    if (carouselRef.current) {
      carouselRef.current.scrollBy({ left: -300, behavior: 'smooth' });
    }
  };

  const scrollRight = () => {
    if (carouselRef.current) {
      carouselRef.current.scrollBy({ left: 300, behavior: 'smooth' });
    }
  };

  const scrollThumbnails = (direction: 'left' | 'right') => {
    if (thumbnailsRef.current) {
      const scrollAmount = 200;
      thumbnailsRef.current.scrollBy({ left: direction === 'left' ? -scrollAmount : scrollAmount, behavior: 'smooth' });
    }
  };

  const allGalleryImages = [product.image, ...(product.galleryImages || [])].filter(Boolean);

  const handlePrevImage = () => {
    const currentIndex = allGalleryImages.indexOf(activePreviewImage);
    const prevIndex = currentIndex <= 0 ? allGalleryImages.length - 1 : currentIndex - 1;
    setActivePreviewImage(allGalleryImages[prevIndex]);
  };

  const handleNextImage = () => {
    const currentIndex = allGalleryImages.indexOf(activePreviewImage);
    const nextIndex = currentIndex >= allGalleryImages.length - 1 ? 0 : currentIndex + 1;
    setActivePreviewImage(allGalleryImages[nextIndex]);
  };

  const [reviews, setReviews] = useState<Review[]>([]);
  const [comment, setComment] = useState('');
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [reviewImage, setReviewImage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [productBanners, setProductBanners] = useState<BannerItem[]>([]);
  const [isEditingBanner, setIsEditingBanner] = useState(false);
  const [editBanners, setEditBanners] = useState<BannerItem[]>([]);
  const [activeBannerIdx, setActiveBannerIdx] = useState(0);

  const isAdmin = auth.currentUser?.email?.toLowerCase() === "kwaigames2000@gmail.com";
  const [activePreviewImage, setActivePreviewImage] = useState(product.image);
  const [selectedVersion, setSelectedVersion] = useState<ProductVariant>({ image: product.image, url: product.externalCheckoutLink });
  const [isDescExpanded, setIsDescExpanded] = useState(false);
  const [showFloatingBar, setShowFloatingBar] = useState(false);
  const [showAllReviews, setShowAllReviews] = useState(false);
  const [selectedReviewImage, setSelectedReviewImage] = useState<string | null>(null);
  const [activeReviewMenu, setActiveReviewMenu] = useState<string | null>(null);
  const [reviewToDelete, setReviewToDelete] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const [currentUserProfile, setCurrentUserProfile] = useState<{ displayName: string | null; photoURL: string | null } | null>(null);
  const [localToast, setLocalToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    if (product) {
      document.title = product.name;
    }
  }, [product]);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const bannerFileInputRef = useRef<HTMLInputElement>(null);
  const currentUser = auth.currentUser;

  useEffect(() => {
    if (currentUser) {
      const fetchProfile = async () => {
        try {
          const userDoc = await getDoc(doc(db, "users", currentUser.uid));
          if (userDoc.exists()) {
            const data = userDoc.data();
            setCurrentUserProfile({ displayName: data.displayName, photoURL: data.photoURL });
          } else {
            const saved = localStorage.getItem(`ahama_profile_${currentUser.uid}`);
            if (saved) {
              const parsed = JSON.parse(saved);
              setCurrentUserProfile({ displayName: parsed.displayName, photoURL: parsed.photoURL });
            } else {
              setCurrentUserProfile({ displayName: currentUser.displayName, photoURL: currentUser.photoURL });
            }
          }
        } catch (err) {
          console.error("Erro ao buscar perfil no ProductDetail:", err);
        }
      };
      fetchProfile();
    }
  }, [currentUser]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });

    if (product.sizes && product.sizes.length > 0) {
      const first = product.sizes[0];
      setSelectedSize(typeof first === 'string' ? first : first.name);
    } else {
      setSelectedSize(null);
    }
    
    if (product.extraImages && product.extraImages.length > 0) {
      const firstVersion = typeof product.extraImages[0] === 'string' 
        ? { image: product.extraImages[0] } 
        : product.extraImages[0];
      setSelectedVersion(firstVersion);
      setActivePreviewImage(firstVersion.image);
    } else {
      setActivePreviewImage(product.image);
      setSelectedVersion({ image: product.image, url: product.externalCheckoutLink });
    }

    const handleScroll = () => {
      setShowFloatingBar(window.scrollY > 400);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [product.id]);

  useEffect(() => {
    const q = query(
      collection(db, "reviews"),
      where("productId", "==", product.id)
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const reviewsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Review[];
      reviewsData.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      setReviews(reviewsData);
    });
    return () => unsubscribe();
  }, [product.id]);

  useEffect(() => {
    if (validationError) {
      const timer = setTimeout(() => setValidationError(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [validationError]);

  useEffect(() => {
    const bannerDoc = doc(db, "settings", "productBanner");
    const unsubscribe = onSnapshot(bannerDoc, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        if (Array.isArray(data.banners)) {
          setProductBanners(data.banners);
        } else if (data.imageUrl) {
          // Fallback para legado
          setProductBanners([{ imageUrl: data.imageUrl, linkUrl: data.linkUrl || '' }]);
        } else {
          setProductBanners([]);
        }
      } else {
        setProductBanners([]);
      }
    });
    return () => unsubscribe();
  }, []);

  const handleSaveBanner = async () => {
    try {
      await setDoc(doc(db, "settings", "productBanner"), {
        banners: editBanners.filter(b => b.imageUrl.trim() !== '')
      });
      setIsEditingBanner(false);
      showNotification('Banners salvos com sucesso!');
    } catch (error) {
      showNotification('Erro ao salvar banners.', 'error');
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        const compressed = await resizeImage(base64, 600, 600);
        setReviewImage(compressed);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleBannerImageUpload = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        const compressed = await resizeImage(base64, 1200, 600);
        
        const newBanners = [...editBanners];
        newBanners[index] = { ...newBanners[index], imageUrl: compressed };
        setEditBanners(newBanners);
      };
      reader.readAsDataURL(file);
    }
  };

  const resizeImage = (base64Str: string, maxWidth = 800, maxHeight = 800): Promise<string> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.src = base64Str;
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let width = img.width;
        let height = img.height;

        if (width / height > maxWidth / maxHeight) {
          if (width > maxWidth) {
            height *= maxWidth / width;
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width *= maxHeight / height;
            height = maxHeight;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx?.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.7));
      };
    });
  };

  const showLocalToast = (message: string, type: 'success' | 'error' = 'success') => {
    setLocalToast({ message, type });
    setTimeout(() => setLocalToast(null), 3000);
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      setValidationError("Faça login para comentar.");
      return;
    }
    if (rating === 0) {
      setValidationError("Por favor, selecione uma nota de 1 a 5 estrelas.");
      return;
    }
    if (!comment.trim()) {
      setValidationError("Escreva algo antes de enviar.");
      return;
    }
    setIsSubmitting(true);
    try {
      await addDoc(collection(db, "reviews"), {
        productId: product.id,
        userId: currentUser.uid,
        userName: currentUserProfile?.displayName || currentUser.displayName || "Usuário Envazzy",
        userPhoto: currentUserProfile?.photoURL || currentUser.photoURL || null,
        comment,
        rating,
        image: reviewImage,
        createdAt: serverTimestamp()
      });
      setComment('');
      setRating(0);
      setReviewImage(null);
      showLocalToast("Comentário publicado!");
    } catch (error) {
      console.error("Erro ao enviar:", error);
      showLocalToast("Erro ao publicar comentário.", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteReview = (reviewId: string) => {
    setReviewToDelete(reviewId);
    setActiveReviewMenu(null);
  };

  const confirmDeleteReview = async () => {
    if (!reviewToDelete) return;
    try {
      await deleteDoc(doc(db, "reviews", reviewToDelete));
      setReviewToDelete(null);
      showLocalToast("Avaliação excluída!");
    } catch (error) {
      console.error("Erro ao excluir:", error);
      showLocalToast("Erro ao excluir avaliação.", "error");
    }
  };

  const productDescription = product.description || `O ${product.name} representa o auge da tecnologia Envazzy.`;
  const purchaseVersions = (product.extraImages || []).map(v => typeof v === 'string' ? { image: v } : v);
  const isOutOfStock = product.isOutOfStock || !product.stock || product.stock <= 0;

  const DESC_LIMIT = 400;
  const isLongDescription = productDescription.length > DESC_LIMIT;
  const displayDescription = (isLongDescription && !isDescExpanded) 
    ? productDescription.slice(0, DESC_LIMIT) + "..." 
    : productDescription;

  const discountPercentage = product.oldPrice ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100) : 0;

  const currentPrice = (() => {
    if (selectedSize && product.sizes) {
      const sizeObj = product.sizes.find(s => (typeof s === 'string' ? s : s.name) === selectedSize);
      if (sizeObj && typeof sizeObj !== 'string' && typeof sizeObj.price === 'number' && !isNaN(sizeObj.price)) {
        return sizeObj.price;
      }
    }
    return product.price || 0;
  })();

  const safeFormatCurrency = (value: any) => {
    const numValue = typeof value === 'number' ? value : parseFloat(value);
    if (isNaN(numValue)) return 'R$ 0,00';
    return numValue.toLocaleString('pt-BR', { 
      style: 'currency', 
      currency: 'BRL', 
      minimumFractionDigits: 2,
      maximumFractionDigits: 2 
    });
  };

  return (
    <main className="flex-grow bg-[#f2f2f2] min-h-screen pb-20">
      {/* Floating Buy Bar (Mobile) */}
      <AnimatePresence>
        {showFloatingBar && (
          <motion.div 
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            exit={{ y: 100 }}
            className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-100 p-3 flex items-center gap-3 md:hidden shadow-[0_-4px_12px_rgba(0,0,0,0.05)]"
          >
            <div className="flex flex-col min-w-[100px]">
              <span className="text-xl font-medium text-gray-900">{safeFormatCurrency(currentPrice)}</span>
              <span className="text-[10px] text-[#00a650] font-semibold">10% OFF no PIX</span>
            </div>
            <div className="flex gap-2 flex-1">
              <button 
                onClick={() => !isOutOfStock && onAddToCart(product, quantity, selectedVersion.image, selectedVersion.url, selectedSize || undefined, currentPrice)}
                className="flex-1 h-12 bg-[#e3edfb] hover:bg-[#d1e3fa] text-[#3483fa] rounded-md font-bold text-sm flex items-center justify-center active:scale-95 transition-all"
              >
                Carrinho
              </button>
              <button 
                onClick={() => !isOutOfStock && onBuyNow(product, quantity, selectedVersion.image, selectedVersion.url, !!(selectedVersion.url || product.externalCheckoutLink), selectedSize || undefined, currentPrice)}
                className="flex-1 h-12 bg-[#3483fa] hover:bg-[#2968c8] text-white rounded-md font-bold text-sm flex items-center justify-center active:scale-95 transition-all shadow-sm"
              >
                Comprar
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="container mx-auto px-2 md:px-4 pt-10 md:pt-12 pb-4">
        {/* Breadcrumbs Mercado Livre Style */}
        <nav className="flex items-center flex-wrap gap-y-2 text-[12px] md:text-[13px] mb-4 text-[#333]">
          <span 
            className="text-[#3483fa] cursor-default"
          >
            Categorias
          </span>
          <span className="mx-2 text-gray-300">|</span>
          <div className="flex items-center gap-1">
            <button 
              onClick={() => onCategoryClick(product.category)} 
              className="hover:text-[#3483fa] transition-colors"
            >
              {product.category}
            </button>
            <ChevronRight className="w-3 h-3 text-gray-400" />
            
            {/* Tags / Subnames filtered by product name */}
            {(() => {
              const category = categories.find(c => c.name === product.category);
              if (category && category.subnames) {
                const tags = category.subnames.split(',').filter(t => t.trim() !== '');
                // Filter tags to only show those that are contained in the product name
                const relevantTags = tags.filter(tag => 
                  product.name.toLowerCase().includes(tag.trim().toLowerCase())
                );

                return relevantTags.map((tag, idx) => (
                  <React.Fragment key={idx}>
                    <button 
                      className="hover:text-[#3483fa] transition-colors"
                      onClick={() => onCategoryClick(product.category, tag.trim())}
                    >
                      {tag.trim()}
                    </button>
                    <ChevronRight className="w-3 h-3 text-gray-400" />
                  </React.Fragment>
                ));
              }
              return null;
            })()}

            <span className="text-gray-400 font-normal line-clamp-1">{product.name}</span>
          </div>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Lado Esquerdo: Galeria de Imagens (Horizontal on Mobile, Vertical on Desktop) */}
          <div className="lg:col-span-6 flex flex-col md:flex-row gap-3 lg:-ml-24">
            {/* Thumbnails (Left on Desktop, Bottom on Mobile handled by order) */}
            <div className="order-2 md:order-1 shrink-0 w-full md:w-20 lg:w-24">
              <div className="relative group/thumbnails">
                {allGalleryImages.length > 5 && (
                  <button 
                    onClick={() => scrollThumbnails('left')}
                    className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white/90 shadow-md p-1.5 rounded-r-lg opacity-0 group-hover/thumbnails:opacity-100 transition-opacity md:hidden"
                  >
                    <ChevronLeft className="w-5 h-5 text-gray-700" />
                  </button>
                )}
                <div 
                  ref={thumbnailsRef} 
                  className="flex md:flex-col gap-2 overflow-x-auto md:overflow-y-auto no-scrollbar py-2 md:py-0 px-2 md:px-0 scroll-smooth md:max-h-[500px]"
                >
                  {allGalleryImages.map((img, idx) => (
                    <button 
                      key={idx} 
                      onMouseEnter={() => setActivePreviewImage(img)}
                      onClick={() => setActivePreviewImage(img)} 
                      className={`w-16 h-16 md:w-full md:aspect-square rounded-lg overflow-hidden border-2 transition-all shrink-0 ${activePreviewImage === img ? 'border-blue-600 shadow-sm' : 'border-transparent hover:border-gray-200'}`}
                    >
                      {img && <img src={img} className="w-full h-full object-cover select-none pointer-events-none" alt={`Preview ${idx + 1}`} referrerPolicy="no-referrer" draggable="false" onContextMenu={(e) => e.preventDefault()} />}
                    </button>
                  ))}
                </div>
                {allGalleryImages.length > 5 && (
                  <button 
                    onClick={() => scrollThumbnails('right')}
                    className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white/90 shadow-md p-1.5 rounded-l-lg opacity-0 group-hover/thumbnails:opacity-100 transition-opacity md:hidden"
                  >
                    <ChevronRight className="w-5 h-5 text-gray-700" />
                  </button>
                )}
              </div>
            </div>

            {/* Main Image Container */}
            <div className="order-1 md:order-2 flex-1">
              <div className="bg-white p-2 rounded-xl shadow-sm">
                <div className="relative aspect-square bg-white rounded-lg overflow-hidden group">
                  {isOutOfStock && (
                    <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-10 flex items-center justify-center">
                      <span className="text-sm font-black uppercase text-red-600 border-2 border-red-600 px-6 py-2 rounded-full">Esgotado</span>
                    </div>
                  )}
                  
                  <div 
                    className={`w-full h-full relative ${!isOutOfStock ? 'cursor-zoom-in' : ''}`}
                    onClick={() => !isOutOfStock && setIsZoomOpen(true)}
                  >
                    <AnimatePresence mode="wait">
                      <motion.img 
                        key={activePreviewImage}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        src={activePreviewImage} 
                        alt={product.name} 
                        draggable="false"
                        onContextMenu={(e) => e.preventDefault()}
                        className={`w-full h-full object-contain select-none transition-transform duration-500 ${isOutOfStock ? 'grayscale' : ''}`} 
                        referrerPolicy="no-referrer"
                      />
                    </AnimatePresence>

                    {!isOutOfStock && (
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center z-20">
                        <motion.div
                          initial={{ opacity: 0, scale: 0.5 }}
                          whileHover={{ opacity: 1, scale: 1 }}
                          className="bg-white/90 p-4 rounded-full shadow-2xl opacity-0 group-hover:opacity-100 transition-all transform"
                        >
                          <ZoomIn className="w-6 h-6 text-[#3483fa]" />
                        </motion.div>
                      </div>
                    )}
                  </div>

                  <div className="absolute top-4 right-4 z-20 flex flex-col gap-2">
                    <button 
                      onClick={() => onToggleFavorite(product.id)} 
                      className="p-2.5 rounded-full bg-white/90 shadow-md hover:bg-white transition-all active:scale-90"
                    >
                      <Heart className={`w-5 h-5 ${isFavorite ? 'fill-red-500 text-red-500' : 'text-gray-400'}`} />
                    </button>
                  </div>

                  {allGalleryImages.length > 1 && (
                    <>
                      <button 
                        onClick={handlePrevImage}
                        className="absolute left-4 top-1/2 -translate-y-1/2 z-20 bg-white/90 shadow-md p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white hidden md:block"
                      >
                        <ChevronLeft className="w-6 h-6 text-gray-700" />
                      </button>
                      <button 
                        onClick={handleNextImage}
                        className="absolute right-4 top-1/2 -translate-y-1/2 z-20 bg-white/90 shadow-md p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white hidden md:block"
                      >
                        <ChevronRight className="w-6 h-6 text-gray-700" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Lado Direito: Info (Mercado Livre Style) */}
          <div className="lg:col-span-6 space-y-4">
            <div className="bg-white p-6 rounded-xl shadow-sm space-y-6">
              {/* Título e Avaliação */}
              <div className="space-y-3">
                <h1 className="text-2xl font-semibold text-gray-800 leading-snug">{product.name}</h1>
                <div className="flex items-center gap-4 text-xs">
                  <span className="text-gray-500">
                    {formatCompactNumber(product.reviewCount || reviews.length)}{" "}
                    Avaliações
                  </span>
                </div>

                {/* Campo de Ofertas (Shopee Style) - Fixo */}
                {product.isFlashOffer && (
                  <div className="bg-orange-50 border border-orange-100 rounded-lg p-2.5 relative">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Zap className="w-3.5 h-3.5 text-orange-500 fill-current" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-orange-600">
                          Oferta Relâmpago Ativa! Aproveite.
                        </span>
                      </div>
                      {promotionEndTime && (
                        <div className="flex items-center gap-2 ml-auto">
                          <Timer className="w-4 h-4 text-gray-900" />
                          <div className="flex items-center gap-1">
                            {timeLeft.days > 0 && (
                              <>
                                <span className="bg-gray-900 text-white px-2 py-1 rounded-md text-xs font-black min-w-[24px] text-center">{formatNumber(timeLeft.days)}d</span>
                                <span className="text-gray-900 font-black">:</span>
                              </>
                            )}
                            <span className="bg-gray-900 text-white px-2 py-1 rounded-md text-xs font-black min-w-[24px] text-center">{formatNumber(timeLeft.hours)}</span>
                            <span className="text-gray-900 font-black">:</span>
                            <span className="bg-gray-900 text-white px-2 py-1 rounded-md text-xs font-black min-w-[24px] text-center">{formatNumber(timeLeft.minutes)}</span>
                            <span className="text-gray-900 font-black">:</span>
                            <span className="bg-red-600 text-white px-2 py-1 rounded-md text-xs font-black min-w-[24px] text-center">{formatNumber(timeLeft.seconds)}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Preço e Oferta */}
              <div className="space-y-2">
                <div className="flex items-baseline gap-3">
                  <span className="text-5xl md:text-6xl font-bold text-black tracking-tighter font-space">
                    {safeFormatCurrency(currentPrice)}
                  </span>
                  {product.oldPrice && (
                    <div className="flex flex-col">
                      <span className="text-base text-gray-400 line-through font-space">
                        {safeFormatCurrency(product.oldPrice)}
                      </span>
                      <span className="text-[11px] font-black text-white bg-[#ee4d2d] px-2 py-0.5 rounded-full w-fit">-{discountPercentage}%</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Variantes */}
              {purchaseVersions.length > 0 && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-sm font-bold text-gray-900">Cor/Versão: <span className="text-gray-500 font-normal">Padrão</span></h3>
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    {purchaseVersions.map((version: ProductVariant, idx) => (
                      <button 
                        key={idx} 
                        onClick={() => { setSelectedVersion(version); setActivePreviewImage(version.image); }} 
                        className={`w-12 h-12 rounded-md overflow-hidden border-2 transition-all relative ${selectedVersion.image === version.image ? 'border-black' : 'border-gray-100 hover:border-gray-300'}`}
                      >
                        {version.image && <img src={version.image} className="w-full h-full object-cover select-none pointer-events-none" alt={`Versão ${idx + 1}`} referrerPolicy="no-referrer" draggable="false" onContextMenu={(e) => e.preventDefault()} />}
                        {selectedVersion.image === version.image && (
                          <div className="absolute bottom-0 right-0 bg-black text-white p-0.5 rounded-tl-md">
                            <CheckCircle2 className="w-2 h-2" />
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quantidade e Ações */}

              {/* Tamanhos */}
              {product.sizes && product.sizes.length > 0 && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-sm font-bold text-gray-900">Tipo: <span className="text-gray-500 font-normal">{selectedSize || 'Selecione'}</span></h3>
                  </div>
                  <div className="flex gap-3 flex-wrap">
                    {product.sizes.map((sizeObj, idx) => {
                      const sizeName = typeof sizeObj === 'string' ? sizeObj : sizeObj.name;
                      return (
                        <button
                          key={idx}
                          onClick={() => setSelectedSize(sizeName)}
                          className={`min-w-[48px] h-12 flex flex-col items-center justify-center px-4 rounded border-2 transition-all font-bold uppercase text-xs ${
                            selectedSize === sizeName
                              ? 'border-black bg-black text-white'
                              : 'border-gray-200 text-gray-600 hover:border-gray-400'
                          }`}
                        >
                          <span>{sizeName}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="space-y-6 pt-4 border-t border-gray-50">
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-bold text-gray-900">Quantidade:</span>
                    <div className="flex items-center bg-gray-100 rounded-full p-1.5">
                      <button disabled={isOutOfStock} onClick={() => setQuantity(prev => Math.max(1, prev - 1))} className="w-10 h-10 md:w-8 md:h-8 flex items-center justify-center rounded-full hover:bg-white transition-colors"><Minus className="w-4 h-4 md:w-3 md:h-3" /></button>
                      <span className="w-12 md:w-10 text-center font-bold text-base md:text-sm">{quantity}</span>
                      <button disabled={isOutOfStock} onClick={() => setQuantity(prev => prev + 1)} className="w-10 h-10 md:w-8 md:h-8 flex items-center justify-center rounded-full hover:bg-white transition-colors"><Plus className="w-4 h-4 md:w-3 md:h-3" /></button>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-sm font-sans ${isOutOfStock ? 'text-red-500' : 'text-gray-500'}`}>
                      {isOutOfStock ? 'Esgotado' : '(Estoque disponível)'}
                    </span>
                  </div>
                </div>

                {isAdmin && product.productLink && (
                  <a 
                    href={product.productLink} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-[10px] font-black uppercase text-blue-600 hover:text-blue-700 bg-blue-50 w-fit px-3 py-1.5 rounded-lg transition-all border border-blue-100 mb-2"
                  >
                    <Info className="w-3 h-3" /> Link do Produto (Admin)
                  </a>
                )}

                <div className="flex flex-col sm:flex-row gap-3">
                  <button 
                    onClick={() => !isOutOfStock && onAddToCart(product, quantity, selectedVersion.image, selectedVersion.url, selectedSize || undefined, currentPrice)} 
                    disabled={isOutOfStock}
                    className="flex-1 py-3.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-full font-bold uppercase tracking-wide text-xs transition-all flex items-center justify-center gap-3 active:scale-95"
                  >
                    <img 
                      src="https://img.icons8.com/?size=32&id=15867&format=png" 
                      alt="Cart Icon" 
                      className="w-5 h-5 object-contain transition-transform group-hover:scale-110" 
                    />
                    ADICIONAR AO CARRINHO
                  </button>
                  <button 
                    onClick={() => !isOutOfStock && onBuyNow(product, quantity, selectedVersion.image, selectedVersion.url, !!(selectedVersion.url || product.externalCheckoutLink), selectedSize || undefined, currentPrice)} 
                    disabled={isOutOfStock}
                    className={`flex-1 py-3.5 rounded-full font-bold uppercase tracking-wide text-xs transition-all flex items-center justify-center gap-3 active:scale-95 shadow-sm ${
                      product.useExternalButton 
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white' 
                        : 'bg-black hover:bg-zinc-800 text-white'
                    }`}
                  >
                    {product.useExternalButton && (product.externalButtonText?.toLowerCase().includes('whatsapp') || product.externalButtonText?.toLowerCase().includes('whats')) ? <MessageSquare className="w-5 h-5" /> : <CreditCard className="w-5 h-5" />}
                    {product.useExternalButton ? (product.externalButtonText || 'COMPRAR AGORA') : 'COMPRAR AGORA'}
                  </button>
                </div>
                <div className="flex flex-col items-center gap-3 pt-2">
                  <div className="flex items-center gap-2 text-gray-400">
                    <Lock className="w-3.5 h-3.5" />
                    <span className="text-[10px] font-bold">Compra 100% segura e garantida</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Detalhes e Reviews (Scrolling) */}
        <div className="mt-8">
          <div className="space-y-4">
            {/* Seção de Reviews Estilo AliExpress */}
            <div className="bg-white p-4 md:p-8 rounded-xl shadow-sm">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                <div className="flex flex-col gap-3">
                  <h2 className="text-2xl md:text-xl font-bold text-gray-900 leading-tight">Avaliações de Clientes</h2>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => {
                          setRating(star);
                          if (validationError === "Por favor, selecione uma nota de 1 a 5 estrelas.") setValidationError(null);
                        }}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        className="focus:outline-none transition-transform active:scale-90"
                      >
                        <Star 
                          className={`w-7 h-7 md:w-6 md:h-6 ${
                            star <= (hoverRating || rating) 
                              ? 'fill-yellow-400 text-yellow-400' 
                              : 'text-gray-300'
                          }`} 
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-4xl md:text-3xl font-black text-gray-900">5.0</span>
                  <div className="flex flex-col">
                    <div className="flex">
                      {[1,2,3,4,5].map(i => <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />)}
                    </div>
                    <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-0.5">Média geral</span>
                  </div>
                </div>
              </div>

              <div className="space-y-12">
                {currentUser && (
                  <div className="bg-gray-50 p-6 rounded-xl relative">
                    <AnimatePresence>
                      {validationError && (
                        <motion.div
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="absolute -top-12 left-0 right-0 flex justify-center z-20"
                        >
                          <div className="bg-red-500 text-white text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-full shadow-lg flex items-center gap-2">
                            <Info className="w-3 h-3" />
                            {validationError}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <div className="flex gap-4 mb-4">
                      {/* Foto do Usuário Logado */}
                      <div className="shrink-0">
                        <div className="w-10 h-10 rounded-full overflow-hidden border border-gray-200 bg-white flex items-center justify-center shadow-sm">
                          {currentUserProfile?.photoURL || currentUser.photoURL ? (
                            <img src={currentUserProfile?.photoURL || currentUser.photoURL || ''} alt="Seu Perfil" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                              <UserCircle className="w-6 h-6 text-gray-400" />
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex-grow">
                        <textarea 
                          value={comment}
                          onChange={(e) => {
                            setComment(e.target.value);
                            if (validationError === "Escreva algo antes de enviar.") setValidationError(null);
                          }}
                          placeholder="Deixe sua opinião sobre o produto..."
                          className="w-full h-24 p-4 bg-white border border-gray-200 rounded-lg focus:outline-none focus:border-black transition-all text-sm resize-none"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between pl-14">
                      <button 
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className={`text-xs font-bold flex items-center gap-2 px-4 py-2 rounded-full border transition-all ${reviewImage ? 'text-emerald-600 border-emerald-500 bg-emerald-50' : 'text-gray-500 border-gray-200 hover:border-gray-400'}`}
                      >
                        <Camera className="w-4 h-4" />
                        {reviewImage ? (
                          <div className="flex items-center gap-2">
                            <img src={reviewImage} className="w-6 h-6 rounded object-cover" alt="Preview" />
                            <span>Foto Anexada</span>
                          </div>
                        ) : 'Adicionar Foto'}
                      </button>
                      <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/*" />
                      
                      <button 
                        onClick={handleSubmitReview}
                        disabled={isSubmitting}
                        className="bg-black text-white px-8 py-2.5 rounded-full font-bold text-xs hover:bg-zinc-800 transition-all disabled:bg-gray-200"
                      >
                        {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Publicar'}
                      </button>
                    </div>
                  </div>
                )}

                <div className="divide-y divide-gray-50 mb-6">
                  <AnimatePresence initial={false}>
                    {reviews.slice(0, 3).map((review) => (
                      <motion.div 
                        key={review.id} 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: -20, height: 0, marginBottom: 0, paddingTop: 0, paddingBottom: 0, overflow: 'hidden' }}
                        transition={{ duration: 0.3 }}
                        className="py-8 first:pt-0 relative"
                      >
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div 
                              onClick={() => onUserProfileClick(review.userId)}
                              className="w-10 h-10 rounded-full bg-white flex items-center justify-center overflow-hidden border border-gray-200 shadow-sm cursor-pointer hover:border-black transition-all"
                            >
                              {review.userPhoto ? (
                                <img src={review.userPhoto} className="w-full h-full object-cover select-none pointer-events-none" referrerPolicy="no-referrer" draggable="false" onContextMenu={(e) => e.preventDefault()} />
                              ) : (
                                <div className="w-full h-full bg-gray-50 flex items-center justify-center">
                                  <UserCircle className="w-6 h-6 text-gray-300" />
                                </div>
                              )}
                            </div>
                            <div>
                              <div 
                                onClick={() => onUserProfileClick(review.userId)}
                                className="flex items-center gap-2 cursor-pointer group/name"
                              >
                                <span className="text-sm font-bold text-gray-900 group-hover/name:underline">{review.userName}</span>
                                <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                              </div>
                              <div className="flex mt-0.5">
                                {[1,2,3,4,5].map(i => (
                                  <Star 
                                    key={i} 
                                    className={`w-2.5 h-2.5 ${i <= (review.rating || 5) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-200'}`} 
                                  />
                                ))}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-4">
                            <span className="text-[10px] text-gray-400 font-bold uppercase">
                              {review.createdAt?.seconds ? new Date(review.createdAt.seconds * 1000).toLocaleDateString() : 'Recentemente'}
                            </span>
                            {currentUser && (currentUser.uid === (review as any).userId) && (
                              <div className="relative">
                                <button 
                                  onClick={() => setActiveReviewMenu(activeReviewMenu === review.id ? null : review.id)}
                                  className="p-1 hover:bg-gray-100 rounded-full transition-colors"
                                >
                                  <MoreVertical className="w-4 h-4 text-gray-400" />
                                </button>
                                {activeReviewMenu === review.id && (
                                  <div className="absolute right-0 mt-2 w-32 bg-white border border-gray-100 rounded shadow-lg z-10 overflow-hidden">
                                    <button 
                                      onClick={() => handleDeleteReview(review.id)}
                                      className="w-full px-4 py-2 text-left text-[10px] font-bold text-red-500 hover:bg-red-50 flex items-center gap-2 uppercase"
                                    >
                                      <TrashIcon className="w-3 h-3" /> Excluir
                                    </button>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                        <p className="text-sm text-gray-600 leading-relaxed mb-4">{review.comment}</p>
                        {review.image && (
                          <div className="relative inline-block">
                            <img 
                              src={review.image} 
                              className="w-20 h-20 rounded-lg border border-gray-100 shadow-sm cursor-pointer hover:opacity-80 transition-opacity object-cover" 
                              referrerPolicy="no-referrer" 
                              draggable="false"
                              onContextMenu={(e) => e.preventDefault()}
                              onClick={() => setSelectedReviewImage(review.image || null)}
                            />
                          </div>
                        )}
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>

                {reviews.length > 3 && (
                  <button
                    onClick={() => setShowAllReviews(true)}
                    className="w-full py-4 border border-gray-200 rounded-xl font-bold text-xs uppercase tracking-widest text-gray-400 hover:text-black hover:border-black transition-all flex items-center justify-center gap-2 group mb-6"
                  >
                    Outras Avaliações ({reviews.length - 3})
                    <ChevronDown className="w-3.5 h-3.5 transition-transform group-hover:translate-y-0.5" />
                  </button>
                )}

                {reviews.length === 0 && (
                  <div className="text-center py-20">
                    <MessageSquare className="w-12 h-12 text-gray-100 mx-auto mb-4" />
                    <p className="text-sm text-gray-400 font-bold uppercase tracking-widest">Nenhuma avaliação ainda</p>
                  </div>
                )}
              </div>
            </div>

            {/* Abas AliExpress */}
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              <div className="flex border-b border-gray-100">
                <button className="px-8 py-4 text-sm font-bold border-b-2 border-black text-black">Descrição</button>
                <button className="px-8 py-4 text-sm font-bold text-gray-500 hover:text-black transition-colors">
                  Avaliações ({formatCompactNumber(product.reviewCount || reviews.length)})
                </button>
              </div>
              
              <div className="p-8">
                <div className="prose prose-sm max-w-none text-gray-600 leading-relaxed">
                  <h3 className="text-lg font-bold text-gray-900 mb-4">Informações Gerais</h3>
                  <div className="text-sm whitespace-pre-wrap">
                    {displayDescription}
                  </div>
                  {isLongDescription && (
                    <button 
                      onClick={() => setIsDescExpanded(!isDescExpanded)}
                      className="mt-4 text-sm font-bold text-black hover:underline"
                    >
                      {isDescExpanded ? 'Ver menos' : 'Ver descrição completa'}
                    </button>
                  )}
                </div>

                {/* Related Products Section */}
                <div className="mt-12 pt-12 border-t border-gray-50 relative">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-2">
                      <div className="w-1.5 h-6 bg-black"></div>
                      <h3 className="text-xl font-black uppercase tracking-tight">Sugestões para você</h3>
                    </div>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={scrollLeft} 
                        className="p-2 rounded-full border border-gray-200 hover:bg-gray-50 transition-colors active:scale-95"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <button 
                        onClick={scrollRight} 
                        className="p-2 rounded-full border border-gray-200 hover:bg-gray-50 transition-colors active:scale-95"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                  <div 
                    ref={carouselRef}
                    className="flex gap-4 overflow-x-auto no-scrollbar pb-4 snap-x snap-mandatory scroll-smooth"
                  >
                    {allProducts
                      .filter(p => p.id !== product.id)
                      .slice(0, 10)
                      .map(p => {
                        const isFavorite = favorites.includes(p.id);
                        const isOutOfStock = p.isOutOfStock || !p.stock || p.stock <= 0;
                        return (
                          <div 
                            key={p.id} 
                            onClick={() => onProductClick(p)}
                            className="flex-none w-[160px] md:w-[190px] bg-white group cursor-pointer border border-gray-200 transition-all duration-300 rounded-sm overflow-hidden flex flex-col hover:border-zinc-400 snap-start"
                          >
                            <div className="relative aspect-square overflow-hidden bg-white">
                              {isOutOfStock && (
                                <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] z-10 flex items-center justify-center text-center px-4">
                                   <div className="bg-red-600 text-white text-[8px] md:text-[9px] font-black px-3 py-1 uppercase tracking-[0.2em] shadow-lg">Esgotado</div>
                                </div>
                              )}

                              <div className="absolute inset-0 flex items-center justify-center">
                                <img 
                                  src={p.image} 
                                  alt={p.name} 
                                  draggable="false"
                                  onContextMenu={(e) => e.preventDefault()}
                                  className={`w-full h-full object-cover transition-opacity duration-500 select-none pointer-events-none ${!isOutOfStock && (p.extraImages?.length || (p.galleryImages && p.galleryImages.length > 0)) ? 'group-hover:opacity-0' : ''} ${isOutOfStock ? 'grayscale-[0.5]' : ''}`}
                                  referrerPolicy="no-referrer"
                                />
                                {!isOutOfStock && (p.extraImages?.[0]?.image || (p.galleryImages && p.galleryImages[0])) && (
                                  <img 
                                    src={p.extraImages?.[0]?.image || p.galleryImages?.[0]} 
                                    alt={p.name} 
                                    draggable="false"
                                    onContextMenu={(e) => e.preventDefault()}
                                    className="w-full h-full object-cover absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 select-none pointer-events-none"
                                    referrerPolicy="no-referrer"
                                  />
                                )}
                              </div>
                            </div>
                            
                            <div className="p-2 md:p-2.5 flex flex-col flex-grow">
                              <div className="flex-grow">
                                <h3 className={`font-normal line-clamp-2 text-xs md:text-[13px] leading-snug h-8 md:h-9 ${isOutOfStock ? 'text-gray-400 line-through' : 'text-gray-800'}`}>{p.name}</h3>
                                
                                <div className="mt-2 flex flex-col">
                                  {!isOutOfStock && p.oldPrice ? (
                                    <div className="flex items-center gap-2">
                                      <span className="text-[10px] text-gray-400 line-through leading-none">
                                        {p.oldPrice.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                                      </span>
                                      {p.oldPrice > p.price && (
                                        <span className="text-[10px] font-semibold text-[#ee4d2d] font-sans">
                                          {Math.round((1 - (p.price / p.oldPrice)) * 100)}% OFF
                                        </span>
                                      )}
                                    </div>
                                  ) : (
                                    <div className="h-[10px]" /> 
                                  )}
                                  
                                  <div className={`flex items-baseline font-bold ${isOutOfStock ? 'text-gray-300' : 'text-black'} mt-0.5`}>
                                    <span className="text-xs mr-0.5 font-medium italic uppercase">R$</span>
                                    <span className="text-xl md:text-2xl leading-none">{Math.floor(p.price).toLocaleString('pt-BR')}</span>
                                    <span className="text-xs md:text-sm ml-0.5">,{p.price.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).split(',')[1]}</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>

                {/* Product Banner Section */}
                {(productBanners.length > 0 || isAdmin) && (
                  <div className="mt-12 group relative">
                    {isAdmin && (
                      <button
                        onClick={() => {
                          setEditBanners(productBanners.length > 0 ? [...productBanners] : [{ imageUrl: '', linkUrl: '' }]);
                          setIsEditingBanner(true);
                        }}
                        className="absolute top-2 right-2 z-30 bg-black text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                        title="Editar Banners"
                      >
                        <Camera className="w-4 h-4" />
                      </button>
                    )}
                    
                    {productBanners.length > 0 ? (
                      <div className="relative overflow-hidden rounded-none md:rounded-2xl shadow-sm hover:shadow-md transition-shadow group/carousel h-[160px] md:h-auto -mx-2 md:mx-0">
                        <div 
                          className="flex transition-transform duration-500 ease-out h-full"
                          style={{ transform: `translateX(-${activeBannerIdx * 100}%)` }}
                        >
                          {productBanners.map((banner, idx) => (
                            <div key={idx} className="w-full flex-shrink-0 h-full">
                              {banner.linkUrl ? (
                                <a href={banner.linkUrl} target="_blank" rel="noopener noreferrer" className="block w-full h-full">
                                  <img 
                                    src={banner.imageUrl} 
                                    alt={`Banner ${idx + 1}`}
                                    className="w-full h-full object-cover"
                                    draggable="false"
                                    onContextMenu={(e) => e.preventDefault()}
                                  />
                                </a>
                              ) : (
                                <img 
                                  src={banner.imageUrl} 
                                  alt={`Banner ${idx + 1}`}
                                  className="w-full h-full object-cover"
                                  draggable="false"
                                  onContextMenu={(e) => e.preventDefault()}
                                />
                              )}
                            </div>
                          ))}
                        </div>

                        {productBanners.length > 1 && (
                          <>
                            <button 
                              onClick={() => setActiveBannerIdx(prev => prev === 0 ? productBanners.length - 1 : prev - 1)}
                              className="absolute left-4 top-1/2 -translate-y-1/2 z-20 bg-white/80 backdrop-blur-sm p-2 rounded-full opacity-0 group-hover/carousel:opacity-100 transition-all hover:bg-white"
                            >
                              <ChevronLeft className="w-5 h-5 text-black" />
                            </button>
                            <button 
                              onClick={() => setActiveBannerIdx(prev => prev === productBanners.length - 1 ? 0 : prev + 1)}
                              className="absolute right-4 top-1/2 -translate-y-1/2 z-20 bg-white/80 backdrop-blur-sm p-2 rounded-full opacity-0 group-hover/carousel:opacity-100 transition-all hover:bg-white"
                            >
                              <ChevronRight className="w-5 h-5 text-black" />
                            </button>
                            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5 z-20">
                              {productBanners.map((_, idx) => (
                                <button 
                                  key={idx}
                                  onClick={() => setActiveBannerIdx(idx)}
                                  className={`w-1.5 h-1.5 rounded-full transition-all ${activeBannerIdx === idx ? 'bg-white w-4' : 'bg-white/40'}`}
                                />
                              ))}
                            </div>
                          </>
                        )}
                      </div>
                    ) : isAdmin ? (
                      <div 
                        onClick={() => {
                          setEditBanners([{ imageUrl: '', linkUrl: '' }]);
                          setIsEditingBanner(true);
                        }}
                        className="w-full h-32 border-2 border-dashed border-gray-300 rounded-2xl flex flex-col items-center justify-center text-gray-400 cursor-pointer hover:bg-gray-50 hover:border-black hover:text-black transition-all"
                      >
                        <Plus className="w-6 h-6 mb-2" />
                        <span className="text-xs font-bold uppercase tracking-widest">Adicionar Banner</span>
                      </div>
                    ) : null}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Review Delete Confirmation Modal */}
      <AnimatePresence>
        {reviewToDelete && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-sm rounded-2xl p-6 shadow-2xl"
            >
              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mb-4">
                  <TrashIcon className="w-8 h-8 text-red-500" />
                </div>
                <h3 className="text-lg font-black text-gray-900 uppercase tracking-tight mb-2">Excluir Avaliação?</h3>
                <p className="text-sm text-gray-500 mb-8">Esta ação não pode ser desfeita. Sua avaliação será removida permanentemente.</p>
                
                <div className="flex flex-col w-full gap-3">
                  <button 
                    onClick={confirmDeleteReview}
                    className="w-full bg-red-600 text-white py-4 rounded-full text-xs font-black uppercase tracking-widest hover:bg-red-700 transition-colors shadow-lg shadow-red-200"
                  >
                    Sim, Excluir
                  </button>
                  <button 
                    onClick={() => setReviewToDelete(null)}
                    className="w-full bg-gray-100 text-gray-900 py-4 rounded-full text-xs font-black uppercase tracking-widest hover:bg-gray-200 transition-colors"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Image Modal */}
      <AnimatePresence>
        {selectedReviewImage && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedReviewImage(null)}
            className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center p-4 cursor-zoom-out"
          >
            <motion.img 
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              src={selectedReviewImage} 
              className="max-w-full max-h-full rounded-lg shadow-2xl select-none pointer-events-none" 
              alt="Review Full" 
              referrerPolicy="no-referrer"
              draggable="false"
              onContextMenu={(e) => e.preventDefault()}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Zoom Image Modal */}
      <AnimatePresence>
        {isZoomOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-black/95 flex items-center justify-center p-4"
          >
            {/* Background overlay for closing */}
            <div 
              className="absolute inset-0 cursor-zoom-out" 
              onClick={() => setIsZoomOpen(false)} 
            />

            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="relative w-full h-full flex items-center justify-center pointer-events-none p-2 md:p-4"
            >
              <img 
                src={activePreviewImage} 
                className="max-w-[98vw] max-h-[98vh] object-contain rounded-lg shadow-2xl select-none pointer-events-auto" 
                alt="Product Zoomed" 
                referrerPolicy="no-referrer"
                draggable="false"
                onContextMenu={(e) => e.preventDefault()}
              />
              
              {/* Navigation Arrows - Using viewport relative positioning to stay "outside" the img as much as possible */}
              {allGalleryImages.length > 1 && (
                <>
                  <button 
                    onClick={(e) => { e.stopPropagation(); handlePrevImage(); }}
                    className="fixed left-4 md:left-10 top-1/2 -translate-y-1/2 p-4 md:p-6 rounded-full bg-white/5 hover:bg-white/20 text-white transition-all pointer-events-auto backdrop-blur-md border border-white/10"
                  >
                    <ChevronLeft className="w-8 h-8 md:w-10 md:h-10" />
                  </button>
                  <button 
                    onClick={(e) => { e.stopPropagation(); handleNextImage(); }}
                    className="fixed right-4 md:right-10 top-1/2 -translate-y-1/2 p-4 md:p-6 rounded-full bg-white/5 hover:bg-white/20 text-white transition-all pointer-events-auto backdrop-blur-md border border-white/10"
                  >
                    <ChevronRight className="w-8 h-8 md:w-10 md:h-10" />
                  </button>
                </>
              )}

              {/* Close Button */}
              <button 
                className="fixed top-6 right-6 p-3 rounded-full bg-white/5 hover:bg-white/20 text-white transition-all pointer-events-auto backdrop-blur-md border border-white/10"
                onClick={() => setIsZoomOpen(false)}
              >
                <Plus className="w-8 h-8 rotate-45" />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Edit Banner Modal */}
      <AnimatePresence>
        {isEditingBanner && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl p-6 w-full max-w-lg shadow-2xl max-h-[85vh] flex flex-col"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-black uppercase tracking-tight">Editar Banners</h3>
                <button 
                  onClick={() => setEditBanners([...editBanners, { imageUrl: '', linkUrl: '' }])}
                  className="p-2 bg-blue-50 text-blue-600 rounded-full hover:bg-blue-100 transition-colors"
                  title="Adicionar mais um banner"
                >
                  <Plus className="w-5 h-5" />
                </button>
              </div>
              
              <div className="flex-grow overflow-y-auto pr-2 space-y-8 no-scrollbar">
                {editBanners.map((banner, idx) => (
                  <div key={idx} className="p-4 bg-gray-50 rounded-xl border border-gray-100 relative group">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-[10px] font-black uppercase text-gray-400">Banner #{idx + 1}</span>
                      {editBanners.length > 1 && (
                        <button 
                          onClick={() => setEditBanners(editBanners.filter((_, itemIdx) => itemIdx !== idx))}
                          className="p-1.5 text-red-500 hover:bg-red-50 rounded-full transition-colors"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-[9px] font-black text-gray-500 uppercase tracking-widest mb-2">Imagem</label>
                        <div className="flex flex-col gap-3">
                          <button 
                            type="button"
                            onClick={() => {
                              const input = document.createElement('input');
                              input.type = 'file';
                              input.accept = 'image/*';
                              input.onchange = (e) => handleBannerImageUpload(e as any, idx);
                              input.click();
                            }}
                            className="w-full flex items-center justify-center gap-2 p-3 bg-white border border-gray-200 rounded-lg hover:border-black transition-colors text-xs font-bold text-gray-700"
                          >
                            <Camera className="w-4 h-4" />
                            Upload do Computador
                          </button>
                          
                          <div className="relative flex items-center py-1">
                            <div className="flex-grow border-t border-gray-200"></div>
                            <span className="flex-shrink-0 mx-4 text-gray-400 text-[8px] font-bold uppercase tracking-widest">OU</span>
                            <div className="flex-grow border-t border-gray-200"></div>
                          </div>

                          <input 
                            type="text" 
                            value={banner.imageUrl}
                            onChange={(e) => {
                              const newBanners = [...editBanners];
                              newBanners[idx] = { ...newBanners[idx], imageUrl: e.target.value };
                              setEditBanners(newBanners);
                            }}
                            placeholder="Link da imagem"
                            className="w-full p-3 bg-white border border-gray-200 rounded-lg focus:outline-none focus:border-black transition-colors text-xs"
                          />
                          {banner.imageUrl && (
                            <img src={banner.imageUrl} className="h-16 w-full object-cover rounded-md border border-gray-200" alt="Preview" />
                          )}
                        </div>
                      </div>
                      <div>
                        <label className="block text-[9px] font-black text-gray-500 uppercase tracking-widest mb-2">Link (Opcional)</label>
                        <input 
                          type="text" 
                          value={banner.linkUrl}
                          onChange={(e) => {
                            const newBanners = [...editBanners];
                            newBanners[idx] = { ...newBanners[idx], linkUrl: e.target.value };
                            setEditBanners(newBanners);
                          }}
                          placeholder="https://..."
                          className="w-full p-3 bg-white border border-gray-200 rounded-lg focus:outline-none focus:border-black transition-colors text-xs"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-3 mt-8">
                <button 
                  onClick={() => setIsEditingBanner(false)}
                  className="flex-1 py-4 bg-gray-100 text-gray-600 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-gray-200 transition-colors"
                >
                  Cancelar
                </button>
                <button 
                  onClick={handleSaveBanner}
                  className="flex-1 py-4 bg-black text-white rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-zinc-800 transition-colors shadow-xl"
                >
                  Salvar Todos
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* AliExpress Style Local Toast */}
      <AnimatePresence>
        {localToast && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-none px-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: -20 }}
              className="bg-black/85 backdrop-blur-md text-white px-8 py-10 rounded-3xl flex flex-col items-center gap-4 shadow-2xl min-w-[200px]"
            >
              <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center">
                {localToast.type === 'success' ? (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", damping: 12, stiffness: 200, delay: 0.1 }}
                  >
                    <CheckCircle2 className="w-10 h-10 text-white" />
                  </motion.div>
                ) : (
                  <X className="w-10 h-10 text-white" />
                )}
              </div>
              <p className="text-sm font-black uppercase tracking-widest text-center">
                {localToast.message}
              </p>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </main>
  );

};

export default ProductDetailPage;
