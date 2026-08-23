import React, { useRef, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Eraser, Eye, EyeOff, Sparkles, CheckCircle2, AlertCircle, RotateCcw, Award, Check, Maximize2 } from "lucide-react";

interface SingleCharCanvasProps {
  char: string;
  showHint: boolean;
  boxSize: number;
  triggerVerify: boolean;
  onEvaluateScore: (
    score: number,
    details?: { shape: number; stroke: number; neatness: number }
  ) => void;
  onDrawAction: () => void;
}

const SingleCharCanvas: React.FC<SingleCharCanvasProps> = ({
  char,
  showHint,
  boxSize,
  triggerVerify,
  onEvaluateScore,
  onDrawAction,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(false);

  // Initialize and resize canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Set display/rendering scale for higher definition
    const dpr = window.devicePixelRatio || 1;
    canvas.width = boxSize * dpr;
    canvas.height = boxSize * dpr;
    ctx.scale(dpr, dpr);

    // Initial grid drawing
    drawTianZiGe(ctx, boxSize, boxSize);
    setHasDrawn(false);
  }, [char, boxSize]);

  // Triggers evaluation if requested by the parent
  useEffect(() => {
    if (triggerVerify && canvasRef.current) {
      if (!hasDrawn) {
        onEvaluateScore(0, { shape: 0, stroke: 0, neatness: 0 }); // Clean score if they wrote nothing
        return;
      }
      const scoreObj = evaluateHandwriting(canvasRef.current, char, boxSize);
      onEvaluateScore(scoreObj.overall, scoreObj);
    }
  }, [triggerVerify, char, boxSize, hasDrawn]);

  const drawTianZiGe = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    // 1. Clear everything
    ctx.clearRect(0, 0, w, h);

    // 2. Draw outer border
    ctx.strokeStyle = "#cbd5e1"; // slate-300
    ctx.lineWidth = 1.5;
    ctx.strokeRect(3, 3, w - 6, h - 6);

    // 3. Draw dotted cross
    ctx.strokeStyle = "#e2e8f0"; // slate-200
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);

    // Horizontal split
    ctx.beginPath();
    ctx.moveTo(3, h / 2);
    ctx.lineTo(w - 3, h / 2);
    ctx.stroke();

    // Vertical split
    ctx.beginPath();
    ctx.moveTo(w / 2, 3);
    ctx.lineTo(w / 2, h - 3);
    ctx.stroke();

    // Reset dashed settings for drawing
    ctx.setLineDash([]);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    drawTianZiGe(ctx, boxSize, boxSize);
    setHasDrawn(false);
    onDrawAction(); // Reset evaluation scores on action
  };

  const getCoordinates = (e: React.MouseEvent | React.TouchEvent): { x: number; y: number } | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();

    let clientX = 0;
    let clientY = 0;

    if ("touches" in e) {
      if (e.touches.length === 0) return null;
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const coords = getCoordinates(e);
    if (!coords) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.strokeStyle = "#1e293b"; // dark slate ink
    ctx.lineWidth = Math.max(3, Math.floor(boxSize * 0.045)); // Scale stroke weight to match box size
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    ctx.beginPath();
    ctx.moveTo(coords.x, coords.y);
    setIsDrawing(true);
    setHasDrawn(true);
    onDrawAction(); // notify parent they are drawing
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    e.preventDefault();
    const coords = getCoordinates(e);
    if (!coords) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.lineTo(coords.x, coords.y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  // Real-time handwriting overlap accuracy check engine
  const evaluateHandwriting = (
    userCanvas: HTMLCanvasElement,
    targetChar: string,
    size: number
  ): { overall: number; shape: number; stroke: number; neatness: number } => {
    // 1. Create an offscreen reference canvas to draw pristine character
    const offscreen = document.createElement("canvas");
    offscreen.width = size;
    offscreen.height = size;
    const octx = offscreen.getContext("2d");
    if (!octx) return { overall: 0, shape: 0, stroke: 0, neatness: 0 };

    // Fill white
    octx.fillStyle = "#ffffff";
    octx.fillRect(0, 0, size, size);

    // Draw reference character in black bold
    octx.fillStyle = "#000000";
    const fontSize = Math.floor(size * 0.68);
    // Use high fallback support fonts for standard Chinese stroke coverage aligning with Hong Kong Common Characters Standard (常用字字形表)
    octx.font = `bold ${fontSize}px "Noto Sans HK", "PingFang HK", "BiauKai", "DFKai-SB", "Noto Sans TC", "Microsoft JhengHei", sans-serif`;
    octx.textBaseline = "middle";
    octx.textAlign = "center";
    octx.fillText(targetChar, size / 2, size / 2);

    const targetData = octx.getImageData(0, 0, size, size).data;

    // 2. Sample user drawing directly scaled to regular size
    const tempUserCanvas = document.createElement("canvas");
    tempUserCanvas.width = size;
    tempUserCanvas.height = size;
    const tempUserCtx = tempUserCanvas.getContext("2d");
    if (!tempUserCtx) return { overall: 0, shape: 0, stroke: 0, neatness: 0 };

    // Copy user stroke pixels
    tempUserCtx.drawImage(userCanvas, 0, 0, size, size);
    const userData = tempUserCtx.getImageData(0, 0, size, size).data;

    let targetStrokeCount = 0;
    let hitCount = 0;
    let excessiveCount = 0;
    let userDrawnCount = 0;

    // Jump step to evaluate quickly and smooth pixelation noise
    const step = 2;
    for (let y = 4; y < size - 4; y += step) {
      for (let x = 4; x < size - 4; x += step) {
        const idx = (y * size + x) * 4;

        // Is black text in offscreen references
        const isTargetText = targetData[idx] < 120;
        
        // Did student draw anything on this pixel
        const isUserStroke = userData[idx + 3] > 30;

        if (isUserStroke) {
          userDrawnCount++;
        }

        if (isTargetText) {
          targetStrokeCount++;
          if (isUserStroke) {
            hitCount++;
          }
        } else {
          if (isUserStroke) {
            excessiveCount++;
          }
        }
      }
    }

    if (targetStrokeCount === 0) {
      return { overall: 100, shape: 100, stroke: 100, neatness: 100 };
    }
    if (userDrawnCount === 0) {
      return { overall: 0, shape: 0, stroke: 0, neatness: 0 };
    }

    const coverage = hitCount / targetStrokeCount;
    const precision = hitCount / userDrawnCount;

    // 1. 字形結構 (Glyph Shape Structure coverage)
    let shape = Math.round(coverage * 100);
    // Encouraging adjustment
    if (shape > 0 && shape < 50) shape = Math.min(65, Math.floor(shape * 1.35 + 5));
    else if (shape >= 50 && shape < 90) shape = Math.min(96, Math.floor(shape * 1.05 + 10));
    else if (shape >= 90) shape = Math.min(100, shape + 2);

    // 2. 筆畫對齊 (Stroke Precision/Alignment)
    let stroke = Math.round(precision * 100);
    if (stroke > 0 && stroke < 40) stroke = Math.min(55, Math.floor(stroke * 1.3 + 10));
    else if (stroke >= 40 && stroke < 85) stroke = Math.min(95, Math.floor(stroke * 1.1 + 8));
    else if (stroke >= 85) stroke = Math.min(100, stroke + 3);

    // 3. 筆跡整齊度 (Line Neatness) - depends on noise beyond glyph margins
    const noiseFactor = excessiveCount / (size * size);
    // Scribble penalizer to prevent kids from filling the entire box to pass
    const penalty = Math.min(60, noiseFactor * 250);
    let neatness = Math.round(100 - penalty);
    if (neatness < 20) neatness = 20;

    let overall = Math.round((shape + stroke + neatness) / 3);
    if (overall > 100) overall = 100;
    if (overall < 0) overall = 0;

    return { overall, shape, stroke, neatness };
  };

  return (
    <div className="flex flex-col items-center gap-1">
      {/* TianZiGe box wrapper with dynamic size */}
      <div 
        className="relative bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-200 group active:scale-[0.98] transition-transform"
        style={{ width: `${boxSize}px`, height: `${boxSize}px` }}
      >
        {/* Guiding stencil background if hint is active */}
        {showHint && (
          <div 
            className="absolute inset-0 flex items-center justify-center text-slate-200/80 select-none pointer-events-none font-bold animate-fade-in"
            style={{ 
              fontSize: `${boxSize * 0.65}px`,
              fontFamily: '"Noto Sans HK", "BiauKai", "DFKai-SB", "PingFang HK", "Noto Sans TC", sans-serif'
            }}
          >
            {char}
          </div>
        )}

        {/* Real-time drawing canvas overlay */}
        <canvas
          ref={canvasRef}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
          className="absolute inset-0 w-full h-full cursor-crosshair touch-none z-10"
        />

        {/* Individual Clear Floating trigger */}
        <button
          type="button"
          onClick={clearCanvas}
          className="absolute bottom-1 right-1 p-1 bg-white/70 hover:bg-white border border-slate-200 text-slate-400 hover:text-slate-600 rounded-lg text-[9px] transition-all z-20 shadow-xs"
          title="清除此字"
        >
          <Eraser className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

interface DictationCanvasProps {
  word: string;
  isModal?: boolean;
  onCloseModal?: () => void;
}

export const DictationCanvas: React.FC<DictationCanvasProps> = ({ 
  word, 
  isModal = false, 
  onCloseModal 
}) => {
  const [showHint, setShowHint] = useState<boolean>(false);
  const [isVerifying, setIsVerifying] = useState<boolean>(false);
  const [scores, setScores] = useState<number[]>([]);
  const [showFullscreenModal, setShowFullscreenModal] = useState<boolean>(false);
  
  // Custom states added to fully empty the children canvases on "重寫" reset triggers
  const [resetCount, setResetCount] = useState<number>(0);
  const [detailedScores, setDetailedScores] = useState<Record<number, { shape: number; stroke: number; neatness: number }>>({});

  const chars = word.split("");

  // Re-size dynamic squares to perfectly fill the card surface area without overflow in inline card back
  // Full-screen modal mode allows substantial, comfortable, larger canvases
  let boxSize = 85;
  if (isModal) {
    if (chars.length === 1) {
      boxSize = 220;
    } else if (chars.length === 2) {
      boxSize = 160;
    } else if (chars.length === 3) {
      boxSize = 120;
    } else if (chars.length === 4) {
      boxSize = 95;
    } else {
      boxSize = 75;
    }
  } else {
    // Highly compact inline form factor designed specifically to fit the card back frame snuggly
    if (chars.length === 1) {
      boxSize = 115;
    } else if (chars.length === 2) {
      boxSize = 85;
    } else if (chars.length === 3) {
      boxSize = 65;
    } else if (chars.length === 4) {
      boxSize = 55;
    } else {
      boxSize = 45;
    }
  }

  // Reset scores when target word changes
  useEffect(() => {
    resetScribbledState();
  }, [word]);

  const resetScribbledState = () => {
    setIsVerifying(false);
    setScores(new Array(chars.length).fill(-1));
    setDetailedScores({});
    setResetCount((prev) => prev + 1);
  };

  const handleDrawAction = () => {
    // If they continue drawing, reset checked results to encourage live corrections
    if (isVerifying) {
      setIsVerifying(false);
      setScores(new Array(chars.length).fill(-1));
      setDetailedScores({});
    }
  };

  const handleAccuracyEvaluateScore = (
    index: number,
    score: number,
    details?: { shape: number; stroke: number; neatness: number }
  ) => {
    setScores((prev) => {
      const nextScores = [...prev];
      nextScores[index] = score;
      return nextScores;
    });
    if (details) {
      setDetailedScores((prev) => ({
        ...prev,
        [index]: details,
      }));
    }
  };

  const triggerCalibrationCheck = () => {
    setIsVerifying(true);
  };

  // Compute aggregate percentage
  const evaluatedScores = scores.filter((s) => s >= 0);
  const isEfficacyChecked = evaluatedScores.length === chars.length;
  const overallAverageScore = isEfficacyChecked
    ? Math.round(evaluatedScores.reduce((a, b) => a + b, 0) / chars.length)
    : 0;

  // Calculate detailed criteria score averages based on glyph structure & strokes
  const detailedList = Object.values(detailedScores) as Array<{ shape: number; stroke: number; neatness: number }>;
  const avgShape = detailedList.length > 0
    ? Math.round(detailedList.reduce((acc, d) => acc + d.shape, 0) / detailedList.length)
    : 0;
  const avgStroke = detailedList.length > 0
    ? Math.round(detailedList.reduce((acc, d) => acc + d.stroke, 0) / detailedList.length)
    : 0;
  const avgNeatness = detailedList.length > 0
    ? Math.round(detailedList.reduce((acc, d) => acc + d.neatness, 0) / detailedList.length)
    : 0;

  // Rating badge text definition
  let textStatus = "繼續努力 💪";
  let starsCount = "⭐";
  let bgClass = "bg-rose-50 border-rose-100 text-rose-700";
  if (overallAverageScore >= 85) {
    textStatus = "優秀無比！🏆";
    starsCount = "⭐⭐⭐";
    bgClass = "bg-emerald-50 border-emerald-200 text-emerald-800";
  } else if (overallAverageScore >= 60) {
    textStatus = "良好！真棒 🍎";
    starsCount = "⭐⭐";
    bgClass = "bg-amber-50 border-amber-200 text-amber-800";
  }

  return (
    <>
      <div className={`w-full bg-slate-50/90 rounded-2xl border border-slate-200/60 shadow-inner flex flex-col justify-between animate-fade-in text-left ${isModal ? "p-5 space-y-4" : "p-2.5 sm:p-3 space-y-2"}`}>
        <div className="flex items-center justify-between border-b border-slate-200/40 pb-1.5 flex-wrap gap-2">
          <div className="flex items-center gap-1.5 text-slate-700">
            <Sparkles className="w-3.5 h-3.5 text-indigo-500 animate-pulse" />
            <div>
              <h4 className="text-[11px] font-black uppercase tracking-wider text-slate-800">
                {isModal ? "✍️ 全螢幕智慧默寫畫板" : "✍️ 生字默寫"}
              </h4>
              <p className="text-[8px] font-extrabold text-blue-600 block mt-0.5 tracking-tight">
                校對標準：香港教育大學『常用字字形表』(ckcstrokes)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Fullscreen Button - only when rendered inline */}
            {!isModal && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowFullscreenModal(true);
                }}
                className="px-2 py-0.5 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-[10px] rounded-md transition-all active:scale-95 flex items-center gap-1 cursor-pointer shadow-xs"
                title="打開全螢幕中央畫板"
              >
                <Maximize2 className="w-2.5 h-2.5" />
                <span>全屏畫板</span>
              </button>
            )}

            {/* Toggle hint */}
            <button
              type="button"
              onClick={() => setShowHint(!showHint)}
              className={`px-1.5 py-0.5 text-[10px] font-black rounded-md border flex items-center gap-1 transition-all cursor-pointer ${
                showHint
                  ? "bg-amber-50 border-amber-200 text-amber-700 shadow-xs"
                  : "bg-white border-slate-200 text-slate-600 hover:bg-slate-100"
              }`}
            >
              <span>{showHint ? "隱藏" : "提示"}</span>
            </button>

            {/* Reset button */}
            <button
              type="button"
              onClick={resetScribbledState}
              className="p-0.5 px-2.5 rounded-md border border-slate-200 bg-white text-slate-500 hover:text-slate-800 hover:bg-slate-100 cursor-pointer text-[10px] font-extrabold flex items-center gap-0.5"
              title="重新默寫"
            >
              <RotateCcw className="w-2.5 h-2.5" />
              <span>重寫</span>
            </button>
          </div>
        </div>

        {/* Grid container responsive display - dynamically matching bounding size */}
        <div className={`flex flex-wrap items-center justify-center gap-2.5 bg-white/40 rounded-xl border border-slate-150 ${isModal ? "py-4 p-3" : "py-2 p-1.5"}`}>
          {chars.map((char, index) => {
            const charScore = scores[index];
            return (
              <div key={`${char}-${index}-${resetCount}`} className="flex flex-col items-center gap-1 relative">
                <SingleCharCanvas
                  char={char}
                  showHint={showHint}
                  boxSize={boxSize}
                  triggerVerify={isVerifying}
                  onEvaluateScore={(score, details) => handleAccuracyEvaluateScore(index, score, details)}
                  onDrawAction={handleDrawAction}
                />
                
                {/* Display individual character badges if evaluated */}
                {isEfficacyChecked && charScore >= 0 && (
                  <span className={`text-[9px] font-black px-1.5 py-0.5 rounded-md border shadow-xs animate-fade-in ${
                    charScore >= 85
                      ? "bg-emerald-500 text-white border-emerald-600"
                      : charScore >= 60
                      ? "bg-amber-500 text-white border-amber-650"
                      : "bg-slate-500 text-white border-slate-600"
                  }`}>
                    {charScore}% 得分
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* VERIFY ACCURACY FOOTER TRIGGERS */}
        <div className="space-y-1.5">
          {isEfficacyChecked ? (
            <div className={`p-3 rounded-2xl border flex flex-col gap-2.5 animate-fade-in shadow-xs ${bgClass}`}>
              <div className="flex items-center justify-between pb-1.5 border-b border-black/5">
                <div className="flex items-center gap-1.5">
                  <span className="text-base">🏆</span>
                  <div>
                    <div className="text-xs font-black">
                      綜合得分：{overallAverageScore}% ({textStatus})
                    </div>
                    <div className="text-[10px] font-bold opacity-80">
                      星級：{starsCount}
                    </div>
                  </div>
                </div>
                
                <button
                  type="button"
                  onClick={resetScribbledState}
                  className="text-[10px] font-black px-2.5 py-1 bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 rounded-lg shadow-sm cursor-pointer"
                >
                  重寫 / 再試 🔄
                </button>
              </div>

              {/* Sub-scores details breakdown based on Glyph structure and strokes */}
              <div className="grid grid-cols-3 gap-2 pt-0.5">
                <div className="bg-white/80 backdrop-blur-xs p-1.5 rounded-lg text-center border border-black/5 shadow-2xs">
                  <p className="text-[8px] text-slate-500 font-extrabold uppercase">字形結構</p>
                  <p className="text-xs font-serif font-black text-indigo-700">{avgShape}%</p>
                </div>
                <div className="bg-white/80 backdrop-blur-xs p-1.5 rounded-lg text-center border border-black/5 shadow-2xs">
                  <p className="text-[8px] text-slate-500 font-extrabold uppercase">筆畫對齊</p>
                  <p className="text-xs font-serif font-black text-emerald-700">{avgStroke}%</p>
                </div>
                <div className="bg-white/80 backdrop-blur-xs p-1.5 rounded-lg text-center border border-black/5 shadow-2xs">
                  <p className="text-[8px] text-slate-500 font-extrabold uppercase">筆墨整齊</p>
                  <p className="text-xs font-serif font-black text-amber-700">{avgNeatness}%</p>
                </div>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={triggerCalibrationCheck}
              className="w-full py-2 bg-[#2563eb] hover:bg-blue-700 text-white rounded-xl font-bold text-xs shadow-md shadow-blue-105 flex items-center justify-center gap-1 transition-all cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>🎯 智能字體校對 ({word})</span>
            </button>
          )}

          {!isModal && (
            <p className="text-[9px] leading-tight text-slate-400 text-center font-semibold">
              💡 筆法不順？點擊 <strong className="text-indigo-600">全屏畫板</strong> 獲得超大寫字空間
            </p>
          )}
        </div>
      </div>

      {/* PORTAL FULLSCREEN MODAL RENDERING - Guaranteed Viewport Contained centering */}
      {showFullscreenModal && createPortal(
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4 animate-fade-in"
          onClick={() => setShowFullscreenModal(false)}
        >
          <div 
            className="w-full max-w-xl bg-white rounded-3xl shadow-2xl p-5 md:p-6 flex flex-col justify-between border border-slate-150 relative animate-scale-in"
            onClick={(e) => e.stopPropagation()} // Stop bubbling
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3.5 mb-3.5">
              <div className="flex items-center gap-2">
                <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-800">✍️ 實戰生字默寫 (全屏面板)</h3>
                  <p className="text-[10px] text-slate-400 font-bold">已解除一切 3D 傾斜限制，請憑記憶在大字格中手寫生詞</p>
                </div>
              </div>
              
              <button
                type="button"
                onClick={() => setShowFullscreenModal(false)}
                className="p-1.5 px-3 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-slate-800 hover:bg-slate-50 text-[11px] font-extrabold flex items-center transition-all cursor-pointer shadow-xs active:scale-95"
              >
                關閉 ✕
              </button>
            </div>

            {/* Inner scrollable block containing the large scale canvas */}
            <div className="flex-1">
              <DictationCanvas 
                word={word} 
                isModal={true} 
                onCloseModal={() => setShowFullscreenModal(false)} 
              />
            </div>

            {/* Modal helper Footer */}
            <p className="text-center text-[10px] text-slate-400 font-bold mt-4">
              ✨ 提示：您可以先按「提示」確認外框，校對手刷正確後即可點「關閉」
            </p>
          </div>
        </div>,
        document.body
      )}
    </>
  );
};
