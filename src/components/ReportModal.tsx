import React, { useState, useRef, useEffect } from 'react';
import { Flag, Image as ImageIcon, Upload, X, AlertCircle, Trash2, Eye } from 'lucide-react';

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (reportData: {
    schoolName: string;
    roomName: string;
    roomId?: string;
    reason: string;
    imageUrl?: string;
  }) => Promise<void>;
  initialRoomName?: string;
  initialRoomId?: string;
  initialSchoolName?: string;
}

export const ReportModal: React.FC<ReportModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  initialRoomName = '',
  initialRoomId = '',
  initialSchoolName = '',
}) => {
  const [schoolName, setSchoolName] = useState(initialSchoolName);
  const [roomName, setRoomName] = useState(initialRoomName);
  const [reason, setReason] = useState('');
  const [imagePreview, setImagePreview] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isViewingFullImage, setIsViewingFullImage] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setSchoolName(initialSchoolName);
      setRoomName(initialRoomName);
      setReason('');
      setImagePreview('');
      setErrorMessage('');
      setIsSubmitting(false);
    }
  }, [isOpen, initialRoomName, initialRoomId, initialSchoolName]);

  if (!isOpen) return null;

  // Compress image helper to fit Firestore document limits seamlessly
  const compressImage = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          const maxDimension = 1200;

          if (width > maxDimension || height > maxDimension) {
            if (width > height) {
              height = Math.round((height * maxDimension) / width);
              width = maxDimension;
            } else {
              width = Math.round((width * maxDimension) / height);
              height = maxDimension;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
            const compressedBase64 = canvas.toDataURL('image/jpeg', 0.72);
            resolve(compressedBase64);
          } else {
            resolve(e.target?.result as string);
          }
        };
        img.onerror = () => reject(new Error('이미지 로드에 실패했습니다.'));
        img.src = e.target?.result as string;
      };
      reader.onerror = () => reject(new Error('파일 읽기에 실패했습니다.'));
      reader.readAsDataURL(file);
    });
  };

  const handleFileChange = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setErrorMessage('이미지 파일(JPG, PNG, GIF, WebP)만 첨부할 수 있습니다.');
      return;
    }
    setErrorMessage('');
    try {
      const base64 = await compressImage(file);
      setImagePreview(base64);
    } catch (err) {
      console.error('Image compression error:', err);
      setErrorMessage('이미지 처리 중 오류가 발생했습니다.');
    }
  };

  // Clipboard paste handler for pasting screenshots or copied images
  const handlePaste = async (e: React.ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (item.type.indexOf('image') !== -1) {
        e.preventDefault();
        const file = item.getAsFile();
        if (file) {
          await handleFileChange(file);
          break;
        }
      }
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      await handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedSchool = schoolName.trim();
    const trimmedRoom = roomName.trim();
    const trimmedReason = reason.trim();

    if (!trimmedSchool) {
      setErrorMessage('학교 이름을 입력해 주세요.');
      return;
    }
    if (!trimmedRoom) {
      setErrorMessage('신고할 방 이름을 입력해 주세요.');
      return;
    }
    if (!trimmedReason) {
      setErrorMessage('구체적인 신고 사유를 입력해 주세요.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');

    try {
      await onSubmit({
        schoolName: trimmedSchool,
        roomName: trimmedRoom,
        roomId: initialRoomId || undefined,
        reason: trimmedReason,
        imageUrl: imagePreview || undefined,
      });
      onClose();
    } catch (err) {
      console.error('Report submission error:', err);
      setErrorMessage('신고 접수 중 오류가 발생했습니다. 다시 시도해 주세요.');
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in"
        onPaste={handlePaste}
      >
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 max-w-lg w-full shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
          {/* Modal Header */}
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-rose-100 dark:bg-rose-950/80 text-rose-600 dark:text-rose-400 flex items-center justify-center">
                <Flag className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  그룹방 신고하기
                </h3>
                <p className="text-[11px] text-slate-400 font-medium">
                  부적절한 그룹방이나 규칙 위반 사항을 관리자에게 신고합니다.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {errorMessage && (
            <div className="p-3 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900/60 rounded-xl flex items-center gap-2 text-rose-600 dark:text-rose-400 text-xs font-semibold">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* 학교 이름 */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                학교 이름 <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                placeholder="예: 서울고등학교, 경남고등학교"
                className="w-full px-3.5 py-2.5 border rounded-xl text-xs font-semibold bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-rose-500"
                required
              />
            </div>

            {/* 방 이름 */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                방 이름 <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={roomName}
                onChange={(e) => setRoomName(e.target.value)}
                placeholder="신고할 그룹방 이름"
                className="w-full px-3.5 py-2.5 border rounded-xl text-xs font-semibold bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-rose-500"
                required
              />
            </div>

            {/* 신고 사유 */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  신고 사유 <span className="text-rose-500">*</span>
                </label>
                <span className="text-[10px] text-slate-400 font-medium">
                  클립보드 사진 붙여넣기(Ctrl+V) 지원
                </span>
              </div>
              <textarea
                ref={textareaRef}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                onPaste={handlePaste}
                placeholder="신고 사유를 상세하게 작성해 주세요. (예: 비방 및 욕설 사용, 불법 홍보, 부적절한 닉네임 사용 등) 사진을 복사 후 붙여넣거나 아래에서 첨부할 수 있습니다."
                rows={4}
                className="w-full px-3.5 py-2.5 border rounded-xl text-xs font-semibold bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-rose-500 resize-none"
                required
              />
            </div>

            {/* 사진 첨부 및 붙여넣기 영역 */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                증빙 사진 첨부 <span className="text-slate-400 font-normal">(선택, 캡처 붙여넣기 가능)</span>
              </label>

              {imagePreview ? (
                <div className="relative p-2.5 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={imagePreview}
                      alt="신고 증빙 사진"
                      className="w-14 h-14 object-cover rounded-xl border border-slate-200 dark:border-slate-700 cursor-pointer hover:opacity-90 transition-opacity"
                      onClick={() => setIsViewingFullImage(true)}
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                        증빙 사진 1장이 첨부되었습니다
                      </p>
                      <button
                        type="button"
                        onClick={() => setIsViewingFullImage(true)}
                        className="text-[11px] text-indigo-600 dark:text-indigo-400 font-semibold flex items-center gap-1 mt-0.5 hover:underline cursor-pointer"
                      >
                        <Eye className="w-3 h-3" /> 크게 보기
                      </button>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setImagePreview('')}
                    className="p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/60 rounded-xl transition-all cursor-pointer shrink-0"
                    title="사진 삭제"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`p-4 border-2 border-dashed rounded-2xl text-center cursor-pointer transition-all ${
                    isDragging
                      ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/30'
                      : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 bg-slate-50/50 dark:bg-slate-800/40'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files && e.target.files.length > 0) {
                        handleFileChange(e.target.files[0]);
                      }
                    }}
                  />
                  <div className="flex flex-col items-center gap-1.5 text-slate-500 dark:text-slate-400">
                    <div className="w-8 h-8 rounded-full bg-slate-200/70 dark:bg-slate-700/60 flex items-center justify-center text-slate-600 dark:text-slate-300">
                      <ImageIcon className="w-4 h-4" />
                    </div>
                    <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      사진을 드래그하거나 클릭하여 업로드
                    </p>
                    <p className="text-[10.5px] text-slate-400">
                      스크린샷 복사 후 창에서 <kbd className="px-1.5 py-0.5 bg-slate-200 dark:bg-slate-700 rounded text-[10px] font-mono">Ctrl+V</kbd>로 바로 붙여넣을 수도 있습니다
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Submit / Cancel Buttons */}
            <div className="flex gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl font-bold text-xs transition-all cursor-pointer disabled:opacity-50"
              >
                취소
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 py-3 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold text-xs shadow-md shadow-rose-200 dark:shadow-none transition-all active:scale-95 cursor-pointer disabled:opacity-50 flex items-center justify-center gap-1.5"
              >
                <Flag className="w-3.5 h-3.5" />
                {isSubmitting ? '신고 접수 중...' : '신고 접수하기'}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Full Size Image Lightbox Viewer */}
      {isViewingFullImage && imagePreview && (
        <div
          className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in"
          onClick={() => setIsViewingFullImage(false)}
        >
          <div className="relative max-w-3xl max-h-[85vh] p-2 bg-slate-900 rounded-xl overflow-hidden shadow-2xl">
            <button
              type="button"
              onClick={() => setIsViewingFullImage(false)}
              className="absolute top-4 right-4 p-2 bg-black/60 hover:bg-black/80 text-white rounded-full transition-all cursor-pointer z-10"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={imagePreview}
              alt="신고 사진 원본"
              className="w-full h-auto max-h-[80vh] object-contain rounded-2xl"
            />
          </div>
        </div>
      )}
    </>
  );
};
