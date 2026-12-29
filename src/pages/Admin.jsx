import React, { useState, useEffect, useMemo } from "react";
import { supabase } from "../lib/supabase";
import { PRODUCTS as DEFAULT_PRODUCTS } from "../data/storeData";
import {
  Lock,
  LogOut,
  LayoutDashboard,
  Package,
  FolderTree,
  ShoppingBag,
  Tag,
  Truck,
  Settings,
  Plus,
  Pencil,
  Trash2,
  Upload,
  X,
  Database,
  ExternalLink,
  Loader2,
  CheckCircle2,
  Menu,
  Search,
  Copy,
  ImagePlus,
  Eye,
  EyeOff,
  TrendingUp,
  AlertTriangle,
  PackageCheck,
} from "lucide-react";
import BulkShadePicker from "../components/BulkShadePicker";

const EMPTY_PRODUCT = {
  id: "",
  name: "",
  english_subtitle: "",
  brand: "SHEGLAM",
  category: "skincare",
  extra_categories: [],
  price: 0,
  cost_price: 0,
  original_price: "",
  badge: "",
  is_best_seller: false,
  is_bundle: false,
  in_stock: true,
  stock_quantity: 10,
  sales_rank: 100,
  image: "",
  gallery: [],
  skin_types: ["دهنية", "جافة", "مختلطة", "حساسة"],
  shades: [],
  bundle_items: [],
  key_benefit: "",
  suitable_for: "",
  how_to_use: "",
  authenticity_note: "منتج أصلي 100% — مختوم ومرفق برقم Batch Code قابل للتحقق.",
};

const SKIN_TYPE_OPTIONS = ["دهنية", "جافة", "مختلطة", "حساسة"];

const ORDER_STATUSES = [
  { value: "new", label: "جديد", color: "bg-blue-100 text-blue-800" },
  { value: "confirmed", label: "مؤكد", color: "bg-indigo-100 text-indigo-800" },
  { value: "processing", label: "قيد التجهيز", color: "bg-amber-100 text-amber-800" },
  { value: "shipping", label: "مع المندوب", color: "bg-purple-100 text-purple-800" },
  { value: "delivered", label: "تم التسليم", color: "bg-emerald-100 text-emerald-800" },
  { value: "cancelled", label: "ملغي", color: "bg-red-100 text-red-800" },
];

function slugify(text, prefix = "item") {
  const clean = String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  return clean || `${prefix}-${Date.now().toString(36)}`;
}

function getEffectiveStock(product) {
  if (Array.isArray(product.shades) && product.shades.length > 0) {
    return product.shades.reduce((sum, s) => sum + Number(s.stock ?? 5), 0);
  }
  return Number(product.stock_quantity ?? 0);
}

