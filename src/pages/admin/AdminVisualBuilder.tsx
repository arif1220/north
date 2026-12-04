import React, { useState, useEffect } from 'react';
import { useCMS } from '../../context/CMSContext';
import { PageBlock, CustomPage, HomepageSection } from '../../types';
import {
  Plus, Trash2, Copy, Save, Send, Undo, Redo,
  Heading, Type, Image as ImageIcon, Layout, Grid, Sparkles, MapPin,
  Minus, Square, ChevronUp, ChevronDown,
  Sliders, Smartphone, Monitor
} from 'lucide-react';
import { ProductCard } from '../../components/ProductCard';
import { ShowroomSection } from '../../components/ShowroomSection';
import { MediaPickerModal } from '../../components/admin/MediaPickerModal';

function sectionTypeToBlockType(secType: HomepageSection['type']): PageBlock['type'] {
  switch (secType) {
    case 'hero':
    case 'promo_banner':
      return 'banner';
    case 'categories':
      return 'category_grid';
    case 'featured_products':
    case 'bestsellers':
      return 'product_grid';
    case 'showroom_banner':
      return 'showroom';
    case 'ai_concierge_banner':
      return 'ai_concierge';
    case 'location_map':
      return 'map';
    case 'studio_3d':
      return 'section';
    default:
      return 'section';
  }
}

function blockTypeToSectionType(block: PageBlock): HomepageSection['type'] {
  if (block.content.sectionType) {
    return block.content.sectionType as HomepageSection['type'];
  }
  switch (block.type) {
    case 'banner':
      return 'hero';
    case 'category_grid':
      return 'categories';
    case 'product_grid':
      return 'featured_products';
    case 'showroom':
      return 'showroom_banner';
    case 'ai_concierge':
      return 'ai_concierge_banner';
    case 'map':
      return 'location_map';
    default:
      return 'custom_text';
  }
}

