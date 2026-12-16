import React from 'react';
import { motion } from 'motion/react';
import { ShowroomSection } from '../components/ShowroomSection';
import { SEOHead } from '../components/SEOHead';
import { ShieldCheck, Sparkles, Navigation } from 'lucide-react';

export const ShowroomPage: React.FC = () => {
  return (
    <div className="space-y-12 pb-16 font-sans">
      <SEOHead
        title="North York & Toronto Furniture Showroom | North Haven"
        description="Visit the North Haven showroom at 120 Norfinch Dr, North York, ON. Test custom sectionals, beds & Canadian mattresses 7 days a week."
        schema={{
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://northhavenca.com/' },
            { '@type': 'ListItem', position: 2, name: 'Showroom', item: 'https://northhavenca.com/showroom' }
          ]
        }}
      />
      {/* Banner */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55 }}
        className="bg-[#1a1d20] text-white py-16 px-4 text-center border-b-4 border-[#c5a880]"
      >
        <div className="max-w-4xl mx-auto space-y-3">
          <span className="text-xs font-bold tracking-[0.3em] text-[#c5a880] uppercase block">
            VISIT OUR TORONTO & NORTH YORK SHOWROOM
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold uppercase tracking-wide">
            120 NORFINCH DR, NORTH YORK
          </h1>
          <p className="text-xs sm:text-sm text-stone-300 max-w-2xl mx-auto font-light leading-relaxed">
            Touch our custom performance velvet fabrics, test our Canadian-engineered orthopedic mattresses, and speak with our experienced furniture associates.
          </p>
        </div>
      </motion.div>

      {/* Showroom Interactive Map & Details */}
      <ShowroomSection />

      {/* Showroom Benefits Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h2 className="font-serif text-2xl font-bold text-stone-900 uppercase tracking-wide text-center mb-8">
          WHY VISIT THE NORTH HAVEN SHOWROOM?
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              icon: Sparkles,
              title: 'Fabric & Material Swatches',
              desc: 'Explore 50+ custom stain-resistant performance velvet swatches, Italian marble slabs, and solid European white oak samples.'
            },
            {
              icon: ShieldCheck,
              title: 'Custom Dimensions & Orders',
              desc: 'Have a unique living room or condo floor plan? We customize sectional length, depth, and layout to fit your exact room measurements.'
            },
            {
              icon: Navigation,
              title: 'White Glove Delivery',
              desc: 'Full delivery, room setup, and assembly across Toronto, North York, Mississauga, Brampton, Vaughan, Markham, and Richmond Hill.'
            }
          ].map((card, idx) => {
            const Icon = card.icon;
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: idx === 0 ? -24 : idx === 2 ? 24 : 0, y: idx === 1 ? 24 : 0 }}
                whileInView={{ opacity: 1, x: 0, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: idx * 0.08 }}
                whileHover={{ y: -4 }}
                className="bg-white/95 p-6 border border-stone-200 rounded-sm space-y-3 text-center shadow-2xs"
              >
                <div className="w-12 h-12 bg-[#c5a880]/20 text-[#c5a880] rounded-full flex items-center justify-center mx-auto">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-serif text-lg font-bold text-stone-900 uppercase">{card.title}</h3>
                <p className="text-xs text-stone-600 leading-relaxed">{card.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
