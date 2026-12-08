import React, { useState, useRef, useEffect } from 'react';
import {
  Camera,
  Upload,
  X,
  Check,
  CheckCircle2,
  RotateCcw,
  AlertCircle,
  Layers,
  Scissors,
  Image as ImageIcon,
  Loader2,
} from 'lucide-react';
import { analyzeRecordImageWithAI, OCRAnalysisResult } from '../services/aiService';
import { ImageCropper } from './ImageCropper';
import { optimizeImageForOCR } from '../utils/imageOptimizer';

export interface OCRTargetInfo {
  type: 'subject' | 'fixed' | 'manual' | 'global';
  id?: string;
  name: string;
  currentContent?: string;
}

interface RecordOCRModalProps {
  isOpen: boolean;
  onClose: () => void;
  target: OCRTargetInfo | null;
  onApplyText: (type: 'subject' | 'fixed' | 'manual' | 'global', id: string, newText: string, mode: 'replace' | 'append') => void;
  onApplyMultiSections?: (sections: Array<{ type: 'subject' | 'fixed'; name: string; content: string }>) => void;
  subjects?: Array<{ id: string; name: string }>;
}

export const RecordOCRModal: React.FC<RecordOCRModalProps> = ({
  isOpen,
  onClose,
  target,
  onApplyText,
  onApplyMultiSections,
  subjects,
}) => {
  const [rawImageSrc, setRawImageSrc] = useState<string | null>(null);
  const [rawMimeType, setRawMimeType] = useState<string>('image/jpeg');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>('image/jpeg');
  const [isCropping, setIsCropping] = useState<boolean>(false);
  const [isPreparingImage, setIsPreparingImage] = useState<boolean>(false);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [ocrResult, setOcrResult] = useState<any | null>(null);
  const [editedExtractedText, setEditedExtractedText] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [applySuccess, setApplySuccess] = useState<boolean>(false);
  const [currentTarget, setCurrentTarget] = useState<OCRTargetInfo | null>(target);
  const [appliedSections, setAppliedSections] = useState<Record<number, boolean>>({});

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  // Reset state on modal open
  useEffect(() => {
    if (isOpen) {
      setRawImageSrc(null);
      setImagePreview(null);
      setIsCropping(false);
      setIsPreparingImage(false);
      setOcrResult(null);
      setEditedExtractedText('');
      setErrorMessage('');
      setApplySuccess(false);
      setIsAnalyzing(false);
      setCurrentTarget(target);
      setAppliedSections({});
    }
  }, [isOpen, target]);

  // Support paste from clipboard
  useEffect(() => {
    if (!isOpen) return;

    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;

      for (let i = 0; i < items.length; i++) {
        if (items[i].type.startsWith('image/')) {
          const file = items[i].getAsFile();
          if (file) {
            processFile(file);
            break;
          }
        }
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [isOpen]);

  if (!isOpen || !target) return null;

  const processFile = async (file: File) => {
    const isImage =
      file.type.startsWith('image/') ||
      /\.(jpe?g|png|webp|gif|bmp|heic|heif|tiff)$/i.test(file.name);

    if (!isImage) {
      setErrorMessage('이미지 파일(JPG, PNG, WebP, HEIC 등)만 업로드할 수 있습니다.');
      return;
    }

    setErrorMessage('');
    setIsPreparingImage(true);

    try {
      // Optimize smartphone camera photos to max 1400px and 0.80 quality for sub-2s ultra-fast OCR
      const optimized = await optimizeImageForOCR(file, 1400, 0.80);
      setRawImageSrc(optimized.base64);
      setRawMimeType(optimized.mimeType);
      setIsCropping(true);
      setOcrResult(null);
      setEditedExtractedText('');
    } catch (err: any) {
      console.error('Image processing failed:', err);
      setErrorMessage('이미지를 준비하는 중 문제가 발생했습니다. 다른 사진으로 다시 시도해 주세요.');
    } finally {
      setIsPreparingImage(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
    // reset input value so user can re-select same file if needed
    e.target.value = '';
  };

  // Called when user finishes interactive cropping
  const handleCropComplete = (croppedBase64: string, typeMime: string) => {
    setImagePreview(croppedBase64);
    setMimeType(typeMime);
    setIsCropping(false);
    analyzeImage(croppedBase64, typeMime);
  };

  // Called if user decides not to crop and uses full photo
  const handleUseFullImage = () => {
    if (!rawImageSrc) return;
    setImagePreview(rawImageSrc);
    setMimeType(rawMimeType);
    setIsCropping(false);
    analyzeImage(rawImageSrc, rawMimeType);
  };

  const analyzeImage = async (base64Data: string, typeMime: string) => {
    setIsAnalyzing(true);
    setErrorMessage('');
    setOcrResult(null);
    setEditedExtractedText('');

    try {
      const res: OCRAnalysisResult = await analyzeRecordImageWithAI(
        base64Data,
        typeMime,
        target.name,
        target.type
      );
      setOcrResult(res);
      const text = res.extractedText ? res.extractedText.trim() : '';
      setEditedExtractedText(text);

      const detTitle = (res.detectedTitle || '').replace(/\s+/g, '');
      const rawText = res.extractedText ? res.extractedText.trim() : '';

      const hasCompInTitle =
        detTitle.includes('행동특성') ||
        detTitle.includes('종합의견') ||
        detTitle.includes('행특') ||
        detTitle.includes('행동발달') ||
        detTitle.includes('담임');

      const compSec = res.sections?.find((s: any) => {
        const sNorm = (s.name || '').replace(/\s+/g, '');
        return (
          sNorm.includes('행동특성') ||
          sNorm.includes('종합의견') ||
          sNorm.includes('행특') ||
          sNorm.includes('담임')
        );
      });

      const hasCompInText =
        rawText.includes('행동특성 및 종합의견') ||
        rawText.includes('행동특성 종합의견') ||
        rawText.includes('8. 행동특성') ||
        rawText.includes('8.행동특성');

      const isTargetComp =
        target.id === 'comprehensive' ||
        target.name.includes('행동특성') ||
        target.name.includes('종합의견');

      if (isTargetComp || hasCompInTitle || compSec || hasCompInText) {
        setCurrentTarget({
          type: 'fixed',
          id: 'comprehensive',
          name: '행동특성 및 종합의견',
        });

        // Clean any leading table labels or metadata
        let cleaned = (compSec?.content || rawText || '')
          .replace(/^(8\.\s*)?\[?\s*행동특성\s*(및|&)?\s*종합의견\s*\]?\s*[:：\-]?\s*/gi, '')
          .replace(/^[1-3]\s*학년\s*[:：\-]?\s*/gi, '')
          .replace(/^담임(교사)?\s*[:：\-]?\s*/gi, '')
          .trim();

        setEditedExtractedText(cleaned || rawText);
      } else {
        setEditedExtractedText(rawText);
        if (target.type === 'global' && res.sections && res.sections.length > 0) {
          const firstSec = res.sections[0];
          const secName = (firstSec.name || '').trim();
          const secNorm = secName.replace(/\s+/g, '');
          if (secNorm.includes('자율')) {
            setCurrentTarget({ type: 'fixed', id: 'autonomous', name: '자율활동' });
          } else if (secNorm.includes('동아리')) {
            setCurrentTarget({ type: 'fixed', id: 'club', name: '동아리활동' });
          } else if (secNorm.includes('진로')) {
            setCurrentTarget({ type: 'fixed', id: 'career', name: '진로활동' });
          } else if (secNorm.includes('봉사')) {
            setCurrentTarget({ type: 'fixed', id: 'service', name: '봉사활동 (특기사항)' });
          } else {
            const matchSub = subjects?.find((s) => s.name.includes(secName) || secName.includes(s.name));
            if (matchSub) {
              setCurrentTarget({ type: 'subject', id: matchSub.id, name: `${matchSub.name} 세특` });
            }
          }
        }
      }

      if (!text) {
        setErrorMessage('선택하신 영역에서 텍스트를 감지하지 못했습니다. 글자가 선명하게 보이도록 밝은 곳에서 해당 문단 영역만 지정해 다시 시도해 주세요.');
      }
    } catch (err: any) {
      console.error('OCR Error:', err);
      const rawMsg = err?.message || '';
      if (rawMsg.includes('429') || rawMsg.includes('quota') || rawMsg.includes('RESOURCE_EXHAUSTED')) {
        setErrorMessage('AI 호출 사용량이 일시적으로 몰려 한도가 초과되었습니다. 잠시 후(약 20~30초 뒤) 다시 시도해 주세요.');
      } else if (rawMsg.includes('API_KEY') || rawMsg.includes('키가 등록되지 않았습니다') || rawMsg.includes('PERMISSION_DENIED')) {
        setErrorMessage(rawMsg);
      } else {
        setErrorMessage(rawMsg || '사진 텍스트 인식 중 오류가 발생했습니다. 다시 시도해 주세요.');
      }
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleDestinationChange = (val: string) => {
    const [tType, tId] = val.split(':');
    if (tType === 'fixed') {
      const fixedNames: Record<string, string> = {
        comprehensive: '행동특성 및 종합의견',
        autonomous: '자율활동',
        club: '동아리활동',
        career: '진로활동',
        service: '봉사활동 (특기사항)',
      };
      setCurrentTarget({
        type: 'fixed',
        id: tId,
        name: fixedNames[tId] || '창체/종합의견',
      });
    } else if (tType === 'subject') {
      const sub = subjects?.find((s) => s.id === tId);
      setCurrentTarget({
        type: 'subject',
        id: tId,
        name: sub ? `${sub.name} 세특` : '과목 세특',
      });
    }
  };

  const handleApplySingleSection = (sec: any, index: number) => {
    if (!sec.content || !sec.content.trim()) return;
    const rawName = (sec.name || '').trim();
    const normName = rawName.replace(/\s+/g, '');

    if (
      normName.includes('행동특성') ||
      normName.includes('종합의견') ||
      normName.includes('행특') ||
      normName.includes('담임의견') ||
      normName.includes('행동발달') ||
      rawName.includes('행동특성')
    ) {
      onApplyText('fixed', 'comprehensive', sec.content.trim(), 'replace');
    } else if (normName.includes('자율')) {
      onApplyText('fixed', 'autonomous', sec.content.trim(), 'replace');
    } else if (normName.includes('동아리')) {
      onApplyText('fixed', 'club', sec.content.trim(), 'replace');
    } else if (normName.includes('진로')) {
      onApplyText('fixed', 'career', sec.content.trim(), 'replace');
    } else if (normName.includes('봉사')) {
      onApplyText('fixed', 'service', sec.content.trim(), 'replace');
    } else {
      const cleanSubjectName = rawName
        .replace(/세부능력\s*및\s*특기사항/g, '')
        .replace(/세부능력/g, '')
        .replace(/특기사항/g, '')
        .replace(/세특/g, '')
        .replace(/[\[\]\(\)]/g, '')
        .trim();
      const cleanNorm = cleanSubjectName.replace(/\s+/g, '');

      const match = subjects?.find((s) => {
        const sNorm = s.name.replace(/\s+/g, '');
        return sNorm === cleanNorm || sNorm.includes(cleanNorm) || cleanNorm.includes(sNorm);
      });

      if (match) {
        onApplyText('subject', match.id, sec.content.trim(), 'replace');
      } else if (onApplyMultiSections) {
        onApplyMultiSections([sec]);
      }
    }

    setAppliedSections((prev) => ({ ...prev, [index]: true }));
  };

  const handleApply = (mode: 'replace' | 'append') => {
    if (!editedExtractedText.trim()) return;

    const activeTarget = currentTarget || target;
    if (!activeTarget) return;

    onApplyText(activeTarget.type, activeTarget.id || '', editedExtractedText.trim(), mode);
    setApplySuccess(true);
    setTimeout(() => {
      onClose();
    }, 800);
  };

  const handleApplyAllSections = () => {
    if (!ocrResult?.sections || ocrResult.sections.length === 0 || !onApplyMultiSections) return;
    onApplyMultiSections(ocrResult.sections);
    setApplySuccess(true);
    setTimeout(() => {
      onClose();
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/60 dark:bg-slate-950/40">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs">
              <Camera className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                  생기부 사진 촬영 및 텍스트 추출
                </h3>
                <span className="text-xs text-slate-500 font-medium">
                  · {target.name}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-normal">
                사진을 등록하고 필요한 영역만 잘라내어 텍스트를 추출합니다.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Area */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          {/* Upload / Image Selection Area */}
          {!rawImageSrc ? (
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const file = e.dataTransfer.files?.[0];
                if (file) processFile(file);
              }}
              className="border-2 border-dashed rounded-xl p-8 text-center bg-slate-50/50 dark:bg-slate-950/30 border-slate-200 dark:border-slate-800 hover:border-slate-400 transition-colors flex flex-col items-center justify-center gap-3"
            >
              {isPreparingImage ? (
                <div className="py-8 flex flex-col items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center animate-pulse">
                    <Loader2 className="w-5 h-5 animate-spin" />
                  </div>
                  <div className="space-y-1">
                    <p className="font-semibold text-xs text-slate-800 dark:text-slate-200">
                      생기부 사진을 최적화하는 중...
                    </p>
                    <p className="text-[11px] text-slate-400">
                      고화질 촬영 원본의 크기를 줄이고 선명도를 보정하고 있습니다.
                    </p>
                  </div>
                </div>
              ) : (
                <>
                  <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center">
                    <Upload className="w-6 h-6" />
                  </div>

                  <div className="space-y-0.5 text-center">
                    <p className="font-semibold text-xs text-slate-800 dark:text-slate-200">
                      {target.name} 사진을 업로드하거나 촬영하세요
                    </p>
                    <p className="text-[11px] text-slate-400">
                      필요한 영역만 선택하여 텍스트를 추출할 수 있습니다.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileChange}
                      accept="image/*,.heic,.heif,.jpg,.jpeg,.png,.webp"
                      className="hidden"
                    />
                    <input
                      type="file"
                      ref={cameraInputRef}
                      onChange={handleFileChange}
                      accept="image/*,.heic,.heif,.jpg,.jpeg,.png,.webp"
                      capture="environment"
                      className="hidden"
                    />

                    <button
                      type="button"
                      onClick={() => cameraInputRef.current?.click()}
                      className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer shadow-xs"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      카메라 촬영
                    </button>

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex items-center gap-2 px-4 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold transition-all active:scale-95 cursor-pointer"
                    >
                      <Upload className="w-4 h-4 text-indigo-500" />
                      앨범 / 파일 선택
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : isCropping ? (
            /* Interactive Cropping Studio View */
            <ImageCropper
              imageSrc={rawImageSrc}
              onCropComplete={handleCropComplete}
              onUseFullImage={handleUseFullImage}
              onCancel={() => {
                setRawImageSrc(null);
                setImagePreview(null);
                setIsCropping(false);
              }}
              targetName={target.name}
            />
          ) : (
            <div className="space-y-4">
              {/* Image Preview & Re-take / Re-crop Bar */}
              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950/40 border border-slate-200/80 dark:border-slate-800 flex-wrap gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-xl overflow-hidden bg-slate-200 dark:bg-slate-800 shrink-0 border border-slate-200 dark:border-slate-700 shadow-2xs">
                    <img
                      src={imagePreview || rawImageSrc}
                      alt="생기부 캡처본"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <ImageIcon className="w-3.5 h-3.5 text-indigo-500" />
                      {imagePreview && imagePreview !== rawImageSrc ? '잘라낸 생기부 사진' : '선택된 생기부 사진'}
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium">
                      {isAnalyzing ? 'AI가 텍스트를 판독하는 중...' : '인식 완료'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsCropping(true)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition-all cursor-pointer shadow-2xs"
                    title="자르기 영역을 다시 조절합니다"
                  >
                    <Scissors className="w-3.5 h-3.5" />
                    다시 자르기
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setRawImageSrc(null);
                      setImagePreview(null);
                      setOcrResult(null);
                      setEditedExtractedText('');
                    }}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 transition-all cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    다른 사진 촬영/선택
                  </button>
                </div>
              </div>

              {/* Analyzing Loader */}
              {isAnalyzing && (
                <div className="py-12 flex flex-col items-center justify-center text-center space-y-3 rounded-2xl bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/50">
                  <div className="w-10 h-10 rounded-full border-4 border-indigo-200 border-t-indigo-600 animate-spin" />
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-indigo-900 dark:text-indigo-200">
                      생기부 사진에서 '{target.name}' 내용을 정밀 판독하고 있습니다...
                    </p>
                    <p className="text-[11px] text-slate-400 font-medium">
                      (NEIS 서식 보정, 표 줄바꿈 정리, 과목별 내용 자동 발췌)
                    </p>
                  </div>
                </div>
              )}

              {/* Error Box */}
              {errorMessage && (
                <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Extracted Content Review Box */}
              {!isAnalyzing && editedExtractedText && (
                <div className="space-y-3 animate-in fade-in duration-200">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-slate-700 dark:text-slate-300" />
                      인식된 생기부 텍스트 (직접 수정 가능)
                    </label>
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs">
                        <span className="text-[11px] font-semibold text-slate-500">입력 대상:</span>
                        <select
                          value={
                            currentTarget
                              ? `${currentTarget.type}:${currentTarget.id || ''}`
                              : `${target.type}:${target.id || ''}`
                          }
                          onChange={(e) => handleDestinationChange(e.target.value)}
                          className="bg-transparent font-semibold text-slate-900 dark:text-white text-xs outline-none cursor-pointer"
                        >
                          <optgroup label="창체 및 종합의견">
                            <option value="fixed:comprehensive">행동특성 및 종합의견</option>
                            <option value="fixed:autonomous">자율활동</option>
                            <option value="fixed:club">동아리활동</option>
                            <option value="fixed:career">진로활동</option>
                            <option value="fixed:service">봉사활동</option>
                          </optgroup>
                          {subjects && subjects.length > 0 && (
                            <optgroup label="과목별 세특">
                              {subjects.map((sub) => (
                                <option key={sub.id} value={`subject:${sub.id}`}>
                                  {sub.name} 세특
                                </option>
                              ))}
                            </optgroup>
                          )}
                        </select>
                      </div>
                      <span className={`text-[11px] font-mono tabular-nums px-2 py-1 rounded-md ${
                        editedExtractedText.length > 500
                          ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-900/50'
                          : 'text-slate-500 bg-slate-100 dark:bg-slate-800'
                      }`}>
                        {editedExtractedText.length}자
                      </span>
                    </div>
                  </div>

                  <textarea
                    value={editedExtractedText}
                    onChange={(e) => setEditedExtractedText(e.target.value)}
                    rows={6}
                    placeholder="인식된 생기부 내용입니다."
                    className="w-full p-3.5 border rounded-lg bg-slate-50 dark:bg-slate-950/50 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white font-sans text-xs leading-relaxed outline-none focus:ring-1 focus:ring-slate-900 dark:focus:ring-slate-100"
                  />

                  {editedExtractedText.length > 500 && (
                    <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 text-xs text-amber-800 dark:text-amber-300 flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <div className="space-y-0.5">
                        <p className="font-semibold">
                          추출된 텍스트가 500자를 초과({editedExtractedText.length}자)했습니다.
                        </p>
                        <p className="text-[11px] text-amber-700 dark:text-amber-400">
                          임의로 자르지 않고 전체 내용이 온전히 입력됩니다. 입력 후 상단의 교정기를 통해 500자 규정에 맞게 다듬을 수 있습니다.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Multi Sections Detected Box if present */}
                  {ocrResult?.sections && ocrResult.sections.length > 0 && (
                    <div className="p-3.5 rounded-lg bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2.5">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                          <Layers className="w-4 h-4 text-slate-600" />
                          사진에서 {ocrResult.sections.length}개의 항목이 감지됨
                        </span>
                        {onApplyMultiSections && (
                          <button
                            type="button"
                            onClick={handleApplyAllSections}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white text-white dark:text-slate-900 transition-colors cursor-pointer flex items-center gap-1"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            감지된 모든 항목({ocrResult.sections.length}개) 일괄 입력
                          </button>
                        )}
                      </div>
                      <div className="grid gap-2 max-h-56 overflow-y-auto pr-1">
                        {ocrResult.sections.map((sec: any, idx: number) => {
                          const rawSecName = (sec.name || '').trim();
                          const isComp =
                            rawSecName.includes('행동특성') ||
                            rawSecName.includes('종합의견') ||
                            rawSecName.includes('행특');
                          const isApplied = !!appliedSections[idx];

                          return (
                            <div
                              key={idx}
                              className={`p-3 rounded-xl border flex items-center justify-between gap-3 text-xs transition-all ${
                                isComp
                                  ? 'bg-amber-50/80 dark:bg-amber-950/30 border-amber-300 dark:border-amber-800/80 text-amber-950 dark:text-amber-100'
                                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200'
                              }`}
                            >
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2">
                                  <span className="font-bold truncate">{sec.name}</span>
                                  {isComp && (
                                    <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-amber-200 dark:bg-amber-900 text-amber-900 dark:text-amber-100">
                                      행특 종합의견
                                    </span>
                                  )}
                                  <span className="text-[10px] text-slate-400">({sec.content?.length || 0}자)</span>
                                </div>
                                <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                                  {sec.content}
                                </p>
                              </div>
                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => setEditedExtractedText(sec.content || '')}
                                  className="px-2 py-1 rounded-lg text-[10px] font-semibold text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors"
                                  title="이 내용을 위 텍스트 편집창으로 불러옵니다"
                                >
                                  본문 편집
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleApplySingleSection(sec, idx)}
                                  disabled={isApplied}
                                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1 ${
                                    isApplied
                                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-300'
                                      : isComp
                                      ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-xs'
                                      : 'bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 border border-indigo-200 dark:border-indigo-800'
                                  }`}
                                >
                                  {isApplied ? (
                                    <>
                                      <Check className="w-3 h-3" />
                                      입력됨
                                    </>
                                  ) : (
                                    '이 칸에 입력'
                                  )}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Action Buttons */}
        <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl font-bold text-xs bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
          >
            닫기
          </button>

          {editedExtractedText && !isAnalyzing && !isCropping && (
            <div className="flex items-center gap-2">
              {target.currentContent && (
                <button
                  type="button"
                  onClick={() => handleApply('append')}
                  disabled={applySuccess}
                  className="px-4 py-2.5 rounded-xl font-bold text-xs bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 text-slate-700 dark:text-slate-200 transition-all active:scale-95 cursor-pointer"
                >
                  기존 내용 뒤에 이어붙이기
                </button>
              )}

              <button
                type="button"
                onClick={() => handleApply('replace')}
                disabled={applySuccess}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg font-semibold text-xs bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white transition-colors cursor-pointer shadow-xs"
              >
                {applySuccess ? (
                  <>
                    <Check className="w-4 h-4 text-white" />
                    입력 완료!
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    {(currentTarget || target).name} 칸에 넣기
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
