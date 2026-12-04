import React, { useState } from 'react';
import { useCMS } from '../../context/CMSContext';
import { Category } from '../../types';
import { Plus, Edit2, Trash2, Image as ImageIcon, AlertCircle, CheckCircle } from 'lucide-react';
import { MediaPickerModal } from '../../components/admin/MediaPickerModal';

export const AdminCategories: React.FC = () => {
  const { categories, saveCategory, deleteCategory } = useCMS();
  const [editingCat, setEditingCat] = useState<Partial<Category> | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isMediaOpen, setIsMediaOpen] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleOpenAdd = () => {
    setIsEditMode(false);
    setEditingCat({
      id: `cat-${Date.now()}`,
      name: '',
      slug: '',
      description: '',
      image: '/assets/images/hero_banner_living_1786538805572.jpg',
      subcategories: ['Custom Sectionals', 'Accent Chairs'],
      displayOrder: categories.length + 1
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (c: Category) => {
    setIsEditMode(true);
    setEditingCat({ ...c, subcategories: [...(c.subcategories || [])] });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCat?.name?.trim()) return;

    const slug = (editingCat.slug?.trim() || editingCat.name)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    const catToSave: Category = {
      id: editingCat.id || `cat-${Date.now()}`,
      name: editingCat.name.trim(),
      slug: slug || `category-${Date.now()}`,
      description: editingCat.description || '',
      image: editingCat.image || '/assets/images/hero_banner_living_1786538805572.jpg',
      subcategories: editingCat.subcategories || [],
      displayOrder: Number(editingCat.displayOrder) || categories.length + 1
    };

    try {
      await saveCategory(catToSave);
      setIsModalOpen(false);
      setEditingCat(null);
      setStatusMessage({ type: 'success', text: `Saved category "${catToSave.name}".` });
      setTimeout(() => setStatusMessage(null), 3000);
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err?.message || 'Failed to save category.' });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteCategory(id);
      setConfirmDeleteId(null);
      setStatusMessage({ type: 'success', text: 'Category deleted.' });
      setTimeout(() => setStatusMessage(null), 3000);
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err?.message || 'Failed to delete category.' });
    }
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="flex items-center justify-between bg-white p-4 border border-stone-200 rounded-sm">
        <div>
          <h2 className="font-serif text-xl font-bold uppercase text-stone-900">
            CATEGORIES MANAGER ({categories.length})
          </h2>
          <p className="text-xs text-stone-500">
            Manage showroom room categories, display order, media imagery, and subcategory tags.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="bg-[#1a1d20] hover:bg-[#c5a880] hover:text-stone-950 text-white font-bold px-4 py-2.5 text-xs tracking-wider uppercase flex items-center gap-2 rounded-xs shadow-2xs cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>ADD CATEGORY</span>
        </button>
      </div>

      {statusMessage && (
        <div
          className={`p-3 rounded-xs border text-xs flex items-center gap-2 ${
            statusMessage.type === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-800'
              : 'bg-emerald-50 border-emerald-200 text-emerald-800'
          }`}
        >
          {statusMessage.type === 'error' ? (
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          ) : (
            <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map((cat) => (
          <div key={cat.id} className="bg-white border border-stone-200 rounded-sm overflow-hidden shadow-2xs space-y-3 p-4 flex flex-col justify-between">
            <div className="space-y-3">
              <img
                src={cat.image}
                alt={cat.name}
                referrerPolicy="no-referrer"
                className="w-full h-36 object-cover rounded-xs border border-stone-200"
              />
              <div>
                <h3 className="font-serif text-lg font-bold text-stone-900 uppercase">{cat.name}</h3>
                <span className="text-[10px] text-stone-400 font-mono">Slug: {cat.slug}</span>
                <p className="text-xs text-stone-600 mt-1 line-clamp-2">{cat.description}</p>
              </div>

              {cat.subcategories && (
                <div className="flex flex-wrap gap-1 pt-2 border-t border-stone-100">
                  {cat.subcategories.map((sub, i) => (
                    <span key={i} className="bg-stone-100 text-stone-700 text-[10px] font-medium px-2 py-0.5 rounded-xs">
                      {sub}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-stone-100 flex items-center justify-between text-xs">
              <span className="text-[10px] text-stone-400 font-mono">Order: #{cat.displayOrder}</span>
              <div className="space-x-2 flex items-center">
                <button
                  type="button"
                  onClick={() => handleOpenEdit(cat)}
                  className="p-1.5 bg-stone-100 text-stone-800 rounded-xs hover:bg-stone-200 cursor-pointer"
                  title="Edit Category"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                {confirmDeleteId === cat.id ? (
                  <span className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleDelete(cat.id)}
                      className="px-2 py-1 bg-rose-600 text-white text-[10px] font-bold rounded-xs hover:bg-rose-700 cursor-pointer"
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="px-2 py-1 bg-stone-200 text-stone-700 text-[10px] font-bold rounded-xs cursor-pointer"
                    >
                      Cancel
                    </button>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(cat.id)}
                    className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-xs cursor-pointer"
                    title="Delete Category"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {isModalOpen && editingCat && (
        <div className="fixed inset-0 z-50 bg-stone-900/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white max-w-lg w-full rounded-sm p-6 space-y-4 shadow-2xl border border-stone-200">
            <h3 className="font-serif text-lg font-bold uppercase text-stone-900">
              {isEditMode ? 'EDIT CATEGORY' : 'ADD CATEGORY'}
            </h3>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-stone-700 uppercase">Category Name *</label>
                <input
                  type="text"
                  required
                  value={editingCat.name || ''}
                  onChange={(e) => setEditingCat({ ...editingCat, name: e.target.value })}
                  className="w-full bg-stone-50 border border-stone-200 rounded-xs p-2 text-stone-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-stone-700 uppercase">URL Slug</label>
                  <input
                    type="text"
                    value={editingCat.slug || ''}
                    onChange={(e) => setEditingCat({ ...editingCat, slug: e.target.value })}
                    placeholder="Auto-generated"
                    className="w-full bg-stone-50 border border-stone-200 rounded-xs p-2 text-stone-900 font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-stone-700 uppercase">Display Order</label>
                  <input
                    type="number"
                    min={1}
                    value={editingCat.displayOrder ?? 1}
                    onChange={(e) => setEditingCat({ ...editingCat, displayOrder: Number(e.target.value) })}
                    className="w-full bg-stone-50 border border-stone-200 rounded-xs p-2 text-stone-900 font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-stone-700 uppercase">Description</label>
                <textarea
                  rows={2}
                  value={editingCat.description || ''}
                  onChange={(e) => setEditingCat({ ...editingCat, description: e.target.value })}
                  className="w-full bg-stone-50 border border-stone-200 rounded-xs p-2 text-stone-900"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-stone-700 uppercase">Category Image</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={editingCat.image || ''}
                    onChange={(e) => setEditingCat({ ...editingCat, image: e.target.value })}
                    className="flex-1 bg-stone-50 border border-stone-200 rounded-xs p-2 text-stone-900 font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setIsMediaOpen(true)}
                    className="px-3 py-2 bg-amber-700 hover:bg-amber-800 text-white font-bold rounded-xs flex items-center gap-1 cursor-pointer"
                  >
                    <ImageIcon className="w-3.5 h-3.5" /> Library
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-stone-700 uppercase">Subcategories (Comma separated)</label>
                <input
                  type="text"
                  value={Array.isArray(editingCat.subcategories) ? editingCat.subcategories.join(', ') : ''}
                  onChange={(e) =>
                    setEditingCat({
                      ...editingCat,
                      subcategories: e.target.value.split(',').map(s => s.trim()).filter(Boolean)
                    })
                  }
                  className="w-full bg-stone-50 border border-stone-200 rounded-xs p-2 text-stone-900"
                />
              </div>

              <div className="pt-4 border-t border-stone-200 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="bg-stone-100 text-stone-700 px-4 py-2 rounded-xs font-bold uppercase cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-[#1a1d20] text-white px-6 py-2 rounded-xs font-bold uppercase hover:bg-[#c5a880] hover:text-stone-950 cursor-pointer"
                >
                  Save Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <MediaPickerModal
        isOpen={isMediaOpen}
        onClose={() => setIsMediaOpen(false)}
        currentValue={editingCat?.image || ''}
        onSelectImage={(url) => setEditingCat(prev => (prev ? { ...prev, image: url } : null))}
      />
    </div>
  );
};
