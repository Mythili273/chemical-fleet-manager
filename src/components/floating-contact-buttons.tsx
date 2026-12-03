import { Phone } from "lucide-react";

const WHATSAPP_NUMBER = "917339365686";
const PHONE_NUMBER = "+917339365686";
const PREFILLED_MESSAGE = "Hello! I am interested in your transport services.";

export const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(PREFILLED_MESSAGE)}`;
export const CONTACT_TEL_URL = `tel:${PHONE_NUMBER}`;

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12.04 2C6.51 2 2.02 6.48 2.02 12.01c0 1.76.46 3.48 1.34 5L2 22l5.12-1.34a9.96 9.96 0 0 0 4.92 1.29h.01c5.53 0 10.02-4.48 10.02-10.01C22.07 6.48 17.57 2 12.04 2Zm5.83 14.23c-.25.7-1.45 1.34-2.01 1.41-.51.07-1.17.1-1.89-.12-.44-.14-1-.33-1.72-.64-3.03-1.31-5-4.37-5.15-4.57-.15-.2-1.23-1.64-1.23-3.13 0-1.49.78-2.22 1.06-2.52.28-.3.6-.38.8-.38.2 0 .4.01.58.02.18.01.43-.07.67.51.25.6.85 2.07.92 2.22.08.15.13.33.03.53-.1.2-.15.33-.3.5-.15.18-.32.4-.45.53-.15.15-.3.31-.13.61.18.3.78 1.29 1.68 2.09 1.16 1.03 2.13 1.35 2.43 1.5.3.15.48.13.66-.08.18-.2.75-.88.95-1.18.2-.3.4-.25.68-.15.28.1 1.77.84 2.07.99.3.15.5.23.58.35.08.13.08.73-.17 1.43Z" />
    </svg>
  );
}

export function FloatingContactButtons() {
  return (
    <div
      aria-label="Quick contact actions"
      className="no-print fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2.5 sm:bottom-6 sm:right-6 sm:gap-3"
    >
      <a
        href={WHATSAPP_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        title="Chat with us on WhatsApp (+917339365686)"
        className="group inline-flex items-center gap-2 rounded-full bg-[#25D366] px-3.5 py-2.5 text-xs font-bold text-white shadow-lg shadow-emerald-950/20 ring-1 ring-white/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1EBE5D] hover:shadow-xl focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-[#25D366] focus-visible:ring-offset-2 sm:gap-2.5 sm:px-4 sm:py-3 sm:text-sm"
      >
        <WhatsAppIcon className="size-4 shrink-0 transition-transform duration-200 group-hover:scale-110 sm:size-[18px]" />
        <span>WhatsApp</span>
      </a>

      <a
        href={CONTACT_TEL_URL}
        aria-label="Call Contact Us"
        title="Call us at +917339365686"
        className="group inline-flex items-center gap-2 rounded-full bg-primary px-3.5 py-2.5 text-xs font-bold text-white shadow-lg shadow-blue-950/25 ring-1 ring-white/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary-dark hover:shadow-xl focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 sm:gap-2.5 sm:px-4 sm:py-3 sm:text-sm"
      >
        <Phone className="size-4 shrink-0 transition-transform duration-200 group-hover:scale-110 sm:size-[18px]" />
        <span>Contact Us</span>
      </a>
    </div>
  );
}