export default function Admin() {
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");

  const [activeTab, setActiveTab] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [products, setProducts] = useState([]);
  const [costMap, setCostMap] = useState({});
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [orders, setOrders] = useState([]);
  const [settings, setSettings] = useState(null);

  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [message, setMessage] = useState(null);

  // البحث والفلترة
  const [productSearch, setProductSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState("all");

  // نافذة المنتج
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [newShade, setNewShade] = useState({
    name: "",
    arabicName: "",
    hex: "#D98C8C",
    stock: 5,
  });

  // نماذج الأقسام والماركات
  const [editingCategory, setEditingCategory] = useState(null);
  const [editingBrand, setEditingBrand] = useState(null);

  // نماذج أكواد الخصم والتوصيل
  const [newPromo, setNewPromo] = useState({ code: "", discountPercent: 10, label: "" });
  const [newZone, setNewZone] = useState({ name: "", fee: 3 });

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setAuthLoading(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session) fetchAllData();
  }, [session]);

  const notify = (text, type = "success") => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 3200);
  };

  const fetchAllData = async () => {
    setLoading(true);
    const [prodRes, costRes, catRes, brandRes, ordRes, setRes] = await Promise.all([
      supabase.from("products").select("*").order("sales_rank", { ascending: true }),
      supabase.from("product_costs").select("*"),
      supabase.from("categories").select("*").order("sort_order", { ascending: true }),
      supabase.from("brands").select("*").order("sort_order", { ascending: true }),
      supabase.from("orders").select("*").order("created_at", { ascending: false }),
      supabase.from("store_settings").select("*").eq("id", 1).single(),
    ]);

    if (!prodRes.error) setProducts(prodRes.data || []);
    if (!costRes.error && costRes.data) {
      const map = {};
      costRes.data.forEach((row) => {
        map[row.product_id] = Number(row.cost_price || 0);
      });
      setCostMap(map);
    }
    if (!catRes.error) setCategories(catRes.data || []);
    if (!brandRes.error) setBrands(brandRes.data || []);
    if (!ordRes.error) setOrders(ordRes.data || []);
    if (!setRes.error) setSettings(setRes.data);
    setLoading(false);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setAuthError("البريد الإلكتروني أو كلمة المرور غير صحيحة.");
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  const uploadImageFile = async (file, folder = "products") => {
    if (!file) return null;
    setUploadingImage(true);
    try {
      const ext = file.name.split(".").pop();
      const fileName = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error } = await supabase.storage
        .from("product-images")
        .upload(fileName, file, { upsert: true });
      if (error) throw error;
      const { data } = supabase.storage.from("product-images").getPublicUrl(fileName);
      return data.publicUrl;
    } catch (err) {
      notify("فشل رفع الصورة: " + err.message, "error");
      return null;
    } finally {
      setUploadingImage(false);
    }
  };

  // ==================== المنتجات والمخزون ====================
  const handleSeedProducts = async () => {
    setLoading(true);
    const rows = DEFAULT_PRODUCTS.map((p) => ({
      id: p.id,
      name: p.name,
      english_subtitle: p.englishSubtitle || "",
      brand: p.brand,
      category: p.category,
      extra_categories: p.extraCategories || [],
      price: p.price,
      original_price: p.originalPrice || null,
      badge: p.badge || "",
      is_best_seller: !!p.isBestSeller,
      is_bundle: !!p.isBundle,
      in_stock: true,
      stock_quantity: 10,
      sales_rank: p.salesRank || 100,
      image: p.image,
      gallery: p.gallery || [],
      skin_types: p.skinTypes || [],
      shades: (p.shades || []).map((s) => ({ ...s, stock: s.stock ?? 5 })),
      bundle_items: p.bundleItems || [],
      key_benefit: p.keyBenefit || "",
      suitable_for: p.suitableFor || "",
      how_to_use: p.howToUse || "",
      authenticity_note: p.authenticityNote || "",
    }));

    const { error } = await supabase.from("products").upsert(rows, { onConflict: "id" });
    if (error) notify("خطأ أثناء الاستيراد: " + error.message, "error");
    else {
      notify("تم استيراد المنتجات الافتراضية بنجاح ✨");
      fetchAllData();
    }
    setLoading(false);
  };

  const openAddProduct = () => {
    setEditingProduct({
      ...EMPTY_PRODUCT,
      id: `prod-${Date.now().toString(36)}`,
      category: categories[0]?.id || "skincare",
      brand: brands[0]?.name || "SHEGLAM",
    });
    setIsProductModalOpen(true);
  };

  const openEditProduct = (product) => {
    setEditingProduct({
      ...EMPTY_PRODUCT,
      ...product,
      cost_price: costMap[product.id] ?? 0,
      stock_quantity: product.stock_quantity ?? 10,
      original_price: product.original_price ?? "",
      extra_categories: Array.isArray(product.extra_categories) ? product.extra_categories : [],
      gallery: Array.isArray(product.gallery) ? product.gallery : [],
      shades: Array.isArray(product.shades)
        ? product.shades.map((s) => ({ ...s, stock: s.stock ?? 5 }))
        : [],
      skin_types: Array.isArray(product.skin_types) ? product.skin_types : [],
    });
    setIsProductModalOpen(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!editingProduct.name.trim() || !editingProduct.price) {
      notify("يرجى إدخال اسم المنتج والسعر", "error");
      return;
    }

    const { cost_price, ...productFields } = editingProduct;
    const hasShades = Array.isArray(productFields.shades) && productFields.shades.length > 0;
    const computedStock = hasShades
      ? productFields.shades.reduce((sum, s) => sum + Math.max(0, Number(s.stock ?? 0)), 0)
      : Math.max(0, Number(productFields.stock_quantity ?? 0));

    const payload = {
      ...productFields,
      price: Number(productFields.price),
      original_price:
        productFields.original_price === "" || productFields.original_price === null
          ? null
          : Number(productFields.original_price),
      stock_quantity: computedStock,
      in_stock: computedStock > 0 ? productFields.in_stock : false,
      sales_rank: Number(productFields.sales_rank) || 100,
    };

    const { error } = await supabase.from("products").upsert(payload, { onConflict: "id" });
    if (error) {
      notify("فشل الحفظ: " + error.message, "error");
      return;
    }

    // حفظ سعر التكلفة في الجدول السري الخاص بالأدمن
    await supabase.from("product_costs").upsert(
      {
        product_id: payload.id,
        cost_price: Math.max(0, Number(cost_price || 0)),
        updated_at: new Date().toISOString(),
      },
      { onConflict: "product_id" }
    );

    notify("تم حفظ المنتج وبيانات التكلفة والمخزون بنجاح ✅");
    setIsProductModalOpen(false);
    fetchAllData();
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm("هل أنت متأكد من حذف هذا المنتج نهائياً؟")) return;
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) notify("فشل الحذف: " + error.message, "error");
    else {
      notify("تم حذف المنتج");
      fetchAllData();
    }
  };

  const toggleProductStock = async (product) => {
    const { error } = await supabase
      .from("products")
      .update({ in_stock: !product.in_stock })
      .eq("id", product.id);
    if (!error) fetchAllData();
  };

  const toggleExtraCategory = (catId) => {
    setEditingProduct((prev) => {
      const exists = (prev.extra_categories || []).includes(catId);
      return {
        ...prev,
        extra_categories: exists
          ? prev.extra_categories.filter((c) => c !== catId)
          : [...(prev.extra_categories || []), catId],
      };
    });
  };

  const toggleSkinType = (skin) => {
    setEditingProduct((prev) => {
      const exists = (prev.skin_types || []).includes(skin);
      return {
        ...prev,
        skin_types: exists
          ? prev.skin_types.filter((s) => s !== skin)
          : [...(prev.skin_types || []), skin],
      };
    });
  };

  const handleGalleryUpload = async (files) => {
    if (!files || files.length === 0) return;
    const urls = [];
    for (const file of Array.from(files)) {
      const url = await uploadImageFile(file, "products");
      if (url) urls.push(url);
    }
    if (urls.length > 0) {
      setEditingProduct((prev) => ({
        ...prev,
        image: prev.image || urls[0],
        gallery: [...(prev.gallery || []), ...urls],
      }));
      notify(`تم رفع ${urls.length} صورة بنجاح`);
    }
  };

  const removeGalleryImage = (idx) => {
    setEditingProduct((prev) => ({
      ...prev,
      gallery: (prev.gallery || []).filter((_, i) => i !== idx),
    }));
  };

  const addShadeToEditing = () => {
    if (!newShade.name.trim()) return;
    setEditingProduct((prev) => ({
      ...prev,
      shades: [
        ...(prev.shades || []),
        {
          name: newShade.name.trim(),
          arabicName: newShade.arabicName.trim() || newShade.name.trim(),
          hex: newShade.hex,
          stock: Math.max(0, Number(newShade.stock ?? 5)),
        },
      ],
    }));
    setNewShade({ name: "", arabicName: "", hex: "#D98C8C", stock: 5 });
  };
  const addBulkShadesToEditing = (newShades) => {
    if (!Array.isArray(newShades) || newShades.length === 0) return;

    const formattedShades = newShades.map((shade, index) => {
      const cleanName = (shade.name || `درجة ${index + 1}`).trim();
      return {
        name: cleanName,
        arabicName: (shade.arabicName || cleanName).trim(),
        hex: shade.hex || "#D8A48F",
        stock: Math.max(0, Number(shade.stock ?? 5)),
      };
    });

    setEditingProduct((prev) => ({
      ...prev,
      shades: [...(prev.shades || []), ...formattedShades],
    }));
  };

  const updateShadeStock = (idx, value) => {
    setEditingProduct((prev) => ({
      ...prev,
      shades: prev.shades.map((s, i) =>
        i === idx ? { ...s, stock: Math.max(0, Number(value || 0)) } : s
      ),
    }));
  };

  const copyProductLink = (productId) => {
    const url = `${window.location.origin}/product/${productId}`;
    navigator.clipboard?.writeText(url);
    notify("تم نسخ الرابط المباشر للمنتج 🔗");
  };

  // ==================== الأقسام ====================
  const handleSaveCategory = async (e) => {
    e.preventDefault();
    if (!editingCategory?.label?.trim()) {
      notify("يرجى كتابة اسم القسم", "error");
      return;
    }
    const id = editingCategory.id?.trim() || slugify(editingCategory.label, "cat");
    const payload = {
      id,
      label: editingCategory.label.trim(),
      image: editingCategory.image || "",
      sort_order: Number(editingCategory.sort_order) || 100,
      is_active: editingCategory.is_active !== false,
    };

    const { error } = await supabase.from("categories").upsert(payload, { onConflict: "id" });
    if (error) notify("خطأ في حفظ القسم: " + error.message, "error");
    else {
      notify("تم حفظ القسم بنجاح ✅");
      setEditingCategory(null);
      fetchAllData();
    }
  };

  const toggleCategoryActive = async (cat) => {
    await supabase.from("categories").update({ is_active: !cat.is_active }).eq("id", cat.id);
    fetchAllData();
  };

  const deleteCategory = async (id) => {
    if (!window.confirm("هل تريد حذف هذا القسم؟")) return;
    const { error } = await supabase.from("categories").delete().eq("id", id);
    if (error) notify("فشل الحذف: " + error.message, "error");
    else {
      notify("تم حذف القسم");
      fetchAllData();
    }
  };

  // ==================== الماركات ====================
  const handleSaveBrand = async (e) => {
    e.preventDefault();
    if (!editingBrand?.name?.trim()) {
      notify("يرجى كتابة اسم الماركة", "error");
      return;
    }
    const id = editingBrand.id?.trim() || slugify(editingBrand.name, "brand");
    const payload = {
      id,
      name: editingBrand.name.trim(),
      logo: editingBrand.logo || "",
      sort_order: Number(editingBrand.sort_order) || 100,
      is_active: editingBrand.is_active !== false,
    };

    const { error } = await supabase.from("brands").upsert(payload, { onConflict: "id" });
    if (error) notify("خطأ في حفظ الماركة: " + error.message, "error");
    else {
      notify("تم حفظ الماركة بنجاح ✅");
      setEditingBrand(null);
      fetchAllData();
    }
  };

  const deleteBrand = async (id) => {
    if (!window.confirm("هل تريد حذف هذه الماركة؟")) return;
    const { error } = await supabase.from("brands").delete().eq("id", id);
    if (error) notify("فشل الحذف: " + error.message, "error");
    else {
      notify("تم حذف الماركة");
      fetchAllData();
    }
  };

  // ==================== الطلبات وخصم المخزون ====================
  const updateOrderStatus = async (orderId, status) => {
    const { error } = await supabase.from("orders").update({ status }).eq("id", orderId);
    if (!error) {
      notify("تم تحديث حالة الطلب");
      fetchAllData();
    }
  };

  const confirmAndDeductStock = async (ord) => {
    if (ord.stock_deducted) return;
    try {
      for (const item of ord.items || []) {
        const prod = products.find((p) => p.id === item.id);
        if (!prod) continue;

        const qty = Number(item.quantity || 1);
        if (item.shade && Array.isArray(prod.shades) && prod.shades.length > 0) {
          const updatedShades = prod.shades.map((s) =>
            s.name === item.shade.name
              ? { ...s, stock: Math.max(0, Number(s.stock ?? 5) - qty) }
              : s
          );
          const totalLeft = updatedShades.reduce((sum, s) => sum + Number(s.stock ?? 0), 0);
          await supabase
            .from("products")
            .update({
              shades: updatedShades,
              stock_quantity: totalLeft,
              in_stock: totalLeft > 0,
            })
            .eq("id", prod.id);
        } else {
          const newQty = Math.max(0, Number(prod.stock_quantity ?? 10) - qty);
          await supabase
            .from("products")
            .update({
              stock_quantity: newQty,
              in_stock: newQty > 0,
            })
            .eq("id", prod.id);
        }
      }

      await supabase
        .from("orders")
        .update({ status: "confirmed", stock_deducted: true })
        .eq("id", ord.id);

      notify("تم تأكيد الطلب وخصم القطع من المخزون تلقائياً ✅");
      fetchAllData();
    } catch (err) {
      notify("حدث خطأ أثناء خصم المخزون: " + err.message, "error");
    }
  };

  const calculateOrderProfit = (ord) => {
    const items = ord.items || [];
    const totalCost = items.reduce((sum, item) => {
      const unitCost = Number(costMap[item.id] || 0);
      return sum + unitCost * Number(item.quantity || 1);
    }, 0);
    const netProductRevenue = Number(ord.subtotal || 0) - Number(ord.discount_amount || 0);
    return netProductRevenue - totalCost;
  };

  const copyShippingSlip = (ord) => {
    const itemsText = (ord.items || [])
      .map((i) => `- ${i.name}${i.shade ? ` (${i.shade.name})` : ""} × ${i.quantity}`)
      .join("\n");
    const text = [
      `📦 بوليصة طلب - رَوْنَق`,
      `الاسم: ${ord.customer_name}`,
      `الهاتف: ${ord.customer_phone}`,
      `المنطقة: ${ord.delivery_zone}`,
      `العنوان: ${ord.address}`,
      ord.notes ? `ملاحظات: ${ord.notes}` : null,
      `المنتجات:\n${itemsText}`,
      `المبلغ المطلوب عند الاستلام: $${Number(ord.total).toFixed(2)}`,
    ]
      .filter(Boolean)
      .join("\n");
    navigator.clipboard?.writeText(text);
    notify("تم نسخ بوليصة الشحن بنجاح 📋");
  };

  // ==================== الخصومات والتوصيل والإعدادات ====================
  const saveStoreSettingsPatch = async (patch, successMsg = "تم الحفظ بنجاح ✅") => {
    const { error } = await supabase
      .from("store_settings")
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq("id", 1);
    if (error) notify("فشل الحفظ: " + error.message, "error");
    else {
      setSettings((prev) => ({ ...prev, ...patch }));
      notify(successMsg);
    }
  };

  const handleAddPromo = async (e) => {
    e.preventDefault();
    const code = newPromo.code.trim().toUpperCase();
    if (!code || !newPromo.discountPercent) return;
    const updated = {
      ...(settings?.promo_codes || {}),
      [code]: {
        code,
        discountPercent: Number(newPromo.discountPercent),
        label: newPromo.label.trim() || `خصم ${newPromo.discountPercent}%`,
      },
    };
    await saveStoreSettingsPatch({ promo_codes: updated }, `تمت إضافة كود الخصم ${code} 🎉`);
    setNewPromo({ code: "", discountPercent: 10, label: "" });
  };

  const handleDeletePromo = async (code) => {
    const updated = { ...(settings?.promo_codes || {}) };
    delete updated[code];
    await saveStoreSettingsPatch({ promo_codes: updated }, "تم حذف كود الخصم");
  };

  const handleAddZone = async (e) => {
    e.preventDefault();
    if (!newZone.name.trim()) return;
    const updated = [
      ...(settings?.delivery_zones || []),
      {
        id: slugify(newZone.name, "zone"),
        name: newZone.name.trim(),
        fee: Number(newZone.fee) || 0,
      },
    ];
    await saveStoreSettingsPatch({ delivery_zones: updated }, "تمت إضافة منطقة التوصيل ✅");
    setNewZone({ name: "", fee: 3 });
  };

  const handleUpdateZoneFee = async (zoneId, fee) => {
    const updated = (settings?.delivery_zones || []).map((z) =>
      z.id === zoneId ? { ...z, fee: Number(fee) || 0 } : z
    );
    await saveStoreSettingsPatch({ delivery_zones: updated }, "تم تحديث أجر التوصيل");
  };

  const handleDeleteZone = async (zoneId) => {
    const updated = (settings?.delivery_zones || []).filter((z) => z.id !== zoneId);
    await saveStoreSettingsPatch({ delivery_zones: updated }, "تم حذف المنطقة");
  };

  // ==================== الإحصائيات والتنبيهات ====================
  const stats = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== "cancelled");
    const totalSales = validOrders.reduce((acc, o) => acc + Number(o.total || 0), 0);
    const totalProfit = validOrders.reduce((acc, o) => acc + calculateOrderProfit(o), 0);
    const newOrdersCount = orders.filter((o) => o.status === "new").length;
    const lowStockProducts = products.filter((p) => getEffectiveStock(p) <= 3);
    return { totalSales, totalProfit, newOrdersCount, lowStockProducts };
  }, [orders, products, costMap]);

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        (p.name || "").toLowerCase().includes(q) ||
        (p.brand || "").toLowerCase().includes(q) ||
        (p.category || "").toLowerCase().includes(q)
    );
  }, [products, productSearch]);

  const filteredOrders = useMemo(() => {
    if (orderStatusFilter === "all") return orders;
    return orders.filter((o) => o.status === orderStatusFilter);
  }, [orders, orderStatusFilter]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF7F2]">
        <Loader2 className="animate-spin text-[#B8925A]" size={32} />
      </div>
    );
  }

  if (!session) {
    return (
      <div dir="rtl" className="min-h-screen bg-[#FAF7F2] flex items-center justify-center p-4">
        <form
          onSubmit={handleLogin}
          className="bg-white border border-[#E8DFD3] rounded-3xl p-8 w-full max-w-md shadow-xl space-y-5"
        >
          <div className="text-center space-y-2">
            <div className="w-14 h-14 bg-[#F2EBE1] text-[#B8925A] rounded-2xl flex items-center justify-center mx-auto">
              <Lock size={26} />
            </div>
            <h1 className="text-2xl font-bold text-[#3A2D28]">لوحة تحكم رَوْنَق</h1>
            <p className="text-sm text-[#7A6B63]">سجّل دخولك لإدارة المتجر والأرباح والمخزون</p>
          </div>

          {authError && (
            <div className="bg-red-50 text-red-700 text-xs p-3 rounded-xl border border-red-200">
              {authError}
            </div>
          )}

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold mb-1">البريد الإلكتروني</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#FAF7F2] border border-[#E5DACB] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#B8925A]"
                placeholder="admin@rawnaq.com"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">كلمة المرور</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#FAF7F2] border border-[#E5DACB] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#B8925A]"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-[#3A2D28] hover:bg-[#B8925A] text-white py-3 rounded-full font-bold transition"
          >
            دخول إلى لوحة التحكم
          </button>
        </form>
      </div>
    );
  }

  const navItems = [
    { id: "overview", label: "نظرة عامة والأرباح", icon: LayoutDashboard },
    { id: "products", label: "المنتجات والمخزون", icon: Package, badge: products.length },
    { id: "catalog", label: "الأقسام والماركات", icon: FolderTree, badge: categories.length },
    { id: "orders", label: "الطلبات", icon: ShoppingBag, badge: stats.newOrdersCount || null },
    { id: "marketing", label: "الخصومات والتوصيل", icon: Tag },
    { id: "settings", label: "إعدادات المتجر", icon: Settings },
  ];

  const promoList = Object.values(settings?.promo_codes || {});
  const zoneList = settings?.delivery_zones || [];

  const editMargin =
    editingProduct && Number(editingProduct.price) > 0
      ? Number(editingProduct.price) - Number(editingProduct.cost_price || 0)
      : 0;

  return (
    <div dir="rtl" className="min-h-screen bg-[#FAF7F2] text-[#3A2D28] flex">
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-black/40 z-30 lg:hidden"
        />
      )}

      {/* القائمة الجانبية */}
      <aside
        className={`fixed lg:sticky top-0 right-0 z-40 h-screen w-64 bg-[#3A2D28] text-[#FAF7F2] flex flex-col transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="p-5 border-b border-white/10 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-extrabold tracking-tight">رَوْنَق</h1>
            <p className="text-[10px] tracking-[0.2em] text-[#D6C7B2] uppercase">ADMIN PANEL</p>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-1 text-[#D6C7B2]">
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-sm font-semibold transition ${
                  active ? "bg-[#B8925A] text-white shadow-sm" : "text-[#E8DFD3] hover:bg-white/10"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon size={18} />
                  <span>{item.label}</span>
                </span>
                {item.badge !== undefined && item.badge !== null && (
                  <span
                    className={`text-[11px] px-2 py-0.5 rounded-full font-bold ${
                      active ? "bg-white/25 text-white" : "bg-white/10 text-[#D6C7B2]"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/10 space-y-2">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 py-2.5 rounded-xl text-xs font-semibold transition"
          >
            <ExternalLink size={15} />
            <span>فتح المتجر</span>
          </a>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 text-red-300 hover:bg-red-500/20 py-2.5 rounded-xl text-xs font-semibold transition"
          >
            <LogOut size={15} />
            <span>تسجيل خروج</span>
          </button>
        </div>
      </aside>

      {/* المحتوى الرئيسي */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="bg-white border-b border-[#E8DFD3] h-16 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-[#FAF7F2] border border-[#E8DFD3]"
            >
              <Menu size={20} />
            </button>
            <h2 className="font-bold text-base sm:text-lg">
              {navItems.find((i) => i.id === activeTab)?.label}
            </h2>
          </div>

          <button
            onClick={openAddProduct}
            className="flex items-center gap-1.5 bg-[#B8925A] hover:bg-[#9E7A45] text-white px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition"
          >
            <Plus size={16} />
            <span>منتج جديد</span>
          </button>
        </header>

        {message && (
          <div
            className={`fixed bottom-6 left-6 z-50 px-5 py-3 rounded-2xl shadow-lg text-sm font-medium text-white ${
              message.type === "error" ? "bg-red-600" : "bg-[#3A2D28]"
            }`}
          >
            {message.text}
          </div>
        )}

        <main className="p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto space-y-6">
          {/* ================= 1. نظرة عامة والأرباح ================= */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-[#E8DFD3] rounded-2xl p-5">
                  <p className="text-xs text-[#7A6B63]">إجمالي المبيعات</p>
                  <p className="text-2xl font-extrabold text-[#3A2D28] mt-1">
                    ${stats.totalSales.toFixed(2)}
                  </p>
                </div>

                <div className="bg-white border border-emerald-200 rounded-2xl p-5">
                  <p className="text-xs text-emerald-700 font-semibold flex items-center gap-1">
                    <TrendingUp size={14} />
                    <span>صافي الربح التقديري</span>
                  </p>
                  <p className="text-2xl font-extrabold text-emerald-700 mt-1">
                    ${stats.totalProfit.toFixed(2)}
                  </p>
                </div>

                <div className="bg-white border border-[#E8DFD3] rounded-2xl p-5">
                  <p className="text-xs text-[#7A6B63]">طلبات جديدة بانتظار التأكيد</p>
                  <p className="text-2xl font-extrabold text-blue-700 mt-1">
                    {stats.newOrdersCount}
                  </p>
                </div>

                <div className="bg-white border border-amber-200 rounded-2xl p-5">
                  <p className="text-xs text-amber-700 font-semibold flex items-center gap-1">
                    <AlertTriangle size={14} />
                    <span>مخزون منخفض (≤ 3 قطع)</span>
                  </p>
                  <p className="text-2xl font-extrabold text-amber-700 mt-1">
                    {stats.lowStockProducts.length}
                  </p>
                </div>
              </div>

              {/* تنبيهات قرب نفاد المخزون */}
              {stats.lowStockProducts.length > 0 && (
                <div className="bg-amber-50 border border-amber-200 rounded-3xl p-5 space-y-3">
                  <h3 className="font-bold text-sm text-amber-900 flex items-center gap-2">
                    <AlertTriangle size={17} />
                    <span>تنبيهات المخزون (أوشكت على النفاد)</span>
                  </h3>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {stats.lowStockProducts.map((p) => (
                      <div
                        key={p.id}
                        className="bg-white border border-amber-200 rounded-2xl p-3 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="font-bold text-xs truncate">{p.name}</p>
                          <p className="text-[11px] text-amber-700">
                            المتبقي: {getEffectiveStock(p)} قطعة
                          </p>
                        </div>
                        <button
                          onClick={() => openEditProduct(p)}
                          className="text-xs font-bold text-[#B8925A] hover:underline shrink-0"
                        >
                          تزويد
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* آخر الطلبات */}
              <div className="bg-white border border-[#E8DFD3] rounded-3xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold">آخر الطلبات</h3>
                  <button
                    onClick={() => setActiveTab("orders")}
                    className="text-xs font-semibold text-[#B8925A] hover:underline"
                  >
                    عرض الكل
                  </button>
                </div>
                {orders.length === 0 ? (
                  <p className="text-sm text-[#7A6B63] py-6 text-center">لا توجد طلبات حتى الآن.</p>
                ) : (
                  <div className="space-y-2.5">
                    {orders.slice(0, 5).map((ord) => {
                      const st = ORDER_STATUSES.find((s) => s.value === ord.status) || ORDER_STATUSES[0];
                      const profit = calculateOrderProfit(ord);
                      return (
                        <div
                          key={ord.id}
                          className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-2xl bg-[#FAF7F2] border border-[#F0E8DC]"
                        >
                          <div>
                            <p className="font-bold text-sm">{ord.customer_name}</p>
                            <p className="text-xs text-[#7A6B63]">
                              {ord.delivery_zone} • {ord.customer_phone}
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${st.color}`}>
                              {st.label}
                            </span>
                            <div className="text-left">
                              <p className="font-bold text-sm">${Number(ord.total).toFixed(2)}</p>
                              <p className="text-[10px] text-emerald-700 font-semibold">
                                ربح: ${profit.toFixed(2)}
                              </p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ================= 2. المنتجات والمخزون ================= */}
          {activeTab === "products" && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center bg-white border border-[#E5DACB] rounded-full px-4 py-2 w-full sm:w-80">
                  <Search size={16} className="text-[#9C8D84] ml-2" />
                  <input
                    type="text"
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    placeholder="ابحث باسم المنتج أو الماركة..."
                    className="w-full text-sm bg-transparent focus:outline-none"
                  />
                </div>

                {products.length === 0 && (
                  <button
                    onClick={handleSeedProducts}
                    className="flex items-center gap-2 bg-[#F2EBE1] hover:bg-[#E5DACB] px-4 py-2.5 rounded-full text-xs font-bold"
                  >
                    <Database size={15} />
                    <span>استيراد المنتجات الافتراضية</span>
                  </button>
                )}
              </div>

              {loading ? (
                <div className="py-16 text-center">
                  <Loader2 className="animate-spin mx-auto text-[#B8925A]" size={28} />
                </div>
              ) : filteredProducts.length === 0 ? (
                <div className="bg-white border border-[#E8DFD3] rounded-3xl p-12 text-center text-[#7A6B63]">
                  لا توجد منتجات مطابقة.
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {filteredProducts.map((p) => {
                    const totalQty = getEffectiveStock(p);
                    const unitCost = Number(costMap[p.id] || 0);
                    const unitProfit = Number(p.price) - unitCost;
                    return (
                      <div
                        key={p.id}
                        className="bg-white border border-[#E8DFD3] rounded-2xl overflow-hidden flex flex-col"
                      >
                        <div className="relative h-48 bg-[#F2EBE1]">
                          <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                          <button
                            onClick={() => toggleProductStock(p)}
                            className={`absolute top-3 right-3 text-[11px] font-bold px-3 py-1 rounded-full ${
                              p.in_stock && totalQty > 0
                                ? "bg-emerald-600 text-white"
                                : "bg-red-600 text-white"
                            }`}
                          >
                            {p.in_stock && totalQty > 0 ? `متوفر (${totalQty})` : "نفذت الكمية"}
                          </button>
                          {totalQty > 0 && totalQty <= 3 && (
                            <span className="absolute top-3 left-3 bg-amber-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-full">
                              كمية منخفضة
                            </span>
                          )}
                        </div>

                        <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                          <div>
                            <span className="text-[11px] font-bold text-[#B8925A] uppercase">
                              {p.brand} •{" "}
                              {categories.find((c) => c.id === p.category)?.label || p.category}
                            </span>
                            <h3 className="font-bold text-sm mt-0.5">{p.name}</h3>
                            <div className="flex items-center justify-between mt-1.5">
                              <div className="flex items-baseline gap-2">
                                <span className="font-extrabold text-base">
                                  ${Number(p.price).toFixed(2)}
                                </span>
                                {p.original_price && (
                                  <span className="text-xs text-[#9C8D84] line-through">
                                    ${Number(p.original_price).toFixed(2)}
                                  </span>
                                )}
                              </div>
                              <span className="text-[11px] bg-emerald-50 text-emerald-700 font-bold px-2 py-0.5 rounded-lg">
                                ربح: ${unitProfit.toFixed(2)}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 pt-3 border-t border-[#F0E8DC]">
                            <button
                              onClick={() => openEditProduct(p)}
                              className="flex-1 flex items-center justify-center gap-1 bg-[#F2EBE1] hover:bg-[#3A2D28] hover:text-white py-2 rounded-xl text-xs font-semibold transition"
                            >
                              <Pencil size={13} />
                              <span>تعديل</span>
                            </button>
                            <button
                              onClick={() => copyProductLink(p.id)}
                              className="p-2 bg-[#FAF7F2] hover:bg-[#F2EBE1] rounded-xl text-[#7A6B63]"
                              title="نسخ الرابط المباشر"
                            >
                              <Copy size={15} />
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(p.id)}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-xl"
                              title="حذف"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ================= 3. الأقسام والماركات ================= */}
          {activeTab === "catalog" && (
            <div className="grid lg:grid-cols-2 gap-6">
              {/* الأقسام */}
              <div className="bg-white border border-[#E8DFD3] rounded-3xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-base">الأقسام ({categories.length})</h3>
                  <button
                    onClick={() =>
                      setEditingCategory({
                        id: "",
                        label: "",
                        image: "",
                        sort_order: categories.length + 1,
                        is_active: true,
                      })
                    }
                    className="flex items-center gap-1 bg-[#3A2D28] text-white px-3.5 py-1.5 rounded-full text-xs font-bold"
                  >
                    <Plus size={14} />
                    <span>قسم جديد</span>
                  </button>
                </div>

                {editingCategory && (
                  <form
                    onSubmit={handleSaveCategory}
                    className="bg-[#FAF7F2] p-4 rounded-2xl border border-[#E5DACB] space-y-3"
                  >
                    <div className="grid sm:grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        required
                        placeholder="اسم القسم *"
                        value={editingCategory.label}
                        onChange={(e) =>
                          setEditingCategory({ ...editingCategory, label: e.target.value })
                        }
                        className="bg-white border border-[#E5DACB] rounded-xl px-3 py-2 text-xs"
                      />
                      <input
                        type="number"
                        placeholder="الترتيب"
                        value={editingCategory.sort_order}
                        onChange={(e) =>
                          setEditingCategory({ ...editingCategory, sort_order: e.target.value })
                        }
                        className="bg-white border border-[#E5DACB] rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        placeholder="رابط صورة القسم (اختياري)"
                        value={editingCategory.image || ""}
                        onChange={(e) =>
                          setEditingCategory({ ...editingCategory, image: e.target.value })
                        }
                        className="flex-1 bg-white border border-[#E5DACB] rounded-xl px-3 py-2 text-xs"
                      />
                      <label className="cursor-pointer bg-[#F2EBE1] px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1">
                        <Upload size={13} />
                        <span>رفع</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={async (e) => {
                            const url = await uploadImageFile(e.target.files?.[0], "categories");
                            if (url) setEditingCategory({ ...editingCategory, image: url });
                          }}
                        />
                      </label>
                    </div>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingCategory(null)}
                        className="px-3 py-1.5 text-xs text-[#7A6B63]"
                      >
                        إلغاء
                      </button>
                      <button
                        type="submit"
                        className="bg-[#B8925A] text-white px-4 py-1.5 rounded-full text-xs font-bold"
                      >
                        حفظ القسم
                      </button>
                    </div>
                  </form>
                )}

                <div className="space-y-2">
                  {categories.map((cat) => (
                    <div
                      key={cat.id}
                      className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-[#FAF7F2] border border-[#F0E8DC]"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-full bg-[#F2EBE1] overflow-hidden shrink-0 flex items-center justify-center text-xs font-bold text-[#B8925A]">
                          {cat.image ? (
                            <img src={cat.image} alt={cat.label} className="w-full h-full object-cover" />
                          ) : (
                            cat.sort_order
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-sm truncate">{cat.label}</p>
                          <p className="text-[11px] text-[#7A6B63]">ID: {cat.id}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => toggleCategoryActive(cat)}
                          className={`p-1.5 rounded-lg ${cat.is_active ? "text-emerald-700" : "text-gray-400"}`}
                        >
                          {cat.is_active ? <Eye size={15} /> : <EyeOff size={15} />}
                        </button>
                        <button
                          onClick={() => setEditingCategory(cat)}
                          className="p-1.5 text-[#7A6B63] hover:bg-white rounded-lg"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          onClick={() => deleteCategory(cat.id)}
                          className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* الماركات */}
              <div className="bg-white border border-[#E8DFD3] rounded-3xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-base">الماركات ({brands.length})</h3>
                  <button
                    onClick={() =>
                      setEditingBrand({
                        id: "",
                        name: "",
                        logo: "",
                        sort_order: brands.length + 1,
                        is_active: true,
                      })
                    }
                    className="flex items-center gap-1 bg-[#3A2D28] text-white px-3.5 py-1.5 rounded-full text-xs font-bold"
                  >
                    <Plus size={14} />
                    <span>ماركة جديدة</span>
                  </button>
                </div>

                {editingBrand && (
                  <form
                    onSubmit={handleSaveBrand}
                    className="bg-[#FAF7F2] p-4 rounded-2xl border border-[#E5DACB] space-y-3"
                  >
                    <div className="grid sm:grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        required
                        placeholder="اسم الماركة *"
                        value={editingBrand.name}
                        onChange={(e) => setEditingBrand({ ...editingBrand, name: e.target.value })}
                        className="bg-white border border-[#E5DACB] rounded-xl px-3 py-2 text-xs"
                      />
                      <input
                        type="number"
                        placeholder="الترتيب"
                        value={editingBrand.sort_order}
                        onChange={(e) =>
                          setEditingBrand({ ...editingBrand, sort_order: e.target.value })
                        }
                        className="bg-white border border-[#E5DACB] rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        placeholder="رابط الشعار (اختياري)"
                        value={editingBrand.logo || ""}
                        onChange={(e) => setEditingBrand({ ...editingBrand, logo: e.target.value })}
                        className="flex-1 bg-white border border-[#E5DACB] rounded-xl px-3 py-2 text-xs"
                      />
                      <label className="cursor-pointer bg-[#F2EBE1] px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1">
                        <Upload size={13} />
                        <span>رفع</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={async (e) => {
                            const url = await uploadImageFile(e.target.files?.[0], "brands");
                            if (url) setEditingBrand({ ...editingBrand, logo: url });
                          }}
                        />
                      </label>
                    </div>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingBrand(null)}
                        className="px-3 py-1.5 text-xs text-[#7A6B63]"
                      >
                        إلغاء
                      </button>
                      <button
                        type="submit"
                        className="bg-[#B8925A] text-white px-4 py-1.5 rounded-full text-xs font-bold"
                      >
                        حفظ الماركة
                      </button>
                    </div>
                  </form>
                )}

                <div className="space-y-2">
                  {brands.map((b) => (
                    <div
                      key={b.id}
                      className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-[#FAF7F2] border border-[#F0E8DC]"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-white border border-[#E8DFD3] overflow-hidden shrink-0 flex items-center justify-center text-xs font-bold text-[#B8925A]">
                          {b.logo ? (
                            <img src={b.logo} alt={b.name} className="w-full h-full object-contain p-1" />
                          ) : (
                            b.name.slice(0, 2).toUpperCase()
                          )}
                        </div>
                        <p className="font-bold text-sm truncate">{b.name}</p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => setEditingBrand(b)}
                          className="p-1.5 text-[#7A6B63] hover:bg-white rounded-lg"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          onClick={() => deleteBrand(b.id)}
                          className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ================= 4. الطلبات ================= */}
          {activeTab === "orders" && (
            <div className="space-y-4">
              
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setOrderStatusFilter("all")}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold ${
                    orderStatusFilter === "all"
                      ? "bg-[#3A2D28] text-white"
                      : "bg-white border border-[#E8DFD3]"
                  }`}
                >
                  الكل ({orders.length})
                </button>
                {ORDER_STATUSES.map((s) => (
                  <button
                    key={s.value}
                    onClick={() => setOrderStatusFilter(s.value)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold ${
                      orderStatusFilter === s.value
                        ? "bg-[#3A2D28] text-white"
                        : "bg-white border border-[#E8DFD3]"
                    }`}
                  >
                    {s.label} ({orders.filter((o) => o.status === s.value).length})
                  </button>
                ))}
              </div>

              {filteredOrders.length === 0 ? (
                <div className="bg-white border border-[#E8DFD3] rounded-3xl p-12 text-center text-[#7A6B63]">
                  لا توجد طلبات في هذا التصنيف.
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredOrders.map((ord) => {
                    const orderProfit = calculateOrderProfit(ord);
                    return (
                      <div
                        key={ord.id}
                        className="bg-white border border-[#E8DFD3] rounded-2xl p-5 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F0E8DC] pb-3">
                          <div>
                            <h3 className="font-bold text-base">{ord.customer_name}</h3>
                            <p className="text-xs text-[#7A6B63]">
                              {ord.customer_phone} • {ord.delivery_zone} — {ord.address}
                            </p>
                            {ord.notes && (
                              <p className="text-xs text-[#B8925A] mt-1">ملاحظة: {ord.notes}</p>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <div className="text-left ml-2">
                              <p className="font-extrabold text-lg text-[#B8925A]">
                                ${Number(ord.total).toFixed(2)}
                              </p>
                              <p className="text-[11px] font-bold text-emerald-700">
                                الربح التقديري: ${orderProfit.toFixed(2)}
                              </p>
                            </div>

                            {!ord.stock_deducted && ord.status !== "cancelled" ? (
                              <button
                                onClick={() => confirmAndDeductStock(ord)}
                                className="flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-xl text-xs font-bold transition"
                              >
                                <PackageCheck size={14} />
                                <span>تأكيد وخصم المخزون</span>
                              </button>
                            ) : ord.stock_deducted ? (
                              <span className="text-[11px] bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-xl font-bold">
                                ✓ تم خصم المخزون
                              </span>
                            ) : null}

                            <select
                              value={ord.status}
                              onChange={(e) => updateOrderStatus(ord.id, e.target.value)}
                              className="bg-[#FAF7F2] border border-[#E5DACB] rounded-xl px-3 py-1.5 text-xs font-bold"
                            >
                              {ORDER_STATUSES.map((s) => (
                                <option key={s.value} value={s.value}>
                                  {s.label}
                                </option>
                              ))}
                            </select>

                            <button
                              onClick={() => copyShippingSlip(ord)}
                              className="flex items-center gap-1 bg-[#F2EBE1] hover:bg-[#3A2D28] hover:text-white px-3 py-1.5 rounded-xl text-xs font-semibold transition"
                            >
                              <Copy size={13} />
                              <span>بوليصة</span>
                            </button>
                          </div>
                        </div>

                        <ul className="text-xs space-y-1 text-[#5A4B44]">
                          {(ord.items || []).map((item, i) => (
                            <li key={i}>
                              • {item.name} {item.shade ? `(${item.shade.name})` : ""} ×{" "}
                              {item.quantity}
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ================= 5. الخصومات والتوصيل ================= */}
          {activeTab === "marketing" && settings && (
            <div className="space-y-6">
              {/* حد التوصيل المجاني */}
              <div className="bg-white border border-[#E8DFD3] rounded-3xl p-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="font-bold text-base flex items-center gap-2">
                    <Truck size={18} className="text-[#B8925A]" />
                    <span>حد التوصيل المجاني ($)</span>
                  </h3>
                  <p className="text-xs text-[#7A6B63] mt-0.5">
                    يظهر شريط تشجيعي في سلة الزبونة حتى تصل لهذا المبلغ (ضع 0 لتعطيل التوصيل المجاني).
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={settings.free_shipping_threshold ?? 35}
                    onChange={(e) =>
                      setSettings({ ...settings, free_shipping_threshold: e.target.value })
                    }
                    className="w-24 bg-[#FAF7F2] border border-[#E5DACB] rounded-xl px-3 py-2 text-sm font-bold text-center"
                  />
                  <button
                    onClick={() =>
                      saveStoreSettingsPatch(
                        { free_shipping_threshold: Number(settings.free_shipping_threshold || 0) },
                        "تم تحديث حد التوصيل المجاني ✅"
                      )
                    }
                    className="bg-[#B8925A] hover:bg-[#9E7A45] text-white px-5 py-2 rounded-xl text-xs font-bold"
                  >
                    حفظ
                  </button>
                </div>
              </div>

              <div className="grid lg:grid-cols-2 gap-6">
                {/* أكواد الخصم */}
                <div className="bg-white border border-[#E8DFD3] rounded-3xl p-5 space-y-4">
                  <h3 className="font-bold text-base flex items-center gap-2">
                    <Tag size={18} className="text-[#B8925A]" />
                    <span>أكواد الخصم</span>
                  </h3>

                  <form
                    onSubmit={handleAddPromo}
                    className="bg-[#FAF7F2] p-3.5 rounded-2xl border border-[#E5DACB] space-y-2.5"
                  >
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        required
                        placeholder="الكود (مثال: EID15)"
                        value={newPromo.code}
                        onChange={(e) => setNewPromo({ ...newPromo, code: e.target.value })}
                        className="bg-white border border-[#E5DACB] rounded-xl px-3 py-2 text-xs uppercase"
                      />
                      <input
                        type="number"
                        required
                        min="1"
                        max="90"
                        placeholder="نسبة الخصم %"
                        value={newPromo.discountPercent}
                        onChange={(e) =>
                          setNewPromo({ ...newPromo, discountPercent: e.target.value })
                        }
                        className="bg-white border border-[#E5DACB] rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="وصف قصير"
                        value={newPromo.label}
                        onChange={(e) => setNewPromo({ ...newPromo, label: e.target.value })}
                        className="flex-1 bg-white border border-[#E5DACB] rounded-xl px-3 py-2 text-xs"
                      />
                      <button
                        type="submit"
                        className="bg-[#B8925A] text-white px-4 py-2 rounded-xl text-xs font-bold"
                      >
                        إضافة
                      </button>
                    </div>
                  </form>

                  <div className="space-y-2">
                    {promoList.map((promo) => (
                      <div
                        key={promo.code}
                        className="flex items-center justify-between p-3 rounded-2xl bg-[#FAF7F2] border border-[#F0E8DC]"
                      >
                        <div>
                          <span className="font-extrabold text-sm">{promo.code}</span>
                          <span className="mr-2 bg-emerald-100 text-emerald-800 text-[11px] font-bold px-2 py-0.5 rounded-full">
                            {promo.discountPercent}%
                          </span>
                          <p className="text-[11px] text-[#7A6B63] mt-0.5">{promo.label}</p>
                        </div>
                        <button
                          onClick={() => handleDeletePromo(promo.code)}
                          className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* أجور التوصيل */}
                <div className="bg-white border border-[#E8DFD3] rounded-3xl p-5 space-y-4">
                  <h3 className="font-bold text-base flex items-center gap-2">
                    <Truck size={18} className="text-[#B8925A]" />
                    <span>مناطق وأجور التوصيل</span>
                  </h3>

                  <form
                    onSubmit={handleAddZone}
                    className="bg-[#FAF7F2] p-3.5 rounded-2xl border border-[#E5DACB] flex gap-2"
                  >
                    <input
                      type="text"
                      required
                      placeholder="اسم المنطقة / المحافظة"
                      value={newZone.name}
                      onChange={(e) => setNewZone({ ...newZone, name: e.target.value })}
                      className="flex-1 bg-white border border-[#E5DACB] rounded-xl px-3 py-2 text-xs"
                    />
                    <input
                      type="number"
                      step="0.5"
                      required
                      placeholder="الأجر $"
                      value={newZone.fee}
                      onChange={(e) => setNewZone({ ...newZone, fee: e.target.value })}
                      className="w-20 bg-white border border-[#E5DACB] rounded-xl px-2.5 py-2 text-xs"
                    />
                    <button
                      type="submit"
                      className="bg-[#B8925A] text-white px-4 py-2 rounded-xl text-xs font-bold"
                    >
                      إضافة
                    </button>
                  </form>

                  <div className="space-y-2">
                    {zoneList.map((z) => (
                      <div
                        key={z.id}
                        className="flex items-center justify-between gap-2 p-3 rounded-2xl bg-[#FAF7F2] border border-[#F0E8DC]"
                      >
                        <span className="font-bold text-sm">{z.name}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-[#7A6B63]">$</span>
                          <input
                            type="number"
                            step="0.5"
                            defaultValue={z.fee}
                            onBlur={(e) => {
                              if (Number(e.target.value) !== Number(z.fee)) {
                                handleUpdateZoneFee(z.id, e.target.value);
                              }
                            }}
                            className="w-16 bg-white border border-[#E5DACB] rounded-lg px-2 py-1 text-xs font-bold text-center"
                          />
                          <button
                            onClick={() => handleDeleteZone(z.id)}
                            className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================= 6. إعدادات المتجر ================= */}
          {activeTab === "settings" && settings && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                saveStoreSettingsPatch(
                  {
                    whatsapp_number: settings.whatsapp_number,
                    instagram_handle: settings.instagram_handle,
                    instagram_url: settings.instagram_url,
                    announcement: settings.announcement,
                    tagline: settings.tagline,
                    hero_image: settings.hero_image,
                  },
                  "تم تحديث إعدادات المتجر بنجاح ✅"
                );
              }}
              className="bg-white border border-[#E8DFD3] rounded-3xl p-6 max-w-2xl space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold mb-1">رقم الواتساب (بدون +)</label>
                <input
                  type="text"
                  value={settings.whatsapp_number || ""}
                  onChange={(e) => setSettings({ ...settings, whatsapp_number: e.target.value })}
                  className="w-full bg-[#FAF7F2] border border-[#E5DACB] rounded-xl px-4 py-2.5 text-sm"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">اسم حساب إنستغرام</label>
                  <input
                    type="text"
                    value={settings.instagram_handle || ""}
                    onChange={(e) => setSettings({ ...settings, instagram_handle: e.target.value })}
                    className="w-full bg-[#FAF7F2] border border-[#E5DACB] rounded-xl px-4 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">رابط حساب إنستغرام</label>
                  <input
                    type="text"
                    value={settings.instagram_url || ""}
                    onChange={(e) => setSettings({ ...settings, instagram_url: e.target.value })}
                    className="w-full bg-[#FAF7F2] border border-[#E5DACB] rounded-xl px-4 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">نص الشريط الإعلاني</label>
                <input
                  type="text"
                  value={settings.announcement || ""}
                  onChange={(e) => setSettings({ ...settings, announcement: e.target.value })}
                  className="w-full bg-[#FAF7F2] border border-[#E5DACB] rounded-xl px-4 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">العنوان الرئيسي (Tagline)</label>
                <input
                  type="text"
                  value={settings.tagline || ""}
                  onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                  className="w-full bg-[#FAF7F2] border border-[#E5DACB] rounded-xl px-4 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">صورة الواجهة الرئيسية</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={settings.hero_image || ""}
                    onChange={(e) => setSettings({ ...settings, hero_image: e.target.value })}
                    className="flex-1 bg-[#FAF7F2] border border-[#E5DACB] rounded-xl px-4 py-2.5 text-sm"
                  />
                  <label className="cursor-pointer bg-[#F2EBE1] hover:bg-[#E5DACB] px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-1.5">
                    <Upload size={15} />
                    <span>رفع صورة</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const url = await uploadImageFile(e.target.files?.[0], "banners");
                        if (url) setSettings({ ...settings, hero_image: url });
                      }}
                    />
                  </label>
                </div>
              </div>

              <button
                type="submit"
                className="bg-[#B8925A] hover:bg-[#9E7A45] text-white px-6 py-3 rounded-full font-bold text-sm transition"
              >
                حفظ الإعدادات
              </button>
            </form>
          )}
        </main>
      </div>

      {/* ================= نافذة إضافة / تعديل منتج ================= */}
      {isProductModalOpen && editingProduct && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveProduct}
            className="bg-[#FAF7F2] rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 border border-[#E8DFD3]"
          >
            <div className="flex items-center justify-between border-b border-[#E8DFD3] pb-3">
              <h3 className="font-bold text-lg">بيانات المنتج والتكلفة والمخزون</h3>
              <button
                type="button"
                onClick={() => setIsProductModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-[#F2EBE1]"
              >
                <X size={20} />
              </button>
            </div>

            {/* الصور */}
            <div className="bg-white p-3.5 rounded-2xl border border-[#E8DFD3] space-y-3">
              <div className="flex items-center gap-4">
                <div className="w-20 h-24 rounded-xl bg-[#F2EBE1] overflow-hidden shrink-0">
                  {editingProduct.image && (
                    <img src={editingProduct.image} alt="" className="w-full h-full object-cover" />
                  )}
                </div>
                <div className="flex-1 space-y-2">
                  <label className="inline-flex items-center gap-2 cursor-pointer bg-[#3A2D28] text-white px-4 py-2 rounded-full text-xs font-semibold">
                    {uploadingImage ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <Upload size={14} />
                    )}
                    <span>{uploadingImage ? "جاري الرفع..." : "رفع الصورة الرئيسية"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const url = await uploadImageFile(e.target.files?.[0], "products");
                        if (url) setEditingProduct({ ...editingProduct, image: url });
                      }}
                    />
                  </label>
                  <input
                    type="text"
                    placeholder="أو الصق رابط الصورة الرئيسية"
                    value={editingProduct.image}
                    onChange={(e) => setEditingProduct({ ...editingProduct, image: e.target.value })}
                    className="w-full bg-[#FAF7F2] border border-[#E5DACB] rounded-xl px-3 py-1.5 text-xs"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-[#F0E8DC] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold">
                    معرض الصور الإضافية ({(editingProduct.gallery || []).length})
                  </span>
                  <label className="inline-flex items-center gap-1 cursor-pointer bg-[#F2EBE1] hover:bg-[#E5DACB] px-3 py-1.5 rounded-full text-xs font-semibold">
                    <ImagePlus size={14} />
                    <span>إضافة صور</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={(e) => handleGalleryUpload(e.target.files)}
                    />
                  </label>
                </div>
                {(editingProduct.gallery || []).length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {editingProduct.gallery.map((imgUrl, idx) => (
                      <div
                        key={idx}
                        className="relative w-16 h-16 rounded-xl overflow-hidden border border-[#E5DACB]"
                      >
                        <img src={imgUrl} alt="" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => removeGalleryImage(idx)}
                          className="absolute top-0.5 right-0.5 bg-red-600 text-white rounded-full p-0.5"
                        >
                          <X size={11} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">اسم المنتج (عربي) *</label>
                <input
                  type="text"
                  required
                  value={editingProduct.name}
                  onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                  className="w-full bg-white border border-[#E5DACB] rounded-xl px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">الاسم الإنجليزي</label>
                <input
                  type="text"
                  value={editingProduct.english_subtitle}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, english_subtitle: e.target.value })
                  }
                  className="w-full bg-white border border-[#E5DACB] rounded-xl px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">الماركة *</label>
                <input
                  list="brands-datalist"
                  required
                  value={editingProduct.brand}
                  onChange={(e) => setEditingProduct({ ...editingProduct, brand: e.target.value })}
                  className="w-full bg-white border border-[#E5DACB] rounded-xl px-3 py-2 text-sm"
                />
                <datalist id="brands-datalist">
                  {brands.map((b) => (
                    <option key={b.id} value={b.name} />
                  ))}
                </datalist>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">القسم الأساسي *</label>
                <select
                  value={editingProduct.category}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, category: e.target.value })
                  }
                  className="w-full bg-white border border-[#E5DACB] rounded-xl px-3 py-2 text-sm"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* الأسعار والتكلفة والمخزون */}
            <div className="bg-white p-3.5 rounded-2xl border border-[#E8DFD3] space-y-3">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold mb-1">سعر البيع ($) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={editingProduct.price}
                    onChange={(e) => setEditingProduct({ ...editingProduct, price: e.target.value })}
                    className="w-full bg-[#FAF7F2] border border-[#E5DACB] rounded-xl px-3 py-2 text-sm font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-emerald-700 mb-1">
                    سعر التكلفة (سري)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={editingProduct.cost_price}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, cost_price: e.target.value })
                    }
                    className="w-full bg-emerald-50/50 border border-emerald-200 rounded-xl px-3 py-2 text-sm font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold mb-1">قبل الخصم ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={editingProduct.original_price}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, original_price: e.target.value })
                    }
                    className="w-full bg-[#FAF7F2] border border-[#E5DACB] rounded-xl px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold mb-1">الكمية المتوفرة</label>
                  <input
                    type="number"
                    min="0"
                    disabled={(editingProduct.shades || []).length > 0}
                    value={
                      (editingProduct.shades || []).length > 0
                        ? editingProduct.shades.reduce((s, x) => s + Number(x.stock ?? 0), 0)
                        : editingProduct.stock_quantity
                    }
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, stock_quantity: e.target.value })
                    }
                    className="w-full bg-[#FAF7F2] border border-[#E5DACB] rounded-xl px-3 py-2 text-sm font-bold disabled:opacity-60"
                  />
                </div>
              </div>
              <p className="text-xs text-emerald-700 font-semibold">
                هامش الربح المتوقع للقطعة: ${editMargin.toFixed(2)}{" "}
                {Number(editingProduct.price) > 0
                  ? `(${Math.round((editMargin / Number(editingProduct.price)) * 100)}%)`
                  : ""}
              </p>
            </div>

            {/* درجات الألوان مع مخزون كل درجة */}
            <div className="bg-white p-3.5 rounded-2xl border border-[#E8DFD3] space-y-2.5">
              <label className="block text-xs font-bold">
                درجات الألوان ومخزون كل درجة (للمكياج)
              </label>
              <div className="space-y-2">
                {(editingProduct.shades || []).map((s, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between gap-2 bg-[#FAF7F2] border border-[#E5DACB] px-3 py-1.5 rounded-xl text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="w-4 h-4 rounded-full border"
                        style={{ backgroundColor: s.hex }}
                      />
                      <span className="font-bold">{s.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-[#7A6B63]">الكمية:</span>
                      <input
                        type="number"
                        min="0"
                        value={s.stock ?? 5}
                        onChange={(e) => updateShadeStock(idx, e.target.value)}
                        className="w-16 bg-white border border-[#E5DACB] rounded-lg px-2 py-1 text-xs font-bold text-center"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setEditingProduct((prev) => ({
                            ...prev,
                            shades: prev.shades.filter((_, i) => i !== idx),
                          }))
                        }
                        className="text-red-500 p-1"
                      >
                        <X size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
                            <div className="mb-3">
                <BulkShadePicker onAddShades={addBulkShadesToEditing} />
              </div>

              <div className="flex flex-wrap gap-2">
                <input
                  type="color"
                  value={newShade.hex}
                  onChange={(e) => setNewShade({ ...newShade, hex: e.target.value })}
                  className="w-9 h-9 rounded-lg border cursor-pointer"
                />
                <input
                  type="text"
                  placeholder="اسم الدرجة (مثال: Love Cake)"
                  value={newShade.name}
                  onChange={(e) => setNewShade({ ...newShade, name: e.target.value })}
                  className="flex-1 bg-[#FAF7F2] border border-[#E5DACB] rounded-xl px-3 py-1.5 text-xs"
                />
                <input
                  type="number"
                  min="0"
                  placeholder="الكمية"
                  value={newShade.stock}
                  onChange={(e) => setNewShade({ ...newShade, stock: e.target.value })}
                  className="w-20 bg-[#FAF7F2] border border-[#E5DACB] rounded-xl px-2.5 py-1.5 text-xs text-center"
                />
                <button
                  type="button"
                  onClick={addShadeToEditing}
                  className="bg-[#3A2D28] text-white px-3 py-1.5 rounded-xl text-xs font-semibold"
                >
                  + إضافة درجة
                </button>
              </div>
            </div>

            {/* أقسام إضافية */}
            <div className="bg-white p-3.5 rounded-2xl border border-[#E8DFD3] space-y-2">
              <label className="block text-xs font-bold">إظهار المنتج أيضاً في أقسام إضافية:</label>
              <div className="flex flex-wrap gap-2">
                {categories
                  .filter((c) => c.id !== editingProduct.category)
                  .map((c) => {
                    const checked = (editingProduct.extra_categories || []).includes(c.id);
                    return (
                      <button
                        type="button"
                        key={c.id}
                        onClick={() => toggleExtraCategory(c.id)}
                        className={`px-3 py-1 rounded-full text-xs font-semibold border transition ${
                          checked
                            ? "bg-[#3A2D28] text-white border-[#3A2D28]"
                            : "bg-[#FAF7F2] text-[#7A6B63] border-[#E5DACB]"
                        }`}
                      >
                        {checked ? "✓ " : "+ "}
                        {c.label}
                      </button>
                    );
                  })}
              </div>
            </div>

            {/* نوع البشرة */}
            <div className="bg-white p-3.5 rounded-2xl border border-[#E8DFD3] space-y-2">
              <label className="block text-xs font-bold">مناسب لأنواع البشرة:</label>
              <div className="flex flex-wrap gap-2">
                {SKIN_TYPE_OPTIONS.map((skin) => {
                  const checked = (editingProduct.skin_types || []).includes(skin);
                  return (
                    <button
                      type="button"
                      key={skin}
                      onClick={() => toggleSkinType(skin)}
                      className={`px-3 py-1 rounded-full text-xs font-semibold border transition ${
                        checked
                          ? "bg-[#B8925A] text-white border-[#B8925A]"
                          : "bg-[#FAF7F2] text-[#7A6B63] border-[#E5DACB]"
                      }`}
                    >
                      {skin}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">الشارة</label>
                <input
                  type="text"
                  value={editingProduct.badge}
                  onChange={(e) => setEditingProduct({ ...editingProduct, badge: e.target.value })}
                  className="w-full bg-white border border-[#E5DACB] rounded-xl px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">الترتيب</label>
                <input
                  type="number"
                  value={editingProduct.sales_rank}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, sales_rank: e.target.value })
                  }
                  className="w-full bg-white border border-[#E5DACB] rounded-xl px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">الفائدة الأساسية / الوصف</label>
              <textarea
                rows={2}
                value={editingProduct.key_benefit}
                onChange={(e) =>
                  setEditingProduct({ ...editingProduct, key_benefit: e.target.value })
                }
                className="w-full bg-white border border-[#E5DACB] rounded-xl px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">طريقة الاستخدام</label>
              <textarea
                rows={2}
                value={editingProduct.how_to_use}
                onChange={(e) =>
                  setEditingProduct({ ...editingProduct, how_to_use: e.target.value })
                }
                className="w-full bg-white border border-[#E5DACB] rounded-xl px-3 py-2 text-sm"
              />
            </div>

            <div className="flex items-center gap-5 pt-1">
              <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingProduct.in_stock}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, in_stock: e.target.checked })
                  }
                />
                <span>متوفر في المخزون</span>
              </label>
              <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingProduct.is_bundle}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, is_bundle: e.target.checked })
                  }
                />
                <span>بوكس توفير (Bundle)</span>
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-[#E8DFD3]">
              <button
                type="button"
                onClick={() => setIsProductModalOpen(false)}
                className="px-5 py-2.5 rounded-full text-sm font-semibold text-[#7A6B63]"
              >
                إلغاء
              </button>
              <button
                type="submit"
                className="flex items-center gap-1.5 bg-[#B8925A] hover:bg-[#9E7A45] text-white px-6 py-2.5 rounded-full text-sm font-bold"
              >
                <CheckCircle2 size={16} />
                <span>حفظ المنتج</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
