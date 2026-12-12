import React, { useState, useEffect } from 'react';
import { useCMS } from '../../context/CMSContext';
import { HomepageSection } from '../../types';
import { ArrowUp, ArrowDown, Eye, EyeOff, GripVertical, Save, Check, AlertCircle, Image as ImageIcon, Plus, Trash2 } from 'lucide-react';
import { MediaPickerModal } from '../../components/admin/MediaPickerModal';

export const AdminHomepageEditor: React.FC = () => {
  const { sections, updateSections } = useCMS();
  const [localSections, setLocalSections] = useState<HomepageSection[]>(sections);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [mediaTargetId, setMediaTargetId] = useState<string | null>(null);

  useEffect(() => {
    setLocalSections([...sections].sort((a, b) => a.order - b.order));
  }, [sections]);

  const handleSave = async () => {
    setErrorMsg('');
    setSaving(true);
    try {
      const normalized = localSections.map((s, idx) => ({ ...s, order: idx + 1 }));
      await updateSections(normalized);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to save homepage sections.');
    } finally {
      setSaving(false);
    }
  };

  const handleMove = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= localSections.length) return;

    const newSections = [...localSections];
    const temp = newSections[index];
    newSections[index] = newSections[targetIndex];
    newSections[targetIndex] = temp;

    setLocalSections(newSections.map((sec, idx) => ({ ...sec, order: idx + 1 })));
  };

  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === dropIndex) return;

    const newSections = [...localSections];
    const [draggedItem] = newSections.splice(draggedIndex, 1);
    newSections.splice(dropIndex, 0, draggedItem);

    setDraggedIndex(null);
    setLocalSections(newSections.map((sec, idx) => ({ ...sec, order: idx + 1 })));
  };

  const handleToggleEnable = (id: string) => {
    setLocalSections(prev => prev.map(s => (s.id === id ? { ...s, enabled: !s.enabled } : s)));
  };

  const handleChangeField = (
    id: string,
    field:
      | 'title'
      | 'subtitle'
      | 'content'
      | 'image'
      | 'buttonText'
      | 'buttonUrl'
      | 'secondaryButtonText'
      | 'secondaryButtonUrl'
      | 'type',
    value: string
  ) => {
    setLocalSections(prev => prev.map(s => (s.id === id ? { ...s, [field]: value } : s)));
  };

  const handleAddSection = () => {
    const newSec: HomepageSection = {
      id: `sec-custom-${Date.now()}`,
      type: 'promo_banner',
      title: 'NEW FEATURED PROMO',
      subtitle: 'Custom promotional banner editable from Admin CMS',
      image: '/assets/images/nh_mattress_12in_1796406068456.jpg',
      buttonText: 'EXPLORE COLLECTION',
      buttonUrl: '/shop',
      enabled: true,
      order: localSections.length + 1
    };
    setLocalSections(prev => [...prev, newSec]);
  };

  const handleDeleteSection = (id: string) => {
    setLocalSections(prev => prev.filter(s => s.id !== id).map((sec, idx) => ({ ...sec, order: idx + 1 })));
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="bg-white p-4 border border-[#EAE3D7] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-xl font-bold uppercase text-[#2F2D2A]">
            HOMEPAGE SECTION MANAGER
          </h2>
          <p className="text-xs text-[#7A7165] mt-0.5">
            Add, edit, delete, reorder, or toggle homepage sections including Mattresses, Best Sellers, and 3D Studio.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleAddSection}
            className="bg-[#B4925A] hover:bg-[#9D7D49] text-white font-bold px-4 py-2.5 text-xs tracking-wider uppercase flex items-center gap-1.5 rounded-lg shadow-2xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>ADD SECTION</span>
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="bg-[#2F2D2A] hover:bg-[#B4925A] hover:text-white text-white font-bold px-6 py-2.5 text-xs tracking-wider uppercase flex items-center gap-2 rounded-lg shadow-2xs cursor-pointer disabled:opacity-50"
          >
            {saved ? <Check className="w-4 h-4 text-emerald-400" /> : <Save className="w-4 h-4" />}
            <span>{saving ? 'SAVING...' : saved ? 'SECTIONS SAVED!' : 'SAVE HOMEPAGE ORDER'}</span>
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 text-xs p-3 rounded-lg flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="space-y-4">
        {localSections.map((sec, index) => (
          <div
            key={sec.id}
            draggable
            onDragStart={(e) => handleDragStart(e, index)}
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, index)}
            className={`bg-white border rounded-xl p-5 space-y-4 transition-all shadow-2xs cursor-grab active:cursor-grabbing ${
              sec.enabled ? 'border-[#EAE3D7] hover:border-[#B4925A]' : 'border-[#EAE3D7] opacity-60 bg-[#FAF8F4]'
            } ${draggedIndex === index ? 'ring-2 ring-[#B4925A] opacity-40' : ''}`}
          >
            <div className="flex items-center justify-between border-b border-[#F3EFE8] pb-3">
              <div className="flex items-center gap-3">
                <GripVertical className="w-4 h-4 text-[#9B9183] cursor-grab" />
                <span className="font-mono text-xs font-bold text-[#9B9183]">#{index + 1}</span>
                <h3 className="font-serif text-sm font-bold uppercase text-[#2F2D2A]">
                  {sec.type.replace(/_/g, ' ')} SECTION
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleToggleEnable(sec.id)}
                  className={`flex items-center gap-1 text-xs font-bold px-3 py-1 rounded-lg transition-colors cursor-pointer ${
                    sec.enabled ? 'bg-emerald-100 text-emerald-800' : 'bg-[#EAE3D7] text-[#5C554C]'
                  }`}
                >
                  {sec.enabled ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>{sec.enabled ? 'VISIBLE' : 'HIDDEN'}</span>
                </button>

                <button
                  type="button"
                  disabled={index === 0}
                  onClick={() => handleMove(index, 'up')}
                  className="p-1.5 bg-[#F3EFE8] hover:bg-[#EAE3D7] text-[#2F2D2A] rounded-lg disabled:opacity-30 cursor-pointer"
                  title="Move Up"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  disabled={index === localSections.length - 1}
                  onClick={() => handleMove(index, 'down')}
                  className="p-1.5 bg-[#F3EFE8] hover:bg-[#EAE3D7] text-[#2F2D2A] rounded-lg disabled:opacity-30 cursor-pointer"
                  title="Move Down"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => handleDeleteSection(sec.id)}
                  className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg border border-rose-200 cursor-pointer"
                  title="Delete Section (click Save to apply)"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-[#5C554C] uppercase">Section Heading Title</label>
                <input
                  type="text"
                  value={sec.title || ''}
                  onChange={(e) => handleChangeField(sec.id, 'title', e.target.value)}
                  className="w-full bg-[#FAF8F4] border border-[#EAE3D7] rounded-lg p-2 text-[#2F2D2A] font-medium"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#5C554C] uppercase">Subtitle / Lead Line</label>
                <input
                  type="text"
                  value={sec.subtitle || ''}
                  onChange={(e) => handleChangeField(sec.id, 'subtitle', e.target.value)}
                  className="w-full bg-[#FAF8F4] border border-[#EAE3D7] rounded-lg p-2 text-[#2F2D2A]"
                />
              </div>

              {(sec.type === 'hero' || sec.type === 'christmas_3d_banner' || sec.type === 'showroom_banner' || sec.type === 'ai_concierge_banner' || sec.type === 'custom_text' || sec.type === 'promo_split' || sec.type === 'promo_banner') && (
                <div className="sm:col-span-2 space-y-1">
                  <label className="font-bold text-[#5C554C] uppercase">Section Copy / Body</label>
                  <textarea
                    rows={2}
                    value={sec.content || ''}
                    onChange={(e) => handleChangeField(sec.id, 'content', e.target.value)}
                    className="w-full bg-[#FAF8F4] border border-[#EAE3D7] rounded-lg p-2 text-[#2F2D2A]"
                  />
                </div>
              )}

              {(sec.type === 'hero' || sec.type === 'christmas_3d_banner' || sec.type === 'showroom_banner' || sec.type === 'promo_split' || sec.type === 'promo_banner' || sec.type === 'mattresses' || sec.type === 'categories' || sec.type === 'bestsellers' || sec.type === 'featured_products') && (
                <>
                  {(sec.type === 'hero' || sec.type === 'showroom_banner' || sec.type === 'promo_split' || sec.type === 'promo_banner') && (
                    <div className="space-y-1">
                      <label className="font-bold text-[#5C554C] uppercase">Banner Image URL</label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={sec.image || ''}
                          onChange={(e) => handleChangeField(sec.id, 'image', e.target.value)}
                          className="flex-1 bg-[#FAF8F4] border border-[#EAE3D7] rounded-lg p-2 text-[#2F2D2A] font-mono"
                        />
                        <button
                          type="button"
                          onClick={() => setMediaTargetId(sec.id)}
                          className="px-3 py-1.5 bg-[#B4925A] hover:bg-[#9E7F4B] text-white rounded-lg font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <ImageIcon className="w-3.5 h-3.5" /> Library
                        </button>
                      </div>
                    </div>
                  )}
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="font-bold text-[#5C554C] uppercase">Primary Button Label</label>
                      <input
                        type="text"
                        value={sec.buttonText || ''}
                        onChange={(e) => handleChangeField(sec.id, 'buttonText', e.target.value)}
                        className="w-full bg-[#FAF8F4] border border-[#EAE3D7] rounded-lg p-2 text-[#2F2D2A]"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-bold text-[#5C554C] uppercase">Primary Button URL</label>
                      <input
                        type="text"
                        value={sec.buttonUrl || ''}
                        onChange={(e) => handleChangeField(sec.id, 'buttonUrl', e.target.value)}
                        className="w-full bg-[#FAF8F4] border border-[#EAE3D7] rounded-lg p-2 text-[#2F2D2A] font-mono"
                      />
                    </div>
                  </div>
                  {(sec.type === 'hero' || sec.type === 'christmas_3d_banner') && (
                    <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <label className="font-bold text-[#5C554C] uppercase">Secondary Button Label</label>
                        <input
                          type="text"
                          value={sec.secondaryButtonText || ''}
                          onChange={(e) => handleChangeField(sec.id, 'secondaryButtonText', e.target.value)}
                          className="w-full bg-[#FAF8F4] border border-[#EAE3D7] rounded-lg p-2 text-[#2F2D2A]"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="font-bold text-[#5C554C] uppercase">Secondary Button URL</label>
                        <input
                          type="text"
                          value={sec.secondaryButtonUrl || ''}
                          onChange={(e) => handleChangeField(sec.id, 'secondaryButtonUrl', e.target.value)}
                          className="w-full bg-[#FAF8F4] border border-[#EAE3D7] rounded-lg p-2 text-[#2F2D2A] font-mono"
                        />
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      <MediaPickerModal
        isOpen={mediaTargetId !== null}
        onClose={() => setMediaTargetId(null)}
        currentValue={localSections.find(s => s.id === mediaTargetId)?.image || ''}
        onSelectImage={(url) => {
          if (mediaTargetId) {
            handleChangeField(mediaTargetId, 'image', url);
            setMediaTargetId(null);
          }
        }}
      />
    </div>
  );
};
