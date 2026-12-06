import React, { useRef, useState, useEffect } from 'react';
import {
  RotateCcw,
  Trash2,
  Eraser,
  Sparkles,
  Loader2,
  ArrowRight,
} from 'lucide-react';

interface ChildInputCanvasProps {
  onSubmitDrawing: (base64Png: string) => void;
  isLoading: boolean;
  onBack?: () => void;
}

const PALETTE = [
  { color: '#6D4C41', label: 'שוקולד' },
  { color: '#F43F5E', label: 'תות' },
  { color: '#F59E0B', label: 'מנגו' },
  { color: '#10B981', label: 'תפוח ירוק' },
  { color: '#FF6B4A', label: 'תפוז קורל' },
  { color: '#0EA5E9', label: 'טורקיז' },
  { color: '#8B5CF6', label: 'ענבים' },
  { color: '#1E293B', label: 'פחם' },
];

const BRUSH_SIZES = [
  { size: 5, label: 'דק' },
  { size: 12, label: 'בינוני' },
  { size: 22, label: 'עבה' },
];

export const ChildInputCanvas: React.FC<ChildInputCanvasProps> = ({
  onSubmitDrawing,
  isLoading,
  onBack,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [currentColor, setCurrentColor] = useState<string>('#6D4C41');
  const [currentSize, setCurrentSize] = useState<number>(12);
  const [isEraser, setIsEraser] = useState<boolean>(false);
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [history, setHistory] = useState<ImageData[]>([]);
  const [hasDrawn, setHasDrawn] = useState<boolean>(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const initialData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    setHistory([initialData]);
  }, []);

  const getCanvasCoordinates = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    if ('touches' in e) {
      const touch = e.touches[0];
      return {
        x: (touch.clientX - rect.left) * scaleX,
        y: (touch.clientY - rect.top) * scaleY,
      };
    } else {
      return {
        x: (e.clientX - rect.left) * scaleX,
        y: (e.clientY - rect.top) * scaleY,
      };
    }
  };

  const startDrawing = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    setIsDrawing(true);
    setHasDrawn(true);
    const coords = getCanvasCoordinates(e);

    ctx.beginPath();
    ctx.moveTo(coords.x, coords.y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = isEraser ? '#FFFFFF' : currentColor;
    ctx.lineWidth = currentSize;
  };

  const draw = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    if (!isDrawing) return;
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const coords = getCanvasCoordinates(e);
    ctx.lineTo(coords.x, coords.y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    ctx.closePath();
    const currentState = ctx.getImageData(0, 0, canvas.width, canvas.height);
    setHistory((prev) => [...prev.slice(-15), currentState]);
  };

  const handleUndo = () => {
    if (history.length <= 1) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const newHistory = [...history];
    newHistory.pop();
    const previousState = newHistory[newHistory.length - 1];
    ctx.putImageData(previousState, 0, 0);
    setHistory(newHistory);
    if (newHistory.length <= 1) {
      setHasDrawn(false);
    }
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const clearedState = ctx.getImageData(0, 0, canvas.width, canvas.height);
    setHistory([clearedState]);
    setHasDrawn(false);
  };

  const handleSubmit = () => {
    const canvas = canvasRef.current;
    if (!canvas || !hasDrawn) return;
    const base64Png = canvas.toDataURL('image/png');
    onSubmitDrawing(base64Png);
  };

  return (
    <div className="bg-white rounded-[32px] border-3 border-slate-200 shadow-xl p-4 sm:p-6 flex flex-col items-center">
      {/* Top Header */}
      <div className="w-full flex items-center justify-between mb-4">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-1.5 px-4 py-2 min-h-[48px] rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs sm:text-sm font-black border-2 border-slate-200 bubbly-button cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" />
            <span>חזרה</span>
          </button>
        )}

        <div className="flex items-center gap-2">
          <span className="text-2xl">🎨</span>
          <h2 className="font-black text-lg sm:text-xl text-slate-900">
            ציירו כאן!
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleUndo}
            disabled={history.length <= 1}
            className="w-11 h-11 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center disabled:opacity-30 disabled:pointer-events-none bubbly-button cursor-pointer"
            title="ביטול פעולה אחרונה"
          >
            <RotateCcw className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={handleClear}
            disabled={!hasDrawn}
            className="w-11 h-11 rounded-2xl bg-slate-100 hover:bg-rose-100 text-slate-700 hover:text-rose-600 flex items-center justify-center disabled:opacity-30 disabled:pointer-events-none bubbly-button cursor-pointer"
            title="מחק הכל"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Canvas Area */}
      <div className="relative w-full max-w-md aspect-[4/3] rounded-3xl overflow-hidden border-3 border-slate-300 shadow-inner bg-white touch-none">
        <canvas
          ref={canvasRef}
          width={600}
          height={450}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
          className="w-full h-full cursor-crosshair"
        />

        {!hasDrawn && (
          <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center text-slate-400 gap-2">
            <span className="text-4xl">🖌️</span>
            <span className="text-sm font-bold">ציירו מה שבא לכם</span>
          </div>
        )}
      </div>

      {/* Tools Toolbar: Colors & Eraser */}
      <div className="w-full max-w-md mt-4 space-y-3">
        <div className="flex items-center justify-between gap-2 overflow-x-auto p-2 bg-slate-50 rounded-2xl border-2 border-slate-200">
          <div className="flex items-center gap-2">
            {PALETTE.map((p) => {
              const isSelected = !isEraser && currentColor === p.color;
              return (
                <button
                  key={p.color}
                  type="button"
                  onClick={() => {
                    setCurrentColor(p.color);
                    setIsEraser(false);
                  }}
                  className={`w-9 h-9 rounded-full transition-all duration-200 ease-out cursor-pointer shrink-0 ${
                    isSelected
                      ? 'scale-115 ring-3 ring-teal-500 ring-offset-2'
                      : 'hover:scale-110'
                  }`}
                  style={{ backgroundColor: p.color }}
                  title={p.label}
                  aria-label={p.label}
                />
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setIsEraser(!isEraser)}
            className={`w-10 h-10 rounded-xl border-2 flex items-center justify-center shrink-0 bubbly-button cursor-pointer ${
              isEraser
                ? 'bg-teal-600 text-white border-teal-700 shadow-xs'
                : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200'
            }`}
            title="מחק"
            aria-label="מחק"
          >
            <Eraser className="w-5 h-5" />
          </button>
        </div>

        {/* Brush Sizes */}
        <div className="flex items-center justify-center gap-2.5">
          {BRUSH_SIZES.map((b) => (
            <button
              key={b.size}
              type="button"
              onClick={() => setCurrentSize(b.size)}
              className={`px-4 py-2 min-h-[44px] rounded-xl text-xs font-black bubbly-button cursor-pointer ${
                currentSize === b.size
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {b.label}
            </button>
          ))}
        </div>

        {/* Big Coral CTA Button (60px+ height) */}
        <button
          type="button"
          onClick={handleSubmit}
          disabled={!hasDrawn || isLoading}
          className="w-full min-h-[60px] py-4 px-5 rounded-2xl bg-gradient-to-r from-[#FF6B4A] to-orange-500 hover:from-orange-600 hover:to-[#FF6B4A] text-white font-black text-lg shadow-lg shadow-orange-200 disabled:opacity-40 disabled:pointer-events-none flex items-center justify-center gap-2 bubbly-button cursor-pointer"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>בודק...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              <span>סיימתי לצייר! 🚀</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};