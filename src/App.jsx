import React, { useState, useEffect, useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { supabase } from "./lib/supabase";
import {
  PRODUCTS as DEFAULT_PRODUCTS,
  CATEGORIES as DEFAULT_CATEGORIES,
  STORE_CONFIG as DEFAULT_STORE_CONFIG,
} from "./data/storeData";
import {
  ShoppingBag,
  Search,
  Sparkles,
  ShieldCheck,
  Truck,
  CheckCircle2,
  X,
  Plus,
  Minus,
  Trash2,
  MessageCircle,
  Tag,
  SlidersHorizontal,
  Heart,
  ExternalLink,
  Flame,
} from "lucide-react";

const CART_STORAGE_KEY = "rawnaq_cart";

function Instagram({ size = 18, className = "" }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

const DEFAULT_DELIVERY_ZONES = [
  { id: "idlib", name: "إدلب وريفها", fee: 2 },
  { id: "aleppo", name: "حلب", fee: 3 },
  { id: "damascus", name: "دمشق وريفها", fee: 3.5 },
  { id: "hama", name: "حماة", fee: 3 },
  { id: "homs", name: "حمص", fee: 3 },
  { id: "latakia", name: "اللاذقية وطرطوس", fee: 4 },
];

const DEFAULT_PROMO_CODES = {
  RAWNAQ10: { code: "RAWNAQ10", discountPercent: 10, label: "خصم 10% على أول طلب" },
};

const SKIN_TYPES = ["الكل", "دهنية", "جافة", "مختلطة", "حساسة"];

function loadInitialCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function getShadeStock(shade) {
  if (!shade) return 10;
  return shade.stock !== undefined && shade.stock !== null ? Number(shade.stock) : 5;
}

function getProductTotalStock(product) {
  if (!product || product.inStock === false) return 0;
  if (Array.isArray(product.shades) && product.shades.length > 0) {
    return product.shades.reduce((sum, s) => sum + getShadeStock(s), 0);
  }
  return product.stockQuantity !== undefined && product.stockQuantity !== null
    ? Number(product.stockQuantity)
    : 10;
}

function getFirstAvailableShade(product) {
  if (!Array.isArray(product?.shades) || product.shades.length === 0) return null;
  return product.shades.find((s) => getShadeStock(s) > 0) || product.shades[0];
}

export default function App() {
  const [searchParams, setSearchParams] = useSearchParams();

const [products, setProducts] = useState([]);
const [loadingProducts, setLoadingProducts] = useState(true);
  const [categories, setCategories] = useState(
    DEFAULT_CATEGORIES.filter((c) => c.id !== "all")
  );
  const [brands, setBrands] = useState([]);
  const [storeConfig, setStoreConfig] = useState({
    brandNameAr: "رَوْنَق",
    brandNameEn: "RAWNAQ",
    tagline: "جمالكِ يستحق الأصلي دائماً",
    whatsappNumber: "963900000000",
    instagramHandle: "@rawnaq.sy",
    instagramUrl: "https://instagram.com/rawnaq.sy",
    currencySymbol: "$",
    announcement:
      "✨ منتجات أصلية 100% ومضمونة | خصم 10% على أول طلب باستخدام كود: RAWNAQ10",
    heroImage:
      "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=1400&q=85",
    freeShippingThreshold: 35,
    deliveryZones: DEFAULT_DELIVERY_ZONES,
    promoCodes: DEFAULT_PROMO_CODES,
    ...(DEFAULT_STORE_CONFIG || {}),
  });

  // الفلاتر والبحث
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedBrand, setSelectedBrand] = useState("all");
  const [selectedSkinType, setSelectedSkinType] = useState("الكل");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("featured");

  // نافذة المعاينة السريعة
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedShade, setSelectedShade] = useState(null);
  const [modalImage, setModalImage] = useState("");

  // السلة والطلب
  const [cart, setCart] = useState(loadInitialCart);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [promoError, setPromoError] = useState("");
  const [toast, setToast] = useState(null);

  const [customer, setCustomer] = useState({
    fullName: "",
    phone: "",
    zoneId: "idlib",
    address: "",
    notes: "",
  });

  useEffect(() => {
    if (searchParams.get("cart") === "open") {
      setCart(loadInitialCart());
      setIsCartOpen(true);
      searchParams.delete("cart");
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    async function loadStoreData() {
      try {
        const [prodRes, catRes, brandRes, setRes] = await Promise.all([
          supabase.from("products").select("*").order("sales_rank", { ascending: true }),
          supabase
            .from("categories")
            .select("*")
            .eq("is_active", true)
            .order("sort_order", { ascending: true }),
          supabase
            .from("brands")
            .select("*")
            .eq("is_active", true)
            .order("sort_order", { ascending: true }),
          supabase.from("store_settings").select("*").eq("id", 1).maybeSingle(),
        ]);

        if (!prodRes.error && prodRes.data ) {
          setProducts(
            prodRes.data.map((p) => ({
              ...p,
              englishSubtitle: p.english_subtitle || "",
              extraCategories: p.extra_categories || [],
              originalPrice: p.original_price,
              isBestSeller: !!p.is_best_seller,
              isBundle: !!p.is_bundle,
              inStock: p.in_stock !== false,
              stockQuantity:
                p.stock_quantity !== undefined && p.stock_quantity !== null
                  ? Number(p.stock_quantity)
                  : 10,
              salesRank: p.sales_rank || 100,
              gallery: Array.isArray(p.gallery) ? p.gallery : [],
              skinTypes: p.skin_types || [],
              shades: p.shades || [],
              bundleItems: p.bundle_items || [],
              keyBenefit: p.key_benefit || "",
              suitableFor: p.suitable_for || "",
              howToUse: p.how_to_use || "",
              authenticityNote: p.authenticity_note || "",
            }))
          );
        }

        if (!catRes.error && catRes.data && catRes.data.length > 0) {
          setCategories(catRes.data);
        }

        if (!brandRes.error && brandRes.data && brandRes.data.length > 0) {
          setBrands(brandRes.data);
        }

        if (!setRes.error && setRes.data) {
          const dbSettings = setRes.data;
          setStoreConfig((prev) => ({
            ...prev,
            brandNameAr: dbSettings.brand_name_ar || prev.brandNameAr,
            brandNameEn: dbSettings.brand_name_en || prev.brandNameEn,
            tagline: dbSettings.tagline || prev.tagline,
            whatsappNumber: dbSettings.whatsapp_number || prev.whatsappNumber,
            instagramHandle: dbSettings.instagram_handle || prev.instagramHandle,
            instagramUrl: dbSettings.instagram_url || prev.instagramUrl,
            currencySymbol: dbSettings.currency_symbol || prev.currencySymbol,
            announcement: dbSettings.announcement || prev.announcement,
            heroImage: dbSettings.hero_image || prev.heroImage,
            freeShippingThreshold:
              dbSettings.free_shipping_threshold !== undefined &&
              dbSettings.free_shipping_threshold !== null
                ? Number(dbSettings.free_shipping_threshold)
                : prev.freeShippingThreshold,
            deliveryZones:
              Array.isArray(dbSettings.delivery_zones) && dbSettings.delivery_zones.length > 0
                ? dbSettings.delivery_zones
                : prev.deliveryZones,
            promoCodes:
              dbSettings.promo_codes && Object.keys(dbSettings.promo_codes).length > 0
                ? dbSettings.promo_codes
                : prev.promoCodes,
          }));
        }
      } catch (err) {
  console.error("Error loading Supabase data:", err);
} finally {
  setLoadingProducts(false);
}

    }

    loadStoreData();
  }, []);

  const showToast = (text) => {
    setToast(text);
    setTimeout(() => setToast(null), 2600);
  };

  const displayBrands = useMemo(() => {
    if (brands.length > 0) return brands;
    const uniqueNames = Array.from(new Set(products.map((p) => p.brand).filter(Boolean)));
    return uniqueNames.map((name) => ({ id: name, name, logo: "" }));
  }, [brands, products]);

  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        const matchesCategory =
          selectedCategory === "all" ||
          p.category === selectedCategory ||
          (p.extraCategories || []).includes(selectedCategory);

        const matchesBrand =
          selectedBrand === "all" ||
          (p.brand || "").toLowerCase() === selectedBrand.toLowerCase();

        const matchesSkin =
          selectedSkinType === "الكل" ||
          (p.skinTypes || []).includes(selectedSkinType);

        const q = searchQuery.trim().toLowerCase();
        const matchesSearch =
          !q ||
          (p.name || "").toLowerCase().includes(q) ||
          (p.englishSubtitle || "").toLowerCase().includes(q) ||
          (p.brand || "").toLowerCase().includes(q);

        return matchesCategory && matchesBrand && matchesSkin && matchesSearch;
      })
      .sort((a, b) => {
        if (sortBy === "price-asc") return Number(a.price) - Number(b.price);
        if (sortBy === "price-desc") return Number(b.price) - Number(a.price);
        return (a.salesRank || 100) - (b.salesRank || 100);
      });
  }, [products, selectedCategory, selectedBrand, selectedSkinType, searchQuery, sortBy]);

  // اقتراحات "أكملي روتينكِ" داخل السلة
  const upsellProducts = useMemo(() => {
    const cartIds = new Set(cart.map((item) => item.id));
    return products
      .filter((p) => !cartIds.has(p.id) && getProductTotalStock(p) > 0)
      .slice(0, 3);
  }, [products, cart]);

  const openQuickView = (product) => {
    setSelectedProduct(product);
    setSelectedShade(getFirstAvailableShade(product));
    setModalImage(product.image || product.gallery?.[0] || "");
  };

  const getAvailableStockForSelection = (product, shade) => {
    if (!product || product.inStock === false) return 0;
    if (Array.isArray(product.shades) && product.shades.length > 0) {
      return getShadeStock(shade || getFirstAvailableShade(product));
    }
    return getProductTotalStock(product);
  };

  const addToCart = (product, shade = null) => {
    const chosenShade = shade || getFirstAvailableShade(product);
    const maxStock = getAvailableStockForSelection(product, chosenShade);
    if (maxStock <= 0) {
      showToast("عذراً، هذه القطعة غير متوفرة حالياً");
      return;
    }

    const key = `${product.id}-${chosenShade ? chosenShade.name : "default"}`;
    const existing = cart.find((item) => item.key === key);
    if (existing && existing.quantity >= maxStock) {
      showToast(`الكمية المتوفرة حالياً هي ${maxStock} قطعة فقط`);
      return;
    }

    setCart((prev) => {
      const found = prev.find((item) => item.key === key);
      if (found) {
        return prev.map((item) =>
          item.key === key
            ? { ...item, quantity: Math.min(maxStock, item.quantity + 1), maxStock }
            : item
        );
      }
      return [
        ...prev,
        {
          key,
          id: product.id,
          name: product.name,
          brand: product.brand,
          price: Number(product.price),
          image: product.image,
          shade: chosenShade,
          quantity: 1,
          maxStock,
        },
      ];
    });

    showToast(`تمت إضافة "${product.name}" إلى السلة ✨`);
  };

  const updateQuantity = (key, delta) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.key !== key) return item;
          const nextQty = item.quantity + delta;
          if (delta > 0 && item.maxStock && nextQty > item.maxStock) {
            showToast(`أقصى كمية متوفرة هي ${item.maxStock} قطعة`);
            return item;
          }
          return { ...item, quantity: nextQty };
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (key) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const handleNotifyWhenAvailable = (product, shade = null) => {
    const cleanPhone = String(storeConfig.whatsappNumber || "").replace(/\D/g, "");
    const text = `مرحباً ${storeConfig.brandNameAr} ✨، أرغب بإبلاغي فور توفر منتج: ${product.name}${
      shade ? ` (الدرجة: ${shade.name})` : ""
    }`;
    window.open(
      `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  // حسابات السلة والتوصيل المجاني
  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const discountAmount = appliedPromo
    ? (subtotal * (appliedPromo.discountPercent || 0)) / 100
    : 0;
  const netSubtotal = Math.max(0, subtotal - discountAmount);

  const freeShippingThreshold = Number(storeConfig.freeShippingThreshold || 0);
  const qualifiesForFreeShipping =
    freeShippingThreshold > 0 && netSubtotal >= freeShippingThreshold;
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - netSubtotal);
  const freeShippingProgress =
    freeShippingThreshold > 0
      ? Math.min(100, Math.round((netSubtotal / freeShippingThreshold) * 100))
      : 0;

  const deliveryZones = storeConfig.deliveryZones || DEFAULT_DELIVERY_ZONES;
  const selectedZone =
    deliveryZones.find((z) => z.id === customer.zoneId) || deliveryZones[0];
  const baseZoneFee = Number(selectedZone?.fee || 0);
  const deliveryFee = cart.length > 0 ? (qualifiesForFreeShipping ? 0 : baseZoneFee) : 0;
  const grandTotal = Math.max(0, netSubtotal + deliveryFee);

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    const promoMap = storeConfig.promoCodes || DEFAULT_PROMO_CODES;
    if (promoMap[code]) {
      setAppliedPromo(promoMap[code]);
      setPromoError("");
      showToast(`تم تفعيل كود الخصم ${code} 🎉`);
    } else {
      setAppliedPromo(null);
      setPromoError("كود الخصم غير صالح أو منتهي الصلاحية.");
    }
  };

  const handleWhatsAppCheckout = async (e) => {
    e.preventDefault();
    if (cart.length === 0) return;

    if (!customer.fullName.trim() || !customer.phone.trim() || !customer.address.trim()) {
      showToast("يرجى تعبئة الاسم ورقم الهاتف والعنوان");
      return;
    }

    try {
      await supabase.from("orders").insert({
        customer_name: customer.fullName.trim(),
        customer_phone: customer.phone.trim(),
        delivery_zone: selectedZone?.name || "",
        delivery_fee: deliveryFee,
        address: customer.address.trim(),
        notes: customer.notes.trim(),
        items: cart,
        subtotal,
        discount_amount: discountAmount,
        promo_code: appliedPromo ? appliedPromo.code : "",
        total: grandTotal,
      });
    } catch (err) {
      console.error("Order save error:", err);
    }

    const itemsText = cart
      .map(
        (item, idx) =>
          `${idx + 1}. ${item.name}${item.shade ? ` (الدرجة: ${item.shade.name})` : ""} × ${
            item.quantity
          } = ${storeConfig.currencySymbol}${(item.price * item.quantity).toFixed(2)}`
      )
      .join("\n");

    const message = [
      `مرحباً ${storeConfig.brandNameAr} ✨، أرغب بتأكيد هذا الطلب:`,
      "",
      `👤 الاسم: ${customer.fullName}`,
      `📱 الهاتف: ${customer.phone}`,
      `📍 المحافظة: ${selectedZone?.name || ""}`,
      `🏠 العنوان: ${customer.address}`,
      customer.notes ? `📝 ملاحظات: ${customer.notes}` : null,
      "",
      "🛍️ المنتجات:",
      itemsText,
      "",
      `المجموع الفرعي: ${storeConfig.currencySymbol}${subtotal.toFixed(2)}`,
      discountAmount > 0
        ? `الخصم (${appliedPromo.code}): -${storeConfig.currencySymbol}${discountAmount.toFixed(2)}`
        : null,
      qualifiesForFreeShipping
        ? `أجور التوصيل: مجاني 🎉`
        : `أجور التوصيل: ${storeConfig.currencySymbol}${deliveryFee.toFixed(2)}`,
      `💰 الإجمالي النهائي (الدفع عند الاستلام): ${storeConfig.currencySymbol}${grandTotal.toFixed(
        2
      )}`,
    ]
      .filter(Boolean)
      .join("\n");

    const cleanPhone = String(storeConfig.whatsappNumber || "").replace(/\D/g, "");
    window.open(
      `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer"
    );

    setCart([]);
    setIsCartOpen(false);
    showToast("تم تسجيل طلبك وتحويلك إلى واتساب بنجاح ✅");
  };

  const modalGallery = selectedProduct
    ? Array.from(
        new Set([selectedProduct.image, ...(selectedProduct.gallery || [])].filter(Boolean))
      )
    : [];
  const modalSelectedStock = selectedProduct
    ? getAvailableStockForSelection(selectedProduct, selectedShade)
    : 0;

  return (
    <div dir="rtl" className="min-h-screen bg-[#FAF7F2] text-[#3A2D28] font-sans">
      {/* الشريط الإعلاني العلوي */}
      <div className="bg-[#3A2D28] text-[#FAF7F2] text-xs sm:text-sm py-2.5 px-4 text-center font-medium">
        {storeConfig.announcement}
      </div>

      {/* الهيدر */}
      <header className="sticky top-0 z-30 bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#E8DFD3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex flex-col">
            <span className="text-2xl font-extrabold tracking-tight text-[#3A2D28]">
              {storeConfig.brandNameAr}
            </span>
            <span className="text-[10px] tracking-[0.25em] text-[#B8925A] font-semibold uppercase">
              {storeConfig.brandNameEn} BEAUTY
            </span>
          </div>

          <div className="hidden md:flex items-center flex-1 max-w-md bg-white border border-[#E5DACB] rounded-full px-4 py-2">
            <Search size={18} className="text-[#9C8D84] ml-2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحثي عن منتج، ماركة (SHEGLAM, CeraVe...)"
              className="w-full bg-transparent text-sm focus:outline-none"
            />
          </div>

          <button
            onClick={() => setIsCartOpen(true)}
            className="relative flex items-center gap-2 bg-[#3A2D28] hover:bg-[#B8925A] text-white px-4 py-2.5 rounded-full text-sm font-semibold transition"
          >
            <ShoppingBag size={18} />
            <span className="hidden sm:inline">السلة</span>
            {cartCount > 0 && (
              <span className="bg-[#B8925A] text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* قسم الهيرو */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <div className="grid lg:grid-cols-2 gap-8 items-center bg-white border border-[#E8DFD3] rounded-3xl overflow-hidden shadow-sm">
          <div className="p-7 sm:p-12 space-y-5">
            <span className="inline-flex items-center gap-1.5 bg-[#F2EBE1] text-[#9E7A45] text-xs font-bold px-3.5 py-1.5 rounded-full">
              <Sparkles size={14} />
              <span>منتجات أصلية 100% بضمان Batch Code</span>
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold leading-tight text-[#3A2D28]">
              {storeConfig.tagline}
            </h1>
            <p className="text-[#7A6B63] text-sm sm:text-base leading-relaxed">
              تشكيلة مختارة بعناية من أشهر ماركات العناية بالبشرة والمكياج العالمية، مع
              توصيل سريع لجميع المحافظات والدفع عند الاستلام.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="#products"
                className="bg-[#B8925A] hover:bg-[#9E7A45] text-white px-7 py-3 rounded-full font-bold text-sm transition shadow-sm"
              >
                تسوّقي الآن
              </a>
              <a
                href={`https://wa.me/${String(storeConfig.whatsappNumber || "").replace(/\D/g, "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 bg-[#F2EBE1] hover:bg-[#E5DACB] text-[#3A2D28] px-6 py-3 rounded-full font-semibold text-sm transition"
              >
                <MessageCircle size={17} />
                <span>استشارة مجانية</span>
              </a>
            </div>
          </div>

          <div className="h-72 sm:h-96 lg:h-full bg-[#F2EBE1]">
            <img
              src={storeConfig.heroImage}
              alt={storeConfig.brandNameAr}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* شريط المزايا */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-8">
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="bg-white border border-[#E8DFD3] rounded-2xl p-4 flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#F2EBE1] text-[#B8925A] flex items-center justify-center shrink-0">
              <ShieldCheck size={22} />
            </div>
            <div>
              <h3 className="font-bold text-sm">أصلي 100% ومضمون</h3>
              <p className="text-xs text-[#7A6B63]">كل منتج قابل للتحقق عبر Batch Code</p>
            </div>
          </div>
          <div className="bg-white border border-[#E8DFD3] rounded-2xl p-4 flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#F2EBE1] text-[#B8925A] flex items-center justify-center shrink-0">
              <Truck size={22} />
            </div>
            <div>
              <h3 className="font-bold text-sm">
                {freeShippingThreshold > 0
                  ? `توصيل مجاني فوق ${storeConfig.currencySymbol}${freeShippingThreshold}`
                  : "توصيل سريع للمحافظات"}
              </h3>
              <p className="text-xs text-[#7A6B63]">الدفع نقداً عند الاستلام بكل أمان</p>
            </div>
          </div>
          <div className="bg-white border border-[#E8DFD3] rounded-2xl p-4 flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#F2EBE1] text-[#B8925A] flex items-center justify-center shrink-0">
              <Heart size={22} />
            </div>
            <div>
              <h3 className="font-bold text-sm">تغليف أنيق ومناسب للهدايا</h3>
              <p className="text-xs text-[#7A6B63]">نهتم بأدق تفاصيل طلبكِ حتى وصوله</p>
            </div>
          </div>
        </div>
      </section>

      {/* قسم المنتجات والفلاتر */}
      <main id="products" className="max-w-7xl mx-auto px-4 sm:px-6 py-4 space-y-6">
        <div className="md:hidden flex items-center bg-white border border-[#E5DACB] rounded-full px-4 py-2.5">
          <Search size={18} className="text-[#9C8D84] ml-2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحثي عن منتج أو ماركة..."
            className="w-full bg-transparent text-sm focus:outline-none"
          />
        </div>

        {/* الأقسام البصرية */}
        <div className="flex items-center gap-3 overflow-x-auto pb-2">
          <button
            onClick={() => setSelectedCategory("all")}
            className="flex flex-col items-center gap-1.5 shrink-0 group"
          >
            <div
              className={`w-16 h-16 rounded-full flex items-center justify-center border-2 transition ${
                selectedCategory === "all"
                  ? "border-[#B8925A] bg-[#3A2D28] text-white shadow-md"
                  : "border-[#E8DFD3] bg-white text-[#7A6B63] group-hover:border-[#B8925A]"
              }`}
            >
              <Sparkles size={20} />
            </div>
            <span
              className={`text-xs font-bold ${
                selectedCategory === "all" ? "text-[#3A2D28]" : "text-[#7A6B63]"
              }`}
            >
              الكل
            </span>
          </button>

          {categories.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className="flex flex-col items-center gap-1.5 shrink-0 group"
              >
                <div
                  className={`w-16 h-16 rounded-full overflow-hidden flex items-center justify-center border-2 transition ${
                    active
                      ? "border-[#B8925A] ring-2 ring-[#B8925A]/25 bg-[#F2EBE1] shadow-md"
                      : "border-[#E8DFD3] bg-white group-hover:border-[#B8925A]"
                  }`}
                >
                  {cat.image ? (
                    <img
                      src={cat.image}
                      alt={cat.label}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Sparkles
                      size={18}
                      className={active ? "text-[#B8925A]" : "text-[#9C8D84]"}
                    />
                  )}
                </div>
                <span
                  className={`text-xs font-bold max-w-20 truncate ${
                    active ? "text-[#3A2D28]" : "text-[#7A6B63]"
                  }`}
                >
                  {cat.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* شريط الماركات */}
        {displayBrands.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <button
              onClick={() => setSelectedBrand("all")}
              className={`px-4 py-1.5 rounded-full text-xs font-bold shrink-0 transition ${
                selectedBrand === "all"
                  ? "bg-[#3A2D28] text-white"
                  : "bg-white border border-[#E8DFD3] text-[#7A6B63] hover:border-[#B8925A]"
              }`}
            >
              جميع الماركات
            </button>
            {displayBrands.map((b) => {
              const active = selectedBrand.toLowerCase() === b.name.toLowerCase();
              return (
                <button
                  key={b.id}
                  onClick={() => setSelectedBrand(b.name)}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold shrink-0 transition ${
                    active
                      ? "bg-[#B8925A] text-white"
                      : "bg-white border border-[#E8DFD3] text-[#3A2D28] hover:border-[#B8925A]"
                  }`}
                >
                  {b.logo && (
                    <img
                      src={b.logo}
                      alt={b.name}
                      className="w-4 h-4 rounded-full object-contain bg-white"
                    />
                  )}
                  <span>{b.name}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* فلتر نوع البشرة والترتيب */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-[#E8DFD3] rounded-2xl p-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-[#7A6B63] flex items-center gap-1 ml-1">
              <SlidersHorizontal size={14} />
              نوع البشرة:
            </span>
            {SKIN_TYPES.map((type) => (
              <button
                key={type}
                onClick={() => setSelectedSkinType(type)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition ${
                  selectedSkinType === type
                    ? "bg-[#B8925A] text-white"
                    : "bg-[#FAF7F2] text-[#7A6B63] hover:bg-[#F2EBE1]"
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-[#FAF7F2] border border-[#E5DACB] rounded-xl px-3 py-1.5 text-xs font-semibold focus:outline-none"
          >
            <option value="featured">الأكثر تميزاً</option>
            <option value="price-asc">السعر: من الأقل للأعلى</option>
            <option value="price-desc">السعر: من الأعلى للأقل</option>
          </select>
        </div>

        {/* شبكة المنتجات */}
        {filteredProducts.length === 0 ? (
          <div className="bg-white border border-[#E8DFD3] rounded-3xl p-12 text-center space-y-3">
            <p className="text-[#7A6B63]">لا توجد منتجات مطابقة لخيارات البحث الحالية.</p>
            <button
              onClick={() => {
                setSelectedCategory("all");
                setSelectedBrand("all");
                setSelectedSkinType("الكل");
                setSearchQuery("");
              }}
              className="text-xs font-bold text-[#B8925A] hover:underline"
            >
              إعادة ضبط الفلاتر
            </button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredProducts.map((product) => {
              const totalStock = getProductTotalStock(product);
              const outOfStock = totalStock <= 0;
              const lowStock = totalStock > 0 && totalStock <= 3;

              return (
                <div
                  key={product.id}
                  className="bg-white border border-[#E8DFD3] rounded-3xl overflow-hidden flex flex-col hover:shadow-md transition group"
                >
                  <Link
                    to={`/product/${product.id}`}
                    className="relative h-60 bg-[#F2EBE1] overflow-hidden block"
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      className={`w-full h-full object-cover group-hover:scale-105 transition duration-500 ${
                        outOfStock ? "opacity-60 grayscale-[30%]" : ""
                      }`}
                    />
                    {product.badge && !outOfStock && (
                      <span className="absolute top-3 right-3 bg-[#3A2D28]/90 text-white text-[11px] font-bold px-3 py-1 rounded-full">
                        {product.badge}
                      </span>
                    )}
                    {lowStock && (
                      <span className="absolute bottom-3 right-3 bg-amber-600/95 text-white text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
                        <Flame size={11} />
                        <span>{totalStock === 1 ? "آخر قطعة!" : `بقي ${totalStock} قطع فقط`}</span>
                      </span>
                    )}
                    {outOfStock && (
                      <span className="absolute top-3 right-3 bg-red-600 text-white text-[11px] font-bold px-3 py-1 rounded-full">
                        نفذت الكمية
                      </span>
                    )}
                  </Link>

                  <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                    <div className="space-y-1">
                      <span className="text-[11px] font-bold text-[#B8925A] uppercase">
                        {product.brand}
                      </span>
                      <Link
                        to={`/product/${product.id}`}
                        className="block font-bold text-base leading-snug text-[#3A2D28] hover:text-[#B8925A] transition"
                      >
                        {product.name}
                      </Link>
                      {product.englishSubtitle && (
                        <p className="text-xs text-[#9C8D84] truncate">
                          {product.englishSubtitle}
                        </p>
                      )}

                      {product.shades && product.shades.length > 0 && (
                        <div className="flex items-center gap-1.5 pt-1.5">
                          {product.shades.slice(0, 5).map((s, i) => (
                            <span
                              key={i}
                              title={`${s.name}${getShadeStock(s) <= 0 ? " (نفذت)" : ""}`}
                              className={`w-4 h-4 rounded-full border border-[#E5DACB] ${
                                getShadeStock(s) <= 0 ? "opacity-35" : ""
                              }`}
                              style={{ backgroundColor: s.hex }}
                            />
                          ))}
                          {product.shades.length > 5 && (
                            <span className="text-[10px] text-[#7A6B63]">
                              +{product.shades.length - 5}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="pt-2 border-t border-[#F0E8DC] flex items-center justify-between gap-2">
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-extrabold text-lg text-[#3A2D28]">
                          {storeConfig.currencySymbol}
                          {Number(product.price).toFixed(2)}
                        </span>
                        {product.originalPrice && (
                          <span className="text-xs text-[#9C8D84] line-through">
                            {storeConfig.currencySymbol}
                            {Number(product.originalPrice).toFixed(2)}
                          </span>
                        )}
                      </div>

                      {outOfStock ? (
                        <button
                          onClick={() => handleNotifyWhenAvailable(product)}
                          className="px-3.5 py-2 rounded-full text-[11px] font-bold bg-[#F2EBE1] hover:bg-[#25D366] hover:text-white text-[#3A2D28] transition"
                        >
                          أخبريني عند التوفر
                        </button>
                      ) : (
                        <button
                          onClick={() =>
                            product.shades && product.shades.length > 0
                              ? openQuickView(product)
                              : addToCart(product)
                          }
                          className="px-4 py-2 rounded-full text-xs font-bold bg-[#3A2D28] hover:bg-[#B8925A] text-white transition"
                        >
                          {product.shades && product.shades.length > 0
                            ? "اختاري الدرجة"
                            : "أضيفي للسلة"}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* الفوتر */}
      <footer className="mt-16 bg-[#3A2D28] text-[#FAF7F2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="text-center sm:text-right space-y-1">
            <h2 className="text-xl font-extrabold">{storeConfig.brandNameAr}</h2>
            <p className="text-xs text-[#D6C7B2]">{storeConfig.tagline}</p>
          </div>

          <div className="flex items-center gap-3">
            <a
              href={storeConfig.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 bg-white/10 hover:bg-[#B8925A] px-4 py-2 rounded-full text-xs font-semibold transition"
            >
              <Instagram size={18} />
              <span>{storeConfig.instagramHandle}</span>
            </a>
            <a
              href={`https://wa.me/${String(storeConfig.whatsappNumber || "").replace(/\D/g, "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 bg-white/10 hover:bg-[#B8925A] px-4 py-2 rounded-full text-xs font-semibold transition"
            >
              <MessageCircle size={18} />
              <span>واتساب</span>
            </a>
          </div>
        </div>
      </footer>

      {/* نافذة المعاينة السريعة */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#FAF7F2] rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto border border-[#E8DFD3] grid md:grid-cols-2">
            <div className="p-4 flex flex-col gap-3 bg-[#F2EBE1]">
              <div className="relative h-64 md:h-80 rounded-2xl overflow-hidden bg-white">
                <img
                  src={modalImage || selectedProduct.image}
                  alt={selectedProduct.name}
                  className="w-full h-full object-cover"
                />
                <button
                  onClick={() => setSelectedProduct(null)}
                  className="absolute top-3 left-3 bg-white/90 p-2 rounded-full shadow"
                >
                  <X size={18} />
                </button>
              </div>
              {modalGallery.length > 1 && (
                <div className="flex gap-2 overflow-x-auto">
                  {modalGallery.map((img, i) => (
                    <button
                      key={i}
                      onClick={() => setModalImage(img)}
                      className={`w-14 h-14 rounded-xl overflow-hidden shrink-0 border-2 ${
                        modalImage === img ? "border-[#B8925A]" : "border-transparent opacity-70"
                      }`}
                    >
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="p-6 space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <span className="text-xs font-bold text-[#B8925A] uppercase">
                  {selectedProduct.brand}
                </span>
                <h3 className="text-xl font-extrabold">{selectedProduct.name}</h3>

                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-extrabold text-[#3A2D28]">
                    {storeConfig.currencySymbol}
                    {Number(selectedProduct.price).toFixed(2)}
                  </span>
                  {selectedProduct.originalPrice && (
                    <span className="text-sm text-[#9C8D84] line-through">
                      {storeConfig.currencySymbol}
                      {Number(selectedProduct.originalPrice).toFixed(2)}
                    </span>
                  )}
                </div>

                {selectedProduct.shades && selectedProduct.shades.length > 0 && (
                  <div className="space-y-2 pt-1">
                    <p className="text-xs font-bold">
                      الدرجة المختارة:{" "}
                      <span className="text-[#B8925A]">{selectedShade?.name}</span>
                      {modalSelectedStock > 0 && modalSelectedStock <= 3 && (
                        <span className="mr-2 text-[11px] text-amber-700">
                          (بقي {modalSelectedStock} قطع فقط)
                        </span>
                      )}
                      {modalSelectedStock <= 0 && (
                        <span className="mr-2 text-[11px] text-red-600">(نفذت الكمية)</span>
                      )}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {selectedProduct.shades.map((shade, idx) => {
                        const active = selectedShade?.name === shade.name;
                        const shadeOut = getShadeStock(shade) <= 0;
                        return (
                          <button
                            key={idx}
                            onClick={() => setSelectedShade(shade)}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs border transition ${
                              active
                                ? "border-[#3A2D28] bg-[#3A2D28] text-white"
                                : "border-[#E5DACB] bg-white"
                            } ${shadeOut ? "opacity-55 line-through" : ""}`}
                          >
                            <span
                              className="w-3.5 h-3.5 rounded-full border border-white/50"
                              style={{ backgroundColor: shade.hex }}
                            />
                            <span>{shade.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {selectedProduct.authenticityNote && (
                  <div className="flex items-start gap-2 text-xs text-emerald-800 bg-emerald-50 p-3 rounded-2xl border border-emerald-200">
                    <CheckCircle2 size={16} className="shrink-0 mt-0.5" />
                    <span>{selectedProduct.authenticityNote}</span>
                  </div>
                )}
              </div>

              <div className="space-y-2 pt-2">
                {modalSelectedStock > 0 ? (
                  <button
                    onClick={() => {
                      addToCart(selectedProduct, selectedShade);
                      setSelectedProduct(null);
                    }}
                    className="w-full bg-[#B8925A] hover:bg-[#9E7A45] text-white py-3 rounded-full font-bold text-sm transition"
                  >
                    إضافة إلى السلة
                  </button>
                ) : (
                  <button
                    onClick={() => handleNotifyWhenAvailable(selectedProduct, selectedShade)}
                    className="w-full flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1EB956] text-white py-3 rounded-full font-bold text-sm transition"
                  >
                    <MessageCircle size={16} />
                    <span>أخبريني فور توفر هذه الدرجة</span>
                  </button>
                )}
                <Link
                  to={`/product/${selectedProduct.id}`}
                  onClick={() => setSelectedProduct(null)}
                  className="w-full flex items-center justify-center gap-1.5 text-xs font-bold text-[#7A6B63] hover:text-[#3A2D28] py-2"
                >
                  <span>عرض صفحة المنتج الكاملة</span>
                  <ExternalLink size={13} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* درج السلة وإتمام الطلب */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex justify-end">
          <div className="bg-[#FAF7F2] w-full max-w-md h-full flex flex-col shadow-2xl">
            <div className="p-5 bg-white border-b border-[#E8DFD3] flex items-center justify-between">
              <h2 className="font-bold text-lg flex items-center gap-2">
                <ShoppingBag size={20} className="text-[#B8925A]" />
                <span>سلة التسوّق ({cartCount})</span>
              </h2>
              <button
                onClick={() => setIsCartOpen(false)}
                className="p-1.5 rounded-full hover:bg-[#F2EBE1]"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {cart.length === 0 ? (
                <div className="py-16 text-center text-[#7A6B63] space-y-2">
                  <ShoppingBag size={40} className="mx-auto text-[#D6C7B2]" />
                  <p className="text-sm">سلتكِ فارغة حالياً.</p>
                </div>
              ) : (
                <>
                  {/* شريط التوصيل المجاني */}
                  {freeShippingThreshold > 0 && (
                    <div className="bg-white border border-[#E8DFD3] rounded-2xl p-3.5 space-y-2">
                      <div className="flex items-center justify-between text-xs font-bold">
                        {qualifiesForFreeShipping ? (
                          <span className="text-emerald-700 flex items-center gap-1.5">
                            <Truck size={15} />
                            <span>مبروك! حصلتِ على توصيل مجاني 🎉</span>
                          </span>
                        ) : (
                          <span className="text-[#3A2D28] flex items-center gap-1.5">
                            <Truck size={15} className="text-[#B8925A]" />
                            <span>
                              أضيفي{" "}
                              <b className="text-[#B8925A]">
                                {storeConfig.currencySymbol}
                                {remainingForFreeShipping.toFixed(2)}
                              </b>{" "}
                              للحصول على توصيل مجاني
                            </span>
                          </span>
                        )}
                      </div>
                      <div className="w-full h-2 bg-[#F2EBE1] rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all duration-500 rounded-full ${
                            qualifiesForFreeShipping ? "bg-emerald-500" : "bg-[#B8925A]"
                          }`}
                          style={{ width: `${freeShippingProgress}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* قائمة منتجات السلة */}
                  <div className="space-y-3">
                    {cart.map((item) => (
                      <div
                        key={item.key}
                        className="bg-white border border-[#E8DFD3] rounded-2xl p-3 flex gap-3 items-center"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-16 h-16 rounded-xl object-cover bg-[#F2EBE1]"
                        />
                        <div className="flex-1 min-w-0">
                          <h4 className="font-bold text-xs truncate">{item.name}</h4>
                          {item.shade && (
                            <p className="text-[11px] text-[#7A6B63]">الدرجة: {item.shade.name}</p>
                          )}
                          <p className="font-bold text-sm text-[#B8925A] mt-0.5">
                            {storeConfig.currencySymbol}
                            {(item.price * item.quantity).toFixed(2)}
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => updateQuantity(item.key, -1)}
                            className="w-7 h-7 rounded-full bg-[#F2EBE1] flex items-center justify-center"
                          >
                            <Minus size={13} />
                          </button>
                          <span className="text-xs font-bold w-5 text-center">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.key, 1)}
                            className="w-7 h-7 rounded-full bg-[#F2EBE1] flex items-center justify-center"
                          >
                            <Plus size={13} />
                          </button>
                          <button
                            onClick={() => removeFromCart(item.key)}
                            className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg mr-1"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* قسم أكملي روتينكِ (Upsell) */}
                  {upsellProducts.length > 0 && (
                    <div className="bg-[#F2EBE1]/70 border border-[#E8DFD3] rounded-2xl p-3.5 space-y-2.5">
                      <h3 className="text-xs font-extrabold text-[#3A2D28] flex items-center gap-1.5">
                        <Sparkles size={14} className="text-[#B8925A]" />
                        <span>أكملي روتينكِ</span>
                      </h3>
                      <div className="space-y-2">
                        {upsellProducts.map((up) => (
                          <div
                            key={up.id}
                            className="bg-white rounded-xl p-2 flex items-center gap-2.5 border border-[#E8DFD3]"
                          >
                            <img
                              src={up.image}
                              alt={up.name}
                              className="w-11 h-11 rounded-lg object-cover bg-[#F2EBE1] shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-bold truncate">{up.name}</p>
                              <p className="text-[11px] font-bold text-[#B8925A]">
                                {storeConfig.currencySymbol}
                                {Number(up.price).toFixed(2)}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => addToCart(up)}
                              className="bg-[#3A2D28] hover:bg-[#B8925A] text-white px-3 py-1.5 rounded-full text-[11px] font-bold shrink-0 transition"
                            >
                              + إضافة
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* كود الخصم */}
                  <div className="bg-white border border-[#E8DFD3] rounded-2xl p-3.5 space-y-2">
                    <label className="text-xs font-bold flex items-center gap-1.5">
                      <Tag size={14} className="text-[#B8925A]" />
                      <span>كود الخصم</span>
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        placeholder="أدخلي الكود (مثال: RAWNAQ10)"
                        className="flex-1 bg-[#FAF7F2] border border-[#E5DACB] rounded-xl px-3 py-2 text-xs"
                      />
                      <button
                        type="button"
                        onClick={handleApplyPromo}
                        className="bg-[#3A2D28] text-white px-4 py-2 rounded-xl text-xs font-bold"
                      >
                        تطبيق
                      </button>
                    </div>
                    {promoError && <p className="text-[11px] text-red-600">{promoError}</p>}
                  </div>

                  {/* نموذج بيانات التوصيل */}
                  <form id="checkout-form" onSubmit={handleWhatsAppCheckout} className="space-y-3">
                    <h3 className="font-bold text-sm">بيانات التوصيل (الدفع عند الاستلام)</h3>
                    <input
                      type="text"
                      required
                      placeholder="الاسم الكامل *"
                      value={customer.fullName}
                      onChange={(e) => setCustomer({ ...customer, fullName: e.target.value })}
                      className="w-full bg-white border border-[#E5DACB] rounded-xl px-3.5 py-2.5 text-xs"
                    />
                    <input
                      type="tel"
                      required
                      placeholder="رقم الهاتف / الواتساب *"
                      value={customer.phone}
                      onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                      className="w-full bg-white border border-[#E5DACB] rounded-xl px-3.5 py-2.5 text-xs"
                    />
                    <select
                      value={customer.zoneId}
                      onChange={(e) => setCustomer({ ...customer, zoneId: e.target.value })}
                      className="w-full bg-white border border-[#E5DACB] rounded-xl px-3.5 py-2.5 text-xs font-semibold"
                    >
                      {deliveryZones.map((z) => (
                        <option key={z.id} value={z.id}>
                          {z.name} ({storeConfig.currencySymbol}
                          {Number(z.fee).toFixed(2)})
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      required
                      placeholder="العنوان بالتفصيل *"
                      value={customer.address}
                      onChange={(e) => setCustomer({ ...customer, address: e.target.value })}
                      className="w-full bg-white border border-[#E5DACB] rounded-xl px-3.5 py-2.5 text-xs"
                    />
                    <textarea
                      rows={2}
                      placeholder="ملاحظات إضافية (اختياري)"
                      value={customer.notes}
                      onChange={(e) => setCustomer({ ...customer, notes: e.target.value })}
                      className="w-full bg-white border border-[#E5DACB] rounded-xl px-3.5 py-2 text-xs"
                    />
                  </form>

                  {/* ملخص الفاتورة */}
                  <div className="bg-white border border-[#E8DFD3] rounded-2xl p-4 space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-[#7A6B63]">المجموع الفرعي:</span>
                      <span className="font-semibold">
                        {storeConfig.currencySymbol}
                        {subtotal.toFixed(2)}
                      </span>
                    </div>
                    {discountAmount > 0 && (
                      <div className="flex justify-between text-emerald-700">
                        <span>الخصم ({appliedPromo.code}):</span>
                        <span className="font-semibold">
                          -{storeConfig.currencySymbol}
                          {discountAmount.toFixed(2)}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-[#7A6B63]">أجور التوصيل:</span>
                      {qualifiesForFreeShipping ? (
                        <span className="font-bold text-emerald-700">مجاني 🎉</span>
                      ) : (
                        <span className="font-semibold">
                          {storeConfig.currencySymbol}
                          {deliveryFee.toFixed(2)}
                        </span>
                      )}
                    </div>
                    <div className="flex justify-between text-base font-extrabold pt-2 border-t border-[#F0E8DC]">
                      <span>الإجمالي النهائي:</span>
                      <span className="text-[#B8925A]">
                        {storeConfig.currencySymbol}
                        {grandTotal.toFixed(2)}
                      </span>
                    </div>
                  </div>
                </>
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-4 bg-white border-t border-[#E8DFD3]">
                <button
                  type="submit"
                  form="checkout-form"
                  className="w-full flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1EB956] text-white py-3.5 rounded-full font-bold text-sm transition shadow-sm"
                >
                  <MessageCircle size={18} />
                  <span>تأكيد الطلب عبر واتساب</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#3A2D28] text-white px-5 py-3 rounded-2xl shadow-lg text-xs sm:text-sm font-medium">
          {toast}
        </div>
      )}
    </div>
  );
}
