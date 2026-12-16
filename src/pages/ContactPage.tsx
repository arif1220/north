import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useCMS } from '../context/CMSContext';
import { ShowroomSection } from '../components/ShowroomSection';
import { SEOHead } from '../components/SEOHead';
import { Send, CheckCircle2, MessageSquare, Phone, Mail, MapPin } from 'lucide-react';

export const ContactPage: React.FC = () => {
  const { settings, submitInquiry } = useCMS();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    productInterest: '',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone) return;

    setLoading(true);
    const success = await submitInquiry(formData);
    setLoading(false);

    if (success) {
      setSubmitted(true);
      setFormData({ name: '', email: '', phone: '', productInterest: '', message: '' });
    }
  };

  const whatsappUrl = `https://wa.me/${settings.whatsAppNumber.replace(/[^0-9]/g, '')}?text=${encodeURIComponent('Hello North Haven Customer Support, I need assistance with your furniture or delivery.')}`;

  return (
    <div className="space-y-12 pb-16 font-sans">
      <SEOHead
        title="Contact North Haven Furniture Showroom | North York"
        description="Contact North Haven Fine Furniture at 120 Norfinch Dr, North York. Call +1-438-985-7452 or message WhatsApp Customer Support for delivery & sizing."
        schema={[
          {
            '@type': 'ContactPage',
            name: 'Contact North Haven Fine Furniture',
            url: 'https://northhavenca.com/contact'
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://northhavenca.com/' },
              { '@type': 'ListItem', position: 2, name: 'Contact', item: 'https://northhavenca.com/contact' }
            ]
          }
        ]}
      />
      <motion.div
        initial={{ opacity: 0, y: -14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-[#2F2D2A] text-white py-14 px-4 text-center border-b border-[#B4925A]"
      >
        <span className="text-xs font-semibold tracking-[0.25em] text-[#C5A46D] uppercase block">
          CONNECT WITH NORTH HAVEN
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-normal tracking-wide mt-1.5 text-[#FAF8F4]">
          Contact Our Showroom Team
        </h1>
        <p className="text-xs text-[#D6CFC5] max-w-xl mx-auto mt-2 font-light">
          Have questions about sectional dimensions, custom fabrics, sleep trials, or delivery? Reach out below or drop by our North York showroom.
        </p>
      </motion.div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Contact Form Column */}
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="lg:col-span-7 bg-white/95 p-8 border border-stone-200 rounded-sm shadow-2xs space-y-6"
        >
          <div>
            <h2 className="font-serif text-xl font-bold text-stone-900 uppercase">SEND AN INQUIRY</h2>
            <p className="text-xs text-stone-500 mt-1">
              Fill out the form below and our North York furniture specialist will get back to you within 24 hours.
            </p>
          </div>

          {submitted ? (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 p-6 rounded-sm space-y-3 text-center">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
              <h3 className="font-serif font-bold text-lg">Thank You For Your Message!</h3>
              <p className="text-xs text-emerald-700 leading-relaxed">
                Your inquiry has been received by our North Haven sales team. We will contact you shortly by phone or email.
              </p>
              <button
                onClick={() => setSubmitted(false)}
                className="bg-emerald-800 text-white px-4 py-2 text-xs font-bold uppercase rounded-xs"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-stone-700 uppercase">Your Full Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="John Doe"
                    className="w-full bg-stone-50 border border-stone-200 rounded-xs p-2.5 text-stone-900 focus:outline-hidden focus:border-[#c5a880]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-stone-700 uppercase">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+1 (416) 000-0000"
                    className="w-full bg-stone-50 border border-stone-200 rounded-xs p-2.5 text-stone-900 focus:outline-hidden focus:border-[#c5a880]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-stone-700 uppercase">Email Address</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="john@example.com"
                    className="w-full bg-stone-50 border border-stone-200 rounded-xs p-2.5 text-stone-900 focus:outline-hidden focus:border-[#c5a880]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-stone-700 uppercase">Product Interest</label>
                  <input
                    type="text"
                    value={formData.productInterest}
                    onChange={(e) => setFormData({ ...formData, productInterest: e.target.value })}
                    placeholder="e.g. Kensington Velvet Sectional"
                    className="w-full bg-stone-50 border border-stone-200 rounded-xs p-2.5 text-stone-900 focus:outline-hidden focus:border-[#c5a880]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-stone-700 uppercase">Your Message / Custom Order Request</label>
                <textarea
                  rows={4}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Tell us about your room size, preferred material, or questions..."
                  className="w-full bg-stone-50 border border-stone-200 rounded-xs p-2.5 text-stone-900 focus:outline-hidden focus:border-[#c5a880]"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#1a1d20] hover:bg-[#c5a880] hover:text-stone-950 text-white font-bold py-3 px-4 text-xs tracking-widest uppercase transition-all flex items-center justify-center gap-2 rounded-xs shadow-xs"
              >
                <Send className="w-4 h-4" />
                <span>{loading ? 'SUBMITTING...' : 'SUBMIT INQUIRY'}</span>
              </button>
            </form>
          )}
        </motion.div>

        {/* Contact Info Column */}
        <motion.div
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.08 }}
          className="lg:col-span-5 space-y-6"
        >
          <div className="bg-[#2F2D2A] text-white p-8 rounded-md space-y-6 border border-[#44403A]">
            <h2 className="font-serif text-xl font-normal tracking-wide text-[#FAF8F4]">
              Direct Contact
            </h2>

            <div className="space-y-4 text-xs">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#c5a880] shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-stone-200">Showroom Address:</strong>
                  <span className="text-stone-300">{settings.showroomAddress}</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-[#c5a880] shrink-0" />
                <div>
                  <strong className="block text-stone-200">Phone:</strong>
                  <a href={`tel:${settings.phone}`} className="text-stone-300 hover:text-white">
                    {settings.phone}
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-[#c5a880] shrink-0" />
                <div>
                  <strong className="block text-stone-200">Email:</strong>
                  <a href={`mailto:${settings.email}`} className="text-stone-300 hover:text-white">
                    {settings.email}
                  </a>
                </div>
              </div>
            </div>

            {settings.header.enableWhatsApp !== false && (
              <div className="pt-4 border-t border-stone-800">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1ebd59] text-white py-3 px-4 rounded-xs text-xs font-bold tracking-wider uppercase transition-all"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>WHATSAPP CUSTOMER SUPPORT</span>
                </a>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      <ShowroomSection />
    </div>
  );
};
