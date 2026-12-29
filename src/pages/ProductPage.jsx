import React, { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import {
  PRODUCTS as DEFAULT_PRODUCTS,
  STORE_CONFIG as DEFAULT_STORE_CONFIG,
} from "../data/storeData";
import {
  ArrowRight,
  ShoppingBag,
  ShieldCheck,
  Truck,
  CheckCircle2,
  Share2,
  MessageCircle,
  Sparkles,
  Loader2,
  Plus,
  Minus,
  Flame,
} from "lucide-react";

const CART_STORAGE_KEY = "rawnaq_cart";

function getShadeStock(shade) {
  if (!shade) return 10;
  return shade.stock !== undefined && shade.stock !== null ? Number(shade.stock) : 5;
}

function mapDbProduct(p) {
  return {
    ...p,
    englishSubtitle: p.english_subtitle ?? p.englishSubtitle ?? "",
    extraCategories: p.extra_categories ?? p.extraCategories ?? [],
    originalPrice: p.original_price ?? p.originalPrice ?? null,
    isBestSeller: !!(p.is_best_seller ?? p.isBestSeller),
    isBundle: !!(p.is_bundle ?? p.isBundle),
    inStock: p.in_stock !== undefined ? p.in_stock !== false : p.inStock !== false,
    stockQuantity:
      p.stock_quantity !== undefined && p.stock_quantity !== null
        ? Number(p.stock_quantity)
        : 10,
    salesRank: p.sales_rank ?? p.salesRank ?? 100,
    gallery: Array.isArray(p.gallery) ? p.gallery : [],
    skinTypes: Array.isArray(p.skin_types) ? p.skin_types : p.skinTypes || [],
    shades: Array.isArray(p.shades) ? p.shades : p.shades || [],
    bundleItems: Array.isArray(p.bundle_items) ? p.bundle_items : p.bundleItems || [],
    keyBenefit: p.key_benefit ?? p.keyBenefit ?? "",
    suitableFor: p.suitable_for ?? p.suitableFor ?? "",
    howToUse: p.how_to_use ?? p.howToUse ?? "",
    authenticityNote:
      p.authenticity_note ??
      p.authenticityNote ??
      "منتج أصلي 100% — مختوم ومرفق برقم Batch Code قابل للتحقق.",
  };
}

function getStoredCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export default function ProductPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [storeConfig, setStoreConfig] = useState({
    brandNameAr: "رَوْنَق",
    brandNameEn: "RAWNAQ",
    whatsappNumber: "963900000000",
    currencySymbol: "$",
    freeShippingThreshold: 35,
    ...(DEFAULT_STORE_CONFIG || {}),
  });

  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState("");
  const [selectedShade, setSelectedShade] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [cartCount, setCartCount] = useState(() =>
    getStoredCart().reduce((sum, item) => sum + (item.quantity || 1), 0)
  );
  const [toast, setToast] = useState(null);

  const showToast = (text) => {
    setToast(text);
    setTimeout(() => setToast(null), 2600);
  };

  useEffect(() => {
    window.scrollTo(0, 0);
    let mounted = true;

    async function loadProduct() {
      setLoading(true);
      try {
        const [prodRes, setRes] = await Promise.all([
          supabase.from("products").select("*").eq("id", id).maybeSingle(),
          supabase.from("store_settings").select("*").eq("id", 1).maybeSingle(),
        ]);

        if (!mounted) return;

        if (setRes.data) {
          setStoreConfig((prev) => ({
            ...prev,
            brandNameAr: setRes.data.brand_name_ar || prev.brandNameAr,
            brandNameEn: setRes.data.brand_name_en || prev.brandNameEn,
            whatsappNumber: setRes.data.whatsapp_number || prev.whatsappNumber,
            currencySymbol: setRes.data.currency_symbol || prev.currencySymbol,
            freeShippingThreshold:
              setRes.data.free_shipping_threshold !== undefined &&
              setRes.data.free_shipping_threshold !== null
                ? Number(setRes.data.free_shipping_threshold)
                : prev.freeShippingThreshold,
          }));
        }

        let found = prodRes.data ? mapDbProduct(prodRes.data) : null;
        if (!found) {
          const fallback = DEFAULT_PRODUCTS.find((p) => p.id === id);
          if (fallback) found = mapDbProduct(fallback);
        }

        if (found) {
          setProduct(found);
          setActiveImage(found.image || found.gallery?.[0] || "");
          const initialShade =
            found.shades?.length > 0
              ? found.shades.find((s) => getShadeStock(s) > 0) || found.shades[0]
              : null;
          setSelectedShade(initialShade);
          setQuantity(1);

          const { data: relData } = await supabase
            .from("products")
            .select("*")
            .eq("category", found.category)
            .neq("id", found.id)
            .limit(4);

          if (mounted) {
            if (relData && relData.length > 0) {
              setRelatedProducts(relData.map(mapDbProduct));
            } else {
              setRelatedProducts(
                DEFAULT_PRODUCTS.filter(
                  (p) => p.category === found.category && p.id !== found.id
                )
                  .slice(0, 4)
                  .map(mapDbProduct)
              );
            }
          }
        } else {
          setProduct(null);
        }
      } catch (err) {
        console.error("Error loading product:", err);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    loadProduct();
    return () => {
      mounted = false;
    };
  }, [id]);

  // حساب المخزون المتاح للخيار الحالي
  const hasShades = Array.isArray(product?.shades) && product.shades.length > 0;
  const currentStock = !product || product.inStock === false
    ? 0
    : hasShades
    ? getShadeStock(selectedShade)
    : Number(product.stockQuantity ?? 10);

  // إعادة ضبط الكمية إذا تغيرت الدرجة إلى درجة بمخزون أقل
  useEffect(() => {
    if (currentStock > 0 && quantity > currentStock) {
      setQuantity(currentStock);
    }
  }, [currentStock, quantity]);

  const galleryImages = product
    ? Array.from(new Set([product.image, ...(product.gallery || [])].filter(Boolean)))
    : [];

  const handleAddToCart = (goToCheckout = false) => {
    if (!product || currentStock <= 0) return;
    const chosenShade = selectedShade || product.shades?.[0] || null;
    const key = `${product.id}-${chosenShade ? chosenShade.name : "default"}`;

    const currentCart = getStoredCart();
    const existing = currentCart.find((item) => item.key === key);
    let updatedCart;

    if (existing) {
      const nextQty = Math.min(currentStock, existing.quantity + quantity);
      updatedCart = currentCart.map((item) =>
        item.key === key ? { ...item, quantity: nextQty, maxStock: currentStock } : item
      );
    } else {
      updatedCart = [
        ...currentCart,
        {
          key,
          id: product.id,
          name: product.name,
          brand: product.brand,
          price: Number(product.price),
          image: product.image,
          shade: chosenShade,
          quantity: Math.min(currentStock, quantity),
          maxStock: currentStock,
        },
      ];
    }

    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(updatedCart));
    setCartCount(updatedCart.reduce((sum, item) => sum + item.quantity, 0));

    if (goToCheckout) {
      navigate("/?cart=open");
    } else {
      showToast(`تمت إضافة "${product.name}" إلى السلة ✨`);
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${product.name} | ${storeConfig.brandNameAr}`,
          url,
        });
        return;
      } catch {
        // متابعة للنسخ
      }
    }
    navigator.clipboard?.writeText(url);
    showToast("تم نسخ رابط المنتج لمشاركته 🔗");
  };

  const handleNotifyWhenAvailable = () => {
    const cleanPhone = String(storeConfig.whatsappNumber || "").replace(/\D/g, "");
    const text = `مرحباً ${storeConfig.brandNameAr} ✨، أرغب بإبلاغي فور توفر منتج: ${product.name}${
      selectedShade ? ` (الدرجة: ${selectedShade.name})` : ""
    }`;
    window.open(
      `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center">
        <Loader2 className="animate-spin text-[#B8925A]" size={34} />
      </div>
    );
  }

  if (!product) {
    return (
      <div
        dir="rtl"
        className="min-h-screen bg-[#FAF7F2] flex flex-col items-center justify-center p-6 text-center space-y-4"
      >
        <h1 className="text-2xl font-bold text-[#3A2D28]">المنتج غير موجود</h1>
        <p className="text-sm text-[#7A6B63]">ربما تم حذف هذا المنتج أو تغيير رابطه.</p>
        <Link
          to="/"
          className="bg-[#3A2D28] text-white px-6 py-2.5 rounded-full text-sm font-bold"
        >
          العودة إلى المتجر
        </Link>
      </div>
    );
  }

  const outOfStock = currentStock <= 0;
  const lowStock = currentStock > 0 && currentStock <= 3;
  const discountPercent =
    product.originalPrice && Number(product.originalPrice) > Number(product.price)
      ? Math.round(
          ((Number(product.originalPrice) - Number(product.price)) /
            Number(product.originalPrice)) *
            100
        )
      : 0;

  return (
    <div dir="rtl" className="min-h-screen bg-[#FAF7F2] text-[#3A2D28] pb-24 md:pb-12">
      {/* الهيدر */}
      <header className="sticky top-0 z-30 bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#E8DFD3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link
            to="/"
            className="flex items-center gap-2 text-sm font-bold text-[#3A2D28] hover:text-[#B8925A] transition"
          >
            <ArrowRight size={18} />
            <span>العودة للمتجر</span>
          </Link>

          <Link to="/" className="text-center">
            <span className="text-xl font-extrabold">{storeConfig.brandNameAr}</span>
          </Link>

          <div className="flex items-center gap-2">
            <button
              onClick={handleShare}
              className="p-2.5 rounded-full bg-white border border-[#E8DFD3] hover:border-[#B8925A] transition"
              title="مشاركة رابط المنتج"
            >
              <Share2 size={16} />
            </button>
            <button
              onClick={() => navigate("/?cart=open")}
              className="relative flex items-center gap-1.5 bg-[#3A2D28] hover:bg-[#B8925A] text-white px-4 py-2 rounded-full text-xs font-bold transition"
            >
              <ShoppingBag size={16} />
              <span className="hidden sm:inline">السلة</span>
              {cartCount > 0 && (
                <span className="bg-[#B8925A] text-white text-[11px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-12">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-start">
          {/* معرض الصور */}
          <div className="space-y-3">
            <div className="relative aspect-[4/4.3] rounded-3xl overflow-hidden bg-white border border-[#E8DFD3] shadow-sm">
              <img
                src={activeImage || product.image}
                alt={product.name}
                className={`w-full h-full object-cover ${
                  outOfStock ? "opacity-65 grayscale-[25%]" : ""
                }`}
              />
              {product.badge && !outOfStock && (
                <span className="absolute top-4 right-4 bg-[#3A2D28]/90 text-white text-xs font-bold px-3.5 py-1.5 rounded-full">
                  {product.badge}
                </span>
              )}
              {discountPercent > 0 && !outOfStock && (
                <span className="absolute top-4 left-4 bg-[#B8925A] text-white text-xs font-bold px-3 py-1.5 rounded-full">
                  خصم {discountPercent}%
                </span>
              )}
              {outOfStock && (
                <span className="absolute top-4 right-4 bg-red-600 text-white text-xs font-bold px-3.5 py-1.5 rounded-full">
                  نفذت الكمية
                </span>
              )}
            </div>

            {galleryImages.length > 1 && (
              <div className="flex gap-2.5 overflow-x-auto pb-1">
                {galleryImages.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImage(img)}
                    className={`w-20 h-20 rounded-2xl overflow-hidden shrink-0 border-2 transition ${
                      activeImage === img
                        ? "border-[#B8925A] ring-2 ring-[#B8925A]/25"
                        : "border-[#E8DFD3] opacity-75 hover:opacity-100"
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* التفاصيل */}
          <div className="space-y-5">
            <div className="space-y-2">
              <span className="inline-block text-xs font-bold tracking-wider text-[#B8925A] uppercase">
                {product.brand}
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold leading-snug text-[#3A2D28]">
                {product.name}
              </h1>
              {product.englishSubtitle && (
                <p className="text-sm text-[#7A6B63]">{product.englishSubtitle}</p>
              )}
            </div>

            {/* السعر وحالة المخزون */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#E8DFD3]">
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-extrabold text-[#3A2D28]">
                  {storeConfig.currencySymbol}
                  {Number(product.price).toFixed(2)}
                </span>
                {product.originalPrice && (
                  <span className="text-base text-[#9C8D84] line-through">
                    {storeConfig.currencySymbol}
                    {Number(product.originalPrice).toFixed(2)}
                  </span>
                )}
              </div>

              {lowStock && (
                <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-800 text-xs font-bold px-3 py-1 rounded-full">
                  <Flame size={13} />
                  <span>
                    {currentStock === 1
                      ? "آخر قطعة في المخزون!"
                      : `بقي ${currentStock} قطع فقط!`}
                  </span>
                </span>
              )}
            </div>

            {/* الدرجات اللونية */}
            {hasShades && (
              <div className="space-y-2.5">
                <p className="text-xs font-bold">
                  الدرجة المختارة:{" "}
                  <span className="text-[#B8925A]">{selectedShade?.name}</span>
                  {currentStock <= 0 && (
                    <span className="mr-2 text-red-600">(نفذت الكمية)</span>
                  )}
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.shades.map((shade, idx) => {
                    const active = selectedShade?.name === shade.name;
                    const shadeOut = getShadeStock(shade) <= 0;
                    return (
                      <button
                        key={idx}
                        onClick={() => {
                          setSelectedShade(shade);
                          setQuantity(1);
                        }}
                        className={`flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-semibold border transition ${
                          active
                            ? "border-[#3A2D28] bg-[#3A2D28] text-white shadow-sm"
                            : "border-[#E5DACB] bg-white hover:border-[#B8925A]"
                        } ${shadeOut ? "opacity-55 line-through" : ""}`}
                      >
                        <span
                          className="w-4 h-4 rounded-full border border-white/60 shadow-inner"
                          style={{ backgroundColor: shade.hex }}
                        />
                        <span>{shade.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* أزرار الشراء أو التنبيه عند التوفر */}
            {!outOfStock ? (
              <div className="space-y-3 pt-1">
                <div className="flex items-center gap-3">
                  <div className="flex items-center bg-white border border-[#E5DACB] rounded-full p-1">
                    <button
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="w-9 h-9 rounded-full hover:bg-[#F2EBE1] flex items-center justify-center"
                    >
                      <Minus size={15} />
                    </button>
                    <span className="w-9 text-center font-bold text-sm">{quantity}</span>
                    <button
                      onClick={() => setQuantity((q) => Math.min(currentStock, q + 1))}
                      className="w-9 h-9 rounded-full hover:bg-[#F2EBE1] flex items-center justify-center"
                    >
                      <Plus size={15} />
                    </button>
                  </div>

                  <button
                    onClick={() => handleAddToCart(false)}
                    className="flex-1 bg-[#3A2D28] hover:bg-[#B8925A] text-white py-3.5 px-6 rounded-full font-bold text-sm transition flex items-center justify-center gap-2"
                  >
                    <ShoppingBag size={17} />
                    <span>إضافة إلى السلة</span>
                  </button>
                </div>

                <button
                  onClick={() => handleAddToCart(true)}
                  className="w-full bg-[#B8925A] hover:bg-[#9E7A45] text-white py-3.5 rounded-full font-bold text-sm transition shadow-sm"
                >
                  اطلبي الآن (الدفع عند الاستلام)
                </button>
              </div>
            ) : (
              <button
                onClick={handleNotifyWhenAvailable}
                className="w-full flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1EB956] text-white py-3.5 rounded-full font-bold text-sm transition"
              >
                <MessageCircle size={18} />
                <span>أخبريني فور التوفر عبر واتساب</span>
              </button>
            )}

            {/* شارات الثقة */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="bg-white border border-[#E8DFD3] rounded-2xl p-3 flex items-center gap-2.5 text-xs">
                <ShieldCheck size={18} className="text-[#B8925A] shrink-0" />
                <span className="font-semibold">أصلي 100% (Batch Code)</span>
              </div>
              <div className="bg-white border border-[#E8DFD3] rounded-2xl p-3 flex items-center gap-2.5 text-xs">
                <Truck size={18} className="text-[#B8925A] shrink-0" />
                <span className="font-semibold">
                  {storeConfig.freeShippingThreshold > 0
                    ? `توصيل مجاني فوق ${storeConfig.currencySymbol}${storeConfig.freeShippingThreshold}`
                    : "دفع نقداً عند الاستلام"}
                </span>
              </div>
            </div>

            {product.skinTypes && product.skinTypes.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-[#7A6B63]">مناسب للبشرة:</span>
                {product.skinTypes.map((skin, i) => (
                  <span
                    key={i}
                    className="bg-[#F2EBE1] text-[#3A2D28] text-xs font-semibold px-3 py-1 rounded-full"
                  >
                    {skin}
                  </span>
                ))}
              </div>
            )}

            {product.keyBenefit && (
              <div className="bg-white border border-[#E8DFD3] rounded-2xl p-4 space-y-1.5">
                <h3 className="font-bold text-sm flex items-center gap-1.5">
                  <Sparkles size={15} className="text-[#B8925A]" />
                  <span>الفائدة الأساسية</span>
                </h3>
                <p className="text-xs sm:text-sm text-[#5A4B44] leading-relaxed">
                  {product.keyBenefit}
                </p>
              </div>
            )}

            {product.howToUse && (
              <div className="bg-white border border-[#E8DFD3] rounded-2xl p-4 space-y-1.5">
                <h3 className="font-bold text-sm">طريقة الاستخدام</h3>
                <p className="text-xs sm:text-sm text-[#5A4B44] leading-relaxed">
                  {product.howToUse}
                </p>
              </div>
            )}

            {product.authenticityNote && (
              <div className="flex items-start gap-2.5 text-xs text-emerald-800 bg-emerald-50 p-3.5 rounded-2xl border border-emerald-200">
                <CheckCircle2 size={17} className="shrink-0 mt-0.5" />
                <span>{product.authenticityNote}</span>
              </div>
            )}
          </div>
        </div>

        {/* منتجات مشابهة */}
        {relatedProducts.length > 0 && (
          <section className="space-y-4 pt-6 border-t border-[#E8DFD3]">
            <h2 className="text-xl font-extrabold">قد يعجبكِ أيضاً</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {relatedProducts.map((item) => (
                <Link
                  key={item.id}
                  to={`/product/${item.id}`}
                  className="bg-white border border-[#E8DFD3] rounded-2xl overflow-hidden hover:shadow-md transition flex flex-col"
                >
                  <div className="h-44 sm:h-52 bg-[#F2EBE1] overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover hover:scale-105 transition duration-500"
                    />
                  </div>
                  <div className="p-3 space-y-1">
                    <span className="text-[10px] font-bold text-[#B8925A] uppercase">
                      {item.brand}
                    </span>
                    <h3 className="font-bold text-xs sm:text-sm line-clamp-2">{item.name}</h3>
                    <p className="font-extrabold text-sm pt-1">
                      {storeConfig.currencySymbol}
                      {Number(item.price).toFixed(2)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* شريط سفلي ثابت للموبايل */}
      {!outOfStock && (
        <div className="fixed bottom-0 inset-x-0 md:hidden bg-white/95 backdrop-blur-md border-t border-[#E8DFD3] p-3 z-40 flex items-center gap-3">
          <div>
            <p className="text-[10px] text-[#7A6B63]">الإجمالي</p>
            <p className="font-extrabold text-base text-[#3A2D28]">
              {storeConfig.currencySymbol}
              {(Number(product.price) * quantity).toFixed(2)}
            </p>
          </div>
          <button
            onClick={() => handleAddToCart(false)}
            className="flex-1 bg-[#3A2D28] text-white py-3 rounded-full font-bold text-xs"
          >
            إضافة للسلة
          </button>
          <button
            onClick={() => handleAddToCart(true)}
            className="bg-[#B8925A] text-white px-5 py-3 rounded-full font-bold text-xs"
          >
            اطلبي الآن
          </button>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-20 md:bottom-6 right-6 z-50 bg-[#3A2D28] text-white px-5 py-3 rounded-2xl shadow-lg text-xs sm:text-sm font-medium">
          {toast}
        </div>
      )}
    </div>
  );
}
