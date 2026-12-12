import React, { useState, useEffect } from 'react';
import { useCMS } from '../../context/CMSContext';
import {
  HeaderSettings,
  FooterSettings,
  HeaderNavItem,
  FooterColumn,
  FooterColumnLink,
  PromoSettings
} from '../../types';
import { resolvePromoSettings } from '../../utils/pricing';
import { Save, Check, Plus, Trash2, Layout, Image as ImageIcon, AlertCircle, Tag } from 'lucide-react';
import { MediaPickerModal } from '../../components/admin/MediaPickerModal';

export const AdminHeaderFooter: React.FC = () => {
  const { headerSettings, footerSettings, settings, updateSettings } = useCMS();

  const [header, setHeader] = useState<HeaderSettings>(headerSettings);
  const [footer, setFooter] = useState<FooterSettings>(footerSettings);
  const [promo, setPromo] = useState<PromoSettings>(() => resolvePromoSettings(settings.promo));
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

  useEffect(() => {
    setPromo(resolvePromoSettings(settings.promo));
  }, [settings.promo]);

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
        footer,
        promo
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Error saving header, footer & offer settings.');
    } finally {
      setSaving(false);
    }
  };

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
      <div className="bg-white p-6 border border-[#EAE3D7] rounded-xl shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-xl font-bold text-[#2F2D2A] flex items-center gap-2">
            <Layout className="text-[#B4925A]" size={20} /> Visual Header &amp; Footer Builder
          </h2>
          <p className="text-xs text-[#7A7165] mt-1">
            Manage sitewide Christmas offer discounts, WhatsApp customer support toggles, header navigation, announcement ticker, and footer columns.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSaveAll}
          disabled={saving}
          className="bg-[#B4925A] hover:bg-[#9E7F4B] text-white font-bold px-6 py-2.5 text-xs tracking-wider uppercase flex items-center gap-2 rounded-lg shadow-xs transition-all cursor-pointer disabled:opacity-50"
        >
          {saved ? <Check size={16} className="text-white" /> : <Save size={16} />}
          <span>{saving ? 'Saving...' : saved ? 'Saved Live!' : 'Save All Settings'}</span>
        </button>
      </div>

      {errorMsg && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 text-xs p-3.5 rounded-xl flex items-center gap-2">
          <AlertCircle size={16} className="text-rose-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* 0. SITEWIDE OFFER & DISCOUNT CONTROL */}
      <div className="bg-white p-8 border border-[#EAE3D7] rounded-xl shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#EAE3D7] pb-3">
          <div>
            <h3 className="font-serif text-base font-bold text-[#2F2D2A] flex items-center gap-2">
              <Tag size={17} className="text-[#B4925A]" />
              <span>Sitewide Offer &amp; Discount Control</span>
            </h3>
            <p className="text-xs text-[#7A7165] mt-0.5">
              Controls all product cards, quick views, product pages, cart totals, and the 3D Holiday Banner live.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 cursor-pointer bg-[#FAF8F4] border border-[#E5DDD0] px-3.5 py-2 rounded-lg text-xs font-bold text-[#2F2D2A]">
            <input
              type="checkbox"
              checked={promo.enabled}
              onChange={(e) => setPromo((prev) => ({ ...prev, enabled: e.target.checked }))}
              className="rounded accent-[#B4925A]"
            />
            <span>{promo.enabled ? 'Offer Active Sitewide' : 'Offer Paused'}</span>
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#5C554C] uppercase">Offer Title</label>
            <input
              type="text"
              value={promo.title}
              onChange={(e) => setPromo((prev) => ({ ...prev, title: e.target.value }))}
              placeholder="Christmas Offer"
              className="w-full bg-[#FAF8F4] border border-[#E5DDD0] rounded-lg p-2.5 text-xs text-[#2F2D2A]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#5C554C] uppercase">Discount Percent (%)</label>
            <input
              type="number"
              min={0}
              max={90}
              value={promo.discountPercent}
              onChange={(e) => {
                const val = Math.max(0, Math.min(90, Number(e.target.value) || 0));
                setPromo((prev) => ({ ...prev, discountPercent: val }));
              }}
              className="w-full bg-[#FAF8F4] border border-[#E5DDD0] rounded-lg p-2.5 text-xs text-[#2F2D2A] font-mono"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#5C554C] uppercase">Product Card Badge Label</label>
            <input
              type="text"
              value={promo.badgeText}
              onChange={(e) => setPromo((prev) => ({ ...prev, badgeText: e.target.value }))}
              placeholder="Christmas Offer · 10% Off"
              className="w-full bg-[#FAF8F4] border border-[#E5DDD0] rounded-lg p-2.5 text-xs text-[#2F2D2A]"
            />
          </div>
        </div>
      </div>

      {/* 1. VISUAL HEADER BUILDER */}
      <div className="bg-white p-8 border border-[#EAE3D7] rounded-xl shadow-xs space-y-6">
        <h3 className="font-serif text-base font-bold text-[#2F2D2A] border-b border-[#EAE3D7] pb-3 flex items-center justify-between">
          <span>Header Navigation &amp; Branding Builder</span>
          <span className="text-xs font-mono text-[#8C6D3F] font-normal">Persists to site_settings</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-bold text-[#5C554C] uppercase">Logo Title Text</label>
            <input
              type="text"
              value={header.logoText || ''}
              onChange={(e) => setHeader({ ...header, logoText: e.target.value })}
              className="w-full bg-[#FAF8F4] border border-[#E5DDD0] rounded-lg p-2.5 text-xs text-[#2F2D2A]"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-[#5C554C] uppercase">Logo Subtext</label>
            <input
              type="text"
              value={header.logoSubtext || ''}
              onChange={(e) => setHeader({ ...header, logoSubtext: e.target.value })}
              className="w-full bg-[#FAF8F4] border border-[#E5DDD0] rounded-lg p-2.5 text-xs text-[#2F2D2A]"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-[#5C554C] uppercase">Header Logo Image Override</label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Leave blank for default logo"
                value={header.logoImageUrl || ''}
                onChange={(e) => setHeader({ ...header, logoImageUrl: e.target.value })}
                className="flex-1 bg-[#FAF8F4] border border-[#E5DDD0] rounded-lg p-2.5 text-xs text-[#2F2D2A] font-mono"
              />
              <button
                type="button"
                onClick={() => {
                  setMediaTarget('header');
                  setIsMediaOpen(true);
                }}
                className="px-3 py-2 bg-[#2F2D2A] hover:bg-[#B4925A] text-white text-xs font-bold rounded-lg flex items-center gap-1 cursor-pointer transition-colors"
              >
                <ImageIcon size={14} /> Asset
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-bold text-[#5C554C] uppercase">Header Phone Number</label>
            <input
              type="text"
              value={header.phoneNumber || ''}
              onChange={(e) => setHeader({ ...header, phoneNumber: e.target.value })}
              className="w-full bg-[#FAF8F4] border border-[#E5DDD0] rounded-lg p-2.5 text-xs text-[#2F2D2A] font-mono"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-[#5C554C] uppercase">WhatsApp Customer Support Number</label>
            <input
              type="text"
              value={header.whatsAppNumber || ''}
              onChange={(e) => setHeader({ ...header, whatsAppNumber: e.target.value })}
              className="w-full bg-[#FAF8F4] border border-[#E5DDD0] rounded-lg p-2.5 text-xs text-[#2F2D2A] font-mono"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-6 p-4 bg-[#FAF8F4] rounded-xl border border-[#EAE3D7] text-xs font-medium text-[#5C554C]">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={header.enableSearch !== false}
              onChange={(e) => setHeader({ ...header, enableSearch: e.target.checked })}
              className="rounded accent-[#B4925A]"
            />
            <span>Enable Header Search</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={header.enableWhatsApp !== false}
              onChange={(e) => setHeader({ ...header, enableWhatsApp: e.target.checked })}
              className="rounded accent-[#B4925A]"
            />
            <span>Enable WhatsApp Customer Support (Orders Stay Website-Only)</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={header.enableAIChat !== false}
              onChange={(e) => setHeader({ ...header, enableAIChat: e.target.checked })}
              className="rounded accent-[#B4925A]"
            />
            <span>Enable AI Concierge Header Button</span>
          </label>
        </div>

        {/* Announcement Bar */}
        <div className="p-4 bg-[#FAF8F4] rounded-xl border border-[#EAE3D7] space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-[#5C554C] uppercase">Top Announcement Bar</label>
            <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-[#5C554C]">
              <input
                type="checkbox"
                checked={header.showAnnouncement ?? true}
                onChange={(e) => setHeader({ ...header, showAnnouncement: e.target.checked })}
                className="rounded accent-[#B4925A]"
              />
              Show Banner
            </label>
          </div>
          <input
            type="text"
            value={header.announcementText || ''}
            onChange={(e) => setHeader({ ...header, announcementText: e.target.value })}
            className="w-full bg-white border border-[#E5DDD0] rounded-lg p-2.5 text-xs text-[#2F2D2A]"
          />
        </div>

        {/* Navigation Item Manager */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-[#2F2D2A] uppercase tracking-wider tabular-nums">
              Header Navigation Items ({navItems.length})
            </h4>
            <button
              type="button"
              onClick={handleAddNavItem}
              className="px-3.5 py-1.5 bg-[#2F2D2A] text-white text-xs font-semibold rounded-lg flex items-center gap-1 hover:bg-[#B4925A] transition-colors cursor-pointer"
            >
              <Plus size={14} /> Add Menu Item
            </button>
          </div>

          <div className="space-y-2">
            {navItems.map((item, idx) => (
              <div key={item.id || idx} className="flex items-center gap-3 p-3 bg-[#FAF8F4] border border-[#EAE3D7] rounded-xl">
                <span className="text-xs font-mono font-bold text-[#9B9183] w-6 tabular-nums">#{idx + 1}</span>
                <input
                  type="text"
                  placeholder="Link Label"
                  value={item.label}
                  onChange={(e) => handleUpdateNavItem(idx, 'label', e.target.value)}
                  className="flex-1 bg-white border border-[#E5DDD0] rounded-lg px-3 py-1.5 text-xs text-[#2F2D2A] font-medium"
                />
                <input
                  type="text"
                  placeholder="URL Target (/shop, /contact)"
                  value={item.url}
                  onChange={(e) => handleUpdateNavItem(idx, 'url', e.target.value)}
                  className="flex-1 bg-white border border-[#E5DDD0] rounded-lg px-3 py-1.5 text-xs font-mono text-[#5C554C]"
                />
                <button
                  type="button"
                  onClick={() => handleDeleteNavItem(idx)}
                  className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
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
      <div className="bg-white p-8 border border-[#EAE3D7] rounded-xl shadow-xs space-y-6">
        <h3 className="font-serif text-base font-bold text-[#2F2D2A] border-b border-[#EAE3D7] pb-3 flex items-center justify-between">
          <span>Footer Columns &amp; Showroom Information</span>
          <span className="text-xs font-mono text-[#8C6D3F] font-normal">Persists to site_settings</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-bold text-[#5C554C] uppercase">Footer Logo Image Override</label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Leave blank for default logo"
                value={footer.logoImageUrl || ''}
                onChange={(e) => setFooter({ ...footer, logoImageUrl: e.target.value })}
                className="flex-1 bg-[#FAF8F4] border border-[#E5DDD0] rounded-lg p-2.5 text-xs text-[#2F2D2A] font-mono"
              />
              <button
                type="button"
                onClick={() => {
                  setMediaTarget('footer');
                  setIsMediaOpen(true);
                }}
                className="px-3 py-2 bg-[#2F2D2A] hover:bg-[#B4925A] text-white text-xs font-bold rounded-lg flex items-center gap-1 cursor-pointer transition-colors"
              >
                <ImageIcon size={14} /> Asset
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-[#5C554C] uppercase">Showroom Hours</label>
            <input
              type="text"
              value={footer.hours || ''}
              onChange={(e) => setFooter({ ...footer, hours: e.target.value })}
              className="w-full bg-[#FAF8F4] border border-[#E5DDD0] rounded-lg p-2.5 text-xs text-[#2F2D2A]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <label className="text-xs font-bold text-[#5C554C] uppercase">Showroom Address</label>
            <input
              type="text"
              value={footer.address || ''}
              onChange={(e) => setFooter({ ...footer, address: e.target.value })}
              className="w-full bg-[#FAF8F4] border border-[#E5DDD0] rounded-lg p-2.5 text-xs text-[#2F2D2A]"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-[#5C554C] uppercase">Contact Email</label>
            <input
              type="email"
              value={footer.email || ''}
              onChange={(e) => setFooter({ ...footer, email: e.target.value })}
              className="w-full bg-[#FAF8F4] border border-[#E5DDD0] rounded-lg p-2.5 text-xs text-[#2F2D2A]"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-[#5C554C] uppercase">Showroom Phone</label>
            <input
              type="text"
              value={footer.phone || ''}
              onChange={(e) => setFooter({ ...footer, phone: e.target.value })}
              className="w-full bg-[#FAF8F4] border border-[#E5DDD0] rounded-lg p-2.5 text-xs text-[#2F2D2A] font-mono"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-bold text-[#5C554C] uppercase">Footer Brand Summary</label>
            <textarea
              rows={2}
              value={footer.aboutText || ''}
              onChange={(e) => setFooter({ ...footer, aboutText: e.target.value })}
              className="w-full bg-[#FAF8F4] border border-[#E5DDD0] rounded-lg p-2.5 text-xs text-[#2F2D2A]"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-[#5C554C] uppercase">Copyright Notice</label>
            <textarea
              rows={2}
              value={footer.copyright || ''}
              onChange={(e) => setFooter({ ...footer, copyright: e.target.value })}
              className="w-full bg-[#FAF8F4] border border-[#E5DDD0] rounded-lg p-2.5 text-xs text-[#2F2D2A]"
            />
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-[#2F2D2A] uppercase tracking-wider tabular-nums">
              Footer Link Columns ({footerColumns.length})
            </h4>
            <button
              type="button"
              onClick={handleAddFooterColumn}
              className="px-3.5 py-1.5 bg-[#2F2D2A] text-white text-xs font-semibold rounded-lg flex items-center gap-1 hover:bg-[#B4925A] transition-colors cursor-pointer"
            >
              <Plus size={14} /> Add Column
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {footerColumns.map((col, colIdx) => (
              <div key={col.id || colIdx} className="p-4 bg-[#FAF8F4] border border-[#EAE3D7] rounded-xl space-y-3">
                <div className="flex items-center justify-between border-b border-[#EAE3D7] pb-2">
                  <input
                    type="text"
                    value={col.title}
                    onChange={(e) => {
                      const newCols = footerColumns.map((c, i) =>
                        i === colIdx ? { ...c, title: e.target.value } : c
                      );
                      setFooter({ ...footer, footerColumns: newCols });
                    }}
                    className="font-bold text-xs bg-white border border-[#E5DDD0] rounded-lg px-2.5 py-1 text-[#2F2D2A]"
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
                        className="flex-1 bg-white border border-[#E5DDD0] rounded-lg px-2.5 py-1 text-xs text-[#2F2D2A]"
                      />
                      <input
                        type="text"
                        placeholder="Target URL"
                        value={link.url}
                        onChange={(e) => handleUpdateFooterLink(colIdx, linkIdx, 'url', e.target.value)}
                        className="flex-1 bg-white border border-[#E5DDD0] rounded-lg px-2.5 py-1 text-xs font-mono text-[#2F2D2A]"
                      />
                      <button
                        type="button"
                        onClick={() => handleDeleteFooterLink(colIdx, linkIdx)}
                        className="text-[#9B9183] hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => handleAddFooterLink(colIdx)}
                    className="text-[11px] text-[#8C6D3F] font-semibold hover:underline flex items-center gap-1 mt-1 cursor-pointer"
                  >
                    <Plus size={12} /> Add Link
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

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
