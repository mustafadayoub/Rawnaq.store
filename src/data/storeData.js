export const STORE_CONFIG = {
  brandNameAr: "رَوْنَق",
  brandNameEn: "RAWNAQ",
  tagline: "جمالكِ يستحق الأصلي دائماً",
  // ضع رقم الواتساب الحقيقي بالصيغة الدولية بدون + أو مسافات
  whatsappNumber: "963900000000",
  instagramHandle: "@rawnaq.sy",
  instagramUrl: "https://instagram.com/rawnaq.sy",
  currencySymbol: "$",
  announcement:
    "✨ منتجات أصلية 100% ومضمونة | خصم 10% على أول طلب باستخدام كود: RAWNAQ10",
  heroImage:
    "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=1400&q=85",
  promoCodes: {
    RAWNAQ10: {
      code: "RAWNAQ10",
      discountPercent: 10,
      label: "خصم 10% على أول طلب",
    },
  },
  deliveryZones: [
    { id: "idlib", name: "إدلب وريفها", fee: 2 },
    { id: "aleppo", name: "حلب", fee: 3 },
    { id: "damascus", name: "دمشق وريفها", fee: 3.5 },
    { id: "hama", name: "حماة", fee: 3 },
    { id: "homs", name: "حمص", fee: 3 },
    { id: "latakia", name: "اللاذقية وطرطوس", fee: 4 },
  ],
};

export const CATEGORIES = [
  { id: "all", label: "الكل" },
  { id: "skincare", label: "العناية بالبشرة" },
  { id: "sheglam", label: "مكياج SHEGLAM" },
  { id: "lips", label: "الشفايف" },
  { id: "bundles", label: "البوكسات والعروض" },
];

export const SKIN_TYPES = [
  { id: "all", label: "كل أنواع البشرة" },
  { id: "دهنية", label: "دهنية" },
  { id: "جافة", label: "جافة" },
  { id: "مختلطة", label: "مختلطة" },
  { id: "حساسة", label: "حساسة" },
];