export const AdminVisualBuilder: React.FC = () => {
  const { pages, savePage, deletePage, products, categories, sections, updateSections } = useCMS();

  const [selectedPageId, setSelectedPageId] = useState<string>('homepage');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState<boolean>(false);
  const [confirmDeletePage, setConfirmDeletePage] = useState<boolean>(false);
  const [newPageTitle, setNewPageTitle] = useState<string>('');
  const [newPageSlug, setNewPageSlug] = useState<string>('');
  const [activePage, setActivePage] = useState<CustomPage>({
    id: 'homepage',
    title: 'Homepage Canvas',
    slug: 'index',
    blocks: [],
    draftBlocks: [],
    published: true,
    updatedAt: new Date().toISOString()
  });

  const [history, setHistory] = useState<PageBlock[][]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [draggedBlockIndex, setDraggedBlockIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [isMediaOpen, setIsMediaOpen] = useState<boolean>(false);
  const [saveStatus, setSaveStatus] = useState<string>('');
  const [viewMode, setViewMode] = useState<'desktop' | 'mobile'>('desktop');

  useEffect(() => {
    setConfirmDeletePage(false);
    if (selectedPageId === 'homepage') {
      const homeBlocks: PageBlock[] = [...sections]
        .sort((a, b) => a.order - b.order)
        .map((s) => ({
          id: `hb-${s.id}`,
          type: sectionTypeToBlockType(s.type),
          content: {
            title: s.title,
            subtitle: s.subtitle || '',
            body: s.content || '',
            imageUrl: s.image || '',
            buttonText: s.buttonText || '',
            buttonUrl: s.buttonUrl || '',
            sectionType: s.type
          },
          visible: s.enabled
        }));
      const hp: CustomPage = {
        id: 'homepage',
        title: 'Main Homepage',
        slug: 'index',
        blocks: homeBlocks,
        draftBlocks: homeBlocks,
        published: true,
        updatedAt: new Date().toISOString()
      };
      setActivePage(hp);
      setHistory([homeBlocks]);
      setHistoryIndex(0);
    } else {
      const found = pages.find(p => p.id === selectedPageId);
      if (found) {
        const blocks = found.draftBlocks && found.draftBlocks.length > 0 ? found.draftBlocks : (found.blocks || []);
        setActivePage({ ...found, draftBlocks: blocks });
        setHistory([blocks]);
        setHistoryIndex(0);
      }
    }
  }, [selectedPageId, pages, sections]);

  const updateBlocksState = (newBlocks: PageBlock[]) => {
    setActivePage(prev => ({ ...prev, draftBlocks: newBlocks }));
    const newHist = history.slice(0, historyIndex + 1);
    newHist.push(newBlocks);
    setHistory(newHist);
    setHistoryIndex(newHist.length - 1);
  };

  const handleUndo = () => {
    if (historyIndex > 0) {
      const prev = history[historyIndex - 1];
      setHistoryIndex(historyIndex - 1);
      setActivePage(p => ({ ...p, draftBlocks: prev }));
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const next = history[historyIndex + 1];
      setHistoryIndex(historyIndex + 1);
      setActivePage(p => ({ ...p, draftBlocks: next }));
    }
  };

  const paletteElements = [
    { type: 'heading', label: 'Heading', icon: Heading },
    { type: 'text', label: 'Text Paragraph', icon: Type },
    { type: 'image', label: 'Single Image', icon: ImageIcon },
    { type: 'banner', label: 'Hero Banner', icon: Layout },
    { type: 'product_grid', label: 'Product Grid', icon: Grid },
    { type: 'category_grid', label: 'Category Grid', icon: Grid },
    { type: 'showroom', label: 'Showroom Block', icon: MapPin },
    { type: 'ai_concierge', label: 'AI Concierge', icon: Sparkles },
    { type: 'button', label: 'CTA Button', icon: Square },
    { type: 'spacer', label: 'Spacer Gap', icon: Minus },
    { type: 'divider', label: 'Divider Line', icon: Minus }
  ];

  const handleAddBlock = (type: PageBlock['type']) => {
    const newBlock: PageBlock = {
      id: `blk-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      type,
      content: {
        title: type === 'heading' ? 'Crafted for Refined Living' : type === 'banner' ? 'Bespoke Luxury Collection' : 'Block Title',
        subtitle: 'Handcrafted furniture designed for contemporary Canadian homes.',
        body: 'North Haven combines timeless elegance with master craftsmanship at our North York showroom.',
        buttonText: 'Explore Collection',
        buttonUrl: '/shop',
        imageUrl: '/assets/images/hero_luna_sectional_1796358996933.jpg',
        productCount: 4,
        categoryId: 'all'
      },
      style: {
        paddingTop: '2rem',
        paddingBottom: '2rem',
        alignment: 'center',
        width: 'boxed'
      },
      visible: true
    };

    const current = activePage.draftBlocks || [];
    updateBlocksState([...current, newBlock]);
    setSelectedBlockId(newBlock.id);
  };

  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedBlockIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedBlockIndex !== index) {
      setDragOverIndex(index);
    }
  };

  const handleDrop = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedBlockIndex === null) return;
    const blocks = [...(activePage.draftBlocks || [])];
    const [moved] = blocks.splice(draggedBlockIndex, 1);
    blocks.splice(index, 0, moved);
    updateBlocksState(blocks);
    setDraggedBlockIndex(null);
    setDragOverIndex(null);
  };

  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    const blocks = [...(activePage.draftBlocks || [])];
    const temp = blocks[index - 1];
    blocks[index - 1] = blocks[index];
    blocks[index] = temp;
    updateBlocksState(blocks);
  };

  const handleMoveDown = (index: number) => {
    const blocks = [...(activePage.draftBlocks || [])];
    if (index >= blocks.length - 1) return;
    const temp = blocks[index + 1];
    blocks[index + 1] = blocks[index];
    blocks[index] = temp;
    updateBlocksState(blocks);
  };

  const handleDuplicate = (id: string) => {
    const blocks = [...(activePage.draftBlocks || [])];
    const idx = blocks.findIndex(b => b.id === id);
    if (idx !== -1) {
      const orig = blocks[idx];
      const dup: PageBlock = JSON.parse(JSON.stringify(orig));
      dup.id = `blk-${Date.now()}`;
      if (dup.content?.sectionType && dup.content.sectionType === 'hero') {
        dup.content.sectionType = 'custom_text';
      }
      blocks.splice(idx + 1, 0, dup);
      updateBlocksState(blocks);
    }
  };

  const handleDelete = (id: string) => {
    const blocks = (activePage.draftBlocks || []).filter(b => b.id !== id);
    updateBlocksState(blocks);
    if (selectedBlockId === id) setSelectedBlockId(null);
  };

  const mapBlocksBackToHomepageSections = (blocks: PageBlock[]): HomepageSection[] => {
    return blocks.map((b, idx) => {
      const origId = b.id.replace(/^hb-/, '');
      const existing = sections.find(s => s.id === origId);
      return {
        id: origId,
        type: blockTypeToSectionType(b),
        title: b.content.title ?? existing?.title ?? 'Section',
        subtitle: b.content.subtitle ?? existing?.subtitle ?? '',
        content: b.content.body ?? existing?.content ?? '',
        image: b.content.imageUrl ?? existing?.image ?? '',
        buttonText: b.content.buttonText ?? existing?.buttonText ?? '',
        buttonUrl: b.content.buttonUrl ?? existing?.buttonUrl ?? '',
        secondaryButtonText: existing?.secondaryButtonText ?? '',
        secondaryButtonUrl: existing?.secondaryButtonUrl ?? '',
        order: idx + 1,
        enabled: b.visible !== false
      };
    });
  };

  const handleSaveDraft = async () => {
    try {
      setSaveStatus('Saving draft...');
      if (selectedPageId === 'homepage') {
        await updateSections(mapBlocksBackToHomepageSections(activePage.draftBlocks || []));
      } else {
        await savePage({
          ...activePage,
          draftBlocks: activePage.draftBlocks,
          published: false,
          updatedAt: new Date().toISOString()
        });
      }
      setSaveStatus('Draft saved successfully!');
      setTimeout(() => setSaveStatus(''), 3000);
    } catch (err: any) {
      setSaveStatus(err?.message || 'Error saving draft');
    }
  };

  const handlePublish = async () => {
    try {
      setSaveStatus('Publishing live...');
      if (selectedPageId === 'homepage') {
        await updateSections(mapBlocksBackToHomepageSections(activePage.draftBlocks || []));
      } else {
        await savePage({
          ...activePage,
          blocks: activePage.draftBlocks,
          published: true,
          updatedAt: new Date().toISOString()
        });
      }
      setSaveStatus('Published live to database!');
      setTimeout(() => setSaveStatus(''), 3000);
    } catch (err: any) {
      setSaveStatus(err?.message || 'Publish error');
    }
  };

  const handleCreatePage = async () => {
    if (!newPageTitle.trim()) return;
    const slug = (newPageSlug.trim() || newPageTitle)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const id = `page-${Date.now()}`;
    const newPage: CustomPage = {
      id,
      title: newPageTitle.trim(),
      slug: slug || `page-${Date.now()}`,
      blocks: [],
      draftBlocks: [],
      published: false,
      updatedAt: new Date().toISOString()
    };
    try {
      await savePage(newPage);
      setSelectedPageId(id);
      setIsCreateModalOpen(false);
      setNewPageTitle('');
      setNewPageSlug('');
      setSaveStatus('New page created!');
      setTimeout(() => setSaveStatus(''), 3000);
    } catch (err: any) {
      setSaveStatus(err?.message || 'Failed to create page');
    }
  };

  const handleDeletePage = async () => {
    if (selectedPageId === 'homepage') return;
    try {
      await deletePage(selectedPageId);
      setConfirmDeletePage(false);
      setSelectedPageId('homepage');
      setSaveStatus('Page deleted!');
      setTimeout(() => setSaveStatus(''), 3000);
    } catch (err: any) {
      setSaveStatus(err?.message || 'Failed to delete page');
    }
  };

  const selectedBlock = (activePage.draftBlocks || []).find(b => b.id === selectedBlockId);

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] bg-white text-[#2F2D2A] rounded-xl overflow-hidden shadow-xs border border-[#EAE3D7]">
      {/* Top Builder Control Bar */}
      <div className="bg-[#FAF8F4] px-5 py-3 border-b border-[#EAE3D7] flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <Layout className="text-[#B4925A]" size={20} />
            <span className="font-serif font-bold text-base text-[#2F2D2A]">Visual Page Builder</span>
          </div>

          <select
            value={selectedPageId}
            onChange={(e) => setSelectedPageId(e.target.value)}
            className="bg-white text-xs text-[#2F2D2A] border border-[#E5DDD0] rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-[#B4925A]/30"
          >
            <option value="homepage">Homepage Canvas</option>
            {pages.map(p => (
              <option key={p.id} value={p.id}>{p.title} (/page/{p.slug})</option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setIsCreateModalOpen(true)}
            className="px-3 py-1.5 bg-[#F3EFE8] hover:bg-[#EAE3D7] text-[#2F2D2A] border border-[#E5DDD0] text-xs font-semibold rounded-lg flex items-center gap-1 transition-colors cursor-pointer"
          >
            <Plus size={14} className="text-[#B4925A]" /> New Page
          </button>

          {selectedPageId !== 'homepage' && (
            confirmDeletePage ? (
              <span className="inline-flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleDeletePage}
                  className="px-2.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-lg cursor-pointer"
                >
                  Confirm Delete
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDeletePage(false)}
                  className="px-2.5 py-1.5 bg-[#F3EFE8] text-[#5C554C] text-xs font-semibold rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDeletePage(true)}
                className="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold rounded-lg flex items-center gap-1 transition-colors cursor-pointer"
                title="Delete current page"
              >
                <Trash2 size={14} /> Delete Page
              </button>
            )
          )}
        </div>

        {/* Viewport & History Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleUndo}
            disabled={historyIndex <= 0}
            className="p-2 bg-white hover:bg-[#F3EFE8] border border-[#E5DDD0] disabled:opacity-35 rounded-lg text-[#5C554C] transition-colors cursor-pointer"
            title="Undo"
          >
            <Undo size={15} />
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={historyIndex >= history.length - 1}
            className="p-2 bg-white hover:bg-[#F3EFE8] border border-[#E5DDD0] disabled:opacity-35 rounded-lg text-[#5C554C] transition-colors cursor-pointer"
            title="Redo"
          >
            <Redo size={15} />
          </button>

          <div className="h-5 w-px bg-[#E5DDD0] mx-1.5" />

          <button
            type="button"
            onClick={() => setViewMode('desktop')}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
              viewMode === 'desktop'
                ? 'bg-[#2F2D2A] text-white'
                : 'bg-white text-[#5C554C] border border-[#E5DDD0] hover:bg-[#F3EFE8]'
            }`}
          >
            <Monitor size={14} /> Desktop
          </button>
          <button
            type="button"
            onClick={() => setViewMode('mobile')}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
              viewMode === 'mobile'
                ? 'bg-[#2F2D2A] text-white'
                : 'bg-white text-[#5C554C] border border-[#E5DDD0] hover:bg-[#F3EFE8]'
            }`}
          >
            <Smartphone size={14} /> Mobile
          </button>
        </div>

        {/* Save & Publish Actions */}
        <div className="flex items-center gap-3">
          {saveStatus && (
            <span className="text-xs font-mono text-[#8C6D3F]">{saveStatus}</span>
          )}
          <button
            type="button"
            onClick={handleSaveDraft}
            className="px-4 py-2 bg-white hover:bg-[#F3EFE8] text-[#2F2D2A] text-xs font-semibold rounded-lg flex items-center gap-2 transition-colors border border-[#E5DDD0] cursor-pointer"
          >
            <Save size={14} className="text-[#7A7165]" /> Save Draft
          </button>
          <button
            type="button"
            onClick={handlePublish}
            className="px-5 py-2 bg-[#B4925A] hover:bg-[#9E7F4B] text-white text-xs font-bold rounded-lg flex items-center gap-2 transition-colors shadow-xs cursor-pointer"
          >
            <Send size={14} /> Publish Live
          </button>
        </div>
      </div>

      {/* Main Builder Workspace */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar: Element Palette */}
        <div className="w-64 bg-[#FAF8F4] border-r border-[#EAE3D7] p-4 flex flex-col gap-3.5 overflow-y-auto shrink-0">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#7A7165]">Add Page Element</h3>
          <div className="grid grid-cols-1 gap-2">
            {paletteElements.map((el) => {
              const Icon = el.icon;
              return (
                <button
                  key={el.type}
                  type="button"
                  onClick={() => handleAddBlock(el.type as PageBlock['type'])}
                  className="flex items-center gap-3 p-2.5 bg-white hover:bg-[#F3EFE8] border border-[#EAE3D7] hover:border-[#B4925A] rounded-xl text-left transition-all group cursor-pointer"
                >
                  <div className="p-2 bg-[#F3EFE8] group-hover:bg-[#B4925A]/15 text-[#5C554C] group-hover:text-[#9E7F4B] rounded-lg transition-colors">
                    <Icon size={16} />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#2F2D2A]">{el.label}</p>
                    <p className="text-[10px] text-[#7A7165]">Click to insert</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Center Live Visual Canvas */}
        <div className="flex-1 bg-[#F3EFE8]/75 overflow-y-auto p-6 flex justify-center">
          <div
            className={`transition-all duration-300 bg-white text-[#2F2D2A] rounded-xl shadow-md min-h-full border border-[#EAE3D7] overflow-hidden ${
              viewMode === 'mobile' ? 'w-[375px]' : 'w-full max-w-5xl'
            }`}
          >
            {/* Canvas Header Bar */}
            <div className="bg-[#FAF8F4] border-b border-[#EAE3D7] px-4 py-2 flex items-center justify-between text-xs text-[#7A7165] font-mono">
              <span>Canvas: {activePage.title}</span>
              <span className="tabular-nums">{(activePage.draftBlocks || []).length} Blocks</span>
            </div>

            {/* Canvas Rendered Blocks */}
            <div className="divide-y divide-[#F3EFE8]">
              {(activePage.draftBlocks || []).length === 0 ? (
                <div className="py-20 text-center">
                  <Plus className="mx-auto text-[#C7BEB2] mb-3" size={40} />
                  <p className="text-sm font-semibold text-[#5C554C]">Canvas is empty</p>
                  <p className="text-xs text-[#7A7165] mt-1">Click an element on the left panel to start building</p>
                </div>
              ) : (
                (activePage.draftBlocks || []).map((block, index) => {
                  const isSelected = selectedBlockId === block.id;
                  const isHovered = dragOverIndex === index;

                  return (
                    <div
                      key={block.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, index)}
                      onDragOver={(e) => handleDragOver(e, index)}
                      onDrop={(e) => handleDrop(e, index)}
                      onClick={() => setSelectedBlockId(block.id)}
                      className={`relative group transition-all ${
                        isSelected ? 'ring-2 ring-[#B4925A] bg-[#FAF8F4]/50' : 'hover:bg-[#FAF8F4]/60'
                      } ${isHovered ? 'border-t-4 border-[#B4925A]' : ''} ${block.visible === false ? 'opacity-50' : ''}`}
                    >
                      {/* Floating Control Toolbar */}
                      <div className="absolute top-2 right-2 z-30 opacity-0 group-hover:opacity-100 transition-opacity bg-[#2F2D2A] text-white rounded-lg p-1 shadow-md flex items-center gap-1 border border-[#3F3B36]">
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); handleMoveUp(index); }}
                          className="p-1 hover:bg-[#3F3B36] rounded text-[#EAE4DC] cursor-pointer"
                          title="Move Up"
                        >
                          <ChevronUp size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); handleMoveDown(index); }}
                          className="p-1 hover:bg-[#3F3B36] rounded text-[#EAE4DC] cursor-pointer"
                          title="Move Down"
                        >
                          <ChevronDown size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); handleDuplicate(block.id); }}
                          className="p-1 hover:bg-[#3F3B36] rounded text-[#EAE4DC] cursor-pointer"
                          title="Duplicate"
                        >
                          <Copy size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); handleDelete(block.id); }}
                          className="p-1 hover:bg-rose-900/50 text-rose-300 rounded cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>

                      {/* Visual Component Renderers */}
                      <div className="p-6">
                        {block.type === 'banner' && (
                          <div
                            className="relative rounded-xl overflow-hidden bg-[#2F2D2A] text-white py-16 px-8 text-center bg-cover bg-center"
                            style={{ backgroundImage: `url(${block.content.imageUrl || '/assets/images/hero_banner_living_1786538805572.jpg'})` }}
                          >
                            <div className="absolute inset-0 bg-[#2F2D2A]/60" />
                            <div className="relative z-10 max-w-2xl mx-auto space-y-4">
                              <h2 className="font-serif text-3xl font-bold text-[#FAF8F4]">{block.content.title}</h2>
                              <p className="text-sm text-[#EAE4DC]">{block.content.subtitle}</p>
                              {block.content.buttonText && (
                                <button type="button" className="px-6 py-2.5 bg-[#B4925A] text-white text-xs font-bold rounded-lg uppercase tracking-wider">
                                  {block.content.buttonText}
                                </button>
                              )}
                            </div>
                          </div>
                        )}

                        {block.type === 'heading' && (
                          <div className={`text-${block.style?.alignment || 'center'} space-y-2`}>
                            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#2F2D2A]">{block.content.title}</h2>
                            {block.content.subtitle && <p className="text-sm text-[#7A7165]">{block.content.subtitle}</p>}
                          </div>
                        )}

                        {block.type === 'text' && (
                          <div className={`text-${block.style?.alignment || 'left'} text-sm text-[#5C554C] leading-relaxed max-w-3xl mx-auto`}>
                            {block.content.body}
                          </div>
                        )}

                        {block.type === 'image' && (
                          <div className="flex justify-center">
                            <img src={block.content.imageUrl} alt="Block" className="rounded-xl shadow-sm max-h-80 object-cover" />
                          </div>
                        )}

                        {block.type === 'product_grid' && (
                          <div className="space-y-4">
                            <h3 className="font-serif text-xl font-bold text-[#2F2D2A] text-center">{block.content.title}</h3>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                              {products.slice(0, block.content.productCount || 4).map(p => (
                                <ProductCard key={p.id} product={p} />
                              ))}
                            </div>
                          </div>
                        )}

                        {block.type === 'category_grid' && (
                          <div className="space-y-4">
                            <h3 className="font-serif text-xl font-bold text-[#2F2D2A] text-center">{block.content.title}</h3>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                              {categories.slice(0, 4).map(c => (
                                <div key={c.id} className="relative rounded-xl overflow-hidden shadow-xs group h-40">
                                  <img src={c.image} alt={c.name} className="w-full h-full object-cover" />
                                  <div className="absolute inset-0 bg-[#2F2D2A]/45 flex items-center justify-center p-2 text-center">
                                    <span className="font-serif font-bold text-white text-sm">{c.name}</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {(block.type === 'showroom' || block.type === 'map') && (
                          <ShowroomSection />
                        )}

                        {block.type === 'ai_concierge' && (
                          <div className="bg-[#2F2D2A] text-[#FAF8F4] rounded-xl p-6 text-center space-y-3">
                            <Sparkles className="mx-auto text-[#C5A46D]" size={28} />
                            <h3 className="font-serif text-lg font-bold">{block.content.title || 'AI Furniture Concierge'}</h3>
                            <p className="text-xs text-[#D3CABD]">{block.content.subtitle || 'Ask questions about custom sectionals, dining sets, and fabrics.'}</p>
                          </div>
                        )}

                        {block.type === 'button' && (
                          <div className={`text-${block.style?.alignment || 'center'}`}>
                            <button type="button" className="px-6 py-2.5 bg-[#B4925A] text-white text-xs font-bold rounded-lg uppercase tracking-wider">
                              {block.content.buttonText || 'Click Here'}
                            </button>
                          </div>
                        )}

                        {block.type === 'spacer' && (
                          <div className="py-6 text-center text-xs text-[#7A7165] font-mono border-y border-dashed border-[#E5DDD0]">
                            Spacer Gap ({block.style?.paddingTop || '2rem'})
                          </div>
                        )}

                        {block.type === 'divider' && (
                          <hr className="border-[#EAE3D7] my-4" />
                        )}

                        {block.type === 'section' && (
                          <div className="p-4 border border-dashed border-[#E5DDD0] bg-[#FAF8F4] rounded-xl text-center space-y-1">
                            <h3 className="font-serif text-lg font-bold text-[#2F2D2A]">{block.content.title}</h3>
                            {block.content.subtitle && <p className="text-xs text-[#5C554C]">{block.content.subtitle}</p>}
                            {block.content.body && <p className="text-xs text-[#7A7165]">{block.content.body}</p>}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Right Sidebar: Selected Block Properties Editor */}
        <div className="w-80 bg-[#FAF8F4] border-l border-[#EAE3D7] p-5 overflow-y-auto shrink-0">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#7A7165] mb-4 flex items-center gap-2">
            <Sliders size={16} className="text-[#B4925A]" /> Block Inspector
          </h3>

          {selectedBlock ? (
            <div className="space-y-5 text-xs">
              <div>
                <label className="text-[#7A7165] block mb-1 font-semibold">Block Type</label>
                <input
                  type="text"
                  disabled
                  value={selectedBlock.type.toUpperCase()}
                  className="w-full bg-[#F3EFE8] border border-[#E5DDD0] text-[#8C6D3F] font-mono text-xs px-3 py-1.5 rounded-lg"
                />
              </div>

              <label className="flex items-center gap-2 text-[#2F2D2A] font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedBlock.visible !== false}
                  onChange={(e) => {
                    const updated = (activePage.draftBlocks || []).map(b =>
                      b.id === selectedBlock.id ? { ...b, visible: e.target.checked } : b
                    );
                    updateBlocksState(updated);
                  }}
                  className="rounded accent-[#B4925A]"
                />
                <span>Block Visible</span>
              </label>

              {selectedBlock.content.title !== undefined && (
                <div>
                  <label className="text-[#5C554C] font-semibold block mb-1">Title</label>
                  <input
                    type="text"
                    value={selectedBlock.content.title || ''}
                    onChange={(e) => {
                      const updated = (activePage.draftBlocks || []).map(b =>
                        b.id === selectedBlock.id ? { ...b, content: { ...b.content, title: e.target.value } } : b
                      );
                      updateBlocksState(updated);
                    }}
                    className="w-full bg-white border border-[#E5DDD0] text-[#2F2D2A] px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#B4925A]/30"
                  />
                </div>
              )}

              {selectedBlock.content.subtitle !== undefined && (
                <div>
                  <label className="text-[#5C554C] font-semibold block mb-1">Subtitle</label>
                  <input
                    type="text"
                    value={selectedBlock.content.subtitle || ''}
                    onChange={(e) => {
                      const updated = (activePage.draftBlocks || []).map(b =>
                        b.id === selectedBlock.id ? { ...b, content: { ...b.content, subtitle: e.target.value } } : b
                      );
                      updateBlocksState(updated);
                    }}
                    className="w-full bg-white border border-[#E5DDD0] text-[#2F2D2A] px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#B4925A]/30"
                  />
                </div>
              )}

              {selectedBlock.content.body !== undefined && (
                <div>
                  <label className="text-[#5C554C] font-semibold block mb-1">Body Text</label>
                  <textarea
                    rows={4}
                    value={selectedBlock.content.body || ''}
                    onChange={(e) => {
                      const updated = (activePage.draftBlocks || []).map(b =>
                        b.id === selectedBlock.id ? { ...b, content: { ...b.content, body: e.target.value } } : b
                      );
                      updateBlocksState(updated);
                    }}
                    className="w-full bg-white border border-[#E5DDD0] text-[#2F2D2A] px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#B4925A]/30"
                  />
                </div>
              )}

              {selectedBlock.content.imageUrl !== undefined && (
                <div>
                  <label className="text-[#5C554C] font-semibold block mb-1">Image URL</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={selectedBlock.content.imageUrl || ''}
                      onChange={(e) => {
                        const updated = (activePage.draftBlocks || []).map(b =>
                          b.id === selectedBlock.id ? { ...b, content: { ...b.content, imageUrl: e.target.value } } : b
                        );
                        updateBlocksState(updated);
                      }}
                      className="flex-1 bg-white border border-[#E5DDD0] text-[#2F2D2A] px-3 py-2 rounded-lg text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => setIsMediaOpen(true)}
                      className="px-3 py-2 bg-[#B4925A] hover:bg-[#9E7F4B] text-white rounded-lg text-xs font-semibold cursor-pointer"
                    >
                      Media
                    </button>
                  </div>
                </div>
              )}

              {selectedBlock.content.buttonText !== undefined && (
                <div className="space-y-3">
                  <div>
                    <label className="text-[#5C554C] font-semibold block mb-1">Button Label</label>
                    <input
                      type="text"
                      value={selectedBlock.content.buttonText || ''}
                      onChange={(e) => {
                        const updated = (activePage.draftBlocks || []).map(b =>
                          b.id === selectedBlock.id ? { ...b, content: { ...b.content, buttonText: e.target.value } } : b
                        );
                        updateBlocksState(updated);
                      }}
                      className="w-full bg-white border border-[#E5DDD0] text-[#2F2D2A] px-3 py-2 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="text-[#5C554C] font-semibold block mb-1">Button Target Link</label>
                    <input
                      type="text"
                      value={selectedBlock.content.buttonUrl || '/shop'}
                      onChange={(e) => {
                        const updated = (activePage.draftBlocks || []).map(b =>
                          b.id === selectedBlock.id ? { ...b, content: { ...b.content, buttonUrl: e.target.value } } : b
                        );
                        updateBlocksState(updated);
                      }}
                      className="w-full bg-white border border-[#E5DDD0] text-[#2F2D2A] px-3 py-2 rounded-lg"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="text-[#5C554C] font-semibold block mb-1">Text Alignment</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['left', 'center', 'right'] as const).map((align) => (
                    <button
                      key={align}
                      type="button"
                      onClick={() => {
                        const updated = (activePage.draftBlocks || []).map(b =>
                          b.id === selectedBlock.id ? { ...b, style: { ...b.style, alignment: align } } : b
                        );
                        updateBlocksState(updated);
                      }}
                      className={`py-1.5 rounded-lg border text-xs capitalize cursor-pointer ${
                        selectedBlock.style?.alignment === align
                          ? 'bg-[#2F2D2A] text-white border-[#2F2D2A]'
                          : 'bg-white text-[#5C554C] border-[#E5DDD0] hover:bg-[#F3EFE8]'
                      }`}
                    >
                      {align}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <p className="text-xs text-[#7A7165] italic">Select a block on the canvas to inspect and edit its properties.</p>
          )}
        </div>
      </div>

      {/* Media Picker Modal */}
      <MediaPickerModal
        isOpen={isMediaOpen}
        onClose={() => setIsMediaOpen(false)}
        currentValue={selectedBlock?.content.imageUrl || ''}
        onSelectImage={(url) => {
          if (selectedBlockId && selectedBlock) {
            const updated = (activePage.draftBlocks || []).map(b =>
              b.id === selectedBlockId ? { ...b, content: { ...b.content, imageUrl: url } } : b
            );
            updateBlocksState(updated);
          }
        }}
      />

      {/* Create New Custom Page Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 bg-[#2F2D2A]/55 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#EAE3D7] rounded-xl p-6 w-full max-w-md shadow-2xl space-y-4">
            <h3 className="font-serif text-lg font-bold text-[#2F2D2A] flex items-center gap-2">
              <Plus className="text-[#B4925A]" size={18} /> Create New Custom Page
            </h3>
            <div>
              <label className="text-xs text-[#5C554C] font-semibold block mb-1">Page Title *</label>
              <input
                type="text"
                placeholder="e.g. Summer Furniture Sale"
                value={newPageTitle}
                onChange={(e) => setNewPageTitle(e.target.value)}
                className="w-full bg-[#FAF8F4] border border-[#E5DDD0] text-[#2F2D2A] px-3 py-2 text-xs rounded-lg focus:outline-none focus:ring-2 focus:ring-[#B4925A]/30"
              />
            </div>
            <div>
              <label className="text-xs text-[#5C554C] font-semibold block mb-1">URL Slug (optional)</label>
              <input
                type="text"
                placeholder="e.g. summer-sale"
                value={newPageSlug}
                onChange={(e) => setNewPageSlug(e.target.value)}
                className="w-full bg-[#FAF8F4] border border-[#E5DDD0] text-[#2F2D2A] px-3 py-2 text-xs rounded-lg focus:outline-none focus:ring-2 focus:ring-[#B4925A]/30"
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsCreateModalOpen(false)}
                className="px-4 py-2 bg-[#F3EFE8] hover:bg-[#EAE3D7] text-[#5C554C] text-xs font-semibold rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCreatePage}
                disabled={!newPageTitle.trim()}
                className="px-5 py-2 bg-[#B4925A] hover:bg-[#9E7F4B] disabled:opacity-40 text-white text-xs font-bold rounded-lg shadow-xs cursor-pointer"
              >
                Create Page
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
