import React, { useState } from 'react';
import { useCMS } from '../../context/CMSContext';
import { Upload, Search, Trash2, Copy, Check, Image as ImageIcon, AlertCircle } from 'lucide-react';

export const AdminMediaLibrary: React.FC = () => {
  const { mediaItems, uploadImage, deleteMediaItem } = useCMS();
  const [searchTerm, setSearchTerm] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrorMessage('');
    setIsUploading(true);
    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Failed to read file'));
        reader.readAsDataURL(file);
      });
      await uploadImage(base64, file.name);
    } catch (err: any) {
      console.error('Upload error:', err);
      setErrorMessage(err?.message || 'Upload failed. Ensure file is JPG, PNG, WEBP, or GIF up to 10MB.');
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  const handleCopyUrl = (url: string, id: string) => {
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDelete = async (id: string) => {
    setErrorMessage('');
    try {
      await deleteMediaItem(id);
      setConfirmDeleteId(null);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to delete media asset.');
    }
  };

  const filteredItems = mediaItems.filter(item =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.url.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="bg-white rounded-xl shadow-xs border border-[#EAE3D7] overflow-hidden max-w-6xl mx-auto">
      {/* Header */}
      <div className="bg-[#F3EFE8] text-[#2F2D2A] p-6 border-b border-[#EAE3D7] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-[#2F2D2A] text-[#C5A46D] rounded-lg shadow-xs">
            <ImageIcon size={22} />
          </div>
          <div>
            <h2 className="font-serif font-bold text-xl text-[#2F2D2A]">Visual Media Library</h2>
            <p className="text-xs text-[#7A7165]">Manage uploaded assets for products, banners, and page builders</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9B9183] w-4 h-4" />
            <input
              type="text"
              placeholder="Search images..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-2 bg-white text-[#2F2D2A] text-xs rounded-lg border border-[#E5DDD0] focus:outline-none focus:ring-2 focus:ring-[#B4925A]/30 w-64"
            />
          </div>

          <label className="px-4 py-2 bg-[#B4925A] hover:bg-[#9E7F4B] text-white text-xs font-bold rounded-lg flex items-center gap-2 cursor-pointer shadow-xs transition-colors whitespace-nowrap">
            <Upload size={14} />
            <span>{isUploading ? 'Uploading...' : 'Upload Image'}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handleFileUpload}
              disabled={isUploading}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Grid Content */}
      <div className="p-8 space-y-6">
        {errorMessage && (
          <div className="bg-rose-50 border border-rose-200 text-rose-800 text-xs p-3 rounded-lg flex items-center gap-2">
            <AlertCircle size={16} className="text-rose-600 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {filteredItems.length === 0 ? (
          <div className="text-center py-20 bg-[#FAF8F4] rounded-xl border-2 border-dashed border-[#E5DDD0]">
            <ImageIcon className="mx-auto text-[#C7BEB2] mb-3" size={48} />
            <p className="text-sm font-semibold text-[#5C554C]">No media files found</p>
            <p className="text-xs text-[#7A7165] mt-1">Upload images to populate your central media repository</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className="group relative bg-[#FAF8F4] rounded-xl overflow-hidden border border-[#EAE3D7] hover:border-[#B4925A] shadow-xs hover:shadow-md transition-all flex flex-col"
              >
                <div className="aspect-square bg-[#F3EFE8] relative overflow-hidden">
                  <img
                    src={item.url}
                    alt={item.name}
                    className="w-full h-full object-cover transition-transform group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-[#2F2D2A]/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopyUrl(item.url, item.id)}
                      className="p-2 bg-white text-[#2F2D2A] rounded-lg shadow-sm hover:bg-[#FAF8F4] transition-colors cursor-pointer"
                      title="Copy URL"
                    >
                      {copiedId === item.id ? <Check size={16} className="text-emerald-700" /> : <Copy size={16} />}
                    </button>
                    {confirmDeleteId === item.id ? (
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        className="px-2.5 py-1.5 bg-rose-600 text-white text-[10px] font-bold rounded-lg shadow-sm hover:bg-rose-700 cursor-pointer"
                      >
                        Confirm
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(item.id)}
                        className="p-2 bg-rose-600 text-white rounded-lg shadow-sm hover:bg-rose-700 transition-colors cursor-pointer"
                        title="Delete"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                </div>

                <div className="p-3 bg-white flex-1 flex flex-col justify-between">
                  <p className="text-xs font-semibold text-[#2F2D2A] truncate" title={item.name}>{item.name}</p>
                  <p className="text-[10px] text-[#7A7165] mt-1 font-mono">{item.size || 'Web Asset'}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
