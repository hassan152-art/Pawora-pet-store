import { MAX_RECEIPT_CHARS } from './storeLogic';

/** Shrinks a phone photo/screenshot to a JPEG small enough to upload. */
export async function compressImage(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error('Please choose a picture of your slip.');
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode().catch(() => {
      throw new Error('This picture could not be read. Try a screenshot, JPG or PNG.');
    });
    for (const [maxSide, quality] of [[1600, 0.82], [1200, 0.72], [900, 0.65]]) {
      const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.naturalWidth * scale);
      canvas.height = Math.round(img.naturalHeight * scale);
      const ctx = canvas.getContext('2d')!;
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const out = canvas.toDataURL('image/jpeg', quality);
      if (out.length <= MAX_RECEIPT_CHARS) return out;
    }
    throw new Error('This picture is too large. Please upload a screenshot instead.');
  } finally {
    URL.revokeObjectURL(url);
  }
}
