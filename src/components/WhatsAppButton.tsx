import React from 'react';
import { useCMS } from '../context/CMSContext';
import { MessageSquare } from 'lucide-react';

export const WhatsAppButton: React.FC = () => {
  const { settings } = useCMS();

  if (!settings.header.enableWhatsApp) return null;

  const whatsappMessage = `Hello North Haven Furniture, I am inquiring from your website about showroom inventory at 120 Norfinch Dr.`;
  const whatsappUrl = `https://wa.me/${settings.whatsAppNumber.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(whatsappMessage)}`;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 left-6 z-40 bg-[#25D366] hover:bg-[#1ebd59] text-white p-3.5 rounded-full shadow-2xl transition-all duration-300 hover:scale-110 flex items-center justify-center group"
      title="Chat on WhatsApp (+1 438-985-7452)"
    >
      <MessageSquare className="w-6 h-6" />
      <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-300 whitespace-nowrap text-xs font-bold pl-0 group-hover:pl-2">
        WHATSAPP INQUIRY
      </span>
    </a>
  );
};