export const PRODUCTS = [
  {
    id: "sheglam-color-bloom-blush",
    name: "بلاشر سائل SHEGLAM Color Bloom",
    englishSubtitle: "SHEGLAM Color Bloom Liquid Blush",
    brand: "SHEGLAM",
    category: "sheglam",
    price: 8.5,
    originalPrice: 10,
    badge: "الأكثر مبيعاً",
    isBestSeller: true,
    salesRank: 1,
    image:
      "https://images.unsplash.com/photo-1631214524020-7e18db9a8f92?auto=format&fit=crop&w=900&q=80",
    skinTypes: ["دهنية", "جافة", "مختلطة", "حساسة"],
    shades: [
      { name: "Love Cake", arabicName: "لوف كيك — وردي ناعم", hex: "#E796A5" },
      { name: "Devoted", arabicName: "ديفوتد — توتي دافئ", hex: "#C85B6C" },
      { name: "Rose Ritual", arabicName: "روز ريتشوال — وردي كلاسيكي", hex: "#B56576" },
      { name: "Petal Talk", arabicName: "بيتال توك — خوخي وردي", hex: "#F0B2B0" },
    ],
    keyBenefit:
      "تركيبة جل-كريمية خفيفة تندمج بسلاسة مع البشرة لتمنحكِ توريداً طبيعياً مخملياً يدوم طوال اليوم دون تكتل.",
    suitableFor:
      "مثالي لجميع أنواع البشرة (الدهنية، الجافة، المختلطة والحساسة) بفضل تركيبته الغنية بفيتامين C الخالية من الكحول.",
    howToUse:
      "ضعي نقطتين باستخدام الإسفنجة المدمجة على أعلى الوجنتين، ثم ادمجيه بلطف بأطراف الأصابع أو فرشاة البلاشر.",
    authenticityNote:
      "منتج أصلي 100% من SHEGLAM — مختوم ومرفق برقم Batch Code قابل للتحقق قبل الاستلام.",
  },
  {
    id: "sheglam-pout-perfect-lip",
    name: "ملمّع ومكبّر الشفاه SHEGLAM Pout-Perfect",
    englishSubtitle: "SHEGLAM Pout-Perfect Shine Lip Plumper",
    brand: "SHEGLAM",
    category: "lips",
    extraCategories: ["sheglam"],
    price: 7.5,
    originalPrice: null,
    badge: "جديد",
    isBestSeller: true,
    salesRank: 2,
    image:
      "https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=900&q=80",
    skinTypes: ["جافة", "حساسة", "مختلطة", "دهنية"],
    shades: [
      { name: "First Crush", arabicName: "فيرست كراش — وردي نود", hex: "#D98C8C" },
      { name: "Sepia Kiss", arabicName: "سيبيا كيس — بني نود دافئ", hex: "#A5685B" },
      { name: "Pink Flamingo", arabicName: "بينك فلامنغو — وردي مشرق", hex: "#E598A8" },
    ],
    keyBenefit:
      "لمعة زجاجية فاخرة تمنح الشفاه امتلاءً طبيعياً وترطيباً عميقاً بزيت جوز الهند المغذي دون أي لزوجة.",
    suitableFor: "مناسب للشفاه الجافة والحساسة ولجميع الإطلالات اليومية.",
    howToUse:
      "أديري القاعدة بنقرة خفيفة ومرّريه مباشرة على الشفاه بمفرده أو فوق محدد الشفاه النود.",
    authenticityNote:
      "منتج أصلي 100% من SHEGLAM — مختوم ومرفق برقم Batch Code قابل للفحص.",
  },
  {
    id: "sheglam-sun-sculpt-contour",
    name: "كونتور سائل SHEGLAM Sun Sculpt",
    englishSubtitle: "SHEGLAM Sun Sculpt Liquid Contour",
    brand: "SHEGLAM",
    category: "sheglam",
    price: 8.5,
    originalPrice: null,
    badge: "أصلي 100%",
    isBestSeller: false,
    salesRank: 5,
    image:
      "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=900&q=80",
    skinTypes: ["دهنية", "مختلطة", "جافة"],
    shades: [
      { name: "Soft Tan", arabicName: "سوفت تان — بني بارد ناعم", hex: "#A9826B" },
      { name: "Warm Honey", arabicName: "وورم هاني — برونزي دافئ", hex: "#946B54" },
    ],
    keyBenefit:
      "ينحت ملامح الوجه بدقة وسهولة بفضل قوامه السائل سريع الدمج الذي يعطي ظلالاً طبيعية بدون بقع.",
    suitableFor: "مناسب للبشرة الدهنية والمختلطة والجافة، ولا يسبب انسداد المسام.",
    howToUse:
      "طبّقي نقاطاً خفيفة أسفل عظمة الخد، جوانب الأنف، وخط الفك، ثم ادمجيها للأعلى بفرشاة كثيفة أو بيوتي بلندر.",
    authenticityNote:
      "منتج أصلي 100% من SHEGLAM — مختوم ومضمون مع إمكانية فحص الباركود.",
  },
  {
    id: "cerave-foaming-cleanser",
    name: "غسول الوجه الرغوي CeraVe",
    englishSubtitle: "CeraVe Foaming Facial Cleanser (236ml)",
    brand: "CeraVe",
    category: "skincare",
    price: 16,
    originalPrice: 18.5,
    badge: "الأكثر مبيعاً",
    isBestSeller: true,
    salesRank: 3,
    image:
      "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=900&q=80",
    skinTypes: ["دهنية", "مختلطة", "حساسة"],
    shades: [],
    keyBenefit:
      "ينظّف المسام بعمق ويزيل الدهون الزائدة دون تجريد البشرة من رطوبتها بفضل 3 سيراميدات أساسية والنياسيناميد.",
    suitableFor: "مصمم خصيصاً للبشرة العادية إلى الدهنية والمختلطة، وخالٍ من العطور.",
    howToUse:
      "بلّلي الوجه بماء فاتر، دلكي كمية مناسبة بلطف بحركات دائرية لمدة 30 ثانية ثم اشطفي جيداً صباحاً ومساءً.",
    authenticityNote:
      "منتج أصلي 100% مستورد — مرفق بـ Batch Code للتحقق الفوري.",
  },
  {
    id: "the-ordinary-niacinamide",
    name: "سيروم النياسيناميد 10% + زنك 1%",
    englishSubtitle: "The Ordinary Niacinamide 10% + Zinc 1%",
    brand: "The Ordinary",
    category: "skincare",
    price: 12,
    originalPrice: null,
    badge: "أصلي 100%",
    isBestSeller: true,
    salesRank: 4,
    image:
      "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=900&q=80",
    skinTypes: ["دهنية", "مختلطة"],
    shades: [],
    keyBenefit:
      "يقلّص مظهر المسام الواسعة، ينظّم إفراز الزيوت، ويوحّد لون البشرة ويخفف آثار الحبوب بفعالية عالية.",
    suitableFor: "مثالي للبشرة الدهنية والمختلطة والمعرّضة للشوائب.",
    howToUse:
      "ضعي 3 قطرات على بشرة نظيفة وجافة صباحاً ومساءً قبل الكريم المرطب.",
    authenticityNote:
      "منتج أصلي 100% من DECIEM Canada — مع ضمان فحص الـ Batch Code.",
  },
  {
    id: "la-roche-posay-anthelios",
    name: "واقي الشمس La Roche-Posay Anthelios",
    englishSubtitle: "La Roche-Posay Anthelios Invisible Fluid SPF 50+",
    brand: "La Roche-Posay",
    category: "skincare",
    price: 22,
    originalPrice: 25,
    badge: "أصلي 100%",
    isBestSeller: false,
    salesRank: 6,
    image:
      "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=900&q=80",
    skinTypes: ["حساسة", "دهنية", "مختلطة", "جافة"],
    shades: [],
    keyBenefit:
      "حماية فائقة جداً من أشعة UVA و UVB بتركيبة خفيفة غير مرئية لا تترك أي أثر أبيض أو لمعان دهني.",
    suitableFor: "آمن جداً للبشرة الحساسة وجميع أنواع البشرة، ومقاوم للماء والتعرق.",
    howToUse:
      "رجّي العبوة جيداً ووزعي كمية كافية قبل التعرض للشمس بـ 15 دقيقة، يُجدّد كل ساعتين.",
    authenticityNote:
      "منتج فرنسي أصلي 100% — مختوم مع رقم تشغيلة قابل للتحقق.",
  },
  {
    id: "cosrx-snail-mucin",
    name: "إيسنس الحلزون المرطّب COSRX 96%",
    englishSubtitle: "COSRX Advanced Snail 96 Mucin Power Essence",
    brand: "COSRX",
    category: "skincare",
    price: 19,
    originalPrice: 22,
    badge: "الأكثر مبيعاً",
    isBestSeller: true,
    salesRank: 7,
    image:
      "https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?auto=format&fit=crop&w=900&q=80",
    skinTypes: ["جافة", "حساسة", "مختلطة"],
    shades: [],
    keyBenefit:
      "يمنح البشرة امتلاءً وترطيباً زجاجياً كورياً فورياً، ويعيد بناء حاجز البشرة المتضرر ويهدئ الاحمرار.",
    suitableFor: "مثالي للبشرة الجافة، الباهتة، والحساسة التي تحتاج نضارة عميقة.",
    howToUse:
      "بعد الغسول والتونر، ضعي ضغطتين على بشرة رطبة قليلاً وطبطبي بلطف حتى الامتصاص التام.",
    authenticityNote:
      "منتج كوري أصلي 100% من COSRX — مرفق بملصق التحقق الرسمي.",
  },
  {
    id: "laneige-lip-mask",
    name: "ماسك ترطيب الشفاه الليلي Laneige",
    englishSubtitle: "Laneige Lip Sleeping Mask — Berry (20g)",
    brand: "Laneige",
    category: "lips",
    extraCategories: ["skincare"],
    price: 17.5,
    originalPrice: null,
    badge: "جديد",
    isBestSeller: false,
    salesRank: 8,
    image:
      "https://images.unsplash.com/photo-1616683693504-3ea7e9ad6fec?auto=format&fit=crop&w=900&q=80",
    skinTypes: ["جافة", "حساسة", "مختلطة", "دهنية"],
    shades: [
      { name: "Berry", arabicName: "بيري — التوت الأصلي", hex: "#E28B9C" },
      { name: "Sweet Candy", arabicName: "سويت كاندي — وردي سكري", hex: "#F2B6C1" },
    ],
    keyBenefit:
      "يذيب القشور الجافة أثناء النوم ليمنحكِ شفاه ناعمة، ممتلئة ووردية في الصباح بفيتامين C ومضادات الأكسدة.",
    suitableFor: "مثالي للشفاه المتشققة والجافة جداً.",
    howToUse:
      "ضعي طبقة غنية قبل النوم باستخدام الملعقة المرفقة، وامسحيها بلطف في الصباح.",
    authenticityNote: "منتج كوري أصلي 100% ومختوم بضمان رَوْنَق.",
  },
  {
    id: "bundle-daily-glow",
    name: "بوكس روتين النضارة اليومي",
    englishSubtitle: "Daily Glow Skincare Set (3 Full-Size Items)",
    brand: "RAWNAQ Sets",
    category: "bundles",
    extraCategories: ["skincare"],
    price: 41,
    originalPrice: 47,
    badge: "وفّري 13%",
    isBestSeller: true,
    isBundle: true,
    salesRank: 9,
    bundleItems: [
      "غسول CeraVe الرغوي 236ml",
      "سيروم The Ordinary نياسيناميد",
      "إيسنس الحلزون COSRX 96%",
    ],
    image:
      "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?auto=format&fit=crop&w=900&q=80",
    skinTypes: ["مختلطة", "دهنية", "جافة"],
    shades: [],
    keyBenefit:
      "روتين متكامل من 3 خطوات أساسية للتنظيف العميق، توحيد اللون، والترطيب الزجاجي بسعر توفير خاص.",
    suitableFor: "مناسب للبشرة المختلطة والدهنية والباهتة.",
    howToUse:
      "الخطوة 1: غسول CeraVe — الخطوة 2: إيسنس COSRX — الخطوة 3: سيروم النياسيناميد.",
    authenticityNote: "جميع منتجات البوكس أصلية 100% وتصل بتغليف رَوْنَق الفاخر.",
  },
  {
    id: "bundle-sheglam-soft-glam",
    name: "بوكس إطلالة SHEGLAM الناعمة",
    englishSubtitle: "SHEGLAM Soft Glam Trio Box",
    brand: "SHEGLAM",
    category: "bundles",
    extraCategories: ["sheglam", "lips"],
    price: 21,
    originalPrice: 24.5,
    badge: "وفّري 14%",
    isBestSeller: true,
    isBundle: true,
    salesRank: 10,
    bundleItems: [
      "بلاشر سائل Color Bloom (Love Cake)",
      "كونتور سائل Sun Sculpt (Soft Tan)",
      "ملمّع الشفاه Pout-Perfect (First Crush)",
    ],
    image:
      "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=900&q=80",
    skinTypes: ["دهنية", "جافة", "مختلطة", "حساسة"],
    shades: [],
    keyBenefit:
      "ثلاثي SHEGLAM الأكثر طلباً لإطلالة يومية ناعمة ومشرقة خلال 5 دقائق فقط وبسعر مميز.",
    suitableFor: "يناسب جميع ألوان وأنواع البشرة لإطلالة نود طبيعية.",
    howToUse:
      "حدّدي الوجه بالكونتور، أضيفي لمسة البلاشر الوردي، واختمي بلمعة الشفاه الزجاجية.",
    authenticityNote: "ثلاثي أصلي 100% من SHEGLAM بعلبة هدايا أنيقة من رَوْنَق.",
  },
];
