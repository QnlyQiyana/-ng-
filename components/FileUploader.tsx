
import React from 'react';
import { UploadedImage } from '../types';

interface FileUploaderProps {
  label: string;
  description: string;
  onImageSelect: (image: UploadedImage | null) => void;
  selectedImage: UploadedImage | null;
  id: string;
}

const FileUploader: React.FC<FileUploaderProps> = ({ label, description, onImageSelect, selectedImage, id }) => {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = (reader.result as string).split(',')[1];
      onImageSelect({
        data: base64String,
        mimeType: file.type,
        previewUrl: reader.result as string,
      });
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="flex flex-col w-full">
      <label className="text-sm font-semibold text-gray-700 mb-2">{label}</label>
      <div 
        className={`relative border-2 border-dashed rounded-xl p-4 transition-all duration-200 h-64 flex flex-col items-center justify-center cursor-pointer hover:border-indigo-400 hover:bg-indigo-50/30 ${selectedImage ? 'border-indigo-500 bg-indigo-50/50' : 'border-gray-300 bg-white'}`}
        onClick={() => document.getElementById(id)?.click()}
      >
        {selectedImage ? (
          <div className="w-full h-full relative group">
            <img 
              src={selectedImage.previewUrl} 
              alt="Preview" 
              className="w-full h-full object-contain rounded-lg"
            />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity rounded-lg">
              <span className="text-white text-sm font-medium">Thay đổi ảnh</span>
            </div>
          </div>
        ) : (
          <div className="text-center">
            <div className="mb-3 mx-auto w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center text-gray-400">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
            </div>
            <p className="text-sm text-gray-600 font-medium">Tải ảnh lên</p>
            <p className="text-xs text-gray-400 mt-1">{description}</p>
          </div>
        )}
        <input 
          id={id}
          type="file" 
          accept="image/*" 
          className="hidden" 
          onChange={handleFileChange} 
        />
      </div>
      {selectedImage && (
        <button 
          onClick={(e) => {
            e.stopPropagation();
            onImageSelect(null);
          }}
          className="mt-2 text-xs text-red-500 hover:text-red-700 font-medium self-end transition-colors"
        >
          Xóa ảnh
        </button>
      )}
    </div>
  );
};

export default FileUploader;
