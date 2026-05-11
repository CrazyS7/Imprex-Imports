import React, { useState, useEffect, useRef } from "react";
import {
  PlusCircle,
  Trash2,
  Copy,
  Cpu,
  Edit2,
  X as CloseIcon,
  Plus,
  Minus,
  Archive,
  Zap,
  Timer,
  Image as ImageIcon,
  Type,
  DollarSign,
  Layers,
  Save,
  MessageSquare,
  Link as LinkIcon,
  Monitor,
  Share2,
  MapPin,
  MessagesSquare,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Phone,
  GripVertical,
  // Fix: Added missing Info icon import
  Info,
  Upload,
  Loader2,
  Printer,
  Tags,
  PanelBottom,
  Package,
  ShoppingBag,
  AlertCircle,
  ShieldCheck,
  Truck,
  Star,
  Eye,
  EyeOff,
  Maximize,
  FolderEdit,
  List,
  Folder,
  Edit3,
  XCircle,
} from "lucide-react";
import {
  Product,
  Category,
  Order,
  Banner,
  FooterLink,
  ProductVariant,
  ProductSize,
} from "../App";
import { storage } from "../firebase";
import {
  ref,
  uploadBytes,
  uploadBytesResumable,
  getDownloadURL,
  deleteObject,
} from "firebase/storage";

interface TerminalProps {
  onAddProduct: (product: Omit<Product, "id">) => void;
  onUpdateProduct: (id: string, updates: Partial<Product>) => void;
  onDeleteProduct: (id: string) => void;
  onDeleteAllProducts?: () => void;
  onAddCategory: (name: string, subnames?: string, image?: string, bannerUrl?: string, showAsHomeSection?: boolean) => void;
  onUpdateCategory: (id: string, updates: Partial<Category>) => void;
  onDeleteCategory: (id: string) => void;
  onUpdateCategoryOrder: (id: string, order: number) => void;
  onUpdatePromotionTimer: (hours: number, isActive?: boolean) => void;
  onTogglePromotion: (isActive: boolean) => void;
  onUpdateOrderStatus: (orderId: string, status: Order["status"]) => void;
  onArchiveOrder: (orderId: string) => void;
  onAddBanner: (banner: Omit<Banner, "id">) => void;
  onDeleteBanner: (id: string) => void;
  onAddFooterLink: (link: Omit<FooterLink, "id" | "order">) => void;
  onUpdateFooterLink: (id: string, updates: Partial<FooterLink>) => void;
  onUpdateFooterLinkOrder: (id: string, order: number) => void;
  onDeleteFooterLink: (id: string) => void;
  products: Product[];
  categories: Category[];
  banners: Banner[];
  footerLinks: FooterLink[];
  orders: Order[];
  promotionEndTime: number | null;
  isFlashOfferActive: boolean;
  logoUrl?: string;
  faviconUrl?: string;
  loginLogoUrl?: string;
  loginBannerUrl?: string;
  navbarColor?: string;
  storeName?: string;
  logoSize?: number;
  footerName?: string;
  copyrightName?: string;
  footerQRCode?: string;
  pageTitles?: Record<string, string>;
  onUpdatePageTitles?: (titles: Record<string, string>) => void;
  pageLinks?: Record<string, string>;
  onUpdatePageLinks?: (links: Record<string, string>) => void;
  onSaveAppearance?: (
    url: string,
    name: string,
    loginUrl?: string,
    navColor?: string,
    size?: number,
    fName?: string,
    cName?: string,
    favUrl?: string,
    loginBanner?: string,
    footerQR?: string,
  ) => void;
  paymentMethods?: {
    pix: string;
    picpay: string;
    nubank: string;
    visa: string;
    mastercard: string;
    extras?: string[];
  };
  onUpdatePaymentMethods?: (methods: any) => void;
  checkoutConfig?: {
    bannerUrl: string;
    videoUrl: string;
    title: string;
    subtitle: string;
  };
  onUpdateCheckoutConfig?: (config: any) => void;
  onUseExternalButtonChange?: (value: boolean) => void;
  clubLogos?: Record<string, string>;
  onUpdateClubLogo?: (club: string, url: string) => void;
  clubBanners?: Record<string, string>;
  onUpdateClubBanner?: (club: string, url: string) => void;
}

