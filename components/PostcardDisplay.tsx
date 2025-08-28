
import React from 'react';
import { DownloadIcon } from './icons';

interface PostcardDisplayProps {
  imageSrc: string;
}

const PostcardDisplay: React.FC<PostcardDisplayProps> = ({ imageSrc }) => {
  const handleDownload = async () => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) {
        console.error("Canvas context is not available.");
        // Fallback to direct download if canvas fails
        const link = document.createElement('a');
        link.href = imageSrc;
        link.download = 'wish-you-were-here-postcard.png';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        return;
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = async () => {
        const border = 20;
        const textAreaHeight = 130;
        const textPadding = 48;

        // Set canvas dimensions
        canvas.width = img.naturalWidth + border * 2;
        canvas.height = img.naturalHeight + border + textAreaHeight;

        // Fill background (postcard base)
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Draw the main image with a border offset
        ctx.drawImage(img, border, border, img.naturalWidth, img.naturalHeight);

        // Dynamically calculate font size based on image width
        const fontSize = Math.max(32, Math.min(60, Math.floor(canvas.width / 15)));
        
        try {
            await document.fonts.load(`${fontSize}px Pacifico`);
            ctx.font = `${fontSize}px Pacifico, cursive`;
        } catch (e) {
            console.warn("Could not load Pacifico font for canvas, using fallback.", e);
            ctx.font = `italic ${fontSize}px cursive`;
        }

        // Style and position text
        ctx.fillStyle = '#374151'; // text-gray-700
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';

        // Position text in the area below the image
        const textX = canvas.width - textPadding;
        const textY = border + img.naturalHeight + (textAreaHeight / 2);

        // Apply rotation
        ctx.save();
        ctx.translate(textX, textY);
        ctx.rotate(-3 * Math.PI / 180); // -3 degrees in radians
        ctx.fillText('Wish you were here!', 0, 0);
        ctx.restore();

        // Trigger download
        const dataUrl = canvas.toDataURL('image/png');
        const link = document.createElement('a');
        link.href = dataUrl;
        link.download = 'wish-you-were-here-postcard.png';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    img.onerror = () => {
        console.error("Failed to load image for canvas download.");
        alert("Sorry, there was an error preparing your postcard for download. Please try again.");
    };

    img.src = imageSrc;
  };

  return (
    <div className="w-full max-w-lg mx-auto bg-white rounded-xl shadow-2xl overflow-hidden p-2 border border-gray-200 animate-fade-in">
        <div className="relative group">
            <img src={imageSrc} alt="Generated postcard" className="w-full h-auto object-cover rounded-lg" />
            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all duration-300 flex items-center justify-center rounded-lg">
                <button
                onClick={handleDownload}
                className="flex items-center gap-2 px-6 py-3 bg-white text-gray-800 font-semibold rounded-full shadow-lg opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-300 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-black focus:ring-white"
                >
                <DownloadIcon className="w-5 h-5" />
                Download
                </button>
            </div>
        </div>
        <div className="p-6 bg-cream-100 flex flex-col items-end">
            <p className="font-pacifico text-3xl text-gray-700 transform -rotate-3">
            Wish you were here!
            </p>
        </div>
    </div>
  );
};

export default PostcardDisplay;
