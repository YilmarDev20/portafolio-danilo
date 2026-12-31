import React from "react";
import { portfolioService } from "../services/portfolioService";
import type { Profile } from "../../profile/types/profile.types";
import { MessageCircle, ArrowUpRight } from "lucide-react";

interface ContactFormProps {
  profile?: Profile;
}

const ContactForm: React.FC<ContactFormProps> = ({ profile }) => {
  const contactTitle = profile?.contact_title || "¿Conversamos?";
  const contactSubtitle =
    profile?.contact_subtitle ||
    "Escríbeme directo por WhatsApp para oportunidades laborales, soporte técnico o proyectos TI.";
  const ownerName = profile?.full_name?.split(" ")[0] || "Danilo";
  const whatsappNumber = (profile?.whatsapp_number || "51900000000").replace(/\D/g, "");
  const ctaText = profile?.hero_cta_text || "Contactarme";
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    `Hola ${ownerName}, vi tu portafolio y me gustaría conversar contigo.`
  )}`;

  return (
    <section id="contact" className="py-16 sm:py-24 px-4 bg-slate-950">
      <div className="max-w-3xl mx-auto">
        <div className="bg-slate-900/40 backdrop-blur-xl border border-slate-800 p-6 sm:p-10 md:p-12 rounded-3xl shadow-2xl text-center space-y-6">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center">
            <MessageCircle size={28} />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white">
              {contactTitle}
            </h2>
            <p className="text-slate-400 text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
              {contactSubtitle}
            </p>
          </div>

          <div className="pt-2 flex justify-center">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => portfolioService.trackVisit("whatsapp")}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-8 py-4 rounded-2xl shadow-lg shadow-emerald-900/30 transition-all active:scale-95 text-sm sm:text-base"
            >
              <MessageCircle size={20} />
              <span>{ctaText} por WhatsApp</span>
              <ArrowUpRight size={18} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactForm;
