import React, { useState } from 'react';
import { UploadIcon } from './icons';

interface AddPersonModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (data: { name: string; description: string; imageFile: File }) => void;
}

export const AddPersonModal: React.FC<AddPersonModalProps> = ({ isOpen, onClose, onSave }) => {
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    if (!isOpen) return null;

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            if (file.size > 4 * 1024 * 1024) {
                setError('Image size should be less than 4MB.');
                return;
            }
            setError(null);
            setImageFile(file);
            setPreviewUrl(URL.createObjectURL(file));
        }
    };

    const handleSave = () => {
        if (!name || !imageFile) {
            setError('Name and an image are required.');
            return;
        }
        onSave({ name, description, imageFile });
        resetForm();
    };

    const handleClose = () => {
        resetForm();
        onClose();
    }

    const resetForm = () => {
        setName('');
        setDescription('');
        setImageFile(null);
        setPreviewUrl(null);
        setError(null);
    };

    return (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-75 flex items-center justify-center z-50 p-4" onClick={handleClose}>
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 sm:p-8 space-y-4 animate-fade-in" onClick={(e) => e.stopPropagation()}>
                <h2 className="text-2xl font-bold text-gray-800">Add a New Person</h2>
                
                <div className="space-y-2">
                    <label htmlFor="name" className="text-sm font-medium text-gray-700">Name</label>
                    <input type="text" id="name" value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>

                <div className="space-y-2">
                    <label htmlFor="description" className="text-sm font-medium text-gray-700">Description (Optional)</label>
                    <textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="e.g., Wearing a red hat, smiling"></textarea>
                </div>

                <div className="space-y-2">
                    <span className="text-sm font-medium text-gray-700">Photo</span>
                     <label
                        htmlFor="person-image-upload"
                        className="relative flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 border-gray-300 hover:border-blue-400"
                    >
                        {previewUrl ? (
                            <img src={previewUrl} alt="Preview" className="object-contain h-full w-full rounded-lg" />
                        ) : (
                            <div className="flex flex-col items-center justify-center text-center">
                                <UploadIcon className="w-8 h-8 mb-2 text-gray-400" />
                                <p className="text-sm text-gray-500">
                                <span className="font-semibold">Click to upload photo</span>
                                </p>
                                <p className="text-xs text-gray-500">JPG, PNG, or WebP (MAX. 4MB)</p>
                            </div>
                        )}
                        <input id="person-image-upload" type="file" className="hidden" accept="image/png, image/jpeg, image/webp" onChange={handleFileChange} />
                    </label>
                </div>

                {error && <p className="text-sm text-red-600">{error}</p>}

                <div className="flex justify-end gap-4 pt-2">
                    <button onClick={handleClose} className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 font-medium">Cancel</button>
                    <button onClick={handleSave} className="px-6 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700 font-semibold">Save</button>
                </div>
            </div>
        </div>
    );
};
