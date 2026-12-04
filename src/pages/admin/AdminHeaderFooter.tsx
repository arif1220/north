import React, { useState, useEffect } from 'react';
import { useCMS } from '../../context/CMSContext';
import { HeaderSettings, FooterSettings, HeaderNavItem, FooterColumn, FooterColumnLink } from '../../types';
import { Save, Check, Plus, Trash2, Layout, Image as ImageIcon, AlertCircle } from 'lucide-react';
import { MediaPickerModal } from '../../components/admin/MediaPickerModal';

export const AdminHeaderFooter: React.FC = () => {
  const { headerSettings, footerSettings, settings, updateSettings } = useCMS();

  const [header, setHeader] = useState<HeaderSettings>(headerSettings);
  const [footer, setFooter] = useState<FooterSettings>(footerSettings);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isMediaOpen, setIsMediaOpen] = useState(false);
  const [mediaTarget, setMediaTarget] = useState<'header' | 'footer'>('header');

  useEffect(() => {
    if (headerSettings) setHeader(headerSettings);
  }, [headerSettings]);

  useEffect(() => {
    if (footerSettings) setFooter(footerSettings);
  }, [footerSettings]);

  const handleSaveAll = async () => {
    setErrorMsg('');
    setSaving(true);
    try {
      await updateSettings({
        ...settings,
        phone: header.phoneNumber || footer.phone || settings.phone,
        whatsAppNumber: header.whatsAppNumber || footer.whatsApp || settings.whatsAppNumber,
        email: footer.email || settings.email,
        showroomAddress: footer.address || settings.showroomAddress,
        header,
        footer
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Error saving header & footer settings.');
    } finally {
      setSaving(false);
    }
  };

  // Header Nav Item handlers
  const handleAddNavItem = () => {
    const newItem: HeaderNavItem = {
      id: `nav-${Date.now()}`,
      label: 'NEW LINK',
      url: '/shop'
    };
    setHeader(prev => ({ ...prev, navItems: [...(prev.navItems || []), newItem] }));
  };

  const handleUpdateNavItem = (index: number, key: 'label' | 'url', val: string) => {
    setHeader(prev => ({
      ...prev,
      navItems: (prev.navItems || []).map((n, i) => (i === index ? { ...n, [key]: val } : n))
    }));
  };

  const handleDeleteNavItem = (index: number) => {
    setHeader(prev => ({
      ...prev,
      navItems: (prev.navItems || []).filter((_, i) => i !== index)
    }));
  };

  // Footer Column handlers
  const handleAddFooterColumn = () => {
    const newCol: FooterColumn = {
      id: `col-${Date.now()}`,
      title: 'NEW COLUMN',
      links: []
    };
    setFooter(prev => ({ ...prev, footerColumns: [...(prev.footerColumns || []), newCol] }));
  };

  const handleDeleteFooterColumn = (colIndex: number) => {
    setFooter(prev => ({
      ...prev,
      footerColumns: (prev.footerColumns || []).filter((_, i) => i !== colIndex)
    }));
  };

  const handleAddFooterLink = (colIndex: number) => {
    const newLink: FooterColumnLink = {
      id: `link-${Date.now()}`,
      label: 'New Link',
      url: '/shop'
    };
    setFooter(prev => ({
      ...prev,
      footerColumns: (prev.footerColumns || []).map((c, i) =>
        i === colIndex ? { ...c, links: [...(c.links || []), newLink] } : c
      )
    }));
  };

  const handleUpdateFooterLink = (colIndex: number, linkIndex: number, key: 'label' | 'url', val: string) => {
    setFooter(prev => ({
      ...prev,
      footerColumns: (prev.footerColumns || []).map((c, i) => {
        if (i !== colIndex) return c;
        return {
          ...c,
          links: (c.links || []).map((l, li) => (li === linkIndex ? { ...l, [key]: val } : l))
        };
      })
    }));
  };

  const handleDeleteFooterLink = (colIndex: number, linkIndex: number) => {
    setFooter(prev => ({
      ...prev,
      footerColumns: (prev.footerColumns || []).map((c, i) =>
        i === colIndex ? { ...c, links: (c.links || []).filter((_, li) => li !== linkIndex) } : c
      )
    }));
  };

  const navItems = header.navItems || [];
  const footerColumns = footer.footerColumns || [];

  return (
    <div className="space-y-8 font-sans max-w-6xl mx-auto">
      {/* Top Banner Bar */}
      <div className="bg-white p-6 border border-slate-200 rounded-2xl shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-xl font-bold text-slate-900 flex items-center gap-2">
            <Layout className="text-amber-600" size={20} /> Visual Header & Footer Builder
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Manage header navigation, announcement bar, logo assets, showroom contact details, and footer columns.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSaveAll}
          disabled={saving}
          className="bg-amber-800 hover:bg-amber-900 text-white font-bold px-6 py-2.5 text-xs tracking-wider uppercase flex items-center gap-2 rounded-xl shadow-md transition-all cursor-pointer disabled:opacity-50"
        >
          {saved ? <Check size={16} className="text-emerald-400" /> : <Save size={16} />}
          <span>{saving ? 'Saving...' : saved ? 'Saved Live!' : 'Save Header & Footer'}</span>
        </button>
      </div>

      {errorMsg && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 text-xs p-3.5 rounded-xl flex items-center gap-2">
          <AlertCircle size={16} className="text-rose-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* 1. VISUAL HEADER BUILDER */}
      <div className="bg-white p-8 border border-slate-200 rounded-2xl shadow-sm space-y-6">
        <h3 className="font-serif text-base font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center justify-between">
          <span>Header Navigation & Branding Builder</span>
          <span className="text-xs font-mono text-amber-700 font-normal">Persists to site_settings</span>
        </h3>

        {/* Branding & Logo */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 uppercase">Logo Title Text</label>
            <input
              type="text"
              value={header.logoText || ''}
              onChange={(e) => setHeader({ ...header, logoText: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-900"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 uppercase">Logo Subtext</label>
            <input
              type="text"
              value={header.logoSubtext || ''}
              onChange={(e) => setHeader({ ...header, logoSubtext: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-900"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 uppercase">Header Logo Image Override</label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Leave blank for default logo"
                value={header.logoImageUrl || ''}
                onChange={(e) => setHeader({ ...header, logoImageUrl: e.target.value })}
                className="flex-1 bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-900 font-mono"
              />
              <button
                type="button"
                onClick={() => {
                  setMediaTarget('header');
                  setIsMediaOpen(true);
                }}
                className="px-3 py-2 bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold rounded-xl flex items-center gap-1 cursor-pointer"
              >
                <ImageIcon size={14} /> Asset
              </button>
            </div>
          </div>
        </div>

        {/* Phone, WhatsApp & Toggles */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 uppercase">Header Phone Number</label>
            <input
              type="text"
              value={header.phoneNumber || ''}
              onChange={(e) => setHeader({ ...header, phoneNumber: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-900 font-mono"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 uppercase">Header WhatsApp Number</label>
            <input
              type="text"
              value={header.whatsAppNumber || ''}
              onChange={(e) => setHeader({ ...header, whatsAppNumber: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-900 font-mono"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-6 p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs font-medium text-slate-700">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={header.enableSearch !== false}
              onChange={(e) => setHeader({ ...header, enableSearch: e.target.checked })}
              className="rounded accent-amber-600"
            />
            <span>Enable Header Search</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={header.enableWhatsApp !== false}
              onChange={(e) => setHeader({ ...header, enableWhatsApp: e.target.checked })}
              className="rounded accent-amber-600"
            />
            <span>Enable WhatsApp Header CTA</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={header.enableAIChat !== false}
              onChange={(e) => setHeader({ ...header, enableAIChat: e.target.checked })}
              className="rounded accent-amber-600"
            />
            <span>Enable AI Concierge Header Button</span>
          </label>
        </div>

        {/* Announcement Bar */}
        <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-700 uppercase">Top Announcement Bar</label>
            <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-600">
              <input
                type="checkbox"
                checked={header.showAnnouncement ?? true}
                onChange={(e) => setHeader({ ...header, showAnnouncement: e.target.checked })}
                className="rounded accent-amber-600"
              />
              Show Banner
            </label>
          </div>
          <input
            type="text"
            value={header.announcementText || ''}
            onChange={(e) => setHeader({ ...header, announcementText: e.target.value })}
            className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs text-slate-900"
          />
        </div>

        {/* Navigation Item Manager */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              Header Navigation Items ({navItems.length})
            </h4>
            <button
              type="button"
              onClick={handleAddNavItem}
              className="px-3 py-1.5 bg-amber-800 text-white text-xs font-semibold rounded-lg flex items-center gap-1 hover:bg-amber-900 transition-colors cursor-pointer"
            >
              <Plus size={14} /> Add Menu Item
            </button>
          </div>

          <div className="space-y-2">
            {navItems.map((item, idx) => (
              <div key={item.id || idx} className="flex items-center gap-3 p-3 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="text-xs font-mono font-bold text-slate-400 w-6">#{idx + 1}</span>
                <input
                  type="text"
                  placeholder="Link Label"
                  value={item.label}
                  onChange={(e) => handleUpdateNavItem(idx, 'label', e.target.value)}
                  className="flex-1 bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-900 font-medium"
                />
                <input
                  type="text"
                  placeholder="URL Target (/shop, /contact)"
                  value={item.url}
                  onChange={(e) => handleUpdateNavItem(idx, 'url', e.target.value)}
                  className="flex-1 bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-mono text-slate-700"
                />
                <button
                  type="button"
                  onClick={() => handleDeleteNavItem(idx)}
                  className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg cursor-pointer"
                  title="Remove"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 2. VISUAL FOOTER BUILDER */}
      <div className="bg-white p-8 border border-slate-200 rounded-2xl shadow-sm space-y-6">
        <h3 className="font-serif text-base font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center justify-between">
          <span>Footer Columns & Showroom Information</span>
          <span className="text-xs font-mono text-amber-700 font-normal">Persists to site_settings</span>
        </h3>

        {/* Brand & Logo */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 uppercase">Footer Logo Image Override</label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Leave blank for default logo"
                value={footer.logoImageUrl || ''}
                onChange={(e) => setFooter({ ...footer, logoImageUrl: e.target.value })}
                className="flex-1 bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-900 font-mono"
              />
              <button
                type="button"
                onClick={() => {
                  setMediaTarget('footer');
                  setIsMediaOpen(true);
                }}
                className="px-3 py-2 bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold rounded-xl flex items-center gap-1 cursor-pointer"
              >
                <ImageIcon size={14} /> Asset
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 uppercase">Showroom Hours</label>
            <input
              type="text"
              value={footer.hours || ''}
              onChange={(e) => setFooter({ ...footer, hours: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-900"
            />
          </div>
        </div>

        {/* Contact Info */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 uppercase">Showroom Address</label>
            <input
              type="text"
              value={footer.address || ''}
              onChange={(e) => setFooter({ ...footer, address: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-900"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 uppercase">Contact Email</label>
            <input
              type="email"
              value={footer.email || ''}
              onChange={(e) => setFooter({ ...footer, email: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-900"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 uppercase">Showroom Phone</label>
            <input
              type="text"
              value={footer.phone || ''}
              onChange={(e) => setFooter({ ...footer, phone: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-900 font-mono"
            />
          </div>
        </div>

        {/* About & Copyright */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 uppercase">Footer Brand Summary</label>
            <textarea
              rows={2}
              value={footer.aboutText || ''}
              onChange={(e) => setFooter({ ...footer, aboutText: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-900"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 uppercase">Copyright Notice</label>
            <textarea
              rows={2}
              value={footer.copyright || ''}
              onChange={(e) => setFooter({ ...footer, copyright: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-900"
            />
          </div>
        </div>

        {/* Footer Navigation Columns */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              Footer Link Columns ({footerColumns.length})
            </h4>
            <button
              type="button"
              onClick={handleAddFooterColumn}
              className="px-3 py-1.5 bg-amber-800 text-white text-xs font-semibold rounded-lg flex items-center gap-1 hover:bg-amber-900 transition-colors cursor-pointer"
            >
              <Plus size={14} /> Add Column
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {footerColumns.map((col, colIdx) => (
              <div key={col.id || colIdx} className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <input
                    type="text"
                    value={col.title}
                    onChange={(e) => {
                      const newCols = footerColumns.map((c, i) =>
                        i === colIdx ? { ...c, title: e.target.value } : c
                      );
                      setFooter({ ...footer, footerColumns: newCols });
                    }}
                    className="font-bold text-xs bg-white border border-slate-200 rounded-lg px-2.5 py-1 text-slate-900"
                  />
                  <button
                    type="button"
                    onClick={() => handleDeleteFooterColumn(colIdx)}
                    className="text-xs text-rose-600 hover:text-rose-800 font-semibold cursor-pointer"
                  >
                    Delete Column
                  </button>
                </div>

                <div className="space-y-2">
                  {(col.links || []).map((link, linkIdx) => (
                    <div key={link.id || linkIdx} className="flex items-center gap-2">
                      <input
                        type="text"
                        placeholder="Link Text"
                        value={link.label}
                        onChange={(e) => handleUpdateFooterLink(colIdx, linkIdx, 'label', e.target.value)}
                        className="flex-1 bg-white border border-slate-200 rounded-lg px-2.5 py-1 text-xs text-slate-900"
                      />
                      <input
                        type="text"
                        placeholder="Target URL"
                        value={link.url}
                        onChange={(e) => handleUpdateFooterLink(colIdx, linkIdx, 'url', e.target.value)}
                        className="flex-1 bg-white border border-slate-200 rounded-lg px-2.5 py-1 text-xs font-mono text-slate-900"
                      />
                      <button
                        type="button"
                        onClick={() => handleDeleteFooterLink(colIdx, linkIdx)}
                        className="text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => handleAddFooterLink(colIdx)}
                    className="text-[11px] text-amber-700 font-semibold hover:underline flex items-center gap-1 mt-1 cursor-pointer"
                  >
                    <Plus size={12} /> Add Link
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Media Picker Modal */}
      <MediaPickerModal
        isOpen={isMediaOpen}
        onClose={() => setIsMediaOpen(false)}
        currentValue={mediaTarget === 'header' ? header.logoImageUrl : footer.logoImageUrl}
        onSelectImage={(url) => {
          if (mediaTarget === 'header') setHeader(prev => ({ ...prev, logoImageUrl: url }));
          else setFooter(prev => ({ ...prev, logoImageUrl: url }));
        }}
      />
    </div>
  );
};
