import React, { useRef, useEffect, useState } from "react";
import { Sliders, RefreshCw, Sun, CheckCircle, Flame, Eye, Edit2 } from "lucide-react";

interface ImagePreprocessorProps {
  imageSrc: string; // Base64 or object URL of original image
  onProcessed: (processedBase64: string) => void;
  onCancel: () => void;
  isProcessingOCR: boolean;
}

export const ImagePreprocessor: React.FC<ImagePreprocessorProps> = ({
  imageSrc,
  onProcessed,
  onCancel,
  isProcessingOCR,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  // States for preprocessing sliders
  const [contrast, setContrast] = useState<number>(180); // 100 to 300
  const [brightness, setBrightness] = useState<number>(120); // 50 to 150
  const [binarize, setBinarize] = useState<boolean>(false);
  const [binarizeThreshold, setBinarizeThreshold] = useState<number>(128); // 0 to 255
  const [grayscale, setGrayscale] = useState<boolean>(true);

  // Load and apply filters
  const applyFilters = () => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Determine dimensions (fit max size of 1024 px to optimize latency)
    const MAX_DIM = 1024;
    let w = img.naturalWidth || img.width || 800;
    let h = img.naturalHeight || img.height || 600;

    if (w > MAX_DIM || h > MAX_DIM) {
      if (w > h) {
        h = Math.round((h * MAX_DIM) / w);
        w = MAX_DIM;
      } else {
        w = Math.round((w * MAX_DIM) / h);
        h = MAX_DIM;
      }
    }

    canvas.width = w;
    canvas.height = h;

    // Apply standard context filters (Brightness / Contrast / Grayscale)
    ctx.clearRect(0, 0, w, h);
    
    // Setting up the context filter string
    let filterString = `brightness(${brightness}%) contrast(${contrast}%)`;
    if (grayscale && !binarize) {
      filterString += " grayscale(100%)";
    }
    ctx.filter = filterString;

    // Draw image applying standard filter
    ctx.drawImage(img, 0, 0, w, h);

    // If custom Binarization (Threshold) is active, manipulate pixel data
    if (binarize) {
      try {
        const imgData = ctx.getImageData(0, 0, w, h);
        const data = imgData.data;
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          
          // Formula for luminance (human perception weights)
          const luma = 0.299 * r + 0.587 * g + 0.114 * b;
          const value = luma >= binarizeThreshold ? 255 : 0;
          
          data[i] = value;       // Red
          data[i + 1] = value;   // Green
          data[i + 2] = value;   // Blue
          // Alpha (data[i+3]) remains unmodified
        }
        ctx.putImageData(imgData, 0, 0);
      } catch (e) {
        console.error("Pixel access was blocked or failed", e);
      }
    }
  };

  // Re-run whenever sliders or image changes
  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      imgRef.current = img;
      applyFilters();
    };
    img.src = imageSrc;
  }, [imageSrc, contrast, brightness, binarize, binarizeThreshold, grayscale]);

  // Quick Preset Handlers
  const selectPreset = (type: "original" | "enhanced" | "binary") => {
    if (type === "original") {
      setContrast(100);
      setBrightness(100);
      setBinarize(false);
      setGrayscale(false);
    } else if (type === "enhanced") {
      setContrast(190);
      setBrightness(125);
      setBinarize(false);
      setGrayscale(true);
    } else if (type === "binary") {
      setContrast(220);
      setBrightness(130);
      setBinarize(true);
      setBinarizeThreshold(115);
      setGrayscale(true);
    }
  };

  const handleOcrSubmit = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    // Get high-quality Jpeg base64 representation of processed canvas
    const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
    onProcessed(dataUrl);
  };

  return (
    <div className="bg-white rounded-2xl shadow-md border border-slate-100 overflow-hidden mt-2">
      {/* Img Preview Shell */}
      <div className="bg-slate-900 aspect-video flex items-center justify-center relative overflow-hidden">
        <canvas
          ref={canvasRef}
          className="max-h-full max-w-full object-contain mx-auto"
        />
        <div className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur-md text-white text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
          <Eye className="w-3.5 h-3.5 text-indigo-400" /> 
          預處理預覽
        </div>
      </div>

      {/* Control Area */}
      <div className="p-4 sm:p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-extrabold text-[15px] text-slate-800 flex items-center gap-2">
            <Sliders className="w-4.5 h-4.5 text-indigo-500" />
            手寫稿影像預處理器
          </h3>
          <span className="text-xs text-slate-400 font-bold">加強對比以提升辨識率</span>
        </div>

        {/* Quick Presets */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          <button
            type="button"
            onClick={() => selectPreset("original")}
            className="text-xs font-bold py-2 px-3 rounded-lg border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 transition-colors"
          >
            🖼️ 原圖
          </button>
          <button
            type="button"
            onClick={() => selectPreset("enhanced")}
            className="text-xs font-bold py-2 px-3 rounded-lg border border-indigo-200 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 transition-colors flex items-center justify-center gap-1 animate-pulse"
          >
            ✍️ 筆記增強
          </button>
          <button
            type="button"
            onClick={() => selectPreset("binary")}
            className="text-xs font-bold py-2 px-3 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition-colors"
          >
            🏁 極致黑白
          </button>
        </div>

        {/* Filters Panel */}
        <div className="space-y-4 bg-slate-50/50 p-4 rounded-xl border border-slate-100">
          {/* Contrast */}
          <div>
            <div className="flex items-center justify-between text-xs font-bold text-slate-600 mb-1.5">
              <span className="flex items-center gap-1">🔆 對比度 (Contrast)</span>
              <span className="text-indigo-600">{contrast}%</span>
            </div>
            <input
              type="range"
              min="100"
              max="300"
              value={contrast}
              onChange={(e) => setContrast(Number(e.target.value))}
              className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
          </div>

          {/* Brightness */}
          <div>
            <div className="flex items-center justify-between text-xs font-bold text-slate-600 mb-1.5">
              <span className="flex items-center gap-1">☀️ 亮度 (Brightness)</span>
              <span className="text-indigo-600">{brightness}%</span>
            </div>
            <input
              type="range"
              min="50"
              max="150"
              value={brightness}
              onChange={(e) => setBrightness(Number(e.target.value))}
              className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
          </div>

          {/* Special Toggle Filters */}
          <div className="grid grid-cols-2 gap-4 pt-1">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={grayscale}
                disabled={binarize}
                onChange={(e) => setGrayscale(e.target.checked)}
                className="w-4.5 h-4.5 rounded border-slate-300 text-indigo-600 accent-indigo-600 cursor-pointer"
              />
              <span className={`text-xs font-bold ${grayscale ? "text-slate-800" : "text-slate-400"}`}>
                🌑 灰階化
              </span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={binarize}
                onChange={(e) => setBinarize(e.target.checked)}
                className="w-4.5 h-4.5 rounded border-slate-300 text-indigo-600 accent-indigo-600 cursor-pointer"
              />
              <span className={`text-xs font-bold ${binarize ? "text-emerald-700" : "text-slate-400"}`}>
                🖤 黑白二值化
              </span>
            </label>
          </div>

          {/* Binarization threshold slider */}
          {binarize && (
            <div className="pt-2 border-t border-slate-200/50">
              <div className="flex items-center justify-between text-xs font-bold text-slate-600 mb-1.5">
                <span>⚡️ 點劃靈敏度 (Threshold)</span>
                <span className="text-emerald-600">{binarizeThreshold}</span>
              </div>
              <input
                type="range"
                min="50"
                max="200"
                value={binarizeThreshold}
                onChange={(e) => setBinarizeThreshold(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-500"
              />
              <span className="text-[10px] text-slate-400 font-bold block mt-1">
                調大可減少淡灰噪點，調小可完整保留細微手寫筆跡。
              </span>
            </div>
          )}
        </div>

        {/* Progress Alert */}
        <div className="mt-4 text-xs font-medium text-slate-400 leading-relaxed bg-slate-50 p-3 rounded-lg border border-dashed border-slate-200">
          💡 <strong className="text-indigo-600">手寫小秘訣：</strong>
          大部份學生筆記墨水偏淺灰，使用「<strong className="text-indigo-600">筆記增強</strong>」或「<strong className="text-emerald-700">極致黑白</strong>」 preset 後，手寫筆劃會立刻加深變黑，能完美提升 AI 辨識準確率至近乎 100%!
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3 mt-5">
          <button
            type="button"
            onClick={onCancel}
            disabled={isProcessingOCR}
            className="flex-1 py-3 px-4 rounded-xl font-extrabold text-xs text-slate-500 border border-slate-200 hover:bg-slate-50 active:scale-[0.98] transition-all"
          >
            重影/取消
          </button>
          
          <button
            type="button"
            onClick={handleOcrSubmit}
            disabled={isProcessingOCR}
            className="flex-3 py-3 px-4 rounded-xl font-extrabold text-xs text-white bg-gradient-to-r from-indigo-600 to-indigo-500 shadow-lg shadow-indigo-150 hover:from-indigo-700 hover:to-indigo-600 flex items-center justify-center gap-1 active:scale-[0.98] transition-all disabled:opacity-50"
          >
            {isProcessingOCR ? (
              <>
                <RefreshCw className="w-4.5 h-4.5 animate-spin" />
                正在進行智能 OCR 辨識...
              </>
            ) : (
              <>
                🚀 傳送進行智能 AI 辨識
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
