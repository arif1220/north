import React, { useState, useEffect } from 'react';
import { X, Upload, Search, Check, Image as ImageIcon, AlertCircle } from 'lucide-react';
import { useCMS } from '../../context/CMSContext';

interface MediaPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectImage: (url: string) => void;
  currentValue?: string;
}

export const MediaPickerModal: React.FC<MediaPickerModalProps> = ({
  isOpen,
  onClose,
  onSelectImage,
  currentValue = ''
}) => {
  const { mediaItems, uploadImage } = useCMS();
  const [searchTerm, setSearchTerm] = useState('');
  const [customUrl, setCustomUrl] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [selectedUrl, setSelectedUrl] = useState(currentValue);

  useEffect(() => {
    if (isOpen) {
      setSelectedUrl(currentValue || '');
      setCustomUrl('');
      setUploadError('');
    }
  }, [isOpen, currentValue]);

  if (!isOpen) return null;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError('');
    setIsUploading(true);
    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Failed to read selected file'));
        reader.readAsDataURL(file);
      });
      const uploaded = await uploadImage(base64, file.name);
      setSelectedUrl(uploaded.url);
    } catch (err: any) {
      console.error('Media upload failed:', err);
      setUploadError(err?.message || 'Upload failed. Only JPG, PNG, WEBP, or GIF images up to 10MB are supported.');
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  const filteredItems = mediaItems.filter(item =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.url.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleConfirm = () => {
    const finalUrl = selectedUrl || customUrl;
    if (finalUrl) {
      onSelectImage(finalUrl);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2F2D2A]/55 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden border border-[#EAE3D7]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#EAE3D7] flex items-center justify-between bg-[#FAF8F4]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#2F2D2A] text-[#C5A46D] flex items-center justify-center font-semibold">
              <ImageIcon size={18} />
            </div>
            <div>
              <h3 className="font-serif font-bold text-[#2F2D2A] text-base">Select Media Asset</h3>
              <p className="text-xs text-[#7A7165]">Choose from library, upload new image, or enter image URL</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-[#7A7165] hover:text-[#2F2D2A] rounded-lg hover:bg-[#F3EFE8] transition-colors cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 flex-1 overflow-y-auto space-y-6">
          {uploadError && (
            <div className="bg-rose-50 border border-rose-200 text-rose-800 text-xs p-3 rounded-lg flex items-center gap-2">
              <AlertCircle size={16} className="text-rose-600 shrink-0" />
              <span>{uploadError}</span>
            </div>
          )}

          {/* Upload & Custom URL Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="border-2 border-dashed border-[#E5DDD0] hover:border-[#B4925A] rounded-xl p-4 flex flex-col items-center justify-center text-center cursor-pointer bg-[#FAF8F4] hover:bg-[#F3EFE8] transition-all group">
              <Upload className="w-8 h-8 text-[#9B9183] group-hover:text-[#B4925A] mb-2 transition-colors" />
              <span className="text-xs font-semibold text-[#2F2D2A]">
                {isUploading ? 'Uploading Image...' : 'Click or Drag file to upload'}
              </span>
              <span className="text-[10px] text-[#7A7165] mt-1">PNG, JPG, WEBP, GIF up to 10MB</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleFileUpload}
                disabled={isUploading}
                className="hidden"
              />
            </label>

            <div className="border border-[#EAE3D7] rounded-xl p-4 bg-[#FAF8F4] flex flex-col justify-center">
              <label className="text-xs font-semibold text-[#5C554C] mb-2 block">Direct Image URL</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="/assets/images/hero_luna_sectional_1796358996933.jpg"
                  value={customUrl}
                  onChange={(e) => {
                    setCustomUrl(e.target.value);
                    setSelectedUrl(e.target.value);
                  }}
                  className="flex-1 text-xs px-3 py-2 border border-[#E5DDD0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#B4925A]/30 bg-white text-[#2F2D2A]"
                />
              </div>
              <p className="text-[10px] text-[#7A7165] mt-2">Paste any valid web image link directly</p>
            </div>
          </div>

          {/* Search Library */}
          <div className="flex items-center justify-between border-b border-[#EAE3D7] pb-3">
            <h4 className="text-xs font-bold text-[#5C554C] uppercase tracking-wider tabular-nums">
              Media Library ({mediaItems.length})
            </h4>
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9B9183] w-3.5 h-3.5" />
              <input
                type="text"
                placeholder="Search images..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full text-xs pl-8 pr-3 py-1.5 border border-[#E5DDD0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#B4925A]/30 bg-white text-[#2F2D2A]"
              />
            </div>
          </div>

          {/* Media Items Grid */}
          {filteredItems.length === 0 ? (
            <div className="text-center py-10 bg-[#FAF8F4] rounded-xl border border-dashed border-[#E5DDD0]">
              <ImageIcon className="mx-auto text-[#C7BEB2] mb-2" size={32} />
              <p className="text-xs text-[#5C554C]">No media assets found</p>
              <p className="text-[10px] text-[#7A7165]">Upload an image or paste a URL above to get started</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 max-h-72 overflow-y-auto p-1">
              {filteredItems.map((item) => {
                const isSelected = selectedUrl === item.url;
                return (
                  <div
                    key={item.id}
                    onClick={() => setSelectedUrl(item.url)}
                    className={`group relative rounded-xl overflow-hidden border-2 cursor-pointer transition-all aspect-square bg-[#F3EFE8] ${
                      isSelected
                        ? 'border-[#B4925A] ring-2 ring-[#B4925A]/25 shadow-sm'
                        : 'border-[#EAE3D7] hover:border-[#B4925A]'
                    }`}
                  >
                    <img
                      src={item.url}
                      alt={item.name}
                      className="w-full h-full object-cover transition-transform group-hover:scale-105"
                    />
                    {isSelected && (
                      <div className="absolute top-2 right-2 bg-[#B4925A] text-white p-1 rounded-full shadow-sm">
                        <Check size={14} />
                      </div>
                    )}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#2F2D2A]/80 to-transparent p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <p className="text-[10px] font-medium text-white truncate">{item.name}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-[#EAE3D7] bg-[#FAF8F4] flex items-center justify-between">
          <div className="text-xs text-[#7A7165] truncate max-w-md">
            {selectedUrl ? (
              <span className="font-mono text-[11px] text-[#2F2D2A] truncate block">Selected: {selectedUrl}</span>
            ) : (
              'No image selected'
            )}
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-[#5C554C] hover:bg-[#F3EFE8] rounded-lg transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={!selectedUrl}
              className="px-5 py-2 text-xs font-semibold text-white bg-[#B4925A] hover:bg-[#9E7F4B] disabled:opacity-50 rounded-lg shadow-xs transition-colors cursor-pointer"
            >
              Use Selected Asset
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
