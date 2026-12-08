/**
 * High-performance image optimization & manipulation utility for OCR and Document Analysis.
 * Ensures mobile camera photos (often 12MP~48MP, 10MB~25MB) are safely resized and compressed
 * to fit comfortably under server payload limits (<1MB) with pristine text sharpness.
 */

export interface OptimizedImageResult {
  base64: string;
  mimeType: string;
  width: number;
  height: number;
  sizeBytes: number;
}

/**
 * Optimizes an image file or base64 data URL:
 * - Constrains maximum dimension to 1400px (ideal sharpness for Korean document text OCR with ultra-fast transmission).
 * - Replaces alpha/transparent channel with a solid white background (prevents black background OCR failures).
 * - Encodes as balanced JPEG (quality: 0.80) to shrink 15MB smartphone camera photos to ~150KB-250KB for instant upload and processing.
 */
export async function optimizeImageForOCR(
  input: File | string,
  maxDimension = 1400,
  quality = 0.80
): Promise<OptimizedImageResult> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    // Only set crossOrigin for remote HTTP(S) URLs, NEVER for local blobs or data URLs (prevents iOS Safari SecurityError)
    if (typeof input === 'string' && (input.startsWith('http://') || input.startsWith('https://'))) {
      img.crossOrigin = 'anonymous';
    }

    const handleLoad = () => {
      try {
        let width = img.naturalWidth || img.width;
        let height = img.naturalHeight || img.height;

        if (!width || !height) {
          if (typeof input === 'string') {
            return resolve({
              base64: input,
              mimeType: 'image/jpeg',
              width: 800,
              height: 600,
              sizeBytes: input.length,
            });
          }
          return reject(new Error('이미지 크기를 확인할 수 없습니다.'));
        }

        // Calculate proportional scale down if larger than maxDimension
        if (width > maxDimension || height > maxDimension) {
          if (width >= height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          if (typeof input === 'string') {
            return resolve({
              base64: input,
              mimeType: 'image/jpeg',
              width,
              height,
              sizeBytes: input.length,
            });
          }
          return reject(new Error('캔버스 렌더링 컨텍스트를 생성할 수 없습니다.'));
        }

        // Draw white background (crucial for documents and transparent screenshots)
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);

        // Smooth image downsampling
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, width, height);

        const optimizedBase64 = canvas.toDataURL('image/jpeg', quality);

        resolve({
          base64: optimizedBase64,
          mimeType: 'image/jpeg',
          width,
          height,
          sizeBytes: Math.round((optimizedBase64.length * 3) / 4),
        });
      } catch (err: any) {
        if (typeof input === 'string') {
          resolve({
            base64: input,
            mimeType: 'image/jpeg',
            width: 800,
            height: 600,
            sizeBytes: input.length,
          });
        } else {
          reject(err || new Error('이미지 최적화 중 오류가 발생했습니다.'));
        }
      }
    };

    img.onerror = (err) => {
      console.warn('Image load error during optimization, falling back:', err);
      if (typeof input === 'string') {
        resolve({
          base64: input,
          mimeType: 'image/jpeg',
          width: 800,
          height: 600,
          sizeBytes: input.length,
        });
      } else {
        reject(new Error('이미지 파일을 불러올 수 없습니다. 지원되는 포맷인지 확인해 주세요.'));
      }
    };

    if (typeof input === 'string') {
      img.src = input;
    } else {
      // Use URL.createObjectURL for 10x faster loading and avoiding 20MB base64 memory spikes on mobile
      try {
        const objectUrl = URL.createObjectURL(input);
        img.onload = () => {
          URL.revokeObjectURL(objectUrl);
          handleLoad();
        };
        const originalOnError = img.onerror;
        img.onerror = (e) => {
          URL.revokeObjectURL(objectUrl);
          // Fallback to FileReader if objectURL failed
          const reader = new FileReader();
          reader.onload = (ev) => {
            img.onload = handleLoad;
            img.src = (ev.target?.result as string) || '';
          };
          reader.onerror = () => {
            if (typeof originalOnError === 'function') {
              originalOnError.call(img, e);
            } else {
              reject(new Error('파일을 읽지 못했습니다.'));
            }
          };
          reader.readAsDataURL(input);
        };
        img.src = objectUrl;
      } catch {
        const reader = new FileReader();
        reader.onload = (e) => {
          img.onload = handleLoad;
          img.src = (e.target?.result as string) || '';
        };
        reader.onerror = () => reject(new Error('파일을 읽지 못했습니다.'));
        reader.readAsDataURL(input);
      }
    }
  });
}

/**
 * Physically rotates an image 90 degrees clockwise onto a new canvas.
 * This completely prevents coordinate mismatch bugs caused by CSS transform: rotate.
 */
export function rotateImage90Degrees(sourceBase64: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    // Do NOT set crossOrigin on base64 data URLs - causes canvas taint in Safari
    if (sourceBase64.startsWith('http://') || sourceBase64.startsWith('https://')) {
      img.crossOrigin = 'anonymous';
    }

    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.height;
        canvas.height = img.width;

        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('캔버스 컨텍스트 생성 실패'));

        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate((90 * Math.PI) / 180);
        ctx.drawImage(img, -img.width / 2, -img.height / 2);

        resolve(canvas.toDataURL('image/jpeg', 0.9));
      } catch (err) {
        reject(err);
      }
    };

    img.onerror = () => reject(new Error('회전할 이미지를 불러오지 못했습니다.'));
    img.src = sourceBase64;
  });
}
