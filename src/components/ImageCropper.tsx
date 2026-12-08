import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Crop,
  RotateCw,
  Maximize2,
  Check,
  RotateCcw,
  Layers,
  ZoomIn,
  Move,
  Scissors,
  X,
} from 'lucide-react';
import { rotateImage90Degrees } from '../utils/imageOptimizer';

export interface CropRect {
  x: number; // percentage (0 - 100)
  y: number; // percentage (0 - 100)
  width: number; // percentage (0 - 100)
  height: number; // percentage (0 - 100)
}

interface ImageCropperProps {
  imageSrc: string;
  onCropComplete: (croppedBase64: string, mimeType: string) => void;
  onUseFullImage: () => void;
  onCancel?: () => void;
  targetName?: string;
}

type DragHandle = 'move' | 'nw' | 'ne' | 'sw' | 'se' | 'n' | 's' | 'w' | 'e' | null;

export const ImageCropper: React.FC<ImageCropperProps> = ({
  imageSrc,
  onCropComplete,
  onUseFullImage,
  onCancel,
  targetName = '생기부',
}) => {
  const [currentImageSrc, setCurrentImageSrc] = useState<string>(imageSrc);
  const [crop, setCrop] = useState<CropRect>({ x: 5, y: 10, width: 90, height: 80 });
  const [activeHandle, setActiveHandle] = useState<DragHandle>(null);
  const [aspectPreset, setAspectPreset] = useState<'free' | '4:3' | '3:4' | '16:9' | '1:1'>('free');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const startPosRef = useRef<{ clientX: number; clientY: number; crop: CropRect }>({
    clientX: 0,
    clientY: 0,
    crop: { x: 5, y: 10, width: 90, height: 80 },
  });

  useEffect(() => {
    setCurrentImageSrc(imageSrc);
    setCrop({ x: 5, y: 10, width: 90, height: 80 });
  }, [imageSrc]);

  // Rotate 90 degrees clockwise by manipulating canvas bitmap directly
  const handleRotate = async () => {
    setIsProcessing(true);
    try {
      const rotated = await rotateImage90Degrees(currentImageSrc);
      setCurrentImageSrc(rotated);
      // Reset crop slightly to fit inside newly rotated view
      setCrop({ x: 5, y: 5, width: 90, height: 90 });
    } catch (e) {
      console.error('Rotate image failed:', e);
    } finally {
      setIsProcessing(false);
    }
  };

  // Reset Crop to full
  const handleResetCrop = () => {
    setCrop({ x: 0, y: 0, width: 100, height: 100 });
    setAspectPreset('free');
  };

  // Apply Aspect Ratio Preset
  const handleSetPreset = (preset: 'free' | '4:3' | '3:4' | '16:9' | '1:1') => {
    setAspectPreset(preset);
    if (preset === 'free') return;

    let targetRatio = 1;
    if (preset === '4:3') targetRatio = 4 / 3;
    if (preset === '3:4') targetRatio = 3 / 4;
    if (preset === '16:9') targetRatio = 16 / 9;
    if (preset === '1:1') targetRatio = 1;

    // Apply ratio relative to current image container
    setCrop((prev) => {
      let newW = prev.width;
      let newH = newW / targetRatio;
      if (newH > 95) {
        newH = 90;
        newW = newH * targetRatio;
      }
      if (newW > 95) {
        newW = 90;
        newH = newW / targetRatio;
      }
      const newX = Math.max(0, Math.min(100 - newW, (100 - newW) / 2));
      const newY = Math.max(0, Math.min(100 - newH, (100 - newH) / 2));
      return { x: newX, y: newY, width: newW, height: newH };
    });
  };

  // Start dragging crop box or handle
  const handlePointerDown = (handle: DragHandle, e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setActiveHandle(handle);
    startPosRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      crop: { ...crop },
    };
  };

  // Handle pointer move during drag
  const handlePointerMove = useCallback(
    (e: PointerEvent) => {
      if (!activeHandle || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const deltaXPercent = ((e.clientX - startPosRef.current.clientX) / rect.width) * 100;
      const deltaYPercent = ((e.clientY - startPosRef.current.clientY) / rect.height) * 100;
      const initial = startPosRef.current.crop;

      const minSize = 5; // minimum 5%

      setCrop(() => {
        let { x, y, width, height } = initial;

        if (activeHandle === 'move') {
          x = Math.max(0, Math.min(100 - width, initial.x + deltaXPercent));
          y = Math.max(0, Math.min(100 - height, initial.y + deltaYPercent));
          return { x, y, width, height };
        }

        // East handles
        if (activeHandle === 'e' || activeHandle === 'ne' || activeHandle === 'se') {
          const maxW = 100 - initial.x;
          width = Math.max(minSize, Math.min(maxW, initial.width + deltaXPercent));
        }
        // West handles
        if (activeHandle === 'w' || activeHandle === 'nw' || activeHandle === 'sw') {
          const proposedX = initial.x + deltaXPercent;
          const maxLeftShift = initial.x + initial.width - minSize;
          x = Math.max(0, Math.min(maxLeftShift, proposedX));
          width = initial.width + (initial.x - x);
        }
        // South handles
        if (activeHandle === 's' || activeHandle === 'se' || activeHandle === 'sw') {
          const maxH = 100 - initial.y;
          height = Math.max(minSize, Math.min(maxH, initial.height + deltaYPercent));
        }
        // North handles
        if (activeHandle === 'n' || activeHandle === 'ne' || activeHandle === 'nw') {
          const proposedY = initial.y + deltaYPercent;
          const maxTopShift = initial.y + initial.height - minSize;
          y = Math.max(0, Math.min(maxTopShift, proposedY));
          height = initial.height + (initial.y - y);
        }

        return { x, y, width, height };
      });
    },
    [activeHandle]
  );

  const handlePointerUp = useCallback(() => {
    setActiveHandle(null);
  }, []);

  useEffect(() => {
    if (activeHandle) {
      window.addEventListener('pointermove', handlePointerMove);
      window.addEventListener('pointerup', handlePointerUp);
      window.addEventListener('pointercancel', handlePointerUp);
    }
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [activeHandle, handlePointerMove, handlePointerUp]);

  // Execute Canvas Crop & Export
  const executeCrop = async () => {
    setIsProcessing(true);
    try {
      const img = new Image();
      if (currentImageSrc.startsWith('http://') || currentImageSrc.startsWith('https://')) {
        img.crossOrigin = 'anonymous';
      }
      img.src = currentImageSrc;

      await new Promise<void>((resolve, reject) => {
        if (img.complete) resolve();
        else {
          img.onload = () => resolve();
          img.onerror = reject;
        }
      });

      const sourceWidth = img.naturalWidth || img.width;
      const sourceHeight = img.naturalHeight || img.height;

      const cropX = Math.max(0, Math.round((crop.x / 100) * sourceWidth));
      const cropY = Math.max(0, Math.round((crop.y / 100) * sourceHeight));
      const cropW = Math.max(10, Math.min(sourceWidth - cropX, Math.round((crop.width / 100) * sourceWidth)));
      const cropH = Math.max(10, Math.min(sourceHeight - cropY, Math.round((crop.height / 100) * sourceHeight)));

      // Constrain cropped canvas to maximum 2048px to prevent huge payloads
      let targetW = cropW;
      let targetH = cropH;
      const MAX_CROP_DIM = 2048;
      if (targetW > MAX_CROP_DIM || targetH > MAX_CROP_DIM) {
        if (targetW >= targetH) {
          targetH = Math.round((targetH * MAX_CROP_DIM) / targetW);
          targetW = MAX_CROP_DIM;
        } else {
          targetW = Math.round((targetW * MAX_CROP_DIM) / targetH);
          targetH = MAX_CROP_DIM;
        }
      }

      const croppedCanvas = document.createElement('canvas');
      croppedCanvas.width = targetW;
      croppedCanvas.height = targetH;
      const cCtx = croppedCanvas.getContext('2d');
      if (!cCtx) throw new Error('Cropped canvas context not available');

      cCtx.fillStyle = '#FFFFFF';
      cCtx.fillRect(0, 0, targetW, targetH);
      cCtx.imageSmoothingEnabled = true;
      cCtx.imageSmoothingQuality = 'high';

      cCtx.drawImage(
        img,
        cropX,
        cropY,
        cropW,
        cropH,
        0,
        0,
        targetW,
        targetH
      );

      const croppedBase64 = croppedCanvas.toDataURL('image/jpeg', 0.9);
      onCropComplete(croppedBase64, 'image/jpeg');
    } catch (err) {
      console.error('Crop processing failed:', err);
      onUseFullImage();
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-slate-100 dark:bg-slate-850 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-indigo-100 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
            <Scissors className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-black text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
              생기부 사진 자르기 (원하는 영역 선택)
            </h4>
            <p className="text-[10px] text-slate-500 dark:text-slate-400">
              필요한 과목/항목 내용만 네모 상자를 조절해 선택하면 AI가 더 빠르고 정확하게 추출합니다.
            </p>
          </div>
        </div>

        {/* Toolbar Controls */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={handleRotate}
            disabled={isProcessing}
            className="flex items-center gap-1 px-2.5 py-1.5 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold transition-all active:scale-95 cursor-pointer shadow-2xs disabled:opacity-50"
            title="사진을 90도 회전합니다"
          >
            <RotateCw className="w-3.5 h-3.5 text-indigo-500" />
            90° 회전
          </button>

          <button
            type="button"
            onClick={handleResetCrop}
            disabled={isProcessing}
            className="flex items-center gap-1 px-2.5 py-1.5 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold transition-all active:scale-95 cursor-pointer shadow-2xs disabled:opacity-50"
            title="자르기 영역을 전체 화면으로 맞춥니다"
          >
            <Maximize2 className="w-3.5 h-3.5 text-slate-500" />
            전체 선택
          </button>

          {/* Ratio Selector */}
          <div className="flex items-center bg-white dark:bg-slate-800 p-0.5 rounded-xl border border-slate-200 dark:border-slate-700">
            {(['free', '4:3', '1:1'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => handleSetPreset(r)}
                className={`px-2 py-1 text-[10px] font-bold rounded-lg transition-all ${
                  aspectPreset === r
                    ? 'bg-indigo-600 text-white shadow-2xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                }`}
              >
                {r === 'free' ? '자유' : r}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Interactive Crop Stage */}
      <div className="relative w-full max-h-[52vh] min-h-[260px] bg-slate-950 rounded-2xl overflow-hidden flex items-center justify-center p-3 select-none touch-none shadow-inner border border-slate-800">
        <div
          ref={containerRef}
          className="relative inline-block max-w-full max-h-[48vh]"
          style={{ touchAction: 'none' }}
        >
          {/* Displayed Image (rendered cleanly without CSS rotate transforms) */}
          <img
            ref={imageRef}
            src={currentImageSrc}
            alt="생기부 자르기 원본"
            className="max-h-[46vh] max-w-full object-contain block select-none pointer-events-none"
          />

          {/* Dark Overlay Outside Crop Area */}
          <div
            className="absolute inset-0 bg-black/60 pointer-events-none"
            style={{
              clipPath: `polygon(
                0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%,
                ${crop.x}% ${crop.y}%,
                ${crop.x}% ${crop.y + crop.height}%,
                ${crop.x + crop.width}% ${crop.y + crop.height}%,
                ${crop.x + crop.width}% ${crop.y}%,
                ${crop.x}% ${crop.y}%
              )`,
            }}
          />

          {/* Active Crop Box */}
          <div
            className="absolute border-2 border-indigo-400 dark:border-indigo-400 shadow-[0_0_0_9999px_transparent] cursor-move select-none"
            style={{
              left: `${crop.x}%`,
              top: `${crop.y}%`,
              width: `${crop.width}%`,
              height: `${crop.height}%`,
              touchAction: 'none',
            }}
            onPointerDown={(e) => handlePointerDown('move', e)}
          >
            {/* 3x3 Grid Lines */}
            <div className="w-full h-full grid grid-cols-3 grid-rows-3 pointer-events-none">
              <div className="border-r border-b border-white/25" />
              <div className="border-r border-b border-white/25" />
              <div className="border-b border-white/25" />
              <div className="border-r border-b border-white/25" />
              <div className="border-r border-b border-white/25" />
              <div className="border-b border-white/25" />
              <div className="border-r border-b border-white/25" />
              <div className="border-r border-b border-white/25" />
              <div />
            </div>

            {/* Target Label Tag */}
            <div className="absolute top-2 left-2 bg-indigo-600/90 backdrop-blur-xs text-white text-[10px] font-black px-2 py-0.5 rounded-md shadow-xs pointer-events-none flex items-center gap-1">
              <Crop className="w-3 h-3" />
              {targetName} 추출 영역
            </div>

            {/* Corner Handles - large touch target for mobile fingertips */}
            <div
              className="absolute -top-3 -left-3 w-7 h-7 bg-white border-2 border-indigo-600 rounded-full shadow-md cursor-nwse-resize z-20 flex items-center justify-center active:scale-110 transition-transform"
              onPointerDown={(e) => handlePointerDown('nw', e)}
            />
            <div
              className="absolute -top-3 -right-3 w-7 h-7 bg-white border-2 border-indigo-600 rounded-full shadow-md cursor-nesw-resize z-20 flex items-center justify-center active:scale-110 transition-transform"
              onPointerDown={(e) => handlePointerDown('ne', e)}
            />
            <div
              className="absolute -bottom-3 -left-3 w-7 h-7 bg-white border-2 border-indigo-600 rounded-full shadow-md cursor-nesw-resize z-20 flex items-center justify-center active:scale-110 transition-transform"
              onPointerDown={(e) => handlePointerDown('sw', e)}
            />
            <div
              className="absolute -bottom-3 -right-3 w-7 h-7 bg-white border-2 border-indigo-600 rounded-full shadow-md cursor-nwse-resize z-20 flex items-center justify-center active:scale-110 transition-transform"
              onPointerDown={(e) => handlePointerDown('se', e)}
            />

            {/* Edge Handles */}
            <div
              className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-3 bg-white border border-indigo-600 rounded-full shadow-xs cursor-ns-resize z-10 active:scale-110 transition-transform"
              onPointerDown={(e) => handlePointerDown('n', e)}
            />
            <div
              className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-10 h-3 bg-white border border-indigo-600 rounded-full shadow-xs cursor-ns-resize z-10 active:scale-110 transition-transform"
              onPointerDown={(e) => handlePointerDown('s', e)}
            />
            <div
              className="absolute left-0 top-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-10 bg-white border border-indigo-600 rounded-full shadow-xs cursor-ew-resize z-10 active:scale-110 transition-transform"
              onPointerDown={(e) => handlePointerDown('w', e)}
            />
            <div
              className="absolute right-0 top-1/2 translate-x-1/2 -translate-y-1/2 w-3 h-10 bg-white border border-indigo-600 rounded-full shadow-xs cursor-ew-resize z-10 active:scale-110 transition-transform"
              onPointerDown={(e) => handlePointerDown('e', e)}
            />
          </div>
        </div>
      </div>

      {/* Action Buttons for Crop & Extract */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-2">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-3.5 py-2.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all cursor-pointer"
            >
              사진 다시 선택
            </button>
          )}

          <button
            type="button"
            onClick={onUseFullImage}
            disabled={isProcessing}
            className="px-3.5 py-2.5 rounded-xl text-xs font-bold bg-slate-200/80 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-all cursor-pointer disabled:opacity-50"
          >
            자르지 않고 전체 인식
          </button>
        </div>

        <button
          type="button"
          onClick={executeCrop}
          disabled={isProcessing}
          className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white rounded-xl text-xs font-extrabold shadow-md shadow-indigo-200 dark:shadow-none transition-all cursor-pointer disabled:opacity-50"
        >
          {isProcessing ? (
            <>
              <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              처리 중...
            </>
          ) : (
            <>
              <Scissors className="w-4 h-4" />
              선택 영역 자르고 AI 텍스트 추출
            </>
          )}
        </button>
      </div>
    </div>
  );
};
