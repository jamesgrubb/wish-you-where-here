import { ImageData } from '../types';

export const fileToGenerativePart = async (file: File): Promise<ImageData> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = (reader.result as string).split(',')[1];
      if (base64) {
        resolve({
          base64: base64,
          mimeType: file.type,
        });
      } else {
        reject(new Error("Failed to read file as base64."));
      }
    };
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(file);
  });
};

export const imageDataToDataUrl = (imageData: ImageData): string => {
    return `data:${imageData.mimeType};base64,${imageData.base64}`;
}

export const dataUrlToImageData = (dataUrl: string): ImageData => {
    const parts = dataUrl.split(',');
    const meta = parts[0].split(':')[1].split(';')[0];
    const base64 = parts[1];
    
    if (!meta || !base64) {
        throw new Error("Invalid data URL format.");
    }
    
    return {
        mimeType: meta,
        base64: base64
    };
};