// Função para redimensionar imagem
const resizeImage = (base64Str: string): Promise<string> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.src = base64Str;
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const MAX_WIDTH = 800;
      const MAX_HEIGHT = 800;
      let width = img.width;
      let height = img.height;

      if (width > height) {
        if (width > MAX_WIDTH) {
          height *= MAX_WIDTH / width;
          width = MAX_WIDTH;
        }
      } else {
        if (height > MAX_HEIGHT) {
          width *= MAX_HEIGHT / height;
          height = MAX_HEIGHT;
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

const maskPhone = (value: string) => {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (digits.length <= 2) return digits.length > 0 ? `(${digits}` : "";
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10)
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
};

// Componente reutilizável para entrada de imagem (URL ou Upload)
const ImageInput = ({
  label,
  value,
  onChange,
  placeholder = "https://imagem.jpg",
  icon: Icon = ImageIcon,
  mode = "storage",
  variant = "default",
  onShowAlert,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  icon?: any;
  mode?: "storage" | "base64" | "url";
  variant?: "default" | "banner" | "square" | "landscape";
  onShowAlert: (msg: string, type: "success" | "error" | "info") => void;
}) => {
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const onFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      if (mode === "base64") {
        const reader = new FileReader();
        reader.onloadend = async () => {
          const base64Raw = reader.result as string;
          const compressed = await resizeImage(base64Raw);
          onChange(compressed);
          setUploading(false);
          onShowAlert("Imagem carregada!", "success");
        };
        reader.readAsDataURL(file);
      } else {
        // Deletar arquivo antigo em segundo plano
        if (value && value.includes("firebasestorage.googleapis.com")) {
          const oldRef = ref(storage, value);
          deleteObject(oldRef).catch((e) =>
            console.error("Erro ao deletar arquivo antigo:", e),
          );
        }

        const fileRef = ref(storage, `uploads/${Date.now()}_${file.name}`);
        await uploadBytes(fileRef, file);
        const url = await getDownloadURL(fileRef);

        onChange(url);
        setUploading(false);
        onShowAlert("Imagem enviada com sucesso!", "success");
      }
    } catch (err) {
      console.error(err);
      onShowAlert("Erro ao processar a imagem.", "error");
      setUploading(false);
    }
  };

  const handleRemove = async () => {
    if (value && value.includes("firebasestorage.googleapis.com")) {
      try {
        const fileRef = ref(storage, value);
        await deleteObject(fileRef);
      } catch (e) {
        console.error("Erro ao deletar arquivo:", e);
      }
    }
    onChange("");
    onShowAlert("Imagem removida!", "info");
  };

  if (variant === "banner" || variant === "square" || variant === "landscape") {
    const aspectClass =
      variant === "banner" || variant === "landscape"
        ? "aspect-[21/9]"
        : "aspect-square max-w-[200px] mx-auto";

    return (
      <div className="space-y-4">
        <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 flex items-center gap-2">
          <Icon className="w-3 h-3" /> {label}
        </label>

        <div className="relative group">
          <div
            onClick={() => !uploading && fileInputRef.current?.click()}
            className={`relative w-full ${aspectClass} rounded-xl border-4 border-dashed transition-all cursor-pointer overflow-hidden flex flex-col items-center justify-center gap-3
              ${value ? "border-transparent bg-gray-100 shadow-lg" : "border-gray-200 bg-gray-50 hover:border-gray-900 hover:bg-gray-100"}
              ${uploading ? "opacity-50 cursor-wait" : ""}`}
          >
            {value ? (
              <>
                <img
                  src={value}
                  alt="Preview"
                  className="w-full h-full object-contain select-none pointer-events-none"
                  draggable="false"
                  onContextMenu={(e) => e.preventDefault()}
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white gap-2">
                  <Upload className="w-8 h-8" />
                  <span className="text-[10px] font-black uppercase tracking-widest">
                    Trocar Imagem
                  </span>
                </div>
              </>
            ) : (
              <>
                <div className="w-16 h-16 rounded-full bg-white shadow-sm flex items-center justify-center text-gray-300">
                  {uploading ? (
                    <Loader2 className="w-8 h-8 animate-spin" />
                  ) : (
                    <Icon className="w-8 h-8" />
                  )}
                </div>
                <div className="text-center">
                  <p className="text-[10px] font-black uppercase tracking-widest text-gray-900">
                    Clique para fazer upload
                  </p>
                  <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mt-1">
                    Formatos aceitos: JPG, PNG, WEBP
                  </p>
                </div>
              </>
            )}
          </div>

          {value && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleRemove();
              }}
              className="absolute -top-2 -right-2 bg-white border border-gray-200 text-red-500 p-2 rounded-full shadow-xl hover:bg-red-50 transition-colors z-10"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept="image/*"
          onChange={onFileChange}
          disabled={uploading}
        />

        <div className="relative">
          <input
            type="text"
            placeholder="Ou cole uma URL direta aqui..."
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-full bg-white border border-gray-100 p-3 rounded text-gray-400 outline-none focus:border-gray-900 transition-colors text-[9px] font-bold uppercase tracking-widest"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2 flex items-center gap-2">
        <Icon className="w-3 h-3" /> {label}
      </label>
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-grow">
          <input
            type="text"
            placeholder={placeholder}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-full bg-white border border-gray-200 p-4 rounded text-gray-900 outline-none focus:border-gray-900 transition-colors text-xs"
          />
          {value && (
            <div className="absolute right-2 top-2 flex items-center gap-2">
              <img
                src={value}
                className="w-10 h-10 object-cover rounded border border-gray-200 select-none pointer-events-none"
                alt="Preview"
                draggable="false"
                onContextMenu={(e) => e.preventDefault()}
              />
              <button
                type="button"
                onClick={handleRemove}
                className="p-1 bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          )}
        </div>
        <label className="cursor-pointer bg-zinc-800 hover:bg-zinc-700 border border-gray-300 px-4 py-2 rounded flex items-center justify-center gap-2 transition-colors min-w-[140px]">
          {uploading ? (
            <Loader2 className="w-4 h-4 animate-spin text-white" />
          ) : (
            <Upload className="w-4 h-4 text-white" />
          )}
          <span className="text-[10px] font-black uppercase text-white">
            Computador
          </span>
          <input
            type="file"
            className="hidden"
            accept="image/*"
            onChange={onFileChange}
            disabled={uploading}
          />
        </label>
      </div>
    </div>
  );
};

export const Terminal: React.FC<TerminalProps> = ({
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onDeleteAllProducts,
  onAddCategory,
  onUpdateCategory,
  onDeleteCategory,
  onUpdateCategoryOrder,
  onUpdateOrderStatus,
  onArchiveOrder,
  onUpdatePromotionTimer,
  onTogglePromotion,
  onAddBanner,
  onDeleteBanner,
  onAddFooterLink,
  onUpdateFooterLink,
  onUpdateFooterLinkOrder,
  onDeleteFooterLink,
  products,
  categories,
  banners,
  footerLinks,
  orders,
  promotionEndTime,
  isFlashOfferActive,
  logoUrl,
  faviconUrl,
  loginLogoUrl,
  loginBannerUrl,
  navbarColor,
  storeName,
  logoSize = 64,
  footerName = "",
  copyrightName = "",
  footerQRCode = "",
  pageTitles,
  onUpdatePageTitles,
  pageLinks,
  onUpdatePageLinks,
  onSaveAppearance,
  paymentMethods,
  onUpdatePaymentMethods,
  checkoutConfig,
  onUpdateCheckoutConfig,
  onUseExternalButtonChange,
  clubLogos,
  onUpdateClubLogo,
  clubBanners,
  onUpdateClubBanner,
}) => {
  const [activeTab, setActiveTab] = useState<
    | "add"
    | "list"
    | "categories"
    | "orders"
    | "promotions"
    | "banners"
    | "footer"
    | "pages"
    | "payments"
    | "logos"
    | "form"
  >("list");
  const [stockSubTab, setStockSubTab] = useState<"inventory" | "advanced">("inventory");
  const [bannerSubTab, setBannerSubTab] = useState<
    "register" | "identity" | "loginBanner"
  >("register");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(
    null,
  );
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [isCodesExpanded, setIsCodesExpanded] = useState(false);
  const [isSupplierExpanded, setIsSupplierExpanded] = useState(false);
  const [isFetchingCEP, setIsFetchingCEP] = useState(false);
  const [editingFooterId, setEditingFooterId] = useState<string | null>(null);
  const [terminalAlert, setTerminalAlert] = useState<{
    message: string;
    type: "error" | "success" | "info";
  } | null>(null);
  const [deletingIds, setDeletingIds] = useState<string[]>([]);
  const [editingPageKey, setEditingPageKey] = useState<string | null>(null);
  const [pageTitleValue, setPageTitleValue] = useState("");
  const [pageLinkValue, setPageLinkValue] = useState("");

  const showAlert = (
    message: string,
    type: "error" | "success" | "info" = "info",
  ) => {
    setTerminalAlert({ message, type });
    setTimeout(() => setTerminalAlert(null), 3000);
  };

  useEffect(() => {
    document.title = "Envazzy Terminal";
    return () => {
      document.title = "Envazzy";
    };
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [activeTab]);

  const [formData, setFormData] = useState({
    name: "",
    price: "",
    oldPrice: "",
    category: "",
    image: "",
    description: "",
    supplierAddress: "",
    supplierZipCode: "",
    supplierContact: "",
    productLink: "",
    externalCheckoutLink: "",
    pixQRCode: "",
    pixUrl: "",
    isFlashOffer: false,
    stock: "",
    extraImages: [{ image: "", url: "" }] as ProductVariant[],
    galleryImages: [""],
    gtin: "",
    ean: "",
    ncm: "",
    rating: "",
    reviewCount: "",
    sizes: [] as ProductSize[],
    useExternalButton:
      localStorage.getItem("persistent_use_external_button") === "true",
    externalButtonText:
      localStorage.getItem("persistent_external_button_text") || "",
    whatsappNumber: maskPhone(
      localStorage.getItem("persistent_whatsapp_number") || "",
    ),
    whatsappCheckoutLink: "",
    shippingText: "Envio disponível",
  });

  const [sizeInput, setSizeInput] = useState("");
  const [sizePriceInput, setSizePriceInput] = useState("");

  const handleAddSize = () => {
    if (sizeInput.trim()) {
      setFormData({
        ...formData,
        sizes: [
          ...formData.sizes,
          {
            name: sizeInput.trim(),
            price: sizePriceInput ? parseFloat(sizePriceInput) : undefined,
          },
        ],
      });
      setSizeInput("");
      setSizePriceInput("");
    }
  };

  const handleRemoveSize = (index: number) => {
    const newSizes = [...formData.sizes];
    newSizes.splice(index, 1);
    setFormData({
      ...formData,
      sizes: newSizes,
    });
  };

  const [bannerData, setBannerData] = useState({
    title: "",
    subtitle: "",
    image: "",
    link: "",
    buttonText: "",
  });

  const [appearanceData, setAppearanceData] = useState({
    url: logoUrl || "",
    faviconUrl: faviconUrl || "",
    loginUrl: loginLogoUrl || "",
    loginBannerUrl: loginBannerUrl || "",
    navbarColor: navbarColor || "#ffffff",
    name: storeName || "",
    logoSize: logoSize || 64,
    footerName: footerName || "",
    copyrightName: copyrightName || "",
    footerQRCode: footerQRCode || "",
  });

  const [checkoutFormConfig, setCheckoutFormConfig] = useState({
    bannerUrl: checkoutConfig?.bannerUrl || "",
    videoUrl: checkoutConfig?.videoUrl || "",
  });

  // Ref para garantir que o upload sempre use o estado mais recente
  const checkoutFormConfigRef = useRef(checkoutFormConfig);
  useEffect(() => {
    checkoutFormConfigRef.current = checkoutFormConfig;
  }, [checkoutFormConfig]);
  // Sincronizar estado local com as props quando elas mudarem
  useEffect(() => {
    if (checkoutConfig) {
      setCheckoutFormConfig({
        bannerUrl: checkoutConfig.bannerUrl || "",
        videoUrl: checkoutConfig.videoUrl || "",
      });
    }
  }, [checkoutConfig]);

  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{
    banner: number;
    video: number;
  }>({ banner: 0, video: 0 });
  const [bannerPreview, setBannerPreview] = useState<string | null>(null);
  const [videoPreview, setVideoPreview] = useState<string | null>(null);

  const handleFileUpload = async (file: File, type: "banner" | "video") => {
    if (!file) return;
    console.log(`Processando ${type}:`, file.name, file.size, file.type);

    if (type === "banner") {
      setUploadingBanner(true);
      setUploadProgress((prev) => ({ ...prev, banner: 0 }));
    } else {
      setUploadingVideo(true);
      setUploadProgress((prev) => ({ ...prev, video: 0 }));
    }

    try {
      if (type === "banner") {
        const reader = new FileReader();
        reader.onloadend = async () => {
          const base64Raw = reader.result as string;
          const compressed = await resizeImage(base64Raw);
          setBannerPreview(compressed);

          const updatedConfig = {
            ...checkoutFormConfigRef.current,
            bannerUrl: compressed,
          };
          setCheckoutFormConfig(updatedConfig);

          setUploadingBanner(false);
          setUploadProgress((prev) => ({ ...prev, banner: 100 }));
        };
        reader.readAsDataURL(file);
      } else {
        // Para vídeo, usamos Firebase Storage (base64 seria muito grande)
        const fileRef = ref(
          storage,
          `checkout_videos/${Date.now()}_${file.name}`,
        );
        const uploadTask = uploadBytesResumable(fileRef, file);

        uploadTask.on(
          "state_changed",
          (snapshot) => {
            const progress =
              (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
            setUploadProgress((prev) => ({ ...prev, video: progress }));
          },
          (error) => {
            console.error("Erro no upload do vídeo:", error);
            showAlert("Erro no upload do vídeo.", "error");
            setUploadingVideo(false);
          },
          async () => {
            const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
            setVideoPreview(downloadURL);

            const updatedConfig = {
              ...checkoutFormConfigRef.current,
              videoUrl: downloadURL,
            };
            setCheckoutFormConfig(updatedConfig);
            setUploadingVideo(false);
            showAlert("Vídeo enviado com sucesso!", "success");
          },
        );
      }
    } catch (error: any) {
      console.error(`Erro ao processar ${type}:`, error);
      showAlert(`Erro ao processar ${type}.`, "error");
      if (type === "banner") setUploadingBanner(false);
      else setUploadingVideo(false);
    }
  };

  const handleRemoveFile = async (type: "banner" | "video") => {
    const url =
      type === "banner"
        ? checkoutFormConfigRef.current.bannerUrl
        : checkoutFormConfigRef.current.videoUrl;

    if (url && url.includes("firebasestorage.googleapis.com")) {
      const fileRef = ref(storage, url);
      deleteObject(fileRef).catch((e) =>
        console.error("Erro ao deletar arquivo:", e),
      );
    }

    if (type === "banner") {
      setBannerPreview(null);
      setCheckoutFormConfig((prev) => ({ ...prev, bannerUrl: "" }));
      showAlert(`Banner removido!`, "info");
    } else {
      setVideoPreview(null);
      setCheckoutFormConfig((prev) => ({ ...prev, videoUrl: "" }));
      showAlert(`Vídeo removido!`, "info");
    }
  };

  const [isAppearanceOpen, setIsAppearanceOpen] = useState(false);

  useEffect(() => {
    setAppearanceData({
      url: logoUrl || "",
      faviconUrl: faviconUrl || "",
      loginUrl: loginLogoUrl || "",
      loginBannerUrl: loginBannerUrl || "",
      navbarColor: navbarColor || "#ffffff",
      name: storeName || "",
      logoSize: logoSize || 64,
      footerName: footerName || "",
      copyrightName: copyrightName || "",
      footerQRCode: footerQRCode || "",
    });
  }, [
    logoUrl,
    faviconUrl,
    loginLogoUrl,
    loginBannerUrl,
    navbarColor,
    storeName,
    logoSize,
    footerName,
    copyrightName,
    footerQRCode,
  ]);

  useEffect(() => {
    setCheckoutFormConfig({
      bannerUrl: checkoutConfig?.bannerUrl || "",
      videoUrl: checkoutConfig?.videoUrl || "",
      title: checkoutConfig?.title || "",
      subtitle: checkoutConfig?.subtitle || "CHECKOUT",
    });
  }, [checkoutConfig]);

  const [footerData, setFooterData] = useState({
    platform: "",
    url: "",
    iconUrl: "",
  });

  const [productSearchTerm, setProductSearchTerm] = useState("");
  const [newCatName, setNewCatName] = useState("");
  const [newCatSubnames, setNewCatSubnames] = useState("");
  const [newCatImage, setNewCatImage] = useState("");
  const [newCatBannerUrl, setNewCatBannerUrl] = useState("");
  const [newCatShowAsHomeSection, setNewCatShowAsHomeSection] = useState(false);
  const [newCatTagInput, setNewCatTagInput] = useState("");
  const [newCatTags, setNewCatTags] = useState<string[]>([]);
  const [promoHours, setPromoHours] = useState("24");

  const handleAddExtraImage = () =>
    setFormData({
      ...formData,
      extraImages: [...formData.extraImages, { image: "", url: "" }],
    });
  const handleAddGalleryImage = () =>
    setFormData({
      ...formData,
      galleryImages: [...formData.galleryImages, ""],
    });

  const handleImageChange = (
    index: number,
    value: string,
    type: "extra" | "gallery",
  ) => {
    if (type === "extra") {
      const list = [...formData.extraImages];
      list[index] = { ...list[index], image: value };
      setFormData({ ...formData, extraImages: list });
    } else {
      const list = [...formData.galleryImages];
      list[index] = value;
      setFormData({ ...formData, galleryImages: list });
    }
  };

  const handleUrlChange = (index: number, value: string) => {
    const list = [...formData.extraImages];
    list[index] = { ...list[index], url: value };
    setFormData({ ...formData, extraImages: list });
  };

  const handleRemoveImage = async (
    index: number,
    type: "extra" | "gallery",
  ) => {
    const list =
      type === "extra"
        ? [...formData.extraImages]
        : [...formData.galleryImages];
    const item = list[index];
    const url = type === "extra" ? (item as any).image : (item as string);

    if (url && url.includes("firebasestorage.googleapis.com")) {
      try {
        const fileRef = ref(storage, url);
        await deleteObject(fileRef);
      } catch (e) {
        console.error("Erro ao deletar arquivo:", e);
      }
    }

    list.splice(index, 1);
    if (type === "extra") setFormData({ ...formData, extraImages: list });
    else setFormData({ ...formData, galleryImages: list });
  };

  const handleFetchAddressByCEP = async (cep: string) => {
    const cleanCEP = cep.replace(/\D/g, "");
    if (cleanCEP.length !== 8) return;

    setIsFetchingCEP(true);
    try {
      const response = await fetch(
        `https://viacep.com.br/ws/${cleanCEP}/json/`,
      );
      const data = await response.json();

      if (!data.erro) {
        const address = `${data.logradouro}${data.bairro ? `, ${data.bairro}` : ""} - ${data.localidade}/${data.uf}`;
        setFormData((prev) => ({
          ...prev,
          supplierAddress: address,
          supplierZipCode: cep,
        }));
      } else {
        showAlert("CEP não encontrado.", "error");
      }
    } catch (error) {
      console.error("Erro ao buscar CEP:", error);
      showAlert("Erro ao buscar endereço pelo CEP.", "error");
    } finally {
      setIsFetchingCEP(false);
    }
  };

  const handleSubmitProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedOldPrice = formData.oldPrice
      ? parseFloat(formData.oldPrice)
      : null;
    const parsedStock = formData.stock ? parseInt(formData.stock) : 0;
    const isOutOfStock = parsedStock <= 0;

    if (editingId) {
      const updates: any = {
        name: formData.name,
        category: formData.category,
        image: formData.image,
        description: formData.description || "",
        supplierAddress: formData.supplierAddress || "",
        supplierZipCode: formData.supplierZipCode || "",
        supplierContact: formData.supplierContact || "",
        productLink: formData.productLink || "",
        externalCheckoutLink: formData.externalCheckoutLink || "",
        pixQRCode: formData.pixQRCode || "",
        pixUrl: formData.pixUrl || "",
        isFlashOffer: formData.isFlashOffer || false,
        price: parseFloat(formData.price || "0") || 0,
        oldPrice: parsedOldPrice || null,
        stock: parsedStock,
        isOutOfStock: isOutOfStock,
        extraImages: formData.extraImages.filter((i) => i.image && i.image.trim()),
        galleryImages: formData.galleryImages.filter((i) => i && i.trim()),
        gtin: formData.gtin || "",
        ean: formData.ean || "",
        ncm: formData.ncm || "",
        useExternalButton: formData.useExternalButton || false,
        externalButtonText: formData.externalButtonText || "",
        whatsappNumber: formData.whatsappNumber || "",
        whatsappCheckoutLink: formData.whatsappCheckoutLink || "",
        shippingText: formData.shippingText || "",
      };

      if (formData.rating) {
        const r = parseFloat(formData.rating);
        if (!isNaN(r)) updates.rating = r;
      }
      if (formData.reviewCount) {
        const rc = parseInt(formData.reviewCount);
        if (!isNaN(rc)) updates.reviewCount = rc;
      }
      
      updates.sizes = (formData.sizes || []).map(s => {
        const p = typeof s.price === 'string' ? parseFloat(s.price) : s.price;
        return {
          name: s.name,
          price: (typeof p === 'number' && !isNaN(p)) ? p : null
        };
      });

      onUpdateProduct(editingId, updates);
      setEditingId(null);
    } else {
      const productData: any = {
        name: formData.name,
        category: formData.category,
        image: formData.image,
        description: formData.description || "",
        supplierAddress: formData.supplierAddress || "",
        supplierZipCode: formData.supplierZipCode || "",
        supplierContact: formData.supplierContact || "",
        productLink: formData.productLink || "",
        externalCheckoutLink: formData.externalCheckoutLink || "",
        pixQRCode: formData.pixQRCode || "",
        pixUrl: formData.pixUrl || "",
        isFlashOffer: formData.isFlashOffer || false,
        price: parseFloat(formData.price || "0") || 0,
        oldPrice: parsedOldPrice || null,
        stock: parsedStock,
        isOutOfStock: isOutOfStock,
        extraImages: formData.extraImages.filter((i) => i.image && i.image.trim()),
        galleryImages: formData.galleryImages.filter((i) => i && i.trim()),
        gtin: formData.gtin || "",
        ean: formData.ean || "",
        ncm: formData.ncm || "",
        isActive: true,
        useExternalButton: formData.useExternalButton || false,
        externalButtonText: formData.externalButtonText || "",
        whatsappNumber: formData.whatsappNumber || "",
        whatsappCheckoutLink: formData.whatsappCheckoutLink || "",
        shippingText: formData.shippingText || "",
      };

      if (formData.rating) {
        const r = parseFloat(formData.rating);
        if (!isNaN(r)) productData.rating = r;
      }
      if (formData.reviewCount) {
        const rc = parseInt(formData.reviewCount);
        if (!isNaN(rc)) productData.reviewCount = rc;
      }
      
      productData.sizes = (formData.sizes || []).map(s => {
        const p = typeof s.price === 'string' ? parseFloat(s.price) : s.price;
        return {
          name: s.name,
          price: (typeof p === 'number' && !isNaN(p)) ? p : null
        };
      });

      onAddProduct(productData);
    }
    setFormData({
      name: "",
      price: "",
      oldPrice: "",
      category: "",
      image: "",
      description: "",
      supplierAddress: "",
      supplierZipCode: "",
      supplierContact: "",
      productLink: "",
      externalCheckoutLink: "",
      pixQRCode: "",
      pixUrl: "",
      isFlashOffer: false,
      stock: "",
      extraImages: [{ image: "", url: "" }],
      galleryImages: [""],
      gtin: "",
      ean: "",
      ncm: "",
      rating: "",
      reviewCount: "",
      sizes: [] as ProductSize[],
      useExternalButton: formData.useExternalButton,
      externalButtonText: formData.externalButtonText || "",
      whatsappNumber: formData.whatsappNumber || "",
      whatsappCheckoutLink: "",
      shippingText: "Envio disponível",
    });
    setActiveTab("list");
    showAlert("Produto salvo com sucesso!", "success");
  };

  const handleSubmitBanner = (e: React.FormEvent) => {
    e.preventDefault();
    onAddBanner(bannerData);
    setBannerData({ title: "", subtitle: "", image: "", link: "", buttonText: "" });
    showAlert("Banner adicionado com sucesso!", "success");
  };

  const handleSaveAppearanceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSaveAppearance) {
      onSaveAppearance(
        appearanceData.url,
        appearanceData.name,
        appearanceData.loginUrl,
        appearanceData.navbarColor,
        appearanceData.logoSize,
        appearanceData.footerName,
        appearanceData.copyrightName,
        appearanceData.faviconUrl,
        appearanceData.loginBannerUrl,
        appearanceData.footerQRCode,
      );
      showAlert("Aparência salva com sucesso!", "success");
    }
  };

  const handleSaveCheckoutConfig = (e: React.FormEvent) => {
    e.preventDefault();
    if (onUpdateCheckoutConfig) {
      onUpdateCheckoutConfig(checkoutFormConfig);
      showAlert("Configurações de checkout salvas com sucesso!", "success");
    }
  };

  const handleSubmitFooter = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingFooterId) {
      onUpdateFooterLink(editingFooterId, footerData);
      setEditingFooterId(null);
      showAlert("Link do rodapé atualizado com sucesso!", "success");
    } else {
      onAddFooterLink(footerData);
      showAlert("Link do rodapé adicionado com sucesso!", "success");
    }
    setFooterData({ platform: "", url: "", iconUrl: "" });
  };

  const handleEditFooter = (link: FooterLink) => {
    setEditingFooterId(link.id);
    setFooterData({
      platform: link.platform,
      url: link.url,
      iconUrl: link.iconUrl || "",
    });
    // Scroll suave para o formulário
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleEditProduct = (product: Product) => {
    setEditingId(product.id);
    setFormData({
      name: product.name,
      price: product.price.toString(),
      oldPrice: product.oldPrice ? product.oldPrice.toString() : "",
      category: product.category,
      image: product.image,
      description: product.description || "",
      supplierAddress: product.supplierAddress || "",
      supplierZipCode: product.supplierZipCode || "",
      supplierContact: product.supplierContact || "",
      productLink: product.productLink || "",
      externalCheckoutLink: product.externalCheckoutLink || "",
      pixQRCode: product.pixQRCode || "",
      pixUrl: product.pixUrl || "",
      isFlashOffer: product.isFlashOffer || false,
      stock: product.stock !== undefined ? product.stock.toString() : "",
      extraImages: product.extraImages?.length
        ? product.extraImages.map((v) =>
            typeof v === "string" ? { image: v, url: "" } : v,
          )
        : [{ image: "", url: "" }],
      galleryImages: product.galleryImages?.length
        ? product.galleryImages
        : [""],
      gtin: product.gtin || "",
      ean: product.ean || "",
      ncm: product.ncm || "",
      rating: product.rating ? product.rating.toString() : "",
      reviewCount: product.reviewCount ? product.reviewCount.toString() : "",
      sizes: Array.isArray(product.sizes) 
        ? product.sizes.map(s => {
          if (typeof s === 'string') return { name: s, price: null };
          return {
            name: s.name,
            price: typeof s.price === 'number' ? s.price : null
          };
        }) 
        : [],
      useExternalButton: product.useExternalButton || false,
      externalButtonText: product.externalButtonText || "",
      whatsappNumber: product.whatsappNumber || "",
      whatsappCheckoutLink: product.whatsappCheckoutLink || "",
      shippingText: product.shippingText !== undefined ? product.shippingText : "Envio disponível",
    });
    setActiveTab("add");
  };

  const handleAddCat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName) return;

    const tagsString = newCatTags.join(",");

    if (editingCategoryId) {
      onUpdateCategory(editingCategoryId, {
        name: newCatName,
        subnames: tagsString,
        image: newCatImage,
        bannerUrl: newCatBannerUrl,
        showAsHomeSection: newCatShowAsHomeSection,
      });
      setEditingCategoryId(null);
      showAlert("Categoria atualizada com sucesso!", "success");
    } else {
      onAddCategory(
        newCatName,
        tagsString,
        newCatImage,
        newCatBannerUrl,
        newCatShowAsHomeSection,
      );
      showAlert("Categoria adicionada com sucesso!", "success");
    }

    setNewCatName("");
    setNewCatSubnames("");
    setNewCatImage("");
    setNewCatBannerUrl("");
    setNewCatTags([]);
    setNewCatTagInput("");
    setNewCatShowAsHomeSection(false);
  };

  const handleEditCategory = (category: Category) => {
    setEditingCategoryId(category.id);
    setNewCatName(category.name);
    setNewCatSubnames(category.subnames || "");
    setNewCatImage(category.image || "");
    setNewCatBannerUrl(category.bannerUrl || "");
    setNewCatShowAsHomeSection(category.showAsHomeSection || false);
    setNewCatTags(
      category.subnames
        ? category.subnames
            .split(",")
            .map((t) => t.trim())
            .filter((t) => t)
        : [],
    );
  };

  const handleAddCatTag = () => {
    if (newCatTagInput.trim()) {
      setNewCatTags([...newCatTags, newCatTagInput.trim()]);
      setNewCatTagInput("");
    }
  };

  const handleRemoveCatTag = (indexToRemove: number) => {
    setNewCatTags(newCatTags.filter((_, index) => index !== indexToRemove));
  };

  const handleDeleteProduct = async (id: string) => {
    const product = products.find((p) => p.id === id);
    if (product) {
      const urlsToDelete = [
        product.image,
        ...(product.galleryImages || []),
        ...(product.extraImages?.map((i) => i.image) || []),
      ].filter((url) => url && url.includes("firebasestorage.googleapis.com"));

      for (const url of urlsToDelete) {
        try {
          const fileRef = ref(storage, url);
          await deleteObject(fileRef);
        } catch (e) {
          console.error("Erro ao deletar imagem do produto:", e);
        }
      }
    }
    setDeletingIds((prev) => [...prev, id]);
    setTimeout(() => {
      onDeleteProduct(id);
      setDeletingIds((prev) => prev.filter((i) => i !== id));
      showAlert("Produto excluído com sucesso!", "success");
    }, 300);
  };

  const handleDuplicateProduct = (product: Product) => {
    const countStr = prompt("Quantas cópias deseja criar?", "1");
    const count = parseInt(countStr || "0");
    if (isNaN(count) || count <= 0) return;

    for (let i = 0; i < count; i++) {
      const { id, createdAt, ...productData } = product;
      onAddProduct({
        ...productData,
        name: `${productData.name} (Cópia ${i + 1})`,
        isActive: true,
        stock: productData.stock,
        isOutOfStock: productData.isOutOfStock,
      });
    }
    showAlert(`${count} cópias criadas com sucesso!`, "success");
  };

  const handleDeleteCategory = async (id: string) => {
    const category = categories.find((c) => c.id === id);
    if (
      category?.image &&
      category.image.includes("firebasestorage.googleapis.com")
    ) {
      try {
        const fileRef = ref(storage, category.image);
        await deleteObject(fileRef);
      } catch (e) {
        console.error("Erro ao deletar imagem da categoria:", e);
      }
    }
    setDeletingIds((prev) => [...prev, id]);
    setTimeout(() => {
      onDeleteCategory(id);
      setDeletingIds((prev) => prev.filter((i) => i !== id));
      showAlert("Categoria excluída com sucesso!", "success");
    }, 300);
  };

  const handleToggleCategoryVisibility = (
    id: string,
    currentHidden: boolean | undefined,
  ) => {
    onUpdateCategory(id, { isHidden: !currentHidden });
    showAlert(
      `Categoria ${!currentHidden ? "ocultada" : "visível"} com sucesso!`,
      "success",
    );
  };

  const handleToggleAllCategoriesVisibility = () => {
    if (categories.length === 0) return;
    const allHidden = categories.every((c) => c.isHidden);
    const newHiddenState = !allHidden;

    categories.forEach((cat) => {
      if (cat.isHidden !== newHiddenState) {
        onUpdateCategory(cat.id, { isHidden: newHiddenState });
      }
    });

    showAlert(
      `Todas as categorias foram ${newHiddenState ? "ocultadas" : "exibidas"}!`,
      "success",
    );
  };

  const handleDeleteBanner = async (id: string) => {
    const banner = banners.find((b) => b.id === id);
    if (
      banner?.image &&
      banner.image.includes("firebasestorage.googleapis.com")
    ) {
      try {
        const fileRef = ref(storage, banner.image);
        await deleteObject(fileRef);
      } catch (e) {
        console.error("Erro ao deletar imagem do banner:", e);
      }
    }
    setDeletingIds((prev) => [...prev, id]);
    setTimeout(() => {
      onDeleteBanner(id);
      setDeletingIds((prev) => prev.filter((i) => i !== id));
      showAlert("Banner excluído com sucesso!", "success");
    }, 300);
  };

  const handleDeleteFooterLink = (id: string) => {
    setDeletingIds((prev) => [...prev, id]);
    setTimeout(() => {
      onDeleteFooterLink(id);
      setDeletingIds((prev) => prev.filter((i) => i !== id));
      showAlert("Link do rodapé excluído com sucesso!", "success");
    }, 300);
  };

  const handleUpdateOrderStatus = (
    orderId: string,
    status: Order["status"],
  ) => {
    onUpdateOrderStatus(orderId, status);
    showAlert("Status do pedido atualizado!", "success");
  };

  const handleArchiveOrder = (orderId: string) => {
    onArchiveOrder(orderId);
    showAlert("Pedido arquivado com sucesso!", "success");
  };

  const handleUpdatePromotionTimer = (hours: number, isActive: boolean) => {
    onUpdatePromotionTimer(hours, isActive);
    showAlert("Cronômetro atualizado com sucesso!", "success");
  };

  const handleTogglePromotion = (isActive: boolean) => {
    onTogglePromotion(isActive);
    showAlert(
      `Oferta relâmpago ${isActive ? "ativada" : "desativada"}!`,
      "success",
    );
  };

  const handleMoveCategoryUp = (index: number) => {
    if (index === 0) return;
    const current = categories[index];
    const prev = categories[index - 1];
    onUpdateCategoryOrder(current.id, prev.order);
    onUpdateCategoryOrder(prev.id, current.order);
  };

  const handleMoveCategoryDown = (index: number) => {
    if (index === categories.length - 1) return;
    const current = categories[index];
    const next = categories[index + 1];
    onUpdateCategoryOrder(current.id, next.order);
    onUpdateCategoryOrder(next.id, current.order);
  };

  // Drag and Drop Logic
  const handleDragStart = (e: React.DragEvent, id: string) => {
    e.dataTransfer.setData("linkId", id);
  };

  const handleDrop = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    const draggedId = e.dataTransfer.getData("linkId");
    if (draggedId === targetId) return;

    const draggedIndex = footerLinks.findIndex((l) => l.id === draggedId);
    const targetIndex = footerLinks.findIndex((l) => l.id === targetId);

    if (draggedIndex === -1 || targetIndex === -1) return;

    // Swap logic simple (for demo/minimal purposes, we just swap their 'order' values)
    const draggedOrder = footerLinks[draggedIndex].order;
    const targetOrder = footerLinks[targetIndex].order;

    onUpdateFooterLinkOrder(draggedId, targetOrder);
    onUpdateFooterLinkOrder(targetId, draggedOrder);
  };

  const getSocialIconPreview = (platform: string) => {
    const p = platform.toLowerCase();
    if (p.includes("discord")) {
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
          <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.052-.102.001-.226-.113-.269a13.194 13.194 0 0 1-1.872-.894.078.078 0 0 1-.008-.13c.126-.094.252-.192.372-.29a.074.074 0 0 1 .077-.01c3.927 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .077.01c.12.098.246.196.373.29a.078.078 0 0 1-.006.131 12.861 12.861 0 0 1-1.873.894.077.077 0 0 0-.11.27c.357.698.763 1.362 1.23 1.993.05.07.124.1.201.07a19.853 19.853 0 0 0 6.027-3.03.077.077 0 0 0 .032-.056c.465-5.19-.842-9.674-3.588-13.66a.066.066 0 0 0-.032-.027ZM8.02 15.33c-1.182 0-2.156-1.085-2.156-2.419 0-1.333.956-2.419 2.156-2.419 1.21 0 2.176 1.096 2.156 2.419 0 1.334-.956 2.419-2.156 2.419Zm7.974 0c-1.182 0-2.156-1.085-2.156-2.419 0-1.333.946-2.419 2.156-2.419 1.21 0 2.175 1.096 2.156 2.419 0 1.334-.946 2.419-2.156 2.419Z" />
        </svg>
      );
    }
    if (p.includes("whatsapp") || p.includes("whats") || p.includes("zap")) {
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
        </svg>
      );
    }
    if (p.includes(" x") || p === "x") {
      return (
        <svg viewBox="0 0 24 24" className="w-3 h-3 fill-current">
          <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
        </svg>
      );
    }
    return <LinkIcon className="w-4 h-4" />;
  };

  const handlePrintOrder = (order: Order) => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      showAlert("Por favor, permita popups para imprimir.", "error");
      return;
    }

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Pedido #${order.id.slice(0, 6).toUpperCase()}</title>
        <style>
          body { 
            font-family: 'Courier New', Courier, monospace; 
            padding: 20px; 
            color: #000; 
            max-width: 300px; /* Estilo cupom fiscal/comprovante */
            margin: 0 auto;
            line-height: 1.4;
            font-size: 12px;
          }
          .header { 
            text-align: center;
            margin-bottom: 20px;
            border-bottom: 1px dashed #000;
            padding-bottom: 10px;
          }
          .site-name {
            font-size: 18px;
            font-weight: bold;
            text-transform: uppercase;
          }
          .section { 
            margin-bottom: 20px; 
            border-bottom: 1px dashed #000;
            padding-bottom: 10px;
          }
          .section-title { 
            font-size: 12px; 
            font-weight: bold;
            text-transform: uppercase; 
            margin-top: 0;
            margin-bottom: 10px; 
            text-align: center;
          }
          .data-row { 
            margin-bottom: 4px; 
            display: flex;
            justify-content: space-between;
          }
          .data-row.block {
            display: block;
          }
          .label { 
            font-weight: bold; 
          }
          .value {
            text-align: right;
          }
          @media print {
            body { padding: 0; max-width: 100%; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="site-name">${(storeName || "ENVAZZY").toUpperCase()}</div>
          <div>COMPROVANTE DE PEDIDO</div>
        </div>
        
        <div class="section">
          <h2 class="section-title">ENDEREÇO DO CLIENTE</h2>
          <div class="data-row block"><span class="label">NOME:</span> <br/>${order.customerName || "VISITANTE"}</div>
          ${
            order.address
              ? `
            <div class="data-row block"><span class="label">LOGRADOURO:</span> <br/>${order.address.logradouro}, ${order.address.numero}</div>
            <div class="data-row block"><span class="label">BAIRRO:</span> <br/>${order.address.bairro}</div>
            <div class="data-row block"><span class="label">CIDADE/UF:</span> <br/>${order.address.localidade}/${order.address.uf}</div>
            <div class="data-row block"><span class="label">CEP:</span> <br/>${order.address.cep}</div>
            ${order.address.complemento ? `<div class="data-row block"><span class="label">COMPLEMENTO:</span> <br/>${order.address.complemento}</div>` : ""}
          `
              : '<div class="data-row block">ENDEREÇO NÃO INFORMADO</div>'
          }
        </div>

        <div class="section">
          <h2 class="section-title">DETALHES DO REGISTRO</h2>
          <div class="data-row"><span class="label">PEDIDO:</span> <span class="value">#${order.id.slice(0, 6).toUpperCase()}</span></div>
          <div class="data-row"><span class="label">DATA:</span> <span class="value">${order.date}</span></div>
          <div class="data-row"><span class="label">EMAIL:</span> <span class="value">${order.customerEmail || "NÃO INFORMADO"}</span></div>
          <div class="data-row"><span class="label">CPF:</span> <span class="value">${order.customerCpf || "NÃO INFORMADO"}</span></div>
          <div class="data-row"><span class="label">STATUS:</span> <span class="value">${order.status.toUpperCase()}</span></div>
        </div>

        <div class="section">
          <h2 class="section-title">ITENS</h2>
          ${order.items
            .map(
              (item) => `
            <div style="margin-bottom: 15px;">
              <div class="data-row block" style="font-weight: bold;">${item.name.toUpperCase()}</div>
              <div class="data-row"><span class="label">QTD:</span> <span class="value">${item.quantity} UN</span></div>
              <div class="data-row"><span class="label">PREÇO:</span> <span class="value">${item.price.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</span></div>
            </div>
          `,
            )
            .join("")}
        </div>

        <div class="section" style="border-bottom: none;">
          <h2 class="section-title">FORNECEDOR</h2>
          ${order.items
            .map(
              (item) => `
            <div style="margin-bottom: 15px;">
              <div class="data-row block" style="font-weight: bold; font-size: 10px;">REF: ${item.name.toUpperCase()}</div>
              <div class="data-row block" style="margin-top: 5px;"><span class="label">ENDEREÇO:</span> <br/>${item.supplierAddress ? item.supplierAddress.toUpperCase() : "NÃO REGISTRADO"}</div>
              <div class="data-row block"><span class="label">CONTATO:</span> <br/>${item.supplierContact ? item.supplierContact.toUpperCase() : "NÃO REGISTRADO"}</div>
            </div>
          `,
            )
            .join("")}
        </div>

        <script>
          window.onload = () => {
            window.print();
            setTimeout(() => window.close(), 500);
          };
        </script>
      </body>
      </html>
    `;

    printWindow.document.write(html);
    printWindow.document.close();
  };

  return (
    <div className="flex bg-[#fafafa] min-h-screen font-sans relative overflow-hidden">
      {/* SIDEBAR DO TERMINAL */}
      <div className="hidden md:flex w-72 bg-white border-r border-gray-200 fixed inset-y-0 left-0 z-50 flex-col shadow-sm">
        <div className="p-6 border-b border-gray-100 bg-[#fcfcfc]">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-gray-900 text-white rounded-xl shadow-lg ring-4 ring-gray-900/5">
              <Cpu className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-xl font-black uppercase tracking-tighter text-gray-900 leading-none">
                Terminal
              </h1>
              <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mt-1.5">
                Master {storeName || "Envazzy"}
              </p>
            </div>
          </div>
        </div>

        <div className="flex-grow overflow-y-auto p-4 custom-scrollbar">
          <div className="flex flex-col gap-1">
            <button
              onClick={() => {
                setActiveTab("add");
                setEditingId(null);
                setFormData((prev) => ({
                  name: "",
                  price: "",
                  oldPrice: "",
                  category: "",
                  image: "",
                  description: "",
                  supplierAddress: "",
                  supplierZipCode: "",
                  supplierContact: "",
                  productLink: "",
                  externalCheckoutLink: "",
                  pixQRCode: "",
                  pixUrl: "",
                  isFlashOffer: false,
                  stock: "",
                  rating: "",
                  reviewCount: "",
                  gtin: "",
                  ean: "",
                  ncm: "",
                  extraImages: [{ image: "", url: "" }],
                  galleryImages: [""],
                  sizes: [],
                  shippingText: "Envio disponível",
                  useExternalButton: prev.useExternalButton,
                  externalButtonText: prev.externalButtonText,
                  whatsappNumber: prev.whatsappNumber,
                }));
              }}
              className={`pl-4 pr-4 py-3.5 text-left text-[10px] font-black uppercase tracking-widest transition-all rounded-xl flex items-center gap-3.5 active:scale-95 group ${activeTab === "add" ? "bg-gray-900 text-white shadow-lg shadow-gray-200" : "text-gray-500 hover:text-black hover:bg-gray-50 hover:translate-x-1"}`}
            >
              <PlusCircle className={`w-4.5 h-4.5 transition-all ${activeTab === "add" ? "text-white" : "text-gray-400 group-hover:text-black"}`} /> Novo Produto
            </button>
            <button
              onClick={() => setActiveTab("list")}
              className={`pl-4 pr-4 py-3.5 text-left text-[10px] font-black uppercase tracking-widest transition-all rounded-xl flex items-center gap-3.5 active:scale-95 group ${activeTab === "list" ? "bg-gray-900 text-white shadow-lg shadow-gray-200" : "text-gray-500 hover:text-black hover:bg-gray-50 hover:translate-x-1"}`}
            >
              <Package className={`w-4.5 h-4.5 transition-all ${activeTab === "list" ? "text-white" : "text-gray-400 group-hover:text-black"}`} /> Estoque
            </button>
            <button
              onClick={() => setActiveTab("categories")}
              className={`pl-4 pr-4 py-3.5 text-left text-[10px] font-black uppercase tracking-widest transition-all rounded-xl flex items-center gap-3.5 active:scale-95 group ${activeTab === "categories" ? "bg-gray-900 text-white shadow-lg shadow-gray-200" : "text-gray-500 hover:text-black hover:bg-gray-50 hover:translate-x-1"}`}
            >
              <Tags className={`w-4.5 h-4.5 transition-all ${activeTab === "categories" ? "text-white" : "text-gray-400 group-hover:text-black"}`} /> Categorias
            </button>
            <button
              onClick={() => setActiveTab("banners")}
              className={`pl-4 pr-4 py-3.5 text-left text-[10px] font-black uppercase tracking-widest transition-all rounded-xl flex items-center gap-3.5 active:scale-95 group ${activeTab === "banners" ? "bg-gray-900 text-white shadow-lg shadow-gray-200" : "text-gray-500 hover:text-black hover:bg-gray-50 hover:translate-x-1"}`}
            >
              <ImageIcon className={`w-4.5 h-4.5 transition-all ${activeTab === "banners" ? "text-white" : "text-gray-400 group-hover:text-black"}`} /> Banners
            </button>
            <button
              onClick={() => setActiveTab("footer")}
              className={`pl-4 pr-4 py-3.5 text-left text-[10px] font-black uppercase tracking-widest transition-all rounded-xl flex items-center gap-3.5 active:scale-95 group ${activeTab === "footer" ? "bg-gray-900 text-white shadow-lg shadow-gray-200" : "text-gray-500 hover:text-black hover:bg-gray-50 hover:translate-x-1"}`}
            >
              <PanelBottom className={`w-4.5 h-4.5 transition-all ${activeTab === "footer" ? "text-white" : "text-gray-400 group-hover:text-black"}`} /> Footer
            </button>
            <button
              onClick={() => setActiveTab("promotions")}
              className={`pl-4 pr-4 py-3.5 text-left text-[10px] font-black uppercase tracking-widest transition-all rounded-xl flex items-center gap-3.5 active:scale-95 group ${activeTab === "promotions" ? "bg-gray-900 text-white shadow-lg shadow-gray-200" : "text-gray-500 hover:text-black hover:bg-gray-50 hover:translate-x-1"}`}
            >
              <Zap className={`w-4.5 h-4.5 transition-all ${activeTab === "promotions" ? "text-white" : "text-gray-400 group-hover:text-black"}`} /> Ofertas
            </button>
            <button
              onClick={() => setActiveTab("orders")}
              className={`pl-4 pr-4 py-3.5 text-left text-[10px] font-black uppercase tracking-widest transition-all rounded-xl flex items-center gap-3.5 active:scale-95 group ${activeTab === "orders" ? "bg-gray-900 text-white shadow-lg shadow-gray-200" : "text-gray-500 hover:text-black hover:bg-gray-50 hover:translate-x-1"}`}
            >
              <ShoppingBag className={`w-4.5 h-4.5 transition-all ${activeTab === "orders" ? "text-white" : "text-gray-400 group-hover:text-black"}`} /> Pedidos
            </button>
            <button
              onClick={() => setActiveTab("pages")}
              className={`pl-4 pr-4 py-3.5 text-left text-[10px] font-black uppercase tracking-widest transition-all rounded-xl flex items-center gap-3.5 active:scale-95 group ${activeTab === "pages" ? "bg-gray-900 text-white shadow-lg shadow-gray-200" : "text-gray-500 hover:text-black hover:bg-gray-50 hover:translate-x-1"}`}
            >
              <Monitor className={`w-4.5 h-4.5 transition-all ${activeTab === "pages" ? "text-white" : "text-gray-400 group-hover:text-black"}`} /> Páginas
            </button>
            <button
              onClick={() => setActiveTab("form")}
              className={`pl-4 pr-4 py-3.5 text-left text-[10px] font-black uppercase tracking-widest transition-all rounded-xl flex items-center gap-3.5 active:scale-95 group ${activeTab === "form" ? "bg-gray-900 text-white shadow-lg shadow-gray-200" : "text-gray-500 hover:text-black hover:bg-gray-50 hover:translate-x-1"}`}
            >
              <MessageSquare className={`w-4.5 h-4.5 transition-all ${activeTab === "form" ? "text-white" : "text-gray-400 group-hover:text-black"}`} /> Formulário
            </button>
            <button
              onClick={() => setActiveTab("payments")}
              className={`pl-4 pr-4 py-3.5 text-left text-[10px] font-black uppercase tracking-widest transition-all rounded-xl flex items-center gap-3.5 active:scale-95 group ${activeTab === "payments" ? "bg-gray-900 text-white shadow-lg shadow-gray-200" : "text-gray-500 hover:text-black hover:bg-gray-50 hover:translate-x-1"}`}
            >
              <DollarSign className={`w-4.5 h-4.5 transition-all ${activeTab === "payments" ? "text-white" : "text-gray-400 group-hover:text-black"}`} /> Pagamentos
            </button>
            <button
              onClick={() => setActiveTab("logos")}
              className={`pl-4 pr-4 py-3.5 text-left text-[10px] font-black uppercase tracking-widest transition-all rounded-xl flex items-center gap-3.5 active:scale-95 group ${activeTab === "logos" ? "bg-gray-900 text-white shadow-lg shadow-gray-200" : "text-gray-500 hover:text-black hover:bg-gray-50 hover:translate-x-1"}`}
            >
              <ImageIcon className={`w-4.5 h-4.5 transition-all ${activeTab === "logos" ? "text-white" : "text-gray-400 group-hover:text-black"}`} /> Logos Clubes
            </button>
          </div>
        </div>

        <div className="p-4 border-t border-gray-100 flex flex-col gap-2">
           <button 
             onClick={() => window.location.reload()}
             className="w-full py-3 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2"
           >
             <CloseIcon className="w-4 h-4" /> Sair
           </button>
        </div>
      </div>

      {/* ALERT COMPONENT */}
      {terminalAlert && (
        <div className="fixed top-6 right-6 z-[100] px-5 py-4 bg-gray-900 text-white shadow-2xl rounded-2xl flex items-center gap-3 animate-fade-in-up border border-gray-800">
          {terminalAlert.type === "error" && (
            <AlertCircle className="w-5 h-5 text-red-400" />
          )}
          {terminalAlert.type === "success" && (
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
          )}
          {terminalAlert.type === "info" && (
            <Info className="w-5 h-5 text-blue-400" />
          )}
          <span className="text-[10px] font-black uppercase tracking-widest">
            {terminalAlert.message}
          </span>
          <button
            onClick={() => setTerminalAlert(null)}
            className="ml-4 text-gray-400 hover:text-white transition-colors"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* CONTEÚDO PRINCIPAL */}
      <div className="flex-grow md:pl-72 h-screen overflow-y-auto bg-[#fafafa]">
        <div className="max-w-[1200px] mx-auto px-6 py-10 pt-24 md:pt-10">
            {activeTab === "logos" && (
              <div className="bg-gray-50 border border-gray-200 rounded-xl p-8 animate-fade-in-up">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                  <div className="flex flex-col">
                    <h2 className="text-3xl font-black tracking-tighter uppercase italic drop-shadow-sm">Logos dos Clubes</h2>
                    <p className="text-[10px] uppercase font-bold text-gray-400 tracking-[0.2em] mt-2">Personalize os escudos exibidos na categoria Torcedor</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {(() => {
                    const footballCat = categories.find(c => c.name.toLowerCase() === 'camisa torcedor');
                    const tags = footballCat?.subnames ? footballCat.subnames.split(',').map(t => t.trim()).filter(t => t) : [];
                    
                    // Unir chaves do clubLogos com as tags da categoria
                    const allClubs = Array.from(new Set([...Object.keys(clubLogos || {}), ...tags]));
                    
                    return allClubs.map((club) => {
                      const logo = (clubLogos || {})[club] || 'https://img.icons8.com/?size=100&id=1361&format=png';
                      return (
                        <div key={club} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all group">
                          <div className="flex items-center gap-4 mb-6">
                            <div className="w-16 h-16 rounded-xl bg-gray-50 border border-gray-100 p-2 flex items-center justify-center overflow-hidden shrink-0">
                              <img src={logo} alt={club} className="w-full h-full object-contain" />
                            </div>
                            <div className="flex flex-col">
                              <span className="text-[9px] font-black uppercase tracking-widest text-gray-400 mb-1">Clube</span>
                              <h4 className="font-bold text-gray-900">{club}</h4>
                            </div>
                          </div>
                          
                          <div className="space-y-4">
                            <ImageInput 
                              label="URL do Logo"
                              value={logo}
                              onChange={(newUrl) => onUpdateClubLogo?.(club, newUrl)}
                              onShowAlert={showAlert}
                              icon={LinkIcon}
                            />
                            <ImageInput 
                              label="URL do Banner (Específico)"
                              value={clubBanners?.[club] || ''}
                              onChange={(newUrl) => onUpdateClubBanner?.(club, newUrl)}
                              onShowAlert={showAlert}
                              icon={ImageIcon}
                            />
                          </div>
                        </div>
                      );
                    });
                  })()}
                </div>

                <div className="mt-12 p-8 bg-blue-50/50 rounded-2xl border border-blue-100/50">
                  <div className="flex items-start gap-4">
                    <Info className="w-6 h-6 text-blue-500 shrink-0 mt-1" />
                    <div>
                      <h4 className="text-sm font-bold text-blue-900 mb-1">Dica de Personalização</h4>
                      <p className="text-xs text-blue-700/80 leading-relaxed font-medium capitalize">
                        As logos atualizadas aqui serão exibidas automaticamente no filtro circular da categoria "Camisa Torcedor". 
                        Use imagens em formato PNG com fundo transparente para um visual mais limpo.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "payments" && (
              <div className="bg-gray-50 border border-gray-200 rounded-xl p-8 animate-fade-in-up">
                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-6">
                  Configure as imagens/logos das formas de pagamento exibidas no
                  checkout.
                </p>

                <div className="mb-12 p-6 bg-white border border-gray-200 rounded-lg">
                  <h3 className="text-xs font-black uppercase text-gray-900 mb-4 flex items-center gap-2">
                    <Info className="w-4 h-4" /> Visualização no Checkout
                  </h3>
                  <div className="flex flex-wrap gap-6 items-center justify-center py-4 grayscale opacity-40">
                    {paymentMethods?.pix && (
                      <img
                        src={paymentMethods.pix}
                        alt="PIX"
                        className="h-6 object-contain select-none pointer-events-none"
                        referrerPolicy="no-referrer"
                        draggable="false"
                        onContextMenu={(e) => e.preventDefault()}
                      />
                    )}
                    {paymentMethods?.picpay && (
                      <img
                        src={paymentMethods.picpay}
                        alt="PicPay"
                        className="h-6 object-contain select-none pointer-events-none"
                        referrerPolicy="no-referrer"
                        draggable="false"
                        onContextMenu={(e) => e.preventDefault()}
                      />
                    )}
                    {paymentMethods?.nubank && (
                      <img
                        src={paymentMethods.nubank}
                        alt="Nubank"
                        className="h-6 object-contain select-none pointer-events-none"
                        referrerPolicy="no-referrer"
                        draggable="false"
                        onContextMenu={(e) => e.preventDefault()}
                      />
                    )}
                    {paymentMethods?.visa && (
                      <img
                        src={paymentMethods.visa}
                        alt="Visa"
                        className="h-6 object-contain select-none pointer-events-none"
                        referrerPolicy="no-referrer"
                        draggable="false"
                        onContextMenu={(e) => e.preventDefault()}
                      />
                    )}
                    {paymentMethods?.mastercard && (
                      <img
                        src={paymentMethods.mastercard}
                        alt="Mastercard"
                        className="h-6 object-contain select-none pointer-events-none"
                        referrerPolicy="no-referrer"
                        draggable="false"
                        onContextMenu={(e) => e.preventDefault()}
                      />
                    )}
                    {paymentMethods?.extras?.map((url, idx) => (
                      url && (
                        <img
                          key={idx}
                          src={url}
                          alt={`Extra ${idx}`}
                          className="h-6 object-contain select-none pointer-events-none"
                          referrerPolicy="no-referrer"
                          draggable="false"
                          onContextMenu={(e) => e.preventDefault()}
                        />
                      )
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-3 mb-8 border-t border-gray-100 pt-8">
                  <ShieldCheck className="w-6 h-6 text-gray-900" />
                  <h2 className="text-xl font-black uppercase text-gray-900">
                    Formas de Pagamento
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-6">
                    <ImageInput
                      label="Logo PIX"
                      value={paymentMethods?.pix || ""}
                      onChange={(val) =>
                        onUpdatePaymentMethods?.({
                          ...paymentMethods,
                          pix: val,
                        })
                      }
                      placeholder="URL da imagem do PIX"
                      onShowAlert={showAlert}
                    />
                    <ImageInput
                      label="Logo PicPay"
                      value={paymentMethods?.picpay || ""}
                      onChange={(val) =>
                        onUpdatePaymentMethods?.({
                          ...paymentMethods,
                          picpay: val,
                        })
                      }
                      placeholder="URL da imagem do PicPay"
                      onShowAlert={showAlert}
                    />
                    <ImageInput
                      label="Logo Nubank"
                      value={paymentMethods?.nubank || ""}
                      onChange={(val) =>
                        onUpdatePaymentMethods?.({
                          ...paymentMethods,
                          nubank: val,
                        })
                      }
                      placeholder="URL da imagem do Nubank"
                      onShowAlert={showAlert}
                    />
                  </div>
                  <div className="space-y-6">
                    <ImageInput
                      label="Logo Visa"
                      value={paymentMethods?.visa || ""}
                      onChange={(val) =>
                        onUpdatePaymentMethods?.({
                          ...paymentMethods,
                          visa: val,
                        })
                      }
                      placeholder="URL da imagem do Visa"
                      onShowAlert={showAlert}
                    />
                    <ImageInput
                      label="Logo Mastercard"
                      value={paymentMethods?.mastercard || ""}
                      onChange={(val) =>
                        onUpdatePaymentMethods?.({
                          ...paymentMethods,
                          mastercard: val,
                        })
                      }
                      placeholder="URL da imagem do Mastercard"
                      onShowAlert={showAlert}
                    />
                  </div>
                </div>

                <div className="mt-12 pt-8 border-t border-gray-100">
                  <div className="flex items-center justify-between mb-8">
                    <div>
                      <h3 className="text-sm font-black uppercase text-gray-900 tracking-tighter">Logos Extras (Rodapé)</h3>
                      <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mt-1">Acrescente ícones de pagamento adicionais que aparecerão no rodapé</p>
                    </div>
                    <button 
                      onClick={() => {
                        const extras = [...(paymentMethods?.extras || []), ""];
                        onUpdatePaymentMethods?.({ ...paymentMethods, extras });
                      }}
                      className="px-5 py-3 bg-gray-900 text-white rounded-2xl shadow-xl hover:bg-black transition-all active:scale-95 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest group"
                    >
                      <Plus className="w-4 h-4 transition-transform group-hover:rotate-90" /> Adicionar Logo
                    </button>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {paymentMethods?.extras?.map((url, index) => (
                      <div key={index} className="flex items-end gap-4 p-5 bg-white border border-gray-100 rounded-2xl group hover:shadow-md transition-all">
                        <div className="flex-grow">
                          <ImageInput
                            label={`Logo Extra ${index + 1}`}
                            value={url}
                            onChange={(val) => {
                              const extras = [...(paymentMethods?.extras || [])];
                              extras[index] = val;
                              onUpdatePaymentMethods?.({ ...paymentMethods, extras });
                            }}
                            placeholder="URL da imagem extra"
                            onShowAlert={showAlert}
                          />
                        </div>
                        <button
                          onClick={() => {
                            const extras = (paymentMethods?.extras || []).filter((_, i) => i !== index);
                            onUpdatePaymentMethods?.({ ...paymentMethods, extras });
                          }}
                          className="mb-0.5 p-4 text-red-500 hover:bg-red-50 rounded-xl transition-all"
                          title="Remover"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
            {activeTab === "pages" && (
              <div className="flex flex-col gap-8 animate-fade-in-up">
                <div className="bg-gray-50 border border-gray-200 rounded-xl p-8">
                  <h2 className="text-xl font-black uppercase text-gray-900 mb-8">
                    Lista de Páginas
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pr-2">
                    {pageTitles &&
                      Object.entries(pageTitles).map(([key, title]) => (
                        <div
                          key={key}
                          className="bg-white/50 border border-gray-200 p-4 rounded flex items-center gap-4 group transition-all duration-300"
                        >
                          <div className="p-2 bg-gray-50 rounded border border-gray-200 text-gray-900">
                            <Type className="w-4 h-4" />
                          </div>
                          <div className="flex-grow">
                            <span className="text-[8px] font-black uppercase text-gray-400 block tracking-widest">
                              {key}
                            </span>
                            <span className="text-[10px] font-black uppercase text-gray-900 block">
                              {title}
                            </span>
                          </div>
                          <div className="flex items-center gap-1">
                            <a
                              href={`/?view=${key}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-2 text-gray-400 hover:text-gray-900 transition-all"
                              title="Visualizar Página"
                            >
                              <ExternalLink className="w-4 h-4" />
                            </a>
                            <button
                              onClick={() => {
                                setEditingPageKey(key);
                                setPageTitleValue(title);
                                setPageLinkValue(pageLinks?.[key] || "");
                              }}
                              className="p-2 text-gray-900 hover:text-gray-700 transition-all border-l border-gray-100 ml-1"
                              title="Editar Título"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>

                <div className="bg-gray-50 border border-gray-200 rounded-xl p-8">
                  <h2 className="text-xl font-black uppercase text-gray-900 mb-8 flex items-center gap-2">
                    <Monitor className="w-5 h-5 text-gray-900" />{" "}
                    {editingPageKey
                      ? "Modificar Título"
                      : "Configurar Títulos das Abas"}
                  </h2>
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (editingPageKey && onUpdatePageTitles && pageTitles && onUpdatePageLinks && pageLinks) {
                        await onUpdatePageTitles({
                          ...pageTitles,
                          [editingPageKey]: pageTitleValue,
                        });
                        await onUpdatePageLinks({
                          ...pageLinks,
                          [editingPageKey]: pageLinkValue,
                        });
                        setEditingPageKey(null);
                        setPageTitleValue("");
                        setPageLinkValue("");
                      }
                    }}
                    className="space-y-6"
                  >
                    <div>
                      <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2">
                        Página Selecionada
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={
                            editingPageKey ||
                            "Selecione uma página na lista ao lado"
                          }
                          readOnly
                          className="flex-grow bg-gray-100 border border-gray-200 p-4 rounded text-gray-500 outline-none cursor-not-allowed text-[10px] font-black uppercase"
                        />
                        {editingPageKey && (
                          <a
                            href={`/?view=${editingPageKey}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-4 bg-white border border-gray-200 rounded text-gray-400 hover:text-gray-900 transition-all"
                            title="Visualizar Página"
                          >
                            <ExternalLink className="w-5 h-5" />
                          </a>
                        )}
                      </div>
                    </div>
                    <div>
                      <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2">
                        Novo Título da Aba
                      </label>
                      <input
                        type="text"
                        placeholder="Ex: Início"
                        value={pageTitleValue}
                        onChange={(e) => setPageTitleValue(e.target.value)}
                        className="w-full bg-white border border-gray-200 p-4 rounded text-gray-900 outline-none focus:border-gray-900"
                        required
                        disabled={!editingPageKey}
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2">
                        Link de Redirecionamento / HTML (Opcional)
                      </label>
                      <textarea
                        placeholder="Ex: https://wa.me/... ou cole seu <!DOCTYPE html> aqui"
                        value={pageLinkValue}
                        onChange={(e) => setPageLinkValue(e.target.value)}
                        className="w-full bg-white border border-gray-200 p-4 rounded text-gray-900 outline-none focus:border-gray-900 min-h-[120px] font-mono text-xs"
                        disabled={!editingPageKey}
                      />
                      <p className="text-[9px] text-gray-500 mt-2 uppercase font-bold">
                        Se começar com &lt;!DOCTYPE html&gt;, a página será substituída pelo seu HTML. Se for um link, haverá um redirecionamento.
                      </p>
                    </div>
                    <button
                      type="submit"
                      disabled={!editingPageKey}
                      className="w-full bg-gray-900 text-white py-5 rounded font-black uppercase tracking-widest flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Save className="w-5 h-5" /> Salvar Alteração
                    </button>
                    {editingPageKey && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingPageKey(null);
                          setPageTitleValue("");
                        }}
                        className="w-full text-[10px] font-black uppercase text-gray-500 hover:text-gray-900 transition-all"
                      >
                        Cancelar Edição
                      </button>
                    )}
                  </form>
                </div>
              </div>
            )}
            {activeTab === "form" && (
              <div className="animate-fade-in-up">
                <div className="flex items-center gap-3 mb-8">
                  <MessageSquare className="w-6 h-6 text-gray-900" />
                  <h2 className="text-xl font-black uppercase text-gray-900 tracking-tighter">
                    Configurar Formulário de Vendas
                  </h2>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  {/* Configuração */}
                  <div className="lg:col-span-4 space-y-6">
                    <div className="bg-gray-50 border border-gray-200 rounded-xl p-6">
                      <h3 className="text-sm font-black uppercase tracking-widest text-gray-900 mb-6">
                        Aparência
                      </h3>

                      <form
                        onSubmit={handleSaveCheckoutConfig}
                        className="space-y-6"
                      >
                        <div className="space-y-4">
                          <span className="block text-[10px] font-black uppercase tracking-widest text-gray-500">
                            Banner (Topo)
                          </span>
                          <p className="text-[9px] text-gray-400 uppercase font-bold leading-relaxed">
                            Resolução recomendada: 1920x400 pixels. Este banner
                            aparecerá no topo de todos os checkouts.
                          </p>

                          <label className="border-2 border-dashed border-gray-200 rounded-xl p-8 flex flex-col items-center justify-center gap-4 bg-white hover:border-blue-500 transition-colors cursor-pointer group relative overflow-hidden min-h-[240px]">
                            {(checkoutFormConfig.bannerUrl ||
                              bannerPreview) && (
                              <img
                                key={
                                  bannerPreview || checkoutFormConfig.bannerUrl
                                }
                                src={
                                  bannerPreview || checkoutFormConfig.bannerUrl
                                }
                                className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
                                alt="Banner Preview"
                                referrerPolicy="no-referrer"
                                draggable="false"
                                onContextMenu={(e) => e.preventDefault()}
                              />
                            )}
                            <div
                              className={`absolute inset-0 flex flex-col items-center justify-center gap-4 transition-all ${checkoutFormConfig.bannerUrl || bannerPreview ? "bg-black/40 opacity-0 group-hover:opacity-100" : "bg-white"}`}
                            >
                              <Upload
                                className={`w-6 h-6 ${checkoutFormConfig.bannerUrl || bannerPreview ? "text-white" : "text-gray-300 group-hover:text-blue-500"}`}
                              />
                              <p
                                className={`text-[10px] font-bold uppercase text-center ${checkoutFormConfig.bannerUrl || bannerPreview ? "text-white" : "text-gray-400"}`}
                              >
                                {checkoutFormConfig.bannerUrl || bannerPreview
                                  ? "Clique para trocar banner"
                                  : "Clique ou arraste uma imagem do computador"}
                              </p>
                            </div>
                            <input
                              type="file"
                              className="hidden"
                              accept="image/*"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  handleFileUpload(file, "banner");
                                  e.target.value = ""; // Resetar valor para permitir selecionar o mesmo arquivo
                                }
                              }}
                              disabled={uploadingBanner}
                            />
                            {(checkoutFormConfig.bannerUrl ||
                              bannerPreview) && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  handleRemoveFile("banner");
                                }}
                                className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full hover:bg-red-600 transition-all shadow-md z-20"
                                title="Remover Banner"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            )}
                          </label>

                          <div className="space-y-2">
                            <span className="block text-[9px] font-bold text-gray-400 uppercase">
                              Ou insira a URL da imagem:
                            </span>
                            <input
                              type="text"
                              placeholder="https://exemplo.com/banner.jpg"
                              value={checkoutFormConfig.bannerUrl}
                              onChange={(e) =>
                                setCheckoutFormConfig({
                                  ...checkoutFormConfig,
                                  bannerUrl: e.target.value,
                                })
                              }
                              className="w-full bg-white border border-gray-200 p-3 rounded-lg text-xs font-medium outline-none focus:border-blue-500 transition-all"
                            />
                          </div>
                        </div>

                        <div className="space-y-4">
                          <div className="flex items-center gap-2">
                            <Zap className="w-4 h-4 text-blue-500" />
                            <span className="block text-[10px] font-black uppercase tracking-widest text-gray-900">
                              Banner de Vídeo (Topo)
                            </span>
                          </div>
                          <p className="text-[9px] text-gray-400 uppercase font-bold leading-relaxed">
                            O vídeo substituirá a imagem se ambos estiverem
                            configurados. Formato recomendado: MP4.
                          </p>

                          <label className="border-2 border-dashed border-gray-200 rounded-xl p-8 flex flex-col items-center justify-center gap-4 bg-white hover:border-blue-500 transition-colors cursor-pointer group relative overflow-hidden min-h-[240px]">
                            {(checkoutFormConfig.videoUrl || videoPreview) && (
                              <video
                                key={
                                  videoPreview || checkoutFormConfig.videoUrl
                                }
                                src={
                                  videoPreview || checkoutFormConfig.videoUrl
                                }
                                autoPlay
                                loop
                                muted
                                playsInline
                                className="absolute inset-0 w-full h-full object-cover"
                              />
                            )}
                            <div
                              className={`absolute inset-0 flex flex-col items-center justify-center gap-4 transition-all ${checkoutFormConfig.videoUrl || videoPreview ? "bg-black/40 opacity-0 group-hover:opacity-100" : "bg-white"}`}
                            >
                              <Upload
                                className={`w-6 h-6 ${checkoutFormConfig.videoUrl || videoPreview ? "text-white" : "text-gray-300 group-hover:text-blue-500"}`}
                              />
                              <p
                                className={`text-[10px] font-bold uppercase text-center ${checkoutFormConfig.videoUrl || videoPreview ? "text-white" : "text-gray-400"}`}
                              >
                                {checkoutFormConfig.videoUrl || videoPreview
                                  ? "Clique para trocar vídeo"
                                  : "Clique ou arraste um vídeo (MP4)"}
                              </p>
                              {uploadingVideo && (
                                <div className="absolute bottom-4 left-4 right-4 h-1 bg-gray-200 rounded-full overflow-hidden">
                                  <div
                                    className="h-full bg-blue-500 transition-all duration-300"
                                    style={{
                                      width: `${uploadProgress.video}%`,
                                    }}
                                  />
                                </div>
                              )}
                            </div>
                            <input
                              type="file"
                              className="hidden"
                              accept="video/mp4,video/x-m4v,video/*"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  handleFileUpload(file, "video");
                                  e.target.value = "";
                                }
                              }}
                              disabled={uploadingVideo}
                            />
                            {(checkoutFormConfig.videoUrl || videoPreview) && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  handleRemoveFile("video");
                                }}
                                className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full hover:bg-red-600 transition-all shadow-md z-20"
                                title="Remover Vídeo"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            )}
                          </label>

                          <div className="space-y-2">
                            <span className="block text-[9px] font-bold text-gray-400 uppercase">
                              Ou insira a URL do vídeo:
                            </span>
                            <input
                              type="text"
                              placeholder="https://exemplo.com/video.mp4"
                              value={checkoutFormConfig.videoUrl}
                              onChange={(e) =>
                                setCheckoutFormConfig({
                                  ...checkoutFormConfig,
                                  videoUrl: e.target.value,
                                })
                              }
                              className="w-full bg-white border border-gray-200 p-3 rounded-lg text-xs font-medium outline-none focus:border-blue-500 transition-all"
                            />
                          </div>
                        </div>

                        <button
                          type="submit"
                          className="w-full bg-blue-600 text-white py-4 rounded-xl font-black uppercase tracking-widest text-[10px] hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/20"
                        >
                          Salvar Configurações
                        </button>
                      </form>
                    </div>
                  </div>

                  {/* Pré-visualização */}
                  <div className="lg:col-span-8 space-y-4">
                    <h3 className="text-sm font-black uppercase tracking-widest text-gray-900">
                      Pré-visualização do Checkout
                    </h3>

                    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-2xl scale-[0.85] origin-top">
                      {/* Header Preview */}
                      {(videoPreview || checkoutFormConfig.videoUrl || bannerPreview || checkoutFormConfig.bannerUrl) && (
                        <div className="bg-[#0f172a] py-32 relative overflow-hidden min-h-[200px] flex items-center justify-center">
                          {videoPreview || checkoutFormConfig.videoUrl ? (
                            <div className="absolute inset-0">
                              <video
                                key={videoPreview || checkoutFormConfig.videoUrl}
                                src={videoPreview || checkoutFormConfig.videoUrl}
                                autoPlay
                                loop
                                muted
                                playsInline
                                className="w-full h-full object-cover opacity-60"
                              />
                              <div className="absolute inset-0 bg-black/40" />
                            </div>
                          ) : bannerPreview || checkoutFormConfig.bannerUrl ? (
                            <div className="absolute inset-0">
                              <img
                                src={bannerPreview || checkoutFormConfig.bannerUrl}
                                className="w-full h-full object-cover opacity-60"
                                alt="Banner"
                                referrerPolicy="no-referrer"
                              />
                              <div className="absolute inset-0 bg-black/40" />
                            </div>
                          ) : null}

                          <div className="relative z-20 flex flex-col items-center justify-center text-center">
                            <h4 className="text-4xl font-black uppercase text-white tracking-tighter drop-shadow-xl">
                              Checkout
                            </h4>
                          </div>

                          {/* Illustrations */}
                          <div className="absolute left-10 top-1/2 -translate-y-1/2 opacity-20 hidden md:flex items-center gap-4 z-10">
                            <div className="w-16 h-24 bg-white rounded-md shadow-xl p-2">
                              <div className="w-full h-1.5 bg-blue-500 rounded-full mb-2" />
                              <div className="space-y-1.5">
                                <div className="w-3/4 h-0.5 bg-gray-200 rounded-full" />
                                <div className="w-1/2 h-0.5 bg-gray-200 rounded-full" />
                                <div className="w-full h-0.5 bg-gray-200 rounded-full" />
                              </div>
                            </div>
                            <Truck className="w-12 h-12 text-blue-400" />
                          </div>
                          <div className="absolute right-10 top-1/2 -translate-y-1/2 opacity-20 hidden md:block z-10">
                            <div className="w-16 h-32 bg-[#1e293b] rounded-2xl border-2 border-[#334155] relative overflow-hidden">
                              <div className="absolute top-4 left-1/2 -translate-x-1/2 w-10 h-12 rounded-lg bg-blue-400/30" />
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Content Preview */}
                      <div className="p-8 grid grid-cols-2 gap-8">
                        <div className="space-y-6">
                          <div>
                            {!(videoPreview || checkoutFormConfig.videoUrl || bannerPreview || checkoutFormConfig.bannerUrl) && (
                              <h4 className="text-2xl font-black uppercase text-gray-900 tracking-tighter mb-2">Checkout</h4>
                            )}
                            <h2 className="text-sm font-bold text-gray-900">
                              Produto Exemplo
                            </h2>
                          </div>
                          <div className="bg-gray-100 rounded-2xl aspect-square flex items-center justify-center text-gray-400 text-[10px] font-bold uppercase">
                            Imagem do Produto
                          </div>
                          <div className="flex items-baseline gap-2">
                            <span className="text-gray-400 text-[10px] font-bold uppercase">
                              Por apenas
                            </span>
                            <span className="text-2xl font-black text-gray-900">
                              R$ 99,90
                            </span>
                          </div>
                          <div className="space-y-2">
                            <div className="flex items-center gap-2 text-emerald-600 text-[10px] font-bold uppercase">
                              <ShieldCheck className="w-4 h-4" /> Compra 100%
                              segura e garantida
                            </div>
                            <div className="flex items-center gap-2 text-blue-600 text-[10px] font-bold uppercase">
                              <Truck className="w-4 h-4" /> Entrega rápida para
                              todo o Brasil
                            </div>
                            <div className="flex items-center gap-2 text-cyan-500 text-[10px] font-bold uppercase">
                              <Zap className="w-4 h-4" /> Pagamento instantâneo
                              via Pix
                            </div>
                          </div>
                        </div>

                        <div className="space-y-6">
                          <h5 className="text-lg font-bold text-gray-900">
                            Dados de Entrega
                          </h5>
                          <div className="grid grid-cols-2 gap-3">
                            <div className="col-span-1 border border-gray-200 p-3 rounded-lg text-[10px] text-gray-400 font-medium">
                              Nome Completo
                            </div>
                            <div className="col-span-1 border border-gray-200 p-3 rounded-lg text-[10px] text-gray-400 font-medium">
                              CPF
                            </div>
                            <div className="col-span-2 border border-gray-200 p-3 rounded-lg text-[10px] text-gray-400 font-medium">
                              E-mail
                            </div>
                            <div className="col-span-1 border border-gray-200 p-3 rounded-lg text-[10px] text-gray-400 font-medium">
                              CEP
                            </div>
                            <div className="col-span-1 border border-gray-200 p-3 rounded-lg text-[10px] text-gray-400 font-medium">
                              Rua / Logradouro
                            </div>
                            <div className="col-span-1 border border-gray-200 p-3 rounded-lg text-[10px] text-gray-400 font-medium">
                              Número
                            </div>
                            <div className="col-span-1 border border-gray-200 p-3 rounded-lg text-[10px] text-gray-400 font-medium">
                              Complemento
                            </div>
                            <div className="col-span-1 border border-gray-200 p-3 rounded-lg text-[10px] text-gray-400 font-medium">
                              Bairro
                            </div>
                            <div className="col-span-1 border border-gray-200 p-3 rounded-lg text-[10px] text-gray-400 font-medium">
                              Cidade
                            </div>
                            <div className="col-span-2 border border-gray-200 p-3 rounded-lg text-[10px] text-gray-400 font-medium">
                              Estado
                            </div>
                          </div>
                          <div className="w-full bg-blue-600 text-white py-4 rounded-xl font-black uppercase text-center text-xs">
                            Finalizar Produto
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "add" && (
              <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden animate-fade-in-up">
                <div className="p-6 border-b border-gray-100 bg-white">
                  <div className="flex items-center gap-3">
                    <PlusCircle className="w-5 h-5 text-gray-900" />
                    <h2 className="text-lg font-semibold text-gray-900">
                      {editingId ? "Editar Produto" : "Novo Produto"}
                    </h2>
                  </div>
                </div>

                <form onSubmit={handleSubmitProduct} className="p-6 md:p-8 space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                    {/* General Info Section */}
                    <div className="md:col-span-8 space-y-6">
                      <div className="space-y-4">
                        <label className="block text-sm font-medium text-gray-700">
                          Título do produto
                        </label>
                        <input
                          type="text"
                          placeholder="Ex: Samsung Galaxy S23 Ultra 256GB"
                          value={formData.name}
                          onChange={(e) =>
                            setFormData({ ...formData, name: e.target.value })
                          }
                          className="w-full bg-white border border-gray-300 px-4 py-2.5 rounded-md text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-gray-900 placeholder:text-gray-400"
                          required
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-4">
                          <label className="block text-sm font-medium text-gray-700">
                            Setor / Categoria
                          </label>
                          <select
                            value={formData.category}
                            onChange={(e) =>
                              setFormData({ ...formData, category: e.target.value })
                            }
                            className="w-full bg-white border border-gray-300 px-4 py-2.5 rounded-md text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-gray-900 cursor-pointer"
                            required
                          >
                            <option value="">Selecionar...</option>
                            {categories.map((c) => (
                              <option key={c.id} value={c.name}>
                                {c.name}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="space-y-4">
                          <label className="block text-sm font-medium text-gray-700">
                            Disponibilidade
                          </label>
                          <input
                            type="text"
                            placeholder="Ex: Envio disponível"
                            value={formData.shippingText}
                            onChange={(e) =>
                              setFormData({ ...formData, shippingText: e.target.value })
                            }
                            className="w-full bg-white border border-gray-300 px-4 py-2.5 rounded-md text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-gray-900 placeholder:text-gray-400"
                          />
                        </div>
                      </div>

                      <div className="space-y-4">
                        <label className="block text-sm font-medium text-gray-700">
                          Descrição detalhada
                        </label>
                        <textarea
                          placeholder="Descreva as especificações, diferenciais e o que vem na caixa..."
                          value={formData.description}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              description: e.target.value,
                            })
                          }
                          className="w-full bg-white border border-gray-300 px-4 py-2.5 rounded-md text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all h-32 resize-none text-gray-900 placeholder:text-gray-400"
                        />
                      </div>
                    </div>

                    {/* Pricing and Stock Section */}
                    <div className="md:col-span-4 bg-gray-50/50 p-6 rounded-lg border border-gray-100 space-y-6">
                      <div className="space-y-4">
                        <label className="block text-sm font-medium text-gray-700">
                          Preço atual
                        </label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">R$</span>
                          <input
                            type="number"
                            step="0.01"
                            placeholder="0,00"
                            value={formData.price}
                            onChange={(e) =>
                              setFormData({ ...formData, price: e.target.value })
                            }
                            className="w-full bg-white border border-gray-300 pl-10 pr-4 py-2.5 rounded-md text-sm font-semibold outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-gray-900"
                            required
                          />
                        </div>
                      </div>

                      <div className="space-y-4">
                        <label className="block text-sm font-medium text-gray-500">
                          Preço antigo (Opcional)
                        </label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300 text-sm">R$</span>
                          <input
                            type="number"
                            step="0.01"
                            placeholder="0,00"
                            value={formData.oldPrice}
                            onChange={(e) =>
                              setFormData({ ...formData, oldPrice: e.target.value })
                            }
                            className="w-full bg-white border border-gray-300 pl-10 pr-4 py-2.5 rounded-md text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-gray-400"
                          />
                        </div>
                      </div>

                      <div className="space-y-4">
                        <label className="block text-sm font-medium text-gray-700">
                          Quantidade em estoque
                        </label>
                        <input
                          type="number"
                          placeholder="0"
                          value={formData.stock}
                          onChange={(e) =>
                            setFormData({ ...formData, stock: e.target.value })
                          }
                          className="w-full bg-white border border-gray-300 px-4 py-2.5 rounded-md text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-gray-900"
                        />
                        <p className="text-[10px] text-gray-400">
                          Se vazio ou 0, aparecerá como esgotado
                        </p>
                      </div>

                      <div className="pt-4 border-t border-gray-100">
                        <label className="flex items-center gap-3 cursor-pointer group">
                          <div
                            className={`w-5 h-5 rounded border flex items-center justify-center transition-all ${formData.isFlashOffer ? "bg-blue-600 border-blue-600 shadow-sm" : "border-gray-300 bg-white"}`}
                          >
                            {formData.isFlashOffer && (
                              <Zap className="w-3 h-3 text-white fill-current" />
                            )}
                          </div>
                          <input
                            type="checkbox"
                            className="hidden"
                            checked={formData.isFlashOffer}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                isFlashOffer: e.target.checked,
                              })
                            }
                          />
                          <span className="text-sm font-medium text-gray-700">Oferta Relâmpago</span>
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* Options and Variants */}
                  <div className="space-y-6">
                    <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                      <Layers className="w-4 h-4 text-gray-400" />
                      <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider">Variações do Produto</h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-4">
                        <label className="block text-sm font-medium text-gray-700">
                          Adicionar opções (Cores, Tamanhos, etc)
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="Nome (Ex: P, Azul, 128GB)"
                            value={sizeInput}
                            onChange={(e) => setSizeInput(e.target.value)}
                            onKeyPress={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                handleAddSize();
                              }
                            }}
                            className="flex-1 bg-white border border-gray-300 px-4 py-2.5 rounded-md text-sm outline-none focus:border-blue-500 transition-all text-gray-900"
                          />
                          <div className="relative w-32">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs">R$</span>
                            <input
                              type="number"
                              placeholder="Preço"
                              value={sizePriceInput}
                              onChange={(e) => setSizePriceInput(e.target.value)}
                              className="w-full bg-white border border-gray-300 pl-8 pr-3 py-2.5 rounded-md text-sm outline-none focus:border-blue-500 transition-all text-gray-900"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={handleAddSize}
                            className="px-4 bg-gray-900 text-white rounded-md font-bold hover:bg-black transition-colors"
                          >
                            +
                          </button>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {formData.sizes.map((sizeObj, index) => (
                            <div
                              key={index}
                              className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 px-3 py-1.5 rounded-full transition-colors group"
                            >
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-medium text-gray-700">
                                  {typeof sizeObj === 'string' ? sizeObj : sizeObj.name}
                                </span>
                                {typeof sizeObj !== 'string' && sizeObj.price !== null && sizeObj.price !== undefined && (
                                  <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 rounded">
                                    +{Number(sizeObj.price).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                                  </span>
                                )}
                              </div>
                              <button
                                type="button"
                                onClick={() => handleRemoveSize(index)}
                                className="text-gray-400 hover:text-red-500 transition-colors"
                              >
                                <CloseIcon className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-4">
                          <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
                            <Star className="w-3.5 h-3.5 text-yellow-500" /> Nota Média
                          </label>
                          <input
                            type="number"
                            step="0.1"
                            min="0"
                            max="5"
                            placeholder="4.8"
                            value={formData.rating}
                            onChange={(e) =>
                              setFormData({ ...formData, rating: e.target.value })
                            }
                            className="w-full bg-white border border-gray-300 px-4 py-2.5 rounded-md text-sm outline-none focus:border-blue-500 transition-all text-gray-900"
                          />
                        </div>
                        <div className="space-y-4">
                          <label className="block text-sm font-medium text-gray-700">
                            Avaliações
                          </label>
                          <input
                            type="number"
                            placeholder="Ex: 120"
                            value={formData.reviewCount}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                reviewCount: e.target.value,
                              })
                            }
                            className="w-full bg-white border border-gray-300 px-4 py-2.5 rounded-md text-sm outline-none focus:border-blue-500 transition-all text-gray-900"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Supplier Section */}
                  <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setIsSupplierExpanded(!isSupplierExpanded)}
                      className="w-full px-6 py-4 flex items-center justify-between bg-gray-50/50 hover:bg-gray-100/50 transition-colors"
                    >
                      <span className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-gray-400" /> Informações do Fornecedor
                      </span>
                      {isSupplierExpanded ? (
                        <ChevronUp className="w-5 h-5 text-gray-400" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-gray-400" />
                      )}
                    </button>
                    {isSupplierExpanded && (
                      <div className="p-6 space-y-6 border-t border-gray-100">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                          <div className="space-y-2">
                            <label className="text-xs font-medium text-gray-500 uppercase">CEP</label>
                            <div className="relative">
                              <input
                                type="text"
                                placeholder="00000-000"
                                value={formData.supplierZipCode}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setFormData({
                                    ...formData,
                                    supplierZipCode: val,
                                  });
                                  if (val.replace(/\D/g, "").length === 8) {
                                    handleFetchAddressByCEP(val);
                                  }
                                }}
                                className="w-full bg-white border border-gray-300 px-4 py-2.5 rounded-md text-sm outline-none focus:border-blue-500 transition-all text-gray-900"
                              />
                              {isFetchingCEP && (
                                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                                  <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="md:col-span-3 space-y-2">
                            <label className="text-xs font-medium text-gray-500 uppercase">Endereço</label>
                            <input
                              type="text"
                              placeholder="Ex: Rua das Flores, 123 - São Paulo/SP"
                              value={formData.supplierAddress}
                              onChange={(e) =>
                                setFormData({
                                  ...formData,
                                  supplierAddress: e.target.value,
                                })
                              }
                              className="w-full bg-white border border-gray-300 px-4 py-2.5 rounded-md text-sm outline-none focus:border-blue-500 transition-all text-gray-900"
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-medium text-gray-500 uppercase">Contato (WhatsApp/E-mail)</label>
                          <input
                            type="text"
                            placeholder="Ex: (11) 99999-9999"
                            value={formData.supplierContact}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                supplierContact: e.target.value,
                              })
                            }
                            className="w-full bg-white border border-gray-300 px-4 py-2.5 rounded-md text-sm outline-none focus:border-blue-500 transition-all text-gray-900"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Links Section */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
                        <LinkIcon className="w-4 h-4 text-gray-400" /> Link de redirecionamento (Externo)
                      </label>
                      <input
                        type="url"
                        placeholder="https://exemplo.com/produto"
                        value={formData.productLink}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            productLink: e.target.value,
                          })
                        }
                        className="w-full bg-white border border-gray-300 px-4 py-2.5 rounded-md text-sm outline-none focus:border-blue-500 transition-all text-gray-900"
                      />
                    </div>
                    <div className="space-y-4">
                      <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
                        <Save className="w-4 h-4 text-gray-400" /> Link direto de Checkout
                      </label>
                      <input
                        type="url"
                        placeholder="https://link-de-pagamento.com"
                        value={formData.externalCheckoutLink}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            externalCheckoutLink: e.target.value,
                          })
                        }
                        className="w-full bg-white border border-gray-300 px-4 py-2.5 rounded-md text-sm outline-none focus:border-blue-500 transition-all text-gray-900"
                      />
                    </div>
                  </div>

                  {/* External Button Toggle */}
                  <div className="pt-6 border-t border-gray-100">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 bg-blue-50/30 border border-blue-100 rounded-lg">
                      <div className="flex gap-4">
                        <div
                          onClick={() => {
                            const newValue = !formData.useExternalButton;
                            setFormData((prev) => ({
                              ...prev,
                              useExternalButton: newValue,
                              externalButtonText:
                                newValue && !prev.externalButtonText
                                  ? "COMPRAR AGORA"
                                  : prev.externalButtonText,
                            }));
                            localStorage.setItem("persistent_use_external_button", String(newValue));
                          }}
                          className={`w-12 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors ${formData.useExternalButton ? "bg-blue-600" : "bg-gray-300"}`}
                        >
                          <div className={`bg-white w-4 h-4 rounded-full shadow-sm transition-transform ${formData.useExternalButton ? "translate-x-6" : "translate-x-0"}`} />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-900">Personalizar botão de compra</p>
                          <p className="text-xs text-gray-500">Substitua o checkout padrão por um link externo ou WhatsApp</p>
                        </div>
                      </div>
                    </div>

                    {formData.useExternalButton && (
                      <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in-up">
                        <div className="space-y-4">
                          <label className="block text-sm font-medium text-gray-700">Texto do botão</label>
                          <input
                            type="text"
                            placeholder="COMPRAR NO WHATSAPP"
                            value={formData.externalButtonText}
                            onChange={(e) => setFormData({ ...formData, externalButtonText: e.target.value })}
                            className="w-full bg-white border border-gray-300 px-4 py-2.5 rounded-md text-sm font-bold uppercase outline-none focus:border-blue-500 transition-all"
                          />
                        </div>
                        <div className="space-y-4">
                          <label className="block text-sm font-medium text-gray-700">Número WhatsApp</label>
                          <input
                            type="text"
                            placeholder="(11) 99999-9999"
                            value={formData.whatsappNumber}
                            onChange={(e) => setFormData({ ...formData, whatsappNumber: maskPhone(e.target.value) })}
                            className="w-full bg-white border border-gray-300 px-4 py-2.5 rounded-md text-sm outline-none focus:border-blue-500 transition-all"
                          />
                        </div>
                        <div className="space-y-4">
                          <label className="block text-sm font-medium text-gray-700">Mensagem personalizada</label>
                          <input
                            type="text"
                            placeholder="Olá, tenho interesse..."
                            value={formData.whatsappCheckoutLink}
                            onChange={(e) => setFormData({ ...formData, whatsappCheckoutLink: e.target.value })}
                            className="w-full bg-white border border-gray-300 px-4 py-2.5 rounded-md text-sm outline-none focus:border-blue-500 transition-all"
                          />
                        </div>
                      </div>
                    )}
                  </div>


                  {/* Codes Section */}
                  <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setIsCodesExpanded(!isCodesExpanded)}
                      className="w-full px-6 py-4 flex items-center justify-between bg-gray-50/50 hover:bg-gray-100/50 transition-colors"
                    >
                      <span className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                        <Tags className="w-4 h-4 text-gray-400" /> Códigos Técnicos (GTIN / EAN / NCM)
                      </span>
                      {isCodesExpanded ? (
                        <ChevronUp className="w-5 h-5 text-gray-400" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-gray-400" />
                      )}
                    </button>
                    {isCodesExpanded && (
                      <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6 border-t border-gray-100 animate-fade-in-down">
                        <div className="space-y-2">
                          <label className="text-xs font-medium text-gray-500 uppercase">GTIN</label>
                          <input
                            type="text"
                            placeholder="Código GTIN"
                            value={formData.gtin}
                            onChange={(e) => setFormData({ ...formData, gtin: e.target.value })}
                            className="w-full bg-white border border-gray-300 px-4 py-2.5 rounded-md text-sm outline-none focus:border-blue-500 transition-all text-gray-900"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-medium text-gray-500 uppercase">EAN</label>
                          <input
                            type="text"
                            placeholder="Código EAN"
                            value={formData.ean}
                            onChange={(e) => setFormData({ ...formData, ean: e.target.value })}
                            className="w-full bg-white border border-gray-300 px-4 py-2.5 rounded-md text-sm outline-none focus:border-blue-500 transition-all text-gray-900"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-medium text-gray-500 uppercase">NCM</label>
                          <input
                            type="text"
                            placeholder="Código NCM"
                            value={formData.ncm}
                            onChange={(e) => setFormData({ ...formData, ncm: e.target.value })}
                            className="w-full bg-white border border-gray-300 px-4 py-2.5 rounded-md text-sm outline-none focus:border-blue-500 transition-all text-gray-900"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Images Section */}
                  <div className="space-y-8">
                    <div className="grid grid-cols-1 gap-6">
                      <div className="p-4 bg-gray-50/50 rounded-lg border border-dashed border-gray-300">
                        <ImageInput
                          label="Imagem de Capa (Principal)"
                          value={formData.image}
                          onChange={(val) => setFormData({ ...formData, image: val })}
                          placeholder="Cole a URL ou suba uma foto"
                          variant="square"
                          onShowAlert={showAlert}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider flex items-center gap-2">
                            <PlusCircle className="w-4 h-4 text-gray-400" /> Miniaturas / Versões
                          </h3>
                          <button
                            type="button"
                            onClick={handleAddExtraImage}
                            className="text-xs font-bold text-blue-600 hover:text-blue-700 transition-colors"
                          >
                            + Adicionar Versão
                          </button>
                        </div>
                        <div className="grid grid-cols-1 gap-4">
                          {formData.extraImages.map((variant: any, idx: number) => (
                            <div key={idx} className="p-4 bg-white border border-gray-200 rounded-lg space-y-4 relative group">
                              <button
                                type="button"
                                onClick={() => handleRemoveImage(idx, "extra")}
                                className="absolute right-2 top-2 p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-all opacity-0 group-hover:opacity-100"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                              <ImageInput
                                label={`Imagem Versão ${idx + 1}`}
                                value={variant.image}
                                onChange={(val) => handleImageChange(idx, val, "extra")}
                                placeholder="URL ou Upload"
                                onShowAlert={showAlert}
                              />
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider flex items-center gap-2">
                            <Maximize className="w-4 h-4 text-gray-400" /> Galeria de Fotos
                          </h3>
                          <button
                            type="button"
                            onClick={handleAddGalleryImage}
                            className="text-xs font-bold text-blue-600 hover:text-blue-700 transition-colors"
                          >
                            + Adicionar Foto
                          </button>
                        </div>
                        <div className="grid grid-cols-1 gap-4">
                          {formData.galleryImages.map((img, idx) => (
                            <div key={idx} className="p-4 bg-white border border-gray-200 rounded-lg relative group">
                              <button
                                type="button"
                                onClick={() => handleRemoveImage(idx, "gallery")}
                                className="absolute right-2 top-2 p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-all opacity-0 group-hover:opacity-100 shadow-sm"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                              <ImageInput
                                label={`Foto da Galeria ${idx + 1}`}
                                value={img}
                                onChange={(val) => handleImageChange(idx, val, "gallery")}
                                placeholder="Galeria..."
                                onShowAlert={showAlert}
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Payment Details */}
                  <div className="bg-white border border-gray-200 rounded-lg p-6 space-y-6">
                    <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                      <DollarSign className="w-4 h-4 text-gray-400" />
                      <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider">Checkout e QR-Code</h3>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-4">
                        <label className="block text-sm font-medium text-gray-700">QR-Code PIX</label>
                        <ImageInput
                          label="Subir QR-Code"
                          value={formData.pixQRCode}
                          onChange={(val) => setFormData({ ...formData, pixQRCode: val })}
                          placeholder="Upload"
                          variant="square"
                          mode="base64"
                          onShowAlert={showAlert}
                        />
                      </div>
                      <div className="space-y-4">
                        <label className="block text-sm font-medium text-gray-700">Link ou Chave PIX</label>
                        <textarea
                          placeholder="Cole sua chave PIX ou o link de pagamento aqui..."
                          value={formData.pixUrl}
                          onChange={(e) => setFormData({ ...formData, pixUrl: e.target.value })}
                          className="w-full bg-white border border-gray-300 px-4 py-2.5 rounded-md text-sm outline-none focus:border-blue-500 transition-all h-32 resize-none text-gray-900"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Form Actions */}
                  <div className="pt-8 border-t border-gray-100 flex flex-col md:flex-row gap-4">
                    <button
                      type="submit"
                      className="flex-1 bg-blue-600 text-white py-4 rounded-md font-bold text-sm hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/20 active:scale-[0.98] flex items-center justify-center gap-2"
                    >
                      <Save className="w-5 h-5" />
                      {editingId ? "Salvar Alterações" : "Publicar Produto"}
                    </button>
                    {editingId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(null);
                          setFormData({
                            name: "",
                            price: "",
                            oldPrice: "",
                            category: "",
                            image: "",
                            description: "",
                            supplierAddress: "",
                            supplierZipCode: "",
                            supplierContact: "",
                            productLink: "",
                            externalCheckoutLink: "",
                            pixQRCode: "",
                            pixUrl: "",
                            isFlashOffer: false,
                            stock: "",
                            extraImages: [{ image: "", url: "" }],
                            galleryImages: [""],
                            gtin: "",
                            ean: "",
                            ncm: "",
                            rating: "",
                            reviewCount: "",
                            sizes: [],
                            useExternalButton: localStorage.getItem("persistent_use_external_button") === "true",
                            externalButtonText: localStorage.getItem("persistent_external_button_text") || "",
                            whatsappNumber: localStorage.getItem("persistent_whatsapp_number") || "",
                            whatsappCheckoutLink: "",
                          } as any);
                          setActiveTab("list");
                        }}
                        className="px-8 bg-white border border-gray-300 text-gray-700 py-4 rounded-md font-bold text-sm hover:bg-gray-50 transition-all"
                      >
                        Cancelar
                      </button>
                    )}
                  </div>

                </form>
              </div>
            )}

            {activeTab === "categories" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in-up">
                {/* Left Column: Form */}
                <div className="lg:col-span-12 xl:col-span-12 bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
                  <div className="p-6 border-b border-gray-100 bg-white">
                    <div className="flex items-center gap-3">
                      <FolderEdit className="w-5 h-5 text-gray-900" />
                      <h2 className="text-lg font-semibold text-gray-900">
                        {editingCategoryId ? "Modificar Setor" : "Nova Categoria"}
                      </h2>
                    </div>
                  </div>

                  <div className="p-6 md:p-8">
                    <form onSubmit={handleAddCat} className="space-y-8 animate-fade-in-up">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-6">
                          <div className="space-y-4">
                            <label className="block text-sm font-medium text-gray-700">
                              Nome Principal
                            </label>
                            <input
                              type="text"
                              placeholder="Ex: CAMISAS DE TIME"
                              value={newCatName}
                              onChange={(e) => setNewCatName(e.target.value)}
                              className="w-full bg-white border border-gray-300 px-4 py-2.5 rounded-md text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-gray-900 font-semibold"
                              required
                            />
                          </div>

                          <div className="space-y-4">
                            <label className="block text-sm font-medium text-gray-700">
                              Subtítulo / Descrição
                            </label>
                            <input
                              type="text"
                              placeholder="Ex: Qualidade tailandesa 1.1 premium"
                              value={newCatSubnames}
                              onChange={(e) => setNewCatSubnames(e.target.value)}
                              className="w-full bg-white border border-gray-300 px-4 py-2.5 rounded-md text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-gray-900"
                            />
                          </div>

                          <div className="space-y-4">
                            <label className="block text-sm font-medium text-gray-700">
                              Subnomes / Tags (Filtros)
                            </label>
                            <div className="flex gap-2">
                              <input
                                type="text"
                                placeholder="Pressione Enter p/ adicionar"
                                value={newCatTagInput}
                                onChange={(e) => setNewCatTagInput(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") {
                                    e.preventDefault();
                                    handleAddCatTag();
                                  }
                                }}
                                className="flex-grow bg-white border border-gray-300 px-4 py-2.5 rounded-md text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-gray-900"
                              />
                              <button
                                type="button"
                                onClick={handleAddCatTag}
                                className="bg-gray-900 text-white px-5 rounded-md font-bold hover:bg-black transition-colors"
                              >
                                <Plus className="w-5 h-5" />
                              </button>
                            </div>

                            {newCatTags.length > 0 && (
                              <div className="flex flex-wrap gap-2 mt-4 p-4 bg-gray-50 border border-gray-100 rounded-md">
                                {newCatTags.map((tag, index) => (
                                  <span
                                    key={index}
                                    className="bg-white border border-gray-200 text-gray-900 text-xs font-bold px-3 py-1.5 rounded-md flex items-center gap-2 shadow-sm"
                                  >
                                    {tag}
                                    <button
                                      type="button"
                                      onClick={() => handleRemoveCatTag(index)}
                                      className="text-gray-400 hover:text-red-500 transition-colors"
                                    >
                                      <XCircle className="w-3.5 h-3.5" />
                                    </button>
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="space-y-6">
                          <ImageInput
                            label="Imagem de Capa (Quadrada)"
                            value={newCatImage}
                            onChange={(val) => setNewCatImage(val)}
                            placeholder="https://imagem-categoria.jpg"
                            icon={ImageIcon}
                            mode="base64"
                            variant="square"
                            onShowAlert={showAlert}
                          />

                          <ImageInput
                            label="Banner de Cabeçalho (Opcional)"
                            value={newCatBannerUrl}
                            onChange={(val) => setNewCatBannerUrl(val)}
                            placeholder="Link do banner panorâmico"
                            icon={Monitor}
                            mode="url"
                            variant="landscape"
                            onShowAlert={showAlert}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center border-t border-gray-50 pt-8 mt-4">
                        <div className="flex items-center gap-4 p-4 bg-gray-50 border border-gray-200 rounded-lg shadow-inner">
                          <div
                            onClick={() => setNewCatShowAsHomeSection(!newCatShowAsHomeSection)}
                            className={`w-12 h-6 flex items-center rounded-full p-1 cursor-pointer transition-all duration-300 ${newCatShowAsHomeSection ? "bg-blue-600 shadow-[0_0_10px_rgba(37,99,235,0.3)]" : "bg-gray-300"}`}
                          >
                            <div className={`bg-white w-4 h-4 rounded-full shadow-md transition-transform duration-300 ${newCatShowAsHomeSection ? "translate-x-6" : "translate-x-0"}`} />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-gray-900 uppercase tracking-tight">Exibir como seção na Home</p>
                            <p className="text-[10px] text-gray-500 font-medium">Exibe um carrossel dinâmico na página principal.</p>
                          </div>
                        </div>

                        <div className="flex flex-col gap-3">
                          <button
                            type="submit"
                            className="w-full bg-gray-900 text-white py-4 rounded-md font-bold uppercase tracking-widest hover:bg-black transition-all shadow-lg shadow-gray-200 flex items-center justify-center gap-2 active:scale-[0.98]"
                          >
                            <Save className="w-5 h-5" />
                            {editingCategoryId ? "Atualizar Dados" : "Salvar Categoria"}
                          </button>
                          {editingCategoryId && (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingCategoryId(null);
                                setNewCatName("");
                                setNewCatSubnames("");
                                setNewCatImage("");
                                setNewCatBannerUrl("");
                                setNewCatTags([]);
                                setNewCatTagInput("");
                                setNewCatShowAsHomeSection(false);
                              }}
                              className="w-full text-xs font-bold text-gray-400 hover:text-gray-900 transition-all uppercase tracking-widest pt-2"
                            >
                              Cancelar Modificação
                            </button>
                          )}
                        </div>
                      </div>
                    </form>
                  </div>
                </div>

                {/* Categories List */}
                <div className="lg:col-span-12 bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
                  <div className="p-6 border-b border-gray-100 bg-white">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <List className="w-5 h-5 text-gray-900" />
                        <h2 className="text-lg font-semibold text-gray-900">
                          Setores Registrados
                        </h2>
                      </div>
                      {categories.length > 0 && (
                        <button
                          onClick={handleToggleAllCategoriesVisibility}
                          className="flex items-center gap-2 px-4 py-2 bg-gray-50 border border-gray-200 hover:bg-gray-100 text-gray-700 rounded-md transition-all text-xs font-bold uppercase tracking-tight shadow-sm"
                        >
                          {categories.every((c) => c.isHidden) ? (
                            <Eye className="w-4 h-4 text-emerald-500" />
                          ) : (
                            <EyeOff className="w-4 h-4 text-orange-500" />
                          )}
                          {categories.every((c) => c.isHidden) ? "Publicar Todos" : "Ocultar Todos"}
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="p-6 md:p-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                      {categories.map((c, index) => (
                        <div
                          key={c.id}
                          className={`group bg-white border border-gray-200 rounded-xl p-5 flex flex-col gap-4 transition-all duration-300 hover:shadow-md hover:border-gray-300 ${deletingIds.includes(c.id) ? "opacity-30 scale-95" : "opacity-100 scale-100"} ${c.isHidden ? "bg-gray-50 border-dashed" : ""}`}
                        >
                          <div className="flex items-center gap-4">
                            {c.image && (
                              <div className="w-16 h-16 rounded-xl overflow-hidden border border-gray-100 bg-gray-50 shrink-0 shadow-sm group-hover:shadow transition-shadow">
                                <img
                                  src={c.image}
                                  alt={c.name}
                                  className="w-full h-full object-cover transition-transform group-hover:scale-110 duration-500"
                                />
                              </div>
                            )}
                            <div className="min-w-0 flex-grow">
                              <span className="text-sm font-bold text-gray-900 block truncate group-hover:text-blue-600 transition-colors">
                                {c.name}
                              </span>
                              <p className="text-[10px] text-gray-500 font-medium uppercase tracking-tight truncate">
                                {c.subnames || "Sem descrição secundária"}
                              </p>
                              <div className="flex flex-wrap gap-1.5 mt-2">
                                {c.isHidden ? (
                                  <span className="text-[8px] bg-orange-50 text-orange-600 font-bold px-1.5 py-0.5 rounded-md uppercase tracking-widest border border-orange-100">
                                    Oculto
                                  </span>
                                ) : (
                                  <span className="text-[8px] bg-emerald-50 text-emerald-600 font-bold px-1.5 py-0.5 rounded-md uppercase tracking-widest border border-emerald-100">
                                    Público
                                  </span>
                                )}
                                {c.showAsHomeSection && (
                                  <span className="text-[8px] bg-blue-50 text-blue-600 font-bold px-1.5 py-0.5 rounded-md uppercase tracking-widest border border-blue-100">
                                    Destaque Home
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex items-center justify-between pt-4 border-t border-gray-50">
                            <div className="flex gap-1">
                              <button
                                onClick={() => handleMoveCategoryUp(index)}
                                disabled={index === 0}
                                className="p-2 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-all disabled:opacity-20"
                                title="Subir"
                                type="button"
                              >
                                <ChevronUp className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleMoveCategoryDown(index)}
                                disabled={index === categories.length - 1}
                                className="p-2 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-all disabled:opacity-20"
                                title="Descer"
                                type="button"
                              >
                                <ChevronDown className="w-4 h-4" />
                              </button>
                            </div>
                            
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleToggleCategoryVisibility(c.id, c.isHidden)}
                                className={`p-2 rounded-md transition-all ${c.isHidden ? "text-gray-400 hover:bg-gray-100" : "text-emerald-500 hover:bg-emerald-50"}`}
                                title={c.isHidden ? "Mostrar na loja" : "Ocultar da loja"}
                                type="button"
                              >
                                {c.isHidden ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                              </button>
                              <button
                                onClick={() => handleEditCategory(c)}
                                className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-all"
                                title="Editar"
                                type="button"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteCategory(c.id)}
                                className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-all"
                                title="Excluir"
                                type="button"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "banners" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in-up">
                {/* Left Column: Forms */}
                <div className="lg:col-span-12 xl:col-span-8 bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
                  <div className="p-6 border-b border-gray-100 bg-white">
                    <div className="flex items-center gap-4">
                      <ImageIcon className="w-5 h-5 text-gray-900" />
                      <div className="flex items-center gap-4">
                        <button
                          onClick={() => setBannerSubTab("register")}
                          className={`text-sm font-semibold tracking-tight transition-all pb-1 border-b-2 ${bannerSubTab === "register" ? "border-blue-600 text-gray-900" : "border-transparent text-gray-400 hover:text-gray-600"}`}
                        >
                          Registrar Banner
                        </button>
                        <button
                          onClick={() => setBannerSubTab("identity")}
                          className={`text-sm font-semibold tracking-tight transition-all pb-1 border-b-2 ${bannerSubTab === "identity" ? "border-blue-600 text-gray-900" : "border-transparent text-gray-400 hover:text-gray-600"}`}
                        >
                          Identidade Visual
                        </button>
                        <button
                          onClick={() => setBannerSubTab("loginBanner")}
                          className={`text-sm font-semibold tracking-tight transition-all pb-1 border-b-2 ${bannerSubTab === "loginBanner" ? "border-blue-600 text-gray-900" : "border-transparent text-gray-400 hover:text-gray-600"}`}
                        >
                          Banner de Login
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="p-6 md:p-8">
                    {bannerSubTab === "register" ? (
                      <form
                        onSubmit={handleSubmitBanner}
                        className="space-y-6 animate-fade-in-up"
                      >
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-4">
                            <label className="block text-sm font-medium text-gray-700">
                              Título do Slide
                            </label>
                            <input
                              type="text"
                              placeholder="Ex: CONECTIVIDADE SEM LIMITES"
                              value={bannerData.title}
                              onChange={(e) =>
                                setBannerData({
                                  ...bannerData,
                                  title: e.target.value,
                                })
                              }
                              className="w-full bg-white border border-gray-300 px-4 py-2.5 rounded-md text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-gray-900"
                            />
                          </div>
                          <div className="space-y-4">
                            <label className="block text-sm font-medium text-gray-700">
                              Subtítulo (Opcional)
                            </label>
                            <input
                              type="text"
                              placeholder="Pequena descrição do banner"
                              value={bannerData.subtitle}
                              onChange={(e) =>
                                setBannerData({
                                  ...bannerData,
                                  subtitle: e.target.value,
                                })
                              }
                              className="w-full bg-white border border-gray-300 px-4 py-2.5 rounded-md text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-gray-900"
                            />
                          </div>
                        </div>

                        <ImageInput
                          label="Imagem do Banner"
                          value={bannerData.image}
                          onChange={(val) =>
                            setBannerData({ ...bannerData, image: val })
                          }
                          placeholder="https://imagem-banner.jpg"
                          icon={Monitor}
                          mode="base64"
                          variant="banner"
                          onShowAlert={showAlert}
                        />

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-4">
                            <label className="block text-sm font-medium text-gray-700">
                              Link de Destino (Opcional)
                            </label>
                            <input
                              type="text"
                              placeholder="https://site.com/destino"
                              value={bannerData.link}
                              onChange={(e) =>
                                setBannerData({
                                  ...bannerData,
                                  link: e.target.value,
                                })
                              }
                              className="w-full bg-white border border-gray-300 px-4 py-2.5 rounded-md text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-gray-900"
                            />
                          </div>
                          <div className="space-y-4">
                            <label className="block text-sm font-medium text-gray-700">
                              Texto do Botão (Opcional)
                            </label>
                            <input
                              type="text"
                              placeholder="Ex: Aproveitar Agora"
                              value={bannerData.buttonText}
                              onChange={(e) =>
                                setBannerData({
                                  ...bannerData,
                                  buttonText: e.target.value,
                                })
                              }
                              className="w-full bg-white border border-gray-300 px-4 py-2.5 rounded-md text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-gray-900"
                            />
                          </div>
                        </div>

                        <button
                          type="submit"
                          className="w-full bg-gray-900 text-white py-4 rounded font-bold uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-black transition-colors"
                        >
                          <Plus className="w-5 h-5" /> Adicionar ao Carrossel
                        </button>
                      </form>
                    ) : bannerSubTab === "identity" ? (
                      <form
                        onSubmit={handleSaveAppearanceSubmit}
                        className="space-y-8 animate-fade-in-up"
                      >
                        <div className="space-y-4">
                          <label className="block text-sm font-medium text-gray-700">
                            Nome da Loja
                          </label>
                          <input
                            type="text"
                            placeholder="Ex: MINHA LOJA"
                            value={appearanceData.name}
                            onChange={(e) =>
                              setAppearanceData({
                                ...appearanceData,
                                name: e.target.value,
                              })
                            }
                            className="w-full bg-white border border-gray-300 px-4 py-2.5 rounded-md text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-gray-900 font-semibold"
                          />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                          <ImageInput
                            label="Imagem da Logo (Página Inicial)"
                            value={appearanceData.url}
                            onChange={(val) =>
                              setAppearanceData({ ...appearanceData, url: val })
                            }
                            placeholder="https://imagem-logo.png"
                            icon={ImageIcon}
                            mode="base64"
                            variant="square"
                            onShowAlert={showAlert}
                          />
                          <ImageInput
                            label="Favicon (Ícone da Aba)"
                            value={appearanceData.faviconUrl}
                            onChange={(val) =>
                              setAppearanceData({
                                ...appearanceData,
                                faviconUrl: val,
                              })
                            }
                            placeholder="https://favicon.png"
                            icon={PanelBottom}
                            mode="base64"
                            variant="square"
                            onShowAlert={showAlert}
                          />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                          <div className="space-y-4">
                            <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
                              <Monitor className="w-4 h-4 text-gray-400" /> Tamanho da Logo (Navbar)
                            </label>
                            <div className="flex items-center gap-4">
                              <button
                                type="button"
                                onClick={() =>
                                  setAppearanceData((prev) => ({
                                    ...prev,
                                    logoSize: Math.max(
                                      20,
                                      (prev.logoSize || 64) - 4,
                                    ),
                                  }))
                                }
                                className="w-10 h-10 bg-white border border-gray-300 rounded-md flex items-center justify-center hover:bg-gray-50 transition-colors shadow-sm"
                              >
                                <Minus className="w-4 h-4" />
                              </button>
                              <div className="flex-grow bg-gray-50 border border-gray-300 p-2.5 rounded-md text-center font-bold text-sm text-gray-900 shadow-inner">
                                {appearanceData.logoSize}px
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  setAppearanceData((prev) => ({
                                    ...prev,
                                    logoSize: Math.min(
                                      200,
                                      (prev.logoSize || 64) + 4,
                                    ),
                                  }))
                                }
                                className="w-10 h-10 bg-white border border-gray-300 rounded-md flex items-center justify-center hover:bg-gray-50 transition-colors shadow-sm"
                              >
                                <Plus className="w-4 h-4" />
                              </button>
                            </div>
                            <p className="text-xs text-gray-500">
                              Ajuste a altura da logo na barra de navegação.
                            </p>
                          </div>

                          <div className="space-y-4">
                            <label className="block text-sm font-medium text-gray-700">
                              Cor da Navbar
                            </label>
                            <div className="flex items-center gap-4">
                              <div className="relative group">
                                <input
                                  type="color"
                                  value={appearanceData.navbarColor}
                                  onChange={(e) =>
                                    setAppearanceData({
                                      ...appearanceData,
                                      navbarColor: e.target.value,
                                    })
                                  }
                                  className="w-12 h-12 p-0.5 bg-white border border-gray-300 rounded-md cursor-pointer outline-none transition-all shadow-sm group-hover:shadow-md"
                                />
                              </div>
                              <span className="text-sm font-mono font-bold text-gray-600 bg-gray-100 px-3 py-2 rounded-md border border-gray-200">
                                {appearanceData.navbarColor.toUpperCase()}
                              </span>
                            </div>
                            <p className="text-xs text-gray-500">
                              Cor de fundo da barra superior do site.
                            </p>
                          </div>
                        </div>

                        <div className="border-t border-gray-100 pt-8 mt-4">
                          <ImageInput
                            label="Imagem da Logo (Login/Cadastro/Terminal)"
                            value={appearanceData.loginUrl}
                            onChange={(val) =>
                              setAppearanceData({
                                ...appearanceData,
                                loginUrl: val,
                              })
                            }
                            placeholder="https://imagem-logo-login.png"
                            icon={ImageIcon}
                            mode="base64"
                            variant="square"
                            onShowAlert={showAlert}
                          />
                          <p className="text-xs text-gray-500 mt-2">
                            Exibida especificamente nas áreas administrativas e login de usuários.
                          </p>
                        </div>

                        <button
                          type="submit"
                          className="w-full bg-gray-900 text-white py-4 rounded font-bold uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-black transition-colors shadow-lg shadow-gray-200"
                        >
                          <Save className="w-5 h-5" /> Salvar Identidade Visual
                        </button>
                      </form>
                    ) : bannerSubTab === "loginBanner" ? (
                      <form
                        onSubmit={handleSaveAppearanceSubmit}
                        className="space-y-6 animate-fade-in-up"
                      >
                        <ImageInput
                          label="Banner da Página de Login/Cadastro"
                          value={appearanceData.loginBannerUrl}
                          onChange={(val) =>
                            setAppearanceData({
                              ...appearanceData,
                              loginBannerUrl: val,
                            })
                          }
                          placeholder="Link ou Upload de imagem widescreen"
                          icon={ImageIcon}
                          mode="base64"
                          variant="banner"
                          onShowAlert={showAlert}
                        />
                        <p className="text-xs text-gray-500 text-center max-w-sm mx-auto">
                          Esta imagem será exibida como fundo na lateral das
                          páginas de login e cadastro.
                        </p>

                        <button
                          type="submit"
                          className="w-full bg-gray-900 text-white py-4 rounded font-bold uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-black transition-colors"
                        >
                          <Save className="w-5 h-5" /> Salvar Banner de Login
                        </button>
                      </form>
                    ) : null}
                  </div>
                </div>

                {/* Right Column: Active Slides list */}
                <div className="lg:col-span-12 xl:col-span-4 space-y-6">
                  <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-gray-100 bg-white">
                      <div className="flex items-center gap-3">
                        <Monitor className="w-5 h-5 text-gray-900" />
                        <h2 className="text-lg font-semibold text-gray-900">
                          Slides Ativos
                        </h2>
                      </div>
                    </div>

                    <div className="p-6">
                      <div className="space-y-4">
                        {banners.length > 0 ? (
                          banners.map((b) => (
                            <div
                              key={b.id}
                              className={`bg-gray-50 border border-gray-200 p-4 rounded-lg flex items-center gap-4 group transition-all duration-300 hover:border-gray-400 ${deletingIds.includes(b.id) ? "opacity-30 scale-95" : "opacity-100 scale-100"}`}
                            >
                              {b.image && (
                                <div className="w-24 h-14 rounded-md overflow-hidden border border-gray-200 shadow-sm flex-shrink-0">
                                  <img
                                    src={b.image}
                                    className="w-full h-full object-cover select-none pointer-events-none"
                                    draggable="false"
                                    onContextMenu={(e) => e.preventDefault()}
                                  />
                                </div>
                              )}
                              <div className="flex-grow min-w-0">
                                <span className="text-xs font-bold text-gray-900 block truncate">
                                  {b.title || "Sem Título"}
                                </span>
                                <div className="flex items-center gap-1.5 mt-1">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                  <span className="text-[10px] font-medium text-gray-500 uppercase tracking-tight">
                                    Ativo
                                  </span>
                                </div>
                              </div>
                              <button
                                onClick={() => handleDeleteBanner(b.id)}
                                className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-all"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          ))
                        ) : (
                          <div className="text-center py-12 bg-gray-50 border-2 border-dashed border-gray-200 rounded-lg">
                            <Monitor className="w-8 h-8 text-gray-200 mx-auto mb-3" />
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                              Nenhum banner ativo.
                            </p>
                          </div>
                        )}
                      </div>
                      
                      {banners.length > 0 && (
                        <p className="text-[10px] text-center text-gray-400 mt-6 uppercase tracking-widest font-bold">
                          Total de {banners.length} {banners.length === 1 ? 'slide' : 'slides'} no carrossel
                        </p>
                      )}
                    </div>
                  </div>
                  
                  {/* Pro-Tip Card */}
                  <div className="bg-blue-50 border border-blue-100 rounded-lg p-5">
                    <div className="flex gap-3">
                      <div className="bg-blue-500 text-white p-1.5 rounded-md h-fit">
                        <Info className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-blue-900 uppercase tracking-tight mb-1">Dica de Performance</h4>
                        <p className="text-[11px] text-blue-700 leading-relaxed">
                          Recomendamos banners com largura de 1920px e altura proporcional (aprox. 800px) para melhor exibição em telas grandes.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "footer" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in-up">
                {/* Left Column: Form */}
                <div className="lg:col-span-12 xl:col-span-12 bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
                  <div className="p-6 border-b border-gray-100 bg-white">
                    <div className="flex items-center gap-3">
                      <Share2 className="w-5 h-5 text-gray-900" />
                      <h2 className="text-lg font-semibold text-gray-900">
                        {editingFooterId ? "Modificar Rede Social" : "Registrar Link Social"}
                      </h2>
                    </div>
                  </div>

                  <div className="p-6 md:p-8">
                    <form onSubmit={handleSubmitFooter} className="space-y-8 animate-fade-in-up">
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        <div className="space-y-4">
                          <label className="block text-sm font-medium text-gray-700">
                            Plataforma
                          </label>
                          <input
                            type="text"
                            placeholder="Ex: Instagram, WhatsApp, Discord, X"
                            value={footerData.platform}
                            onChange={(e) =>
                              setFooterData({
                                ...footerData,
                                platform: e.target.value,
                              })
                            }
                            className="w-full bg-white border border-gray-300 px-4 py-2.5 rounded-md text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-gray-900 font-semibold"
                            required
                          />
                        </div>
                        
                        <div className="space-y-4">
                          <label className="block text-sm font-medium text-gray-700">
                            URL do Perfil / Link
                          </label>
                          <input
                            type="text"
                            placeholder="https://social.com/seu-perfil"
                            value={footerData.url}
                            onChange={(e) =>
                              setFooterData({ ...footerData, url: e.target.value })
                            }
                            className="w-full bg-white border border-gray-300 px-4 py-2.5 rounded-md text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-gray-900"
                            required
                          />
                        </div>

                        <div className="space-y-4">
                          <label className="block text-sm font-medium text-gray-700">
                            URL do Ícone (PNG/SVG URL)
                          </label>
                          <input
                            type="text"
                            placeholder="Link do ícone customizado"
                            value={footerData.iconUrl}
                            onChange={(e) =>
                              setFooterData({
                                ...footerData,
                                iconUrl: e.target.value,
                              })
                            }
                            className="w-full bg-white border border-gray-300 px-4 py-2.5 rounded-md text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-gray-900"
                          />
                        </div>
                      </div>
                      <div className="flex flex-col md:flex-row gap-4 pt-4 border-t border-gray-50">
                        <button
                          type="submit"
                          className="flex-1 bg-gray-900 text-white py-4 rounded-md font-bold uppercase tracking-widest hover:bg-black transition-all shadow-lg shadow-gray-200 flex items-center justify-center gap-2 active:scale-[0.98]"
                        >
                          <Plus className="w-5 h-5" />
                          {editingFooterId ? "Atualizar Link" : "Adicionar à Rede"}
                        </button>
                        {editingFooterId && (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingFooterId(null);
                              setFooterData({ platform: "", url: "" });
                            }}
                            className="px-8 text-xs font-bold text-gray-400 hover:text-gray-900 transition-all uppercase tracking-widest py-4 border border-transparent hover:border-gray-200 rounded-md"
                          >
                            Cancelar
                          </button>
                        )}
                      </div>
                  </form>

                  <div className="mt-12 pt-12 border-t border-gray-200">
                    <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-6 flex items-center gap-2">
                      <Type className="w-3 h-3" /> Configurações de Texto do
                      Rodapé
                    </h3>
                    <div className="space-y-6">
                      <div>
                        <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2">
                          Nome no Rodapé
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder=""
                            value={appearanceData.footerName}
                            onChange={(e) =>
                              setAppearanceData({
                                ...appearanceData,
                                footerName: e.target.value,
                              })
                            }
                            className="flex-grow bg-white border border-gray-200 p-4 rounded text-gray-900 outline-none focus:border-gray-900"
                          />
                          <button
                            onClick={handleSaveAppearanceSubmit}
                            className="bg-gray-900 text-white px-6 rounded font-black uppercase text-[10px] tracking-widest hover:bg-gray-800 transition-colors"
                          >
                            Salvar
                          </button>
                        </div>
                        <p className="text-[9px] text-gray-500 mt-2 uppercase font-bold">
                          Dica: Deixe em branco para exibir apenas a logo no
                          rodapé.
                        </p>
                      </div>

                      <div>
                        <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2">
                          © 2025 (Nome)
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder=""
                            value={appearanceData.copyrightName}
                            onChange={(e) =>
                              setAppearanceData({
                                ...appearanceData,
                                copyrightName: e.target.value,
                              })
                            }
                            className="flex-grow bg-white border border-gray-200 p-4 rounded text-gray-900 outline-none focus:border-gray-900"
                          />
                          <button
                            onClick={handleSaveAppearanceSubmit}
                            className="bg-gray-900 text-white px-6 rounded font-black uppercase text-[10px] tracking-widest hover:bg-gray-800 transition-colors"
                          >
                            Salvar
                          </button>
                        </div>
                        <p className="text-[9px] text-gray-500 mt-2 uppercase font-bold">
                          Este nome aparecerá após o símbolo "© 2025".
                        </p>
                      </div>

                      <div className="pt-4 border-t border-gray-100">
                        <ImageInput
                          label="QR Code do Rodapé"
                          value={appearanceData.footerQRCode}
                          onChange={(val) => setAppearanceData({ ...appearanceData, footerQRCode: val })}
                          placeholder="Upload ou URL da imagem do QR Code"
                          variant="square"
                          onShowAlert={showAlert}
                        />
                        <p className="text-[9px] text-gray-500 mt-2 uppercase font-bold">
                          Dica: Carregue uma imagem de QR Code para aparecer no rodapé.
                        </p>
                        <button
                          onClick={handleSaveAppearanceSubmit}
                          className="mt-4 w-full bg-gray-900 text-white py-3 rounded font-black uppercase text-[10px] tracking-widest hover:bg-gray-800 transition-colors"
                        >
                          Salvar Imagem do QR Code
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-12 bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
                  <div className="p-6 border-b border-gray-100 bg-white">
                    <div className="flex items-center gap-3">
                      <List className="w-5 h-5 text-gray-900" />
                      <h2 className="text-lg font-semibold text-gray-900">
                        Ícones de Rodapé Registrados
                      </h2>
                    </div>
                  </div>

                  <div className="p-6 md:p-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {footerLinks.length > 0 ? (
                      footerLinks.map((link, index) => (
                        <div
                          key={link.id}
                          className={`group bg-white border border-gray-200 rounded-xl p-5 flex flex-col gap-4 transition-all duration-300 hover:shadow-md hover:border-gray-300 ${deletingIds.includes(link.id) ? "opacity-30 scale-95" : "opacity-100 scale-100"}`}
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center group-hover:bg-blue-50 transition-colors">
                              {link.iconUrl ? (
                                <div 
                                  style={{ 
                                    maskImage: `url(${link.iconUrl})`, 
                                    WebkitMaskImage: `url(${link.iconUrl})`,
                                    maskSize: 'contain',
                                    WebkitMaskSize: 'contain',
                                    maskRepeat: 'no-repeat',
                                    WebkitMaskRepeat: 'no-repeat',
                                    backgroundColor: 'currentColor'
                                  }}
                                  className="w-6 h-6"
                                />
                                ) : (
                                  getSocialIconPreview(link.platform)
                                )}
                              </div>
                              <div className="min-w-0">
                                <h4 className="text-sm font-bold text-gray-900 truncate">{link.platform}</h4>
                                <p className="text-[10px] text-gray-500 truncate max-w-[150px]">{link.url}</p>
                              </div>
                            </div>

                            <div className="flex items-center justify-between pt-3 border-t border-gray-50">
                              <div className="flex gap-1">
                                <button
                                  onClick={() => onUpdateFooterLinkOrder(link.id, link.order - 1)}
                                  disabled={index === 0}
                                  className="p-2 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-all disabled:opacity-20"
                                  title="Subir"
                                >
                                  <ChevronUp className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => onUpdateFooterLinkOrder(link.id, link.order + 1)}
                                  disabled={index === footerLinks.length - 1}
                                  className="p-2 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-all disabled:opacity-20"
                                  title="Descer"
                                >
                                  <ChevronDown className="w-4 h-4" />
                                </button>
                              </div>

                              <div className="flex gap-2">
                                <button
                                  onClick={() => handleEditFooter(link)}
                                  className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-all"
                                  title="Editar"
                                >
                                  <Edit2 className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleDeleteFooterLink(link.id)}
                                  className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-all"
                                  title="Excluir"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))
                    ) : (
                      <div className="col-span-full py-16 text-center bg-gray-50 border-2 border-dashed border-gray-200 rounded-xl">
                        <Share2 className="w-12 h-12 text-gray-200 mx-auto mb-4" />
                        <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">
                          Nenhum ícone no rodapé.
                        </p>
                      </div>
                    )}
                  </div>
                    <div className="mt-6 flex items-center gap-2 opacity-30">
                      <Info className="w-3 h-3" />
                      <span className="text-[8px] font-black uppercase tracking-widest">
                        Segure e arraste os itens para reordenar no site
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "list" && (
              <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden animate-fade-in-up">
                {/* CABEÇALHO FIXO DO ESTOQUE */}
                <div className="sticky top-0 z-20 p-6 border-b border-gray-100 bg-white/95 backdrop-blur-md flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2">
                      <Package className="w-5 h-5 text-gray-400" />
                      <h2 className="text-lg font-semibold text-gray-900">
                        Inventário de Produtos
                      </h2>
                    </div>
                    
                    <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-lg">
                      <button
                        onClick={() => setStockSubTab("inventory")}
                        className={`px-3 py-1.5 rounded-md text-[10px] font-black uppercase tracking-widest transition-all ${stockSubTab === "inventory" ? "bg-white text-gray-900 shadow-sm" : "text-gray-400 hover:text-gray-600"}`}
                      >
                        Estoque
                      </button>
                      <button
                        onClick={() => setStockSubTab("advanced")}
                        className={`px-3 py-1.5 rounded-md text-[10px] font-black uppercase tracking-widest transition-all ${stockSubTab === "advanced" ? "bg-white text-gray-900 shadow-sm" : "text-gray-400 hover:text-gray-600"}`}
                      >
                        Opções Avançadas
                      </button>
                    </div>
                  </div>
                  
                  {stockSubTab === "inventory" && (
                    <div className="relative w-full md:w-80">
                      <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                        <Eye className="w-4 h-4" />
                      </div>
                      <input
                        type="text"
                        placeholder="Buscar por nome ou categoria..."
                        value={productSearchTerm}
                        onChange={(e) => setProductSearchTerm(e.target.value)}
                        className="w-full bg-white border border-gray-300 pl-10 pr-4 py-2.5 rounded-md text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-gray-900 shadow-sm font-medium"
                      />
                    </div>
                  )}
                </div>

                {stockSubTab === "inventory" ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-gray-50/80 border-b border-gray-100">
                          <th className="px-6 py-4 text-[11px] font-bold uppercase text-gray-500 tracking-wider font-mono">Produto</th>
                          <th className="px-6 py-4 text-[11px] font-bold uppercase text-gray-500 tracking-wider font-mono">Setor</th>
                          <th className="px-6 py-4 text-[11px] font-bold uppercase text-gray-500 tracking-wider font-mono">Qtd</th>
                          <th className="px-6 py-4 text-[11px] font-bold uppercase text-gray-500 tracking-wider font-mono">Preço</th>
                          <th className="px-6 py-4 text-[11px] font-bold uppercase text-gray-500 tracking-wider font-mono">Status</th>
                          <th className="px-6 py-4 text-[11px] font-bold uppercase text-gray-500 tracking-wider text-center font-mono">Gestão</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {products
                          .filter((p) =>
                            p.name.toLowerCase().includes(productSearchTerm.toLowerCase()) ||
                            p.category.toLowerCase().includes(productSearchTerm.toLowerCase())
                          )
                          .map((p) => {
                            const isOutOfStock = p.isOutOfStock || !p.stock || p.stock <= 0;
                            return (
                              <tr
                                key={p.id}
                                className={`hover:bg-gray-50/80 transition-colors group ${deletingIds.includes(p.id) ? "opacity-30 pointer-events-none" : ""}`}
                              >
                                <td className="px-6 py-4">
                                  <div className="flex items-center gap-3">
                                    <div className="w-14 h-14 bg-white border border-gray-100 rounded-lg p-1.5 flex items-center justify-center shrink-0 shadow-sm">
                                      {p.image ? (
                                        <img
                                          src={p.image}
                                          className="max-w-full max-h-full object-contain pointer-events-none"
                                          alt=""
                                          referrerPolicy="no-referrer"
                                        />
                                      ) : (
                                        <Package className="w-6 h-6 text-gray-200" />
                                      )}
                                    </div>
                                    <div className="flex flex-col min-w-0">
                                      <span 
                                        onClick={() => handleEditProduct(p)}
                                        className="text-sm font-semibold text-gray-900 line-clamp-1 cursor-pointer hover:text-blue-600 transition-colors"
                                      >
                                        {p.name}
                                      </span>
                                      <span className="text-[10px] text-gray-400 font-medium">#{p.id.slice(0, 8).toUpperCase()}</span>
                                    </div>
                                  </div>
                                </td>
                                <td className="px-6 py-4">
                                  <span className="text-[11px] font-bold bg-gray-100 text-gray-600 px-2 py-0.5 rounded uppercase tracking-tighter">
                                    {p.category}
                                  </span>
                                </td>
                                <td className="px-6 py-4">
                                  <div className="flex flex-col">
                                    <span className={`text-sm font-bold ${isOutOfStock ? "text-red-500" : "text-gray-900"}`}>
                                      {p.stock ?? 0}
                                    </span>
                                    <span className="text-[10px] text-gray-400 uppercase">UNIDADES</span>
                                  </div>
                                </td>
                                <td className="px-6 py-4">
                                  <div className="flex flex-col">
                                    <span className="text-sm font-bold text-gray-900">
                                      {p.price.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                                    </span>
                                    {p.oldPrice && (
                                      <span className="text-[10px] text-gray-400 line-through">
                                        {p.oldPrice.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                                      </span>
                                    )}
                                  </div>
                                </td>
                                <td className="px-6 py-4">
                                  <button
                                    onClick={() => onUpdateProduct(p.id, { isOutOfStock: !isOutOfStock })}
                                    className={`px-3 py-1 text-[10px] font-bold uppercase rounded-full border ${isOutOfStock ? "border-red-100 bg-red-50 text-red-500" : "border-emerald-100 bg-emerald-50 text-emerald-600"}`}
                                  >
                                    {isOutOfStock ? "Esgotado" : "Venda Ativa"}
                                  </button>
                                </td>
                                <td className="px-6 py-4">
                                  <div className="flex items-center justify-center gap-1.5">
                                    <button
                                      onClick={() => onUpdateProduct(p.id, { isFlashOffer: !p.isFlashOffer })}
                                      className={`p-2 rounded-md transition-all ${p.isFlashOffer ? "text-amber-500 bg-amber-50" : "text-gray-300 hover:text-amber-500 hover:bg-amber-50"}`}
                                      title="Oferta Relâmpago"
                                    >
                                      <Zap className={`w-4 h-4 ${p.isFlashOffer ? "fill-current" : ""}`} />
                                    </button>
                                    <button
                                      onClick={() => handleDuplicateProduct(p)}
                                      className="p-2 text-gray-400 hover:text-blue-500 hover:bg-blue-50 rounded-md transition-all"
                                      title="Duplicar"
                                    >
                                      <Copy className="w-4 h-4" />
                                    </button>
                                    <button
                                      onClick={() => handleEditProduct(p)}
                                      className="p-2 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-all"
                                      title="Editar"
                                    >
                                      <Edit2 className="w-4 h-4" />
                                    </button>
                                    <button
                                      onClick={() => handleDeleteProduct(p.id)}
                                      className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-all"
                                      title="Excluir"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                    {products.length === 0 && (
                      <div className="py-20 text-center flex flex-col items-center">
                        <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                          <Package className="w-8 h-8 text-gray-200" />
                        </div>
                        <p className="text-gray-900 font-semibold mb-1">Nenhum produto encontrado</p>
                        <p className="text-gray-400 text-sm">Adicione novos itens para gerenciar seu estoque.</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-8 max-w-2xl animate-fade-in">
                    <div className="space-y-8">
                      <div className="bg-gray-50 border border-gray-200 rounded-xl p-6">
                        <h3 className="text-xs font-black uppercase tracking-widest text-gray-900 mb-6 flex items-center gap-2">
                          <Star className="w-4 h-4" /> Configurações de Destaque
                        </h3>
                        
                        <div className="space-y-6">
                          <div className="flex items-center justify-between p-4 bg-white border border-gray-100 rounded-xl hover:border-gray-200 transition-all">
                            <div>
                              <p className="text-[11px] font-black uppercase text-gray-900 tracking-tight">Status da Sessão "Nosso Estoque"</p>
                              <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mt-1">Exibir ou ocultar a grade principal de produtos na página inicial</p>
                            </div>
                            <button 
                              onClick={() => {
                                const cat = categories.find(c => c.name === 'Produtos em Destaque');
                                if (cat) {
                                  const newValue = !cat.showAsHomeSection;
                                  onUpdateCategory(cat.id, { showAsHomeSection: newValue });
                                  showAlert(`Seção 'Nosso Estoque' ${newValue ? 'Ativada' : 'Bloqueada'} na Home!`, "info");
                                } else {
                                  // Auto-create category if missing
                                  onAddCategory('Produtos em Destaque', '', '', '', true);
                                  showAlert("Seção configurada e Ativada com sucesso!", "success");
                                }
                              }}
                              className={`w-12 h-6 rounded-full transition-all relative ${categories.find(c => c.name === 'Produtos em Destaque')?.showAsHomeSection ? 'bg-black shadow-[0_0_10px_rgba(0,0,0,0.1)]' : 'bg-gray-200'}`}
                            >
                              <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all shadow-sm ${categories.find(c => c.name === 'Produtos em Destaque')?.showAsHomeSection ? 'left-7' : 'left-1'}`} />
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="bg-red-50/50 border border-red-100 rounded-xl p-6">
                        <h3 className="text-xs font-black uppercase tracking-widest text-red-600 mb-6 flex items-center gap-2">
                          <AlertCircle className="w-4 h-4" /> Zona de Perigo
                        </h3>
                        <div className="flex flex-col gap-4">
                          <div className="p-4 bg-white border border-red-100 rounded-xl">
                            <p className="text-[11px] font-black uppercase text-red-600 tracking-tight">Esvaziar Todo o Inventário</p>
                            <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mt-1 mb-4">Esta ação é irreversível e excluirá todos os produtos permanentemente.</p>
                            {onDeleteAllProducts && (
                              <button
                                onClick={() => {
                                  if (confirm("TEM CERTEZA? Isso excluirá TODOS os produtos do estoque permanentemente.")) {
                                    onDeleteAllProducts();
                                    setStockSubTab("inventory");
                                  }
                                }}
                                className="w-full py-3 bg-red-500 hover:bg-red-600 text-white rounded-lg text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 shadow-lg shadow-red-200"
                              >
                                <Trash2 className="w-4 h-4" /> Confirmar Exclusão Total
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === "promotions" && (
              <div className="bg-gray-50 border border-gray-200 rounded-xl p-8 animate-fade-in-up max-w-2xl">
                <div className="flex justify-between items-center mb-8">
                  <h2 className="text-xl font-black uppercase text-gray-900 flex items-center gap-2">
                    <Timer className="w-5 h-5 text-yellow-600" /> Ciclo de
                    Ofertas Relâmpago
                  </h2>
                  <button
                    onClick={() => handleTogglePromotion(!isFlashOfferActive)}
                    className={`px-6 py-2 rounded font-black uppercase text-[10px] tracking-widest transition-colors border ${isFlashOfferActive ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/30 hover:bg-emerald-500/20" : "bg-red-500/10 text-red-600 border-red-500/30 hover:bg-red-500/20"}`}
                  >
                    {isFlashOfferActive
                      ? "Sessão Ativada"
                      : "Sessão Desativada"}
                  </button>
                </div>
                <div className="space-y-6">
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2">
                      Horas de Duração
                    </label>
                    <div className="flex gap-4">
                      <input
                        type="number"
                        value={promoHours}
                        onChange={(e) => setPromoHours(e.target.value)}
                        className="flex-grow bg-white border border-gray-200 p-4 rounded text-gray-900"
                      />
                      <button
                        onClick={() =>
                          handleUpdatePromotionTimer(
                            parseInt(promoHours),
                            isFlashOfferActive,
                          )
                        }
                        className="bg-gray-900 text-white px-8 rounded font-black uppercase text-xs hover:bg-zinc-300 transition-colors"
                      >
                        Resetar Cronômetro
                      </button>
                    </div>
                  </div>
                  <div className="p-6 bg-white/50 rounded border border-gray-200">
                    <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">
                      Status do Cronômetro:
                    </p>
                    <p
                      className={`text-2xl font-black mt-2 ${promotionEndTime && promotionEndTime > Date.now() ? "text-emerald-600" : "text-red-500"}`}
                    >
                      {promotionEndTime && promotionEndTime > Date.now()
                        ? "TEMPO CORRENDO"
                        : "TEMPO ESGOTADO"}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "orders" && (
              <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden animate-fade-in-up">
                <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-[#fff159]/10 rounded-full flex items-center justify-center">
                      <Package className="w-5 h-5 text-gray-900" />
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-gray-900 leading-none">
                        Central de Logística
                      </h2>
                      <p className="text-[10px] text-gray-400 font-medium uppercase tracking-tight mt-1">
                        Gerencie e rastreie seus pedidos ativos
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-gray-400 uppercase">Total:</span>
                    <span className="bg-gray-100 px-2 py-1 rounded text-[10px] font-bold text-gray-700">
                      {orders.filter((o) => !o.archivedByTerminal).length} Pedidos
                    </span>
                  </div>
                </div>
                
                <div className="divide-y divide-gray-100">
                  {orders
                    .filter((o) => !o.archivedByTerminal)
                    .map((o) => (
                      <div key={o.id} className="bg-white">
                        <div
                          onClick={() =>
                            setExpandedOrderId(
                              expandedOrderId === o.id ? null : o.id,
                            )
                          }
                          className="flex flex-wrap items-center justify-between px-6 py-5 cursor-pointer hover:bg-gray-50 transition-colors gap-4"
                        >
                          <div className="flex items-center gap-4">
                            <div className="flex items-center gap-3">
                              {expandedOrderId === o.id ? (
                                <ChevronUp className="w-4 h-4 text-[#3483fa]" />
                              ) : (
                                <ChevronDown className="w-4 h-4 text-gray-400" />
                              )}
                              <div className="flex flex-col">
                                <span className="text-[11px] font-bold text-[#3483fa] hover:underline">
                                  #{o.id.slice(0, 8).toUpperCase()}
                                </span>
                                <span className="text-xs font-bold text-gray-900">
                                  {o.customerName || "Visitante"}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-6">
                            <div className="flex flex-col items-end">
                              <span className="text-sm font-bold text-gray-900">
                                {o.total.toLocaleString("pt-BR", {
                                  style: "currency",
                                  currency: "BRL",
                                })}
                              </span>
                              <span className="text-[10px] text-gray-400 font-medium">{o.date}</span>
                            </div>

                            <div className="flex items-center gap-3">
                              <div
                                className={`px-3 py-1 rounded-full text-[10px] font-bold flex items-center gap-1.5 ${
                                  o.status === "Pendente"
                                    ? "bg-orange-50 text-orange-600 border border-orange-100"
                                    : o.status === "Em Rota"
                                      ? "bg-blue-50 text-[#3483fa] border border-blue-100"
                                      : o.status === "Finalizado"
                                        ? "bg-green-50 text-green-600 border border-green-100"
                                        : "bg-red-50 text-red-600 border border-red-100"
                                }`}
                              >
                                <span className={`w-1.5 h-1.5 rounded-full ${
                                  o.status === "Pendente" ? "bg-orange-500" : 
                                  o.status === "Em Rota" ? "bg-blue-500" : 
                                  o.status === "Finalizado" ? "bg-green-500" : "bg-red-500"
                                }`}></span>
                                {o.status}
                              </div>

                              <div className="flex items-center gap-1">
                                <select
                                  onClick={(e) => e.stopPropagation()}
                                  value={o.status}
                                  onChange={(e) =>
                                    handleUpdateOrderStatus(
                                      o.id,
                                      e.target.value as Order["status"],
                                    )
                                  }
                                  className="bg-white border border-gray-200 text-[10px] font-bold px-2 py-1 rounded-lg text-gray-700 focus:outline-none focus:border-[#3483fa]"
                                >
                                  <option value="Pendente">Pendente</option>
                                  <option value="Em Rota">Em Rota</option>
                                  <option value="Finalizado">Finalizado</option>
                                  <option value="Anulado">Anulado</option>
                                </select>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handlePrintOrder(o);
                                  }}
                                  className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-[#3483fa] hover:bg-blue-50 rounded-full transition-all"
                                  title="Imprimir"
                                >
                                  <Printer className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleArchiveOrder(o.id);
                                  }}
                                  className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-all"
                                  title="Arquivar"
                                >
                                  <Archive className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>

                        {expandedOrderId === o.id && (
                          <div className="px-8 pb-8 pt-2 bg-gray-50/50 border-t border-gray-100 animate-fade-in-up">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                              <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm relative overflow-hidden group">
                                <MapPin className="absolute -right-4 -bottom-4 w-24 h-24 text-gray-50 group-hover:text-blue-50/50 transition-colors" />
                                <h4 className="text-[11px] font-bold text-gray-900 border-b border-gray-100 pb-2 mb-3 flex items-center gap-2">
                                  Endereço de Entrega
                                </h4>
                                <div className="text-[11px] font-medium text-gray-600 space-y-1.5 relative z-10">
                                  <p className="text-gray-900 font-bold">{o.customerName}</p>
                                  <p>{o.address?.logradouro}, {o.address?.numero}</p>
                                  <p>{o.address?.bairro}</p>
                                  <p>{o.address?.localidade} - {o.address?.uf}</p>
                                  <p className="text-[#3483fa] font-bold">CEP: {o.address?.cep}</p>
                                  {o.address?.complemento && (
                                    <p className="bg-blue-50 text-[#3483fa] px-2 py-1 rounded inline-block">Ref: {o.address?.complemento}</p>
                                  )}
                                </div>
                              </div>

                              <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm group">
                                <h4 className="text-[11px] font-bold text-gray-900 border-b border-gray-100 pb-2 mb-3">
                                  Contato e Documentação
                                </h4>
                                <div className="text-[11px] font-medium text-gray-600 space-y-3 relative z-10">
                                  <div className="flex items-center gap-3">
                                    <div className="w-7 h-7 bg-gray-100 rounded-full flex items-center justify-center">
                                      <Phone className="w-3.5 h-3.5" />
                                    </div>
                                    <div>
                                      <span className="text-[9px] text-gray-400 font-bold block uppercase tracking-tighter">WhatsApp</span>
                                      <span className="text-gray-900 font-bold">{o.customerPhone || "---"}</span>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-3">
                                    <div className="w-7 h-7 bg-gray-100 rounded-full flex items-center justify-center">
                                      <MessagesSquare className="w-3.5 h-3.5" />
                                    </div>
                                    <div>
                                      <span className="text-[9px] text-gray-400 font-bold block uppercase tracking-tighter">E-mail</span>
                                      <span className="text-gray-900 font-bold">{o.customerEmail || "---"}</span>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-3">
                                    <div className="w-7 h-7 bg-gray-100 rounded-full flex items-center justify-center">
                                      <ShieldCheck className="w-3.5 h-3.5" />
                                    </div>
                                    <div>
                                      <span className="text-[9px] text-gray-400 font-bold block uppercase tracking-tighter">Documento CPF</span>
                                      <span className="text-gray-900 font-bold">{o.customerCpf || "---"}</span>
                                    </div>
                                  </div>
                                </div>
                              </div>

                              <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                                <h4 className="text-[11px] font-bold text-gray-900 border-b border-gray-100 pb-2 mb-3">
                                  Resumo Técnico
                                </h4>
                                <div className="space-y-4">
                                  <div className="flex justify-between items-center text-[11px]">
                                    <span className="text-gray-500">Data de Registro</span>
                                    <span className="text-gray-900 font-medium">{o.date}</span>
                                  </div>
                                  <div className="flex justify-between items-center text-[11px]">
                                    <span className="text-gray-500">Quantidade Total</span>
                                    <span className="text-gray-900 font-medium">{o.items.reduce((acc, i) => acc + i.quantity, 0)} unidades</span>
                                  </div>
                                  <div className="flex justify-between items-center text-[11px]">
                                    <span className="text-gray-500 font-bold italic">Valor Total</span>
                                    <span className="text-lg font-bold text-emerald-600">
                                      {o.total.toLocaleString("pt-BR", {
                                        style: "currency",
                                        currency: "BRL",
                                      })}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>

                            <div className="space-y-4">
                              <div className="flex items-center justify-between pb-2 border-b border-gray-200">
                                <h4 className="text-xs font-bold text-gray-900 flex items-center gap-2">
                                  <ShoppingBag className="w-4 h-4 text-[#3483fa]" />
                                  Produtos do Pedido ({o.items.length})
                                </h4>
                                <span className="text-[10px] font-bold text-gray-400 uppercase">Rastreio Interno</span>
                              </div>
                              
                              <div className="grid grid-cols-1 gap-3">
                                {o.items.map((item, idx) => (
                                  <div
                                    key={idx}
                                    className="bg-white border border-gray-100 p-4 rounded-xl flex flex-col md:flex-row gap-6 md:items-center hover:border-blue-100 transition-colors shadow-sm"
                                  >
                                    <div className="flex items-center gap-4 flex-grow">
                                      <div className="w-14 h-14 bg-gray-50 rounded-lg flex items-center justify-center p-1 border border-gray-100 shrink-0">
                                        {(item.selectedImage || item.image) && (
                                          <img
                                            src={item.selectedImage || item.image}
                                            className="w-full h-full object-contain mix-blend-multiply"
                                          />
                                        )}
                                      </div>
                                      <div>
                                        <h5 className="text-[11px] font-bold text-gray-900 leading-tight mb-1">
                                          {item.name}
                                        </h5>
                                        <div className="flex items-center gap-3">
                                          <span className="bg-gray-100 text-gray-600 text-[9px] font-bold px-1.5 py-0.5 rounded">Qtd: {item.quantity}</span>
                                          <span className="text-xs font-bold text-[#fd384f]">
                                            {item.price.toLocaleString("pt-BR", {
                                              style: "currency",
                                              currency: "BRL",
                                            })}
                                          </span>
                                        </div>
                                      </div>
                                    </div>

                                    <div className="grid grid-cols-2 md:flex items-center gap-4 md:gap-8 pt-4 md:pt-0 border-t md:border-t-0 border-gray-50">
                                      <div className="flex flex-col">
                                        <span className="text-[9px] font-bold text-gray-400 uppercase tracking-tighter">Variante Selecionada</span>
                                        <span className="text-[10px] font-bold text-gray-900">{item.selectedSize || "N/A"}</span>
                                      </div>
                                      
                                      <div className="flex items-center gap-3 bg-gray-50 px-4 py-2 rounded-lg border border-gray-100">
                                        <div className="flex flex-col">
                                          <span className="text-[8px] font-bold text-gray-400 uppercase">Fonte de Compra</span>
                                          <div className="flex items-center gap-2">
                                            {item.productLink ? (
                                              <a
                                                href={item.productLink}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-[10px] font-bold text-[#3483fa] hover:underline flex items-center gap-1"
                                              >
                                                Ver no Fornecedor <ExternalLink className="w-2.5 h-2.5" />
                                              </a>
                                            ) : (
                                              <span className="text-[10px] font-bold text-gray-400 italic">Sem link registrado</span>
                                            )}
                                          </div>
                                        </div>
                                      </div>

                                      <div className="flex flex-col">
                                        <span className="text-[8px] font-bold text-gray-400 uppercase">Contato Logístico</span>
                                        <div className="flex items-center gap-2 text-[10px] font-bold text-gray-700">
                                           {item.supplierContact || "Não informado"}
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  {orders.filter((o) => !o.archivedByTerminal).length === 0 && (
                    <div className="py-24 text-center bg-gray-50/50">
                      <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 border border-gray-100 shadow-sm">
                        <Archive className="w-6 h-6 text-gray-300" />
                      </div>
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                        Nenhum pedido para processar.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

export default Terminal;
