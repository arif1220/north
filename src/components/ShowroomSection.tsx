import React from 'react';
import { motion } from 'motion/react';
import { useCMS } from '../context/CMSContext';
import { MapPin, Phone, Mail, Clock, Navigation, MessageSquare } from 'lucide-react';

export const ShowroomSection: React.FC = () => {
  const { settings } = useCMS();

  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(settings.showroomAddress)}`;
  const whatsappUrl = `https://wa.me/${settings.whatsAppNumber.replace(/[^0-9]/g, '')}?text=${encodeURIComponent('Hello North Haven Customer Support, I have a question about showroom hours or product details.')}`;

  return (
    <section className="py-16 bg-[#F3EFE8]/80 border-y border-stone-200 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-2xl mx-auto mb-12"
        >
          <span className="text-[11px] font-bold tracking-[0.25em] text-[#c5a880] uppercase block mb-1">
            FLAGSHIP TORONTO / NORTH YORK LOCATION
          </span>
          <h2 className="font-serif text-3xl font-bold text-stone-900 uppercase tracking-wide">
            VISIT OUR SHOWROOM
          </h2>
          <p className="text-xs text-stone-600 mt-2 leading-relaxed">
            Experience our handcrafted custom velvet sectionals, Italian marble dining tables, and Canadian orthopedic mattresses in person.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Showroom Details & Contact Info */}
          <motion.div
            initial={{ opacity: 0, x: -28 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 bg-white p-8 border border-stone-200 rounded-sm shadow-xs flex flex-col justify-between space-y-6"
          >
            <div className="space-y-6">
              <div>
                <h3 className="font-serif text-xl font-bold text-stone-900 border-b border-stone-100 pb-2">
                  NORTH HAVEN SHOWROOM
                </h3>
                <p className="text-xs text-stone-500 mt-1">
                  120 Norfinch Dr, North York, ON M3N 1X1, Canada
                </p>
              </div>

              <div className="space-y-4 text-xs">
                <div className="flex items-start gap-3 text-stone-700">
                  <MapPin className="w-5 h-5 text-[#c5a880] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block text-stone-900">Address:</span>
                    <span>{settings.showroomAddress}</span>
                  </div>
                </div>

                <div className="flex items-start gap-3 text-stone-700">
                  <Phone className="w-5 h-5 text-[#c5a880] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block text-stone-900">Telephone:</span>
                    <a href={`tel:${settings.phone}`} className="hover:text-[#c5a880]">
                      {settings.phone}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3 text-stone-700">
                  <Mail className="w-5 h-5 text-[#c5a880] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block text-stone-900">Email Inquiry:</span>
                    <a href={`mailto:${settings.email}`} className="hover:text-[#c5a880]">
                      {settings.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3 text-stone-700 pt-3 border-t border-stone-100">
                  <Clock className="w-5 h-5 text-[#c5a880] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block text-stone-900">Hours of Operation:</span>
                    <span className="block">{settings.footer.hours}</span>
                    <span className="text-[11px] text-emerald-700 font-medium block mt-0.5">
                      • Open 7 Days A Week
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-stone-100 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 bg-[#1a1d20] hover:bg-[#c5a880] hover:text-stone-950 text-white py-3 px-4 rounded-xs text-xs font-bold tracking-wider transition-all"
              >
                <Navigation className="w-4 h-4" />
                <span>GET DIRECTIONS</span>
              </a>

              {settings.header.enableWhatsApp !== false ? (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1ebd59] text-white py-3 px-4 rounded-xs text-xs font-bold tracking-wider transition-all"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>WHATSAPP SUPPORT</span>
                </a>
              ) : (
                <a
                  href={`tel:${settings.phone}`}
                  className="flex items-center justify-center gap-2 border border-[#D8CFC2] hover:border-[#2F2D2A] text-[#2F2D2A] py-3 px-4 rounded-xs text-xs font-bold tracking-wider transition-all"
                >
                  <Phone className="w-4 h-4 text-[#B4925A]" />
                  <span>CALL SHOWROOM</span>
                </a>
              )}
            </div>
          </motion.div>

          {/* Embedded Google Map */}
          <motion.div
            initial={{ opacity: 0, x: 28 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 bg-white border border-stone-200 rounded-sm overflow-hidden min-h-[380px] shadow-xs relative"
          >
            <iframe
              title="North Haven Showroom Location"
              src={settings.googleMapsEmbedUrl}
              width="100%"
              height="100%"
              style={{ border: 0, minHeight: '380px' }}
              allowFullScreen={false}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
};
