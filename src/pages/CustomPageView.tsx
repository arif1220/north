import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useCMS } from '../context/CMSContext';
import { ProductCard } from '../components/ProductCard';
import { ShowroomSection } from '../components/ShowroomSection';
import { SEOHead } from '../components/SEOHead';
import { Bot } from 'lucide-react';

export const CustomPageView: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { pages, products, categories, isAdminLoggedIn } = useCMS();

  const page = pages.find(p => p.slug === slug && (p.published || isAdminLoggedIn));

  if (!page) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4 font-sans">
        <h1 className="font-serif text-3xl font-bold text-slate-900">Page Not Found</h1>
        <p className="text-xs text-slate-600">The requested page could not be located.</p>
        <Link to="/" className="inline-block bg-slate-900 text-white px-6 py-2.5 text-xs font-bold uppercase rounded-lg">
          Back To Home
        </Link>
      </div>
    );
  }

  const blocks = page.blocks && page.blocks.length > 0 ? page.blocks : [];

  return (
    <div className="min-h-screen bg-transparent font-sans pb-16 text-[#2F2D2A]">
      <SEOHead
        title={page.seoTitle || `${page.title} | North Haven Canada`}
        description={
          page.seoDescription ||
          page.metaDescription ||
          `${page.title} — North Haven Fine Furniture & Mattresses Canada. Priced in CAD with Free Delivery GTA.`
        }
        schema={[
          {
            '@type': 'WebPage',
            name: page.title,
            url: `https://northhavenca.com/page/${page.slug}`
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://northhavenca.com/' },
              { '@type': 'ListItem', position: 2, name: page.title, item: `https://northhavenca.com/page/${page.slug}` }
            ]
          }
        ]}
      />
      {/* Page Header */}
      <div className="bg-[#2F2D2A] text-white py-12 px-4 text-center border-b border-[#B4925A]">
        <div className="max-w-4xl mx-auto space-y-2">
          <span className="text-xs font-semibold tracking-widest text-[#C5A46D] uppercase block">North Haven Fine Furniture</span>
          <h1 className="font-serif text-3xl sm:text-4xl font-normal text-[#FAF8F4]">{page.title}</h1>
        </div>
      </div>

      {/* Render Visual Blocks if present */}
      {blocks.length > 0 ? (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
          {blocks.filter(b => b.visible !== false).map((block) => (
            <div
              key={block.id}
              className="rounded-xl transition-all"
              style={{
                backgroundColor: block.style?.backgroundColor || 'transparent',
                paddingTop: block.style?.paddingTop || '1.5rem',
                paddingBottom: block.style?.paddingBottom || '1.5rem',
                textAlign: (block.style?.alignment || 'left') as React.CSSProperties['textAlign']
              }}
            >
              {block.type === 'banner' && (
                <div className="relative rounded-2xl overflow-hidden bg-slate-900 text-white py-16 px-8 text-center bg-cover bg-center" style={{ backgroundImage: `url(${block.content.imageUrl || ''})` }}>
                  <div className="absolute inset-0 bg-slate-950/60" />
                  <div className="relative z-10 max-w-2xl mx-auto space-y-4">
                    <h2 className="font-serif text-3xl font-bold text-amber-100">{block.content.title}</h2>
                    <p className="text-sm text-slate-200">{block.content.subtitle}</p>
                    {block.content.buttonText && (
                      <Link to={block.content.buttonUrl || '/shop'} className="inline-block px-6 py-2.5 bg-amber-600 text-white text-xs font-bold rounded-lg uppercase tracking-wider shadow-lg hover:bg-amber-500 transition-colors">
                        {block.content.buttonText}
                      </Link>
                    )}
                  </div>
                </div>
              )}

              {block.type === 'heading' && (
                <div className="space-y-2">
                  <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900">{block.content.title}</h2>
                  {block.content.subtitle && <p className="text-sm text-slate-500">{block.content.subtitle}</p>}
                </div>
              )}

              {block.type === 'text' && (
                <div className="text-sm text-slate-700 leading-relaxed max-w-3xl mx-auto whitespace-pre-line">
                  {block.content.body}
                </div>
              )}

              {block.type === 'image' && (
                <div className="flex justify-center">
                  <img src={block.content.imageUrl} alt={block.content.title || 'Page asset'} className="rounded-2xl shadow-md max-h-96 object-cover" />
                </div>
              )}

              {block.type === 'button' && (
                <div className="flex justify-center my-2">
                  <Link to={block.content.buttonUrl || '/shop'} className="inline-block px-8 py-3 bg-amber-600 text-white text-xs font-bold rounded-xl uppercase tracking-wider shadow-md hover:bg-amber-500 transition-colors">
                    {block.content.buttonText || 'Explore Collection'}
                  </Link>
                </div>
              )}

              {block.type === 'product_grid' && (
                <div className="space-y-6">
                  {block.content.title && <h3 className="font-serif text-2xl font-bold text-slate-900 text-center">{block.content.title}</h3>}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    {products.filter(p => p.published).slice(0, block.content.productCount || 4).map(p => (
                      <ProductCard key={p.id} product={p} />
                    ))}
                  </div>
                </div>
              )}

              {block.type === 'category_grid' && (
                <div className="space-y-6">
                  {block.content.title && <h3 className="font-serif text-2xl font-bold text-slate-900 text-center">{block.content.title}</h3>}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    {categories.map(c => (
                      <Link key={c.id} to={`/category/${c.slug}`} className="relative rounded-2xl overflow-hidden shadow-md group h-48 bg-slate-900 block">
                        <img src={c.image} alt={c.name} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-70" />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                        <div className="absolute bottom-4 left-4 right-4 text-white">
                          <h4 className="font-serif text-base font-bold text-amber-100">{c.name}</h4>
                          <p className="text-[10px] text-slate-300 line-clamp-1">{c.description}</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {block.type === 'showroom' && (
                <ShowroomSection />
              )}

              {block.type === 'ai_concierge' && (
                <div className="bg-slate-900 text-white p-8 rounded-2xl shadow-xl max-w-3xl mx-auto text-center space-y-4">
                  <h3 className="font-serif text-xl font-bold text-amber-100">{block.content.title || 'North Haven AI Concierge'}</h3>
                  <p className="text-xs text-slate-300 max-w-xl mx-auto">
                    {block.content.subtitle || 'Ask our AI Concierge for bespoke sizing, upholstery materials, and showroom availability.'}
                  </p>
                  <button
                    onClick={() => window.dispatchEvent(new CustomEvent('open-ai-chat'))}
                    className="inline-flex items-center gap-2 bg-[#c5a880] hover:bg-amber-300 text-stone-950 font-bold px-6 py-3 text-xs uppercase tracking-widest rounded-xs"
                  >
                    <Bot className="w-4 h-4" />
                    <span>Open AI Concierge</span>
                  </button>
                </div>
              )}

              {block.type === 'spacer' && (
                <div className="h-12 w-full" />
              )}

              {block.type === 'divider' && (
                <hr className="border-slate-200 my-4" />
              )}
            </div>
          ))}
        </div>
      ) : page.content ? (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
          <div className="bg-white border border-stone-200 rounded-sm p-8 shadow-2xs space-y-4">
            <p className="text-sm text-stone-700 leading-relaxed whitespace-pre-line">
              {page.content}
            </p>
            <div className="pt-4 border-t border-stone-100 flex flex-wrap gap-3">
              <Link to="/shop" className="bg-[#1a1d20] hover:bg-[#c5a880] hover:text-stone-950 text-white px-5 py-2.5 text-xs font-bold uppercase tracking-wider rounded-xs transition-colors">
                Browse Collection
              </Link>
              <Link to="/contact" className="border border-stone-300 hover:border-stone-900 text-stone-800 px-5 py-2.5 text-xs font-bold uppercase tracking-wider rounded-xs transition-colors">
                Contact Showroom
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <div className="max-w-4xl mx-auto px-4 py-12 text-sm text-slate-700 leading-relaxed text-center">
          <p>This page content is currently empty.</p>
        </div>
      )}
    </div>
  );
};
