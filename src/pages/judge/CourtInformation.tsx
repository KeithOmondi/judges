import React, { useEffect, useState } from "react";
import {
  ChevronDown,
  Phone,
  Mail,
  MapPin,
} from "lucide-react";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { fetchCourtInfo } from "../../store/slices/courtInformationSlice";

/* =====================================================
    REUSABLE SUB-COMPONENTS
===================================================== */

const ContactCard: React.FC<{
  title: string;
  detail: string;
  sub?: string;
}> = ({ title, detail, sub }) => {
  const getIcon = () => {
    const t = title.toLowerCase();
    if (t.includes("email") || t.includes("@")) return <Mail size={24} />;
    if (t.includes("location") || t.includes("address"))
      return <MapPin size={24} />;
    return <Phone size={24} />;
  };

  return (
    <div className="bg-white border border-slate-200 p-6 rounded-[2rem] text-center group hover:border-[#355E3B] transition-all duration-500 shadow-sm">
      <div className="text-[#355E3B] mb-4 flex justify-center group-hover:scale-110 transition-transform">
        {React.cloneElement(getIcon(), { className: "text-[#C5A059]" })}
      </div>
      <h3 className="text-[#355E3B] text-[9px] font-black uppercase tracking-[0.2em] mb-2">
        {title}
      </h3>
      <p className="text-[#355E3B] font-bold text-sm mb-1">{detail}</p>
      {sub && <p className="text-slate-400 text-[10px] font-medium">{sub}</p>}
    </div>
  );
};

/* =====================================================
    MAIN PAGE COMPONENT
===================================================== */

const CourtInformation: React.FC = () => {
  const dispatch = useAppDispatch();
  const { divisions, faqs, contacts } = useAppSelector((state) => state.court);
  const [openFaq, setOpenFaq] = useState<string | null>(null);

  useEffect(() => {
    dispatch(fetchCourtInfo());
  }, [dispatch]);

  const leadData = divisions[0];

  return (
    <div className="max-w-7xl mx-auto space-y-12 p-6 animate-in fade-in duration-1000">
      
      {/* HERO SECTION */}
      <section className="bg-white border border-slate-200 rounded-[2.5rem] p-10 text-center shadow-sm relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#355E3B] via-[#C5A059] to-[#355E3B]" />
        <h1 className="text-[#355E3B] uppercase font-serif text-4xl md:text-3xl font-bold mb-4 tracking-tight">
          The High Court of Kenya
        </h1>
      </section>

      {/* LEADERSHIP MESSAGE SECTION */}
      {leadData && (
        <section className="bg-white border border-slate-100 rounded-[3rem] overflow-hidden shadow-xl flex flex-col md:flex-row min-h-[500px]">
          
          {/* LEFT: IMAGE */}
          <div className="relative w-full md:w-[40%] min-h-[400px] bg-slate-100 overflow-hidden shrink-0">
            <div className="absolute top-0 left-0 h-full w-full pointer-events-none z-10">
              <div className="absolute inset-y-0 -left-12 w-24 bg-[#355E3B] rounded-r-full opacity-90" />
              <div className="absolute inset-y-0 left-8 w-1 bg-[#C5A059]" />
            </div>
            <img
              src={leadData.content?.find((c: any) => c.type === "IMAGE")?.url}
              className="absolute inset-0 w-full h-full object-cover object-top"
              alt={leadData.name}
            />
            <div className="absolute bottom-0 left-0 w-full p-8 pt-20 bg-gradient-to-t from-[#355E3B] via-[#355E3B]/60 to-transparent z-20">
              <h3 className="text-white font-bold text-xl tracking-wide leading-tight">
                {leadData.name}
              </h3>
              <p className="text-[#C5A059] font-black text-[10px] uppercase tracking-[0.2em] mt-1">
                {leadData.title}
              </p>
            </div>
          </div>

          {/* RIGHT: MESSAGE CONTENT */}
          <div className="relative flex-1 p-8 md:p-14 bg-[url('https://www.transparenttextures.com/patterns/cream-paper.png')]">
            
            {/* CENTERED LOGO & HEADER STACK */}
            <div className="flex flex-col items-center text-center mb-12 space-y-4">
              <img
                src="https://res.cloudinary.com/drls2cpnu/image/upload/v1772111715/JOB_LOGO_ebsbgu.jpg"
                className="h-24 w-auto rounded-[0.5rem] object-contain"
                alt="Judiciary Logo"
              />
              <div className="flex flex-col">
                <p className="text-[#355E3B] font-bold text-[11px] uppercase tracking-[0.3em]">
                  Republic of Kenya
                </p>
                <h4 className="text-[#355E3B] font-black text-[12px] uppercase mt-1">
                  Office of the {leadData.title}
                </h4>
              </div>
            </div>

            <div className="space-y-6 max-w-2xl mx-auto md:mx-0">
              <h2 className="text-[#1a1a1a] text-5xl md:text-3xl font-light italic leading-none font-serif">
                Welcome Message
              </h2>
              <div className="space-y-5">
                <p className="font-serif text-2xl text-slate-800 font-semibold italic">
                  Greetings,
                </p>
                <div className="text-slate-700 leading-relaxed text-lg font-serif whitespace-pre-line border-l-4 border-[#C5A059]/20 pl-6">
                  {leadData.content?.find((c: any) => c.type === "TEXT")?.body || leadData.content?.[0]?.body}
                </div>
              </div>

              <div className="pt-10 border-t border-slate-100 flex justify-between items-end">
                <div>
                  <p className="font-serif italic text-2xl text-[#355E3B]">
                    {leadData.title}
                  </p>
                  <div className="h-1 w-20 bg-[#C5A059] mt-2" />
                  <p className="text-[10px] font-bold text-slate-400 uppercase mt-2">
                    {leadData.name}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* INFORMATION TO NOTE SECTION */}
      <section className="space-y-6">
        <div className="flex items-center gap-4">
          <h2 className="text-[#355E3B] font-serif text-2xl font-bold italic shrink-0">
            INFORMATION TO NOTE
          </h2>
          <div className="h-px flex-1 bg-slate-200" />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {faqs.map((faq) => {
            const isOpen = openFaq === faq._id;
            return (
              <div
                key={faq._id}
                className={`border rounded-2xl transition-all duration-300 h-fit ${
                  isOpen ? "border-[#355E3B] bg-slate-50 shadow-sm" : "border-slate-100 bg-white"
                }`}
              >
                <button
                  onClick={() => setOpenFaq(isOpen ? null : faq._id)}
                  className="w-full flex items-center justify-between p-5 text-left outline-none text-sm font-bold text-slate-700"
                >
                  <span className="pr-4">{faq.question}</span>
                  <ChevronDown
                    className={`transition-transform shrink-0 ${isOpen ? "rotate-180" : ""}`}
                    size={18}
                  />
                </button>
                {isOpen && (
                  <div className="p-5 pt-0 text-slate-500 text-sm leading-relaxed animate-in slide-in-from-top-1">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <div className="text-[#355E3B] text-center font-serif text-2xl font-bold italic shrink-0">For inquiries/Clarification please contact</div>

      {/* CONTACTS SECTION */}
      <section className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        
        {contacts.map((contact) => (
          <ContactCard
            key={contact._id}
            title={contact.title}
            detail={contact.detail}
            sub={contact.sub}
          />
        ))}
      </section>
    </div>
  );
};

export default CourtInformation;