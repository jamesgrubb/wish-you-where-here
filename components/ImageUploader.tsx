
import React, { useState, useRef, useEffect } from 'react';
import { UploadIcon } from './icons';
import type { ImageData } from '../types';
import { fileToGenerativePart } from '../utils/fileUtils';

interface ImageUploaderProps {
  onImageUpload: (imageData: ImageData) => void;
  disabled: boolean;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageUpload, disabled }) => {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [aspectRatio, setAspectRatio] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Clean up object URLs to prevent memory leaks
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    
    // Reset state for new upload
    setPreviewUrl(null);
    setAspectRatio(null);
    setError(null);
    
    if (file) {
      if (file.size > 4 * 1024 * 1024) { // 4MB limit for Gemini API inline data
        setError('Image size should be less than 4MB.');
        return;
      }
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
        setError('Please select a valid image file (JPG, PNG, WebP).');
        return;
      }
      
      const url = URL.createObjectURL(file);
      
      const img = new Image();
      img.onload = () => {
        setAspectRatio(img.naturalWidth / img.naturalHeight);
        setPreviewUrl(url);
        
        // Convert to generative part and pass to parent
        fileToGenerativePart(file)
          .then(onImageUpload)
          .catch(err => {
            console.error(err);
            setError('Could not process the image. Please try another one.');
          });
      };
      img.onerror = () => {
        setError('Could not read the image file. It might be corrupt.');
        URL.revokeObjectURL(url);
      };
      img.src = url;

    }
  };

  const handleDrop = (event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (disabled) return;
    const files = event.dataTransfer.files;
    if (files && files.length > 0) {
      if(fileInputRef.current) {
        fileInputRef.current.files = files;
        const changeEvent = new Event('change', { bubbles: true });
        fileInputRef.current.dispatchEvent(changeEvent);
      }
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    event.stopPropagation();
  };

  return (
    <div className="w-full">
      <label
        htmlFor="image-upload"
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        style={aspectRatio ? { aspectRatio: `${aspectRatio}` } : {}}
        className={`
          relative flex flex-col items-center justify-center w-full border-2 border-dashed rounded-lg transition-all duration-300
          ${!previewUrl ? 'h-64' : ''}
          ${disabled ? 'bg-gray-100 cursor-not-allowed' : 'bg-white hover:bg-gray-50 border-gray-300 hover:border-blue-400 cursor-pointer'}
        `}
      >
        {previewUrl ? (
          <img src={previewUrl} alt="Preview" className="object-contain h-full w-full rounded-lg" />
        ) : (
          <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center">
            <UploadIcon className="w-10 h-10 mb-3 text-gray-400" />
            <p className="mb-2 text-sm text-gray-500">
              <span className="font-semibold">Click to upload</span> or drag and drop
            </p>
            <p className="text-xs text-gray-500">JPG, PNG, or WebP (MAX. 4MB)</p>
          </div>
        )}
        <input
          id="image-upload"
          type="file"
          ref={fileInputRef}
          className="hidden"
          accept="image/png, image/jpeg, image/webp"
          onChange={handleFileChange}
          disabled={disabled}
        />
      </label>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
};

export default ImageUploader;