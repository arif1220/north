import React, { useState } from 'react';
import { useCMS } from '../../context/CMSContext';
import { Product } from '../../types';
import {
  Plus,
  Edit2,
  Trash2,
  CheckCircle,
  XCircle,
  Copy,
  Search,
  Upload,
  Image as ImageIcon,
  X,
  ArrowLeft,
  ArrowRight,
  AlertCircle,
  RefreshCw
} from 'lucide-react';
import { MediaPickerModal } from '../../components/admin/MediaPickerModal';

export const AdminProducts: React.FC = () => {
  const { products, saveProduct, deleteProduct, categories, uploadImage } = useCMS();
  const [search, setSearch] = useState('');
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Media Picker Modal state
  const [mediaPickerTarget, setMediaPickerTarget] = useState<'main' | 'gallery' | null>(null);

  // Specifications key/value editor row state
  const [specRows, setSpecRows] = useState<{ key: string; value: string }[]>([]);

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.category.toLowerCase().includes(search.toLowerCase()) ||
    p.sku.toLowerCase().includes(search.toLowerCase()) ||
    p.id.toLowerCase().includes(search.toLowerCase())
  );

  const showNotice = (type: 'success' | 'error', text: string) => {
    setStatusMessage({ type, text });
    if (type === 'success') {
      setTimeout(() => {
        setStatusMessage(prev => (prev?.text === text ? null : prev));
      }, 3500);
    }
  };

  const slugify = (val: string) =>
    val.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

  const generateUniqueIdentifiers = (baseName = 'product', baseSlug = '', baseSku = 'NH-PRD') => {
    const existingIds = new Set(products.map(p => p.id.toLowerCase()));
    const existingSlugs = new Set(products.map(p => p.slug.toLowerCase()));
    const existingSkus = new Set(products.map(p => p.sku.toLowerCase()));

    let suffixNum = 1;
    let candidateId = `nh-${Date.now()}`;
    while (existingIds.has(candidateId.toLowerCase())) {
      suffixNum += 1;
      candidateId = `nh-${Date.now()}-${suffixNum}`;
    }

    const cleanBaseSlug = slugify(baseSlug || baseName || 'product') || 'product';
    let slugCounter = 1;
    let candidateSlug = `${cleanBaseSlug}-copy`;
    while (existingSlugs.has(candidateSlug.toLowerCase())) {
      slugCounter += 1;
      candidateSlug = `${cleanBaseSlug}-copy-${slugCounter}`;
    }

    const cleanBaseSku = (baseSku || 'NH-PRD').replace(/-COPY(?:-\d+)?$/i, '');
    let skuCounter = 1;
    let candidateSku = `${cleanBaseSku}-COPY`;
    while (existingSkus.has(candidateSku.toLowerCase())) {
      skuCounter += 1;
      candidateSku = `${cleanBaseSku}-COPY-${skuCounter}`;
    }

    return { candidateId, candidateSlug, candidateSku };
  };

  const handleOpenAdd = () => {
    const rand = Math.floor(100 + Math.random() * 900);
    const newId = `nh-${Date.now()}`;
    setIsEditMode(false);
    setConfirmDeleteId(null);
    setSpecRows([
      { key: 'Frame Material', value: 'Kiln-Dried Hardwood' },
      { key: 'Origin', value: 'Canada' }
    ]);
    setEditingProduct({
      id: newId,
      name: '',
      slug: '',
      sku: `NH-PRD-${rand}`,
      category: categories[0]?.name || 'Sofas & Sectionals',
      subcategory: '',
      description: '',
      shortDescription: '',
      price: '',
      material: '',
      color: '',
      finish: '',
      dimensions: '',
      features: ['Spill-resistant performance upholstery', 'Kiln-dried solid hardwood frame'],
      specifications: { 'Frame Material': 'Kiln-Dried Hardwood', 'Origin': 'Canada' },
      availability: 'In Stock',
      leadTime: 'Free Delivery GTA',
      image: '/assets/images/hero_luna_sectional_1796358996933.jpg',
      gallery: [],
      isFeatured: false,
      isBestseller: false,
      isNew: true,
      published: true,
      tags: ['Luxury', 'Furniture'],
      seoTitle: '',
      seoDescription: ''
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (p: Product) => {
    setIsEditMode(true);
    setConfirmDeleteId(null);
    const specsObj = p.specifications && typeof p.specifications === 'object' ? p.specifications : {};
    const rows = Object.entries(specsObj).map(([key, value]) => ({ key, value: String(value ?? '') }));
    setSpecRows(rows.length > 0 ? rows : [{ key: '', value: '' }]);
    setEditingProduct({
      ...p,
      gallery: Array.isArray(p.gallery) ? [...p.gallery] : [],
      features: Array.isArray(p.features) ? [...p.features] : [],
      tags: Array.isArray(p.tags) ? [...p.tags] : []
    });
    setIsModalOpen(true);
  };

  const handleDuplicate = async (p: Product) => {
    try {
      const { candidateId, candidateSlug, candidateSku } = generateUniqueIdentifiers(p.name, p.slug, p.sku);
      const duplicated: Product = {
        ...p,
        id: candidateId,
        name: `${p.name} (Copy)`,
        slug: candidateSlug,
        sku: candidateSku,
        gallery: Array.isArray(p.gallery) ? [...p.gallery] : [],
        features: Array.isArray(p.features) ? [...p.features] : [],
        specifications: p.specifications ? { ...p.specifications } : {},
        tags: Array.isArray(p.tags) ? [...p.tags] : [],
        published: p.published ?? true
      };
      await saveProduct(duplicated);
      showNotice('success', `Duplicated "${p.name}" as ${duplicated.sku} (${duplicated.slug}).`);
    } catch (err: any) {
      showNotice('error', err?.message || 'Failed to duplicate product.');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteProduct(id);
      setConfirmDeleteId(null);
      if (editingProduct?.id === id) {
        setIsModalOpen(false);
        setEditingProduct(null);
      }
      showNotice('success', 'Product deleted from catalog.');
    } catch (err: any) {
      showNotice('error', err?.message || 'Failed to delete product.');
    }
  };

  const readFileAsDataUrl = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Failed to read selected file'));
      reader.readAsDataURL(file);
    });

  const handleMainImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploading(true);
      const dataUrl = await readFileAsDataUrl(file);
      const uploaded = await uploadImage(dataUrl, file.name);
      setEditingProduct(prev => (prev ? { ...prev, image: uploaded.url } : null));
      showNotice('success', `Uploaded main image (${uploaded.name}).`);
    } catch (err: any) {
      showNotice('error', err?.message || 'Failed to upload main product image.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleGalleryImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploading(true);
      const dataUrl = await readFileAsDataUrl(file);
      const uploaded = await uploadImage(dataUrl, file.name);
      setEditingProduct(prev => {
        if (!prev) return null;
        const currGallery = prev.gallery || [];
        return { ...prev, gallery: [...currGallery, uploaded.url] };
      });
      showNotice('success', `Added image to gallery (${uploaded.name}).`);
    } catch (err: any) {
      showNotice('error', err?.message || 'Failed to upload gallery image.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDeleteGalleryImage = (index: number) => {
    setEditingProduct(prev => {
      if (!prev) return null;
      const currGallery = prev.gallery || [];
      return { ...prev, gallery: currGallery.filter((_, i) => i !== index) };
    });
  };

  const handleMoveGalleryImage = (index: number, direction: 'left' | 'right') => {
    setEditingProduct(prev => {
      if (!prev) return null;
      const gallery = [...(prev.gallery || [])];
      const targetIndex = direction === 'left' ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= gallery.length) return prev;
      const temp = gallery[index];
      gallery[index] = gallery[targetIndex];
      gallery[targetIndex] = temp;
      return { ...prev, gallery };
    });
  };

  const handleAddSpecRow = () => {
    setSpecRows(prev => [...prev, { key: '', value: '' }]);
  };

  const handleUpdateSpecRow = (index: number, field: 'key' | 'value', val: string) => {
    setSpecRows(prev => prev.map((row, idx) => (idx === index ? { ...row, [field]: val } : row)));
  };

  const handleRemoveSpecRow = (index: number) => {
    setSpecRows(prev => prev.filter((_, idx) => idx !== index));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct?.name?.trim()) {
      showNotice('error', 'Product Name is required.');
      return;
    }

    const specsRecord: Record<string, string> = {};
    for (const row of specRows) {
      const k = row.key.trim();
      const v = row.value.trim();
      if (k) specsRecord[k] = v;
    }

    const slug = slugify(editingProduct.slug?.trim() || editingProduct.name) || `product-${Date.now()}`;
    const id = editingProduct.id?.trim() || `nh-${Date.now()}`;
    const sku = editingProduct.sku?.trim() || `NH-PRD-${Math.floor(100 + Math.random() * 900)}`;

    try {
      setSaving(true);
      await saveProduct({
        ...editingProduct,
        id,
        slug,
        sku,
        specifications: specsRecord,
        gallery: editingProduct.gallery || [],
        features: editingProduct.features || [],
        tags: editingProduct.tags || [],
        published: editingProduct.published ?? true
      } as Product);
      setIsModalOpen(false);
      setEditingProduct(null);
      showNotice('success', isEditMode ? `Updated "${editingProduct.name}".` : `Created "${editingProduct.name}".`);
    } catch (err: any) {
      showNotice('error', err?.message || 'Failed to save product.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 border border-[#EAE3D7] rounded-xl">
        <div>
          <h2 className="font-serif text-xl font-bold uppercase text-[#2F2D2A]">
            PRODUCTS CMS ({products.length})
          </h2>
          <p className="text-xs text-[#7A7165]">
            Create, edit, duplicate, organize galleries, or unpublish showroom inventory pieces.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="bg-[#2F2D2A] hover:bg-[#B4925A] hover:text-white text-white font-bold px-4 py-2.5 text-xs tracking-wider uppercase flex items-center gap-2 rounded-lg shadow-2xs cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>ADD NEW PRODUCT</span>
        </button>
      </div>

      {statusMessage && (
        <div
          className={`p-3 rounded-lg border text-xs flex items-center justify-between ${
            statusMessage.type === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-800'
              : 'bg-emerald-50 border-emerald-200 text-emerald-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {statusMessage.type === 'error' ? (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            ) : (
              <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
            )}
            <span>{statusMessage.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setStatusMessage(null)}
            className="text-current opacity-70 hover:opacity-100 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Filter Bar */}
      <div className="bg-white p-4 border border-[#EAE3D7] rounded-xl">
        <div className="relative max-w-md">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by product name, ID, category, or SKU..."
            className="w-full bg-[#FAF8F4] border border-[#EAE3D7] rounded-lg py-2 pl-8 pr-3 text-xs text-[#2F2D2A] focus:outline-hidden focus:border-[#B4925A]"
          />
          <Search className="w-3.5 h-3.5 text-[#9B9183] absolute left-2.5 top-3" />
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white border border-[#EAE3D7] rounded-xl overflow-x-auto shadow-2xs">
        <table className="w-full text-left text-xs text-[#5C554C]">
          <thead className="bg-[#F3EFE8] text-[#2F2D2A] uppercase text-[10px] font-bold tracking-wider border-b border-[#EAE3D7]">
            <tr>
              <th className="p-3">Product Image</th>
              <th className="p-3">Name, ID & SKU</th>
              <th className="p-3">Category</th>
              <th className="p-3">Material & Specs</th>
              <th className="p-3">Badges</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-200">
            {filtered.map((prod) => (
              <tr key={prod.id} className="hover:bg-[#FAF8F4]/80 transition-colors">
                <td className="p-3">
                  <img
                    src={prod.image}
                    alt={prod.name}
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 object-cover rounded-lg border border-[#EAE3D7]"
                  />
                </td>
                <td className="p-3">
                  <div className="font-bold text-[#2F2D2A]">{prod.name}</div>
                  <div className="text-[10px] text-[#9B9183] font-mono">{prod.sku} · {prod.id}</div>
                </td>
                <td className="p-3">
                  <span className="font-semibold text-[#2F2D2A]">{prod.category}</span>
                  {prod.subcategory && <span className="block text-[10px] text-[#7A7165]">{prod.subcategory}</span>}
                </td>
                <td className="p-3 max-w-xs truncate">
                  <span className="block truncate font-medium">{prod.material}</span>
                  <span className="text-[10px] text-[#7A7165] font-mono block truncate">{prod.dimensions}</span>
                </td>
                <td className="p-3">
                  <div className="flex flex-wrap gap-1">
                    {prod.isBestseller && <span className="bg-[#2F2D2A] text-white text-[9px] font-bold px-1.5 py-0.5 rounded-lg">BESTSELLER</span>}
                    {prod.isFeatured && <span className="bg-[#F3EFE8] text-[#8C6D3F] border border-[#E5DDD0] text-[9px] font-bold px-1.5 py-0.5 rounded-lg">FEATURED</span>}
                    {prod.isNew && <span className="bg-[#B4925A] text-white text-[9px] font-bold px-1.5 py-0.5 rounded-lg">NEW</span>}
                  </div>
                </td>
                <td className="p-3">
                  {prod.published ? (
                    <span className="inline-flex items-center gap-1 text-emerald-700 font-bold text-[11px]">
                      <CheckCircle className="w-3.5 h-3.5" /> Published
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-rose-600 font-bold text-[11px]">
                      <XCircle className="w-3.5 h-3.5" /> Draft
                    </span>
                  )}
                </td>
                <td className="p-3 text-right space-x-1 whitespace-nowrap">
                  <button
                    onClick={() => handleOpenEdit(prod)}
                    className="p-1.5 text-[#5C554C] hover:text-stone-950 bg-[#F3EFE8] rounded-lg cursor-pointer"
                    title="Edit Product"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDuplicate(prod)}
                    className="p-1.5 text-[#5C554C] hover:text-stone-950 bg-[#F3EFE8] rounded-lg cursor-pointer"
                    title="Duplicate Product"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  {confirmDeleteId === prod.id ? (
                    <span className="inline-flex items-center gap-1 ml-1">
                      <button
                        onClick={() => handleDelete(prod.id)}
                        className="px-2 py-1 bg-rose-600 text-white text-[10px] font-bold rounded-lg hover:bg-rose-700 cursor-pointer"
                      >
                        Confirm
                      </button>
                      <button
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2 py-1 bg-[#EAE3D7] text-[#5C554C] text-[10px] font-bold rounded-lg hover:bg-stone-300 cursor-pointer"
                      >
                        Cancel
                      </button>
                    </span>
                  ) : (
                    <button
                      onClick={() => setConfirmDeleteId(prod.id)}
                      className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                      title="Delete Product"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Product Master Modal */}
      {isModalOpen && editingProduct && (
        <div className="fixed inset-0 z-50 bg-[#2F2D2A]/55 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white max-w-4xl w-full rounded-xl shadow-2xl border border-[#EAE3D7] animate-fadeIn p-6 max-h-[92vh] overflow-y-auto space-y-6">
            <div className="flex items-center justify-between border-b border-[#EAE3D7] pb-3">
              <div>
                <h3 className="font-serif text-lg font-bold uppercase text-[#2F2D2A]">
                  {isEditMode ? 'EDIT PRODUCT' : 'CREATE NEW PRODUCT'}
                </h3>
                <p className="text-[11px] text-[#7A7165]">
                  Product Master Form — Basic Info, Specifications, Gallery Media & Publishing Controls
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsModalOpen(false);
                  setConfirmDeleteId(null);
                }}
                className="text-[#9B9183] hover:text-[#2F2D2A] font-bold text-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-6 text-xs">
              {/* SECTION 1: BASIC INFORMATION */}
              <div className="space-y-4">
                <h4 className="font-bold uppercase tracking-wider text-[#2F2D2A] border-b border-[#F3EFE8] pb-1.5">
                  Basic Information
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="font-bold text-[#5C554C] uppercase">Product ID *</label>
                    <input
                      type="text"
                      required
                      readOnly={isEditMode}
                      value={editingProduct.id || ''}
                      onChange={(e) => setEditingProduct({ ...editingProduct, id: e.target.value })}
                      className={`w-full border border-[#EAE3D7] rounded-lg p-2 font-mono ${
                        isEditMode ? 'bg-[#F3EFE8] text-[#7A7165] cursor-not-allowed' : 'bg-[#FAF8F4] text-[#2F2D2A]'
                      }`}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-[#5C554C] uppercase">Product Name *</label>
                    <input
                      type="text"
                      required
                      value={editingProduct.name || ''}
                      onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                      className="w-full bg-[#FAF8F4] border border-[#EAE3D7] rounded-lg p-2 text-[#2F2D2A] font-medium"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-[#5C554C] uppercase">SKU *</label>
                    <input
                      type="text"
                      required
                      value={editingProduct.sku || ''}
                      onChange={(e) => setEditingProduct({ ...editingProduct, sku: e.target.value })}
                      className="w-full bg-[#FAF8F4] border border-[#EAE3D7] rounded-lg p-2 text-[#2F2D2A] font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2 space-y-1">
                    <label className="font-bold text-[#5C554C] uppercase flex items-center justify-between">
                      <span>URL Slug</span>
                      <button
                        type="button"
                        onClick={() =>
                          setEditingProduct(prev =>
                            prev ? { ...prev, slug: slugify(prev.name || '') } : null
                          )
                        }
                        className="text-[10px] text-amber-700 hover:underline flex items-center gap-1 font-normal cursor-pointer"
                      >
                        <RefreshCw className="w-2.5 h-2.5" /> Generate from Name
                      </button>
                    </label>
                    <input
                      type="text"
                      value={editingProduct.slug || ''}
                      onChange={(e) => setEditingProduct({ ...editingProduct, slug: e.target.value })}
                      placeholder="Auto-generated if left blank"
                      className="w-full bg-[#FAF8F4] border border-[#EAE3D7] rounded-lg p-2 text-[#2F2D2A] font-mono"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-[#5C554C] uppercase">Price in CAD (Optional)</label>
                    <input
                      type="text"
                      value={editingProduct.price || ''}
                      onChange={(e) => setEditingProduct({ ...editingProduct, price: e.target.value })}
                      placeholder="e.g. $1,890 CAD or Request Quote"
                      className="w-full bg-[#FAF8F4] border border-[#EAE3D7] rounded-lg p-2 text-[#2F2D2A] font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="font-bold text-[#5C554C] uppercase">Category *</label>
                    <select
                      value={editingProduct.category || ''}
                      onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value })}
                      className="w-full bg-[#FAF8F4] border border-[#EAE3D7] rounded-lg p-2 text-[#2F2D2A]"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.name}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-[#5C554C] uppercase">Subcategory</label>
                    <input
                      type="text"
                      value={editingProduct.subcategory || ''}
                      onChange={(e) => setEditingProduct({ ...editingProduct, subcategory: e.target.value })}
                      placeholder="e.g. Custom Sectionals, Solid Wood Tables"
                      className="w-full bg-[#FAF8F4] border border-[#EAE3D7] rounded-lg p-2 text-[#2F2D2A]"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-[#5C554C] uppercase">Short Description</label>
                  <input
                    type="text"
                    value={editingProduct.shortDescription || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, shortDescription: e.target.value })}
                    placeholder="Concise overview for product cards"
                    className="w-full bg-[#FAF8F4] border border-[#EAE3D7] rounded-lg p-2 text-[#2F2D2A]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-[#5C554C] uppercase">Full Description</label>
                  <textarea
                    rows={3}
                    value={editingProduct.description || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                    placeholder="Detailed craftsmanship narrative"
                    className="w-full bg-[#FAF8F4] border border-[#EAE3D7] rounded-lg p-2 text-[#2F2D2A] leading-relaxed"
                  />
                </div>
              </div>

              {/* SECTION 2: PRODUCT DETAILS */}
              <div className="space-y-4">
                <h4 className="font-bold uppercase tracking-wider text-[#2F2D2A] border-b border-[#F3EFE8] pb-1.5">
                  Product Details
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <div className="space-y-1">
                    <label className="font-bold text-[#5C554C] uppercase">Material</label>
                    <input
                      type="text"
                      value={editingProduct.material || ''}
                      onChange={(e) => setEditingProduct({ ...editingProduct, material: e.target.value })}
                      placeholder="Performance Velvet, Solid Oak"
                      className="w-full bg-[#FAF8F4] border border-[#EAE3D7] rounded-lg p-2 text-[#2F2D2A]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-[#5C554C] uppercase">Color</label>
                    <input
                      type="text"
                      value={editingProduct.color || ''}
                      onChange={(e) => setEditingProduct({ ...editingProduct, color: e.target.value })}
                      placeholder="Ivory, Emerald, Walnut"
                      className="w-full bg-[#FAF8F4] border border-[#EAE3D7] rounded-lg p-2 text-[#2F2D2A]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-[#5C554C] uppercase">Finish</label>
                    <input
                      type="text"
                      value={editingProduct.finish || ''}
                      onChange={(e) => setEditingProduct({ ...editingProduct, finish: e.target.value })}
                      placeholder="Matte Satin, Hand-Rubbed Oil"
                      className="w-full bg-[#FAF8F4] border border-[#EAE3D7] rounded-lg p-2 text-[#2F2D2A]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-[#5C554C] uppercase">Dimensions</label>
                    <input
                      type="text"
                      value={editingProduct.dimensions || ''}
                      onChange={(e) => setEditingProduct({ ...editingProduct, dimensions: e.target.value })}
                      placeholder='118" W x 84" D x 32" H'
                      className="w-full bg-[#FAF8F4] border border-[#EAE3D7] rounded-lg p-2 text-[#2F2D2A] font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="font-bold text-[#5C554C] uppercase">Availability</label>
                    <select
                      value={editingProduct.availability || 'In Stock'}
                      onChange={(e) => setEditingProduct({ ...editingProduct, availability: e.target.value as Product['availability'] })}
                      className="w-full bg-[#FAF8F4] border border-[#EAE3D7] rounded-lg p-2 text-[#2F2D2A]"
                    >
                      <option value="In Stock">In Stock</option>
                      <option value="Custom Order">Custom Order</option>
                      <option value="Showroom Display">Showroom Display</option>
                      <option value="2-3 Weeks">2-3 Weeks</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-[#5C554C] uppercase">Lead Time</label>
                    <input
                      type="text"
                      value={editingProduct.leadTime || ''}
                      onChange={(e) => setEditingProduct({ ...editingProduct, leadTime: e.target.value })}
                      placeholder="e.g. Immediate Delivery or 2-4 Weeks Custom"
                      className="w-full bg-[#FAF8F4] border border-[#EAE3D7] rounded-lg p-2 text-[#2F2D2A]"
                    />
                  </div>
                </div>

                {/* Features */}
                <div className="space-y-1">
                  <label className="font-bold text-[#5C554C] uppercase">Features (One per line)</label>
                  <textarea
                    rows={3}
                    value={editingProduct.features ? editingProduct.features.join('\n') : ''}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        features: e.target.value.split('\n').map(line => line.trim()).filter(Boolean)
                      })
                    }
                    placeholder="Spill-resistant performance fabric&#10;Kiln-dried hardwood frame construction&#10;High-density orthopedic foam cores"
                    className="w-full bg-[#FAF8F4] border border-[#EAE3D7] rounded-lg p-2 text-[#2F2D2A] font-sans"
                  />
                </div>

                {/* Specifications Key-Value Editor */}
                <div className="space-y-2 bg-[#FAF8F4] p-3 border border-[#EAE3D7] rounded-lg">
                  <div className="flex items-center justify-between">
                    <label className="font-bold text-[#5C554C] uppercase">Specifications</label>
                    <button
                      type="button"
                      onClick={handleAddSpecRow}
                      className="bg-stone-800 hover:bg-stone-950 text-white px-2.5 py-1 rounded-lg font-bold text-[11px] flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" /> Add Spec
                    </button>
                  </div>

                  <div className="space-y-2">
                    {specRows.map((row, idx) => (
                      <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                        <input
                          type="text"
                          value={row.key}
                          onChange={(e) => handleUpdateSpecRow(idx, 'key', e.target.value)}
                          placeholder="Spec Name (e.g. Seat Depth)"
                          className="col-span-5 bg-white border border-[#EAE3D7] rounded-lg p-2 text-[#2F2D2A]"
                        />
                        <input
                          type="text"
                          value={row.value}
                          onChange={(e) => handleUpdateSpecRow(idx, 'value', e.target.value)}
                          placeholder="Spec Value (e.g. 24 Inches)"
                          className="col-span-6 bg-white border border-[#EAE3D7] rounded-lg p-2 text-[#2F2D2A]"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveSpecRow(idx)}
                          className="col-span-1 flex items-center justify-center p-2 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                          title="Remove Specification"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* SECTION 3: MEDIA */}
              <div className="space-y-4">
                <h4 className="font-bold uppercase tracking-wider text-[#2F2D2A] border-b border-[#F3EFE8] pb-1.5">
                  Media
                </h4>

                {/* Main Image URL + Media Picker + Upload */}
                <div className="space-y-2 bg-[#FAF8F4] p-3 border border-[#EAE3D7] rounded-lg">
                  <label className="font-bold text-[#5C554C] uppercase flex items-center justify-between">
                    <span>Main Product Image</span>
                    {uploading && <span className="text-amber-700 animate-pulse font-normal text-[11px]">Uploading file...</span>}
                  </label>
                  <div className="flex flex-wrap gap-2">
                    <input
                      type="text"
                      value={editingProduct.image || ''}
                      onChange={(e) => setEditingProduct({ ...editingProduct, image: e.target.value })}
                      placeholder="/assets/images/... or https://..."
                      className="flex-1 min-w-[200px] bg-white border border-[#EAE3D7] rounded-lg p-2 text-[#2F2D2A] font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => setMediaPickerTarget('main')}
                      className="bg-[#B4925A] hover:bg-[#9E7F4B] text-white px-3 py-2 rounded-lg font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
                    >
                      <ImageIcon className="w-3.5 h-3.5" />
                      <span>Media Library</span>
                    </button>
                    <label className="bg-[#2F2D2A] hover:bg-[#B4925A] text-white hover:text-stone-950 px-3 py-2 rounded-lg font-bold flex items-center gap-1.5 cursor-pointer shrink-0">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload New Image</span>
                      <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="hidden" onChange={handleMainImageUpload} />
                    </label>
                  </div>
                  {editingProduct.image && (
                    <div className="mt-2 relative w-24 h-24 border border-[#EAE3D7] rounded-lg overflow-hidden bg-white">
                      <img src={editingProduct.image} alt="Main preview" className="w-full h-full object-cover" />
                    </div>
                  )}
                </div>

                {/* Gallery Images Picker, Upload, Remove & Reorder */}
                <div className="space-y-2 bg-[#FAF8F4] p-3 border border-[#EAE3D7] rounded-lg">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="font-bold text-[#5C554C] uppercase">
                      Gallery Images ({(editingProduct.gallery || []).length})
                    </label>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setMediaPickerTarget('gallery')}
                        className="bg-[#B4925A] hover:bg-[#9E7F4B] text-white px-3 py-1.5 rounded-lg font-bold text-[11px] flex items-center gap-1 cursor-pointer"
                      >
                        <ImageIcon className="w-3 h-3" />
                        <span>Add from Media Library</span>
                      </button>
                      <label className="bg-stone-800 hover:bg-stone-950 text-white px-3 py-1.5 rounded-lg font-bold text-[11px] flex items-center gap-1 cursor-pointer">
                        <Upload className="w-3 h-3" />
                        <span>Upload Gallery Image</span>
                        <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="hidden" onChange={handleGalleryImageUpload} />
                      </label>
                    </div>
                  </div>

                  {editingProduct.gallery && editingProduct.gallery.length > 0 ? (
                    <div className="flex flex-wrap gap-3 pt-2">
                      {editingProduct.gallery.map((imgUrl, idx) => (
                        <div key={`${imgUrl}-${idx}`} className="bg-white border border-[#EAE3D7] rounded-lg p-1.5 space-y-1.5 w-28">
                          <div className="relative w-full h-20 rounded-lg overflow-hidden bg-[#F3EFE8]">
                            <img src={imgUrl} alt={`Gallery ${idx + 1}`} className="w-full h-full object-cover" />
                            <button
                              type="button"
                              onClick={() => handleDeleteGalleryImage(idx)}
                              className="absolute top-1 right-1 bg-rose-600 text-white p-0.5 rounded-full shadow-xs hover:bg-rose-700 cursor-pointer"
                              title="Remove gallery image"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                          <div className="flex items-center justify-between text-[10px] text-[#7A7165]">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => handleMoveGalleryImage(idx, 'left')}
                              className="p-1 bg-[#F3EFE8] hover:bg-[#EAE3D7] rounded-lg disabled:opacity-30 cursor-pointer"
                              title="Move Left"
                            >
                              <ArrowLeft className="w-3 h-3" />
                            </button>
                            <span className="font-mono">#{idx + 1}</span>
                            <button
                              type="button"
                              disabled={idx === editingProduct.gallery!.length - 1}
                              onClick={() => handleMoveGalleryImage(idx, 'right')}
                              className="p-1 bg-[#F3EFE8] hover:bg-[#EAE3D7] rounded-lg disabled:opacity-30 cursor-pointer"
                              title="Move Right"
                            >
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[11px] text-[#7A7165] italic">No additional gallery images added yet.</p>
                  )}
                </div>
              </div>

              {/* SEO Title & Description */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-[#5C554C] uppercase">SEO Title</label>
                  <input
                    type="text"
                    value={editingProduct.seoTitle || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, seoTitle: e.target.value })}
                    placeholder="Optimized page title for search engines"
                    className="w-full bg-[#FAF8F4] border border-[#EAE3D7] rounded-lg p-2 text-[#2F2D2A]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-[#5C554C] uppercase">SEO Description</label>
                  <input
                    type="text"
                    value={editingProduct.seoDescription || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, seoDescription: e.target.value })}
                    placeholder="Meta description summary"
                    className="w-full bg-[#FAF8F4] border border-[#EAE3D7] rounded-lg p-2 text-[#2F2D2A]"
                  />
                </div>
              </div>

              {/* SECTION 4: STATUS */}
              <div className="flex flex-wrap gap-6 pt-3 border-t border-[#EAE3D7]">
                <label className="flex items-center gap-2 font-bold text-[#2F2D2A] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingProduct.published ?? true}
                    onChange={(e) => setEditingProduct({ ...editingProduct, published: e.target.checked })}
                    className="rounded-lg"
                  />
                  <span>Published</span>
                </label>

                <label className="flex items-center gap-2 font-bold text-[#2F2D2A] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingProduct.isFeatured || false}
                    onChange={(e) => setEditingProduct({ ...editingProduct, isFeatured: e.target.checked })}
                    className="rounded-lg"
                  />
                  <span>Featured</span>
                </label>

                <label className="flex items-center gap-2 font-bold text-[#2F2D2A] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingProduct.isBestseller || false}
                    onChange={(e) => setEditingProduct({ ...editingProduct, isBestseller: e.target.checked })}
                    className="rounded-lg"
                  />
                  <span>Bestseller</span>
                </label>

                <label className="flex items-center gap-2 font-bold text-[#2F2D2A] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingProduct.isNew || false}
                    onChange={(e) => setEditingProduct({ ...editingProduct, isNew: e.target.checked })}
                    className="rounded-lg"
                  />
                  <span>New</span>
                </label>
              </div>

              {/* SECTION 5: ACTIONS */}
              <div className="pt-4 border-t border-[#EAE3D7] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  {isEditMode && editingProduct.id && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleDuplicate(editingProduct as Product)}
                        className="bg-[#F3EFE8] text-[#2F2D2A] px-3.5 py-2 rounded-lg font-bold uppercase cursor-pointer hover:bg-[#EAE3D7] flex items-center gap-1.5"
                      >
                        <Copy className="w-3.5 h-3.5" /> Duplicate
                      </button>
                      {confirmDeleteId === editingProduct.id ? (
                        <span className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleDelete(editingProduct.id!)}
                            className="bg-rose-600 text-white px-3.5 py-2 rounded-lg font-bold uppercase cursor-pointer hover:bg-rose-700"
                          >
                            Confirm Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="bg-[#EAE3D7] text-[#5C554C] px-3 py-2 rounded-lg font-bold uppercase cursor-pointer"
                          >
                            Keep
                          </button>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(editingProduct.id!)}
                          className="bg-rose-50 text-rose-700 border border-rose-200 px-3.5 py-2 rounded-lg font-bold uppercase cursor-pointer hover:bg-rose-100 flex items-center gap-1.5"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Delete
                        </button>
                      )}
                    </>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setIsModalOpen(false);
                      setConfirmDeleteId(null);
                    }}
                    className="bg-[#F3EFE8] text-[#5C554C] px-4 py-2 rounded-lg font-bold uppercase cursor-pointer hover:bg-[#EAE3D7]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={uploading || saving}
                    className="bg-[#2F2D2A] text-white px-6 py-2 rounded-lg font-bold uppercase hover:bg-[#B4925A] hover:text-white cursor-pointer disabled:opacity-50"
                  >
                    {uploading
                      ? 'Uploading...'
                      : saving
                      ? 'Saving...'
                      : isEditMode
                      ? 'Update & Save Product'
                      : 'Create & Save Product'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Media Library Picker Modal */}
      <MediaPickerModal
        isOpen={mediaPickerTarget !== null}
        onClose={() => setMediaPickerTarget(null)}
        currentValue={mediaPickerTarget === 'main' ? (editingProduct?.image || '') : ''}
        onSelectImage={(url) => {
          if (mediaPickerTarget === 'main') {
            setEditingProduct(prev => (prev ? { ...prev, image: url } : null));
          } else if (mediaPickerTarget === 'gallery') {
            setEditingProduct(prev => {
              if (!prev) return null;
              const currGallery = prev.gallery || [];
              return { ...prev, gallery: [...currGallery, url] };
            });
          }
          setMediaPickerTarget(null);
        }}
      />
    </div>
  );
};
