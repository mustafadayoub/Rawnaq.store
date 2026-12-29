import { useEffect, useRef, useState } from "react";
import {
  Pipette,
  Upload,
  Trash2,
  Plus,
  RotateCcw,
  AlertCircle,
  Sparkles,
} from "lucide-react";

export default function BulkShadePicker({ onAddShades }) {
  const [pickedColors, setPickedColors] = useState([]);
  const [namesText, setNamesText] = useState("");
  const [defaultStock, setDefaultStock] = useState(5);
  const [manualColor, setManualColor] = useState("#D8A48F");
  const [imageUrl, setImageUrl] = useState(null);
  const [isOpen, setIsOpen] = useState(false);

  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);

  // رسم الصورة على الـ Canvas لالتقاط اللون بدقة البكسل
  useEffect(() => {
    if (!imageUrl || !canvasRef.current) return;
    const img = new Image();
    img.onload = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(img, 0, 0);
    };
    img.src = imageUrl;

    return () => {
      URL.revokeObjectURL(imageUrl);
    };
  }, [imageUrl]);

  // تحويل نص الأسماء إلى مصفوفة (يدعم سطر لكل اسم أو الفواصل)
  const parsedNames = (
    namesText.includes("\n") ? namesText.split("\n") : namesText.split(/[,،]+/)
  )
    .map((n) => n.trim())
    .filter(Boolean);

  // تحميل صورة من الجهاز
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageUrl(URL.createObjectURL(file));
  };

  // لصق لقطة شاشة مباشرة بـ Ctrl + V
  const handlePaste = (e) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of items) {
      if (item.type.startsWith("image/")) {
        const file = item.getAsFile();
        if (file) {
          setImageUrl(URL.createObjectURL(file));
          e.preventDefault();
          break;
        }
      }
    }
  };

  // التقاط اللون بنقرة مباشرة على صورة الشارت
  const handleCanvasClick = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = Math.min(
      canvas.width - 1,
      Math.max(0, Math.floor((e.clientX - rect.left) * scaleX))
    );
    const y = Math.min(
      canvas.height - 1,
      Math.max(0, Math.floor((e.clientY - rect.top) * scaleY))
    );

    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const [r, g, b] = ctx.getImageData(x, y, 1, 1).data;
    const hex =
      "#" +
      [r, g, b]
        .map((v) => v.toString(16).padStart(2, "0"))
        .join("")
        .toUpperCase();

    const relX = ((e.clientX - rect.left) / rect.width) * 100;
    const relY = ((e.clientY - rect.top) / rect.height) * 100;

    setPickedColors((prev) => [
      ...prev,
      { id: `${Date.now()}-${Math.random()}`, hex, pin: { x: relX, y: relY } },
    ]);
  };

  // التقاط لون من أي مكان على الشاشة عبر EyeDropper (Chrome / Edge)
  const handleEyeDropper = async () => {
    if (!("EyeDropper" in window)) {
      alert(
        "متصفحك لا يدعم القطارة الشاملة. استخدم Chrome أو Edge، أو الصق صورة الألوان وانقر عليها مباشرة."
      );
      return;
    }
    try {
      const eyeDropper = new window.EyeDropper();
      const result = await eyeDropper.open();
      setPickedColors((prev) => [
        ...prev,
        {
          id: `${Date.now()}-${Math.random()}`,
          hex: result.sRGBHex.toUpperCase(),
          pin: null,
        },
      ]);
    } catch {
      // المستخدم ألغى الالتقاط بزر Esc
    }
  };

  const addManualColor = () => {
    setPickedColors((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random()}`,
        hex: manualColor.toUpperCase(),
        pin: null,
      },
    ]);
  };

  const removeColor = (id) => {
    setPickedColors((prev) => prev.filter((c) => c.id !== id));
  };

  const resetAll = () => {
    setPickedColors([]);
    setNamesText("");
  };

  const handleApplyAll = () => {
    if (pickedColors.length === 0) return;

    const mergedShades = pickedColors.map((colorObj, idx) => ({
      name: parsedNames[idx] || `درجة ${idx + 1}`,
      hex: colorObj.hex,
      stock: Math.max(0, Number(defaultStock) || 0),
    }));

    onAddShades(mergedShades);
    resetAll();
    setImageUrl(null);
    setIsOpen(false);
  };

  const hasCountMismatch =
    parsedNames.length > 0 && parsedNames.length !== pickedColors.length;

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-dashed border-[#B8925A] bg-[#FAF7F2] text-[#3A2D28] hover:bg-[#F3ECE1] transition text-sm font-medium"
      >
        <Sparkles className="w-4 h-4 text-[#B8925A]" />
        إضافة درجات متعددة بسرعة (التقاط متتابع + قائمة أسماء)
      </button>
    );
  }

  return (
    <div
      onPaste={handlePaste}
      tabIndex={0}
      className="rounded-2xl border border-[#E8DFD3] bg-[#FAF7F2] p-4 space-y-4 focus:outline-none focus:ring-2 focus:ring-[#B8925A]/40"
    >
      {/* العنوان */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#B8925A]" />
          <h4 className="font-bold text-sm text-[#3A2D28]">
            إضافة الدرجات دفعة واحدة
          </h4>
        </div>
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          className="text-xs text-[#7A6B63] hover:text-[#3A2D28]"
        >
          إغلاق
        </button>
      </div>

      {/* الخطوة 1: أدوات التقاط الألوان */}
      <div className="space-y-3">
        <p className="text-xs font-semibold text-[#3A2D28]">
          1) التقط الألوان بالترتيب (نقرة لكل لون):
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#3A2D28] text-white text-xs font-medium hover:opacity-90"
          >
            <Upload className="w-3.5 h-3.5" />
            رفع صورة الألوان (أو الصق بـ Ctrl+V)
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />

          <button
            type="button"
            onClick={handleEyeDropper}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-[#E8DFD3] text-[#3A2D28] text-xs font-medium hover:border-[#B8925A]"
          >
            <Pipette className="w-3.5 h-3.5 text-[#B8925A]" />
            قطارة الشاشة
          </button>

          <div className="flex items-center gap-1 bg-white border border-[#E8DFD3] rounded-xl px-2 py-1">
            <input
              type="color"
              value={manualColor}
              onChange={(e) => setManualColor(e.target.value)}
              className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent"
            />
            <button
              type="button"
              onClick={addManualColor}
              className="text-xs px-2 py-1 rounded-lg bg-[#FAF7F2] hover:bg-[#E8DFD3] text-[#3A2D28]"
            >
              + أضف
            </button>
          </div>
        </div>

        {/* منطقة صورة الشارت للنقر المتتابع */}
        {imageUrl && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] text-[#7A6B63]">
              <span>انقر مباشرة فوق كل لون في الصورة لإضافته تلقائياً:</span>
              <button
                type="button"
                onClick={() => setImageUrl(null)}
                className="text-red-600 hover:underline"
              >
                إزالة الصورة
              </button>
            </div>
            <div className="relative inline-block max-w-full rounded-xl overflow-hidden border border-[#E8DFD3] bg-white">
              <canvas
                ref={canvasRef}
                onClick={handleCanvasClick}
                className="block max-w-full max-h-80 w-auto h-auto cursor-crosshair select-none"
              />
              {pickedColors.map((item, idx) =>
                item.pin ? (
                  <span
                    key={item.id}
                    style={{ left: `${item.pin.x}%`, top: `${item.pin.y}%` }}
                    className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-[#3A2D28] text-white text-[10px] font-bold flex items-center justify-center border-2 border-white shadow"
                  >
                    {idx + 1}
                  </span>
                ) : null
              )}
            </div>
          </div>
        )}
      </div>

      {/* معاينة الألوان الملتقطة + مطابقتها الحية مع الأسماء */}
      {pickedColors.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#3A2D28]">
              الألوان الملتقطة ({pickedColors.length}):
            </span>
            <button
              type="button"
              onClick={resetAll}
              className="flex items-center gap-1 text-[11px] text-red-600 hover:underline"
            >
              <RotateCcw className="w-3 h-3" />
              مسح الكل
            </button>
          </div>

          <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto p-2 rounded-xl bg-white border border-[#E8DFD3]">
            {pickedColors.map((c, idx) => (
              <div
                key={c.id}
                className="flex items-center gap-1.5 pl-2 pr-1.5 py-1 rounded-full bg-[#FAF7F2] border border-[#E8DFD3] text-xs"
              >
                <span className="text-[10px] font-bold text-[#7A6B63]">
                  {idx + 1}.
                </span>
                <span
                  className="w-4 h-4 rounded-full border border-black/15 shrink-0"
                  style={{ backgroundColor: c.hex }}
                  title={c.hex}
                />
                <span className="text-[#3A2D28] max-w-[110px] truncate">
                  {parsedNames[idx] || (
                    <span className="text-[#7A6B63]/70">{c.hex}</span>
                  )}
                </span>
                <button
                  type="button"
                  onClick={() => removeColor(c.id)}
                  className="text-[#7A6B63] hover:text-red-600"
                  title="حذف هذا اللون"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* الخطوة 2: إدخال الأسماء والمخزون الافتراضي */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <div className="sm:col-span-3 space-y-1">
          <label className="block text-xs font-semibold text-[#3A2D28]">
            2) الصق أو اكتب أسماء الدرجات بالترتيب (كل اسم في سطر):
          </label>
          <textarea
            rows={4}
            value={namesText}
            onChange={(e) => setNamesText(e.target.value)}
            placeholder={"Chantilly\nVanilla\nWarm Ivory\nSand\nCaramel"}
            className="w-full rounded-xl border border-[#E8DFD3] bg-white p-2.5 text-xs text-[#3A2D28] focus:outline-none focus:border-[#B8925A]"
          />
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-semibold text-[#3A2D28]">
            المخزون الافتراضي
          </label>
          <input
            type="number"
            min="0"
            value={defaultStock}
            onChange={(e) => setDefaultStock(e.target.value)}
            className="w-full rounded-xl border border-[#E8DFD3] bg-white p-2.5 text-xs text-[#3A2D28] focus:outline-none focus:border-[#B8925A]"
          />
          <p className="text-[11px] text-[#7A6B63]">
            يُطبَّق على جميع الدرجات ويمكنك تعديله لاحقاً.
          </p>
        </div>
      </div>

      {/* تنبيه في حال اختلاف عدد الألوان عن عدد الأسماء */}
      {hasCountMismatch && (
        <div className="flex items-center gap-2 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>
            عدد الألوان ({pickedColors.length}) لا يطابق عدد الأسماء (
            {parsedNames.length}). تأكد من الترتيب أو سيُسمّى الباقي تلقائياً.
          </span>
        </div>
      )}

      {/* الخطوة 3: زر الدمج والإضافة */}
      <button
        type="button"
        disabled={pickedColors.length === 0}
        onClick={handleApplyAll}
        className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#3A2D28] text-white text-sm font-bold hover:opacity-95 disabled:opacity-40 disabled:cursor-not-allowed transition"
      >
        <Plus className="w-4 h-4" />
        إضافة {pickedColors.length > 0 ? pickedColors.length : ""} درجة دفعة
        واحدة إلى المنتج
      </button>
    </div>
  );
}
