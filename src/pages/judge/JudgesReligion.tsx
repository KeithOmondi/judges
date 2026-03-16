import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  User,
  Presentation as PresentationIcon,
  Calendar,
  ChevronRight,
  X,
  Download,
  PlayCircle,
  Clock,
  FileText,
} from "lucide-react";
import { fetchCeremonyInfo, type Judge } from "../../store/slices/swearingPreferenceSlice";
import type { AppDispatch, RootState } from "../../store/store";

/* =====================================================
    BIO MODAL COMPONENT (Updated to Leadership Style)
===================================================== */
const BioModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  data: Judge | null;
}> = ({ isOpen, onClose, data }) => {
  if (!isOpen || !data) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md animate-in fade-in duration-300">
      <div className="relative bg-white w-full max-w-5xl rounded-[3rem] overflow-hidden shadow-[0_35px_60px_-15px_rgba(0,0,0,0.5)] animate-in zoom-in-95 duration-300 max-h-[95vh] flex flex-col md:flex-row">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 z-50 p-3 bg-white/90 hover:bg-red-50 text-slate-500 hover:text-red-500 rounded-full transition-all shadow-lg border border-slate-100"
        >
          <X size={20} />
        </button>

        {/* Left Side: Image Side with Decorative Bars */}
        <div className="relative w-full md:w-[40%] min-h-[400px] bg-slate-100 overflow-hidden shrink-0">
          <div className="absolute top-0 left-0 h-full w-full pointer-events-none z-10">
            <div className="absolute inset-y-0 -left-12 w-24 bg-[#355E3B] rounded-r-full opacity-90" />
            <div className="absolute inset-y-0 left-8 w-1 bg-[#C5A059]" />
          </div>
          <img
            src={data.imageUrl}
            className="absolute inset-0 w-full h-full object-cover object-top"
            alt={data.name}
          />
          <div className="absolute bottom-0 left-0 w-full p-8 pt-20 bg-gradient-to-t from-[#355E3B] via-[#355E3B]/60 to-transparent z-20">
            <h3 className="text-white font-bold text-xl tracking-wide leading-tight">
              {data.name}
            </h3>
            <p className="text-[#C5A059] font-black text-[10px] uppercase tracking-[0.2em] mt-1">
              {data.title}
            </p>
          </div>
        </div>

        {/* Right Side: Content with Paper Texture */}
        <div className="relative flex-1 p-8 md:p-14 overflow-y-auto bg-[url('https://www.transparenttextures.com/patterns/cream-paper.png')]">
          {/* Official Header */}
          <div className="flex flex-col items-center mb-12 text-center border-b border-slate-100 pb-8">
            <img
              src="https://res.cloudinary.com/drls2cpnu/image/upload/v1772111715/JOB_LOGO_ebsbgu.jpg"
              className="h-20 w-auto mb-4"
              alt="Judiciary Logo"
            />
            <p className="text-[#355E3B] font-bold text-[11px] uppercase tracking-[0.3em]">
              Republic of Kenya
            </p>
            <h4 className="text-[#355E3B] font-black text-[12px] uppercase mt-1">
              Judicial Profile & Biography
            </h4>
          </div>

          <div className="space-y-8 max-w-2xl mx-auto">
            <h2
              className="text-[#1a1a1a] text-5xl md:text-6xl font-light italic leading-none"
              style={{ fontFamily: "serif" }}
            >
              Professional Profile
            </h2>
            
            <div className="space-y-5">
              <div className="text-slate-700 leading-relaxed text-lg font-serif whitespace-pre-line border-l-4 border-[#C5A059] pl-6 italic">
                {data.description || "Detailed judicial profile is currently being updated for the official record."}
              </div>
            </div>

            {/* Footer Branding */}
            <div className="pt-10 border-t border-slate-100 flex justify-end">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8">
                  <img
                    src="https://res.cloudinary.com/drls2cpnu/image/upload/v1772113759/images_wh1vyl.png"
                    className="h-full w-auto object-contain"
                    alt="Shield"
                  />
                </div>
                <div className="text-right">
                  <p className="text-[9px] font-black uppercase text-[#355E3B] tracking-tighter">
                    Social Transformation
                  </p>
                  <p className="text-[8px] text-[#C5A059] italic font-medium">
                    through Access to Justice
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* =====================================================
    MAIN PAGE COMPONENT
===================================================== */
const JudgesReligion = () => {
  const dispatch = useDispatch<AppDispatch>();

  const {
    judges = [],
    presentations = [],
    program = [],
    loading = false,
  } = useSelector((state: RootState) => state.ceremony || {});

  const [activeTab, setActiveTab] = useState("BIO");
  const [selectedJudge, setSelectedJudge] = useState<Judge | null>(null);

  useEffect(() => {
    dispatch(fetchCeremonyInfo());
  }, [dispatch]);

  const tabs = [
    { id: "PROGRAM", label: "Ceremony Program", icon: <Calendar size={14} /> },
    { id: "BIO", label: "Bios", icon: <User size={14} /> },
    {
      id: "PRESENTATION",
      label: "Presentations",
      icon: <PresentationIcon size={14} />,
    },
    
  ];

  if (loading && judges.length === 0) {
    return (
      <div className="flex h-96 items-center justify-center text-[10px] font-black uppercase tracking-[0.3em] text-[#355E3B] animate-pulse">
        Assembling Ceremony Materials...
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-12 p-6 animate-in fade-in duration-1000">
      {/* HERO SECTION */}
      <section className="bg-white border border-slate-200 rounded-[2.5rem] p-10 text-center shadow-sm relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#355E3B] via-[#C5A059] to-[#355E3B]" />
        <h1 className="text-[#355E3B] font-serif text-4xl md:text-3xl font-bold mb-4 tracking-tight">
          OFFICE OF THE REGISTRAR HIGH COURT
        </h1>
      </section>

      {/* TABS NAVIGATION */}
      <div className="flex flex-wrap gap-2 mb-10 bg-white/80 backdrop-blur-sm p-2 rounded-full border border-slate-200 w-fit mx-auto shadow-sm">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-8 py-3 rounded-full text-[10px] font-black uppercase tracking-[0.2em] transition-all duration-500 ${
              activeTab === tab.id
                ? "bg-[#355E3B] text-white shadow-lg"
                : "text-slate-500 hover:bg-slate-50 hover:text-[#355E3B]"
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      <div className="min-h-[600px]">
        {/* TAB 1: BIO GRID */}
        {activeTab === "BIO" && (
          <section className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex items-center gap-4">
              <h2 className="text-[#355E3B] font-serif text-2xl font-bold italic shrink-0">
                BIOGRAPHY
              </h2>
              <div className="h-px flex-1 bg-slate-200" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {judges.map((judge) => (
                <div
                  key={judge._id}
                  onClick={() => setSelectedJudge(judge)}
                  className="group cursor-pointer bg-white border border-slate-100 p-6 rounded-[2.5rem] flex items-center gap-6 shadow-md hover:shadow-xl hover:border-[#355E3B] transition-all duration-500"
                >
                  <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-[#C5A059] shrink-0 group-hover:scale-105 transition-transform">
                    <img
                      src={judge.imageUrl}
                      className="w-full h-full object-cover"
                      alt={judge.name}
                    />
                  </div>
                  <div>
                    <h3 className="text-lg font-serif font-bold text-[#355E3B] group-hover:underline leading-tight">
                      {judge.name}
                    </h3>
                    <p className="text-[9px] font-black text-[#C5A059] uppercase tracking-widest mt-1">
                      {judge.title}
                    </p>
                    <p className="text-slate-400 text-[9px] mt-2 font-bold uppercase flex items-center gap-1">
                      View Profile <ChevronRight size={12} />
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* TAB 2: PRESENTATIONS */}
        {activeTab === "PRESENTATION" && (
          <section className="animate-in fade-in zoom-in-95 duration-500">
            <div className="bg-white border border-slate-200 rounded-[3rem] p-10 shadow-sm">
              <div className="max-w-4xl mx-auto space-y-6">
                <header className="text-center mb-10">
                  <h2 className="text-2xl font-serif font-bold text-[#355E3B]">
                    Files & Resources
                  </h2>
                  <div className="w-16 h-1 bg-[#C5A059] mx-auto mt-2 rounded-full" />
                </header>
                <div className="grid grid-cols-1 gap-4">
                  {presentations.map((item) => (
                    <a
                      key={item._id}
                      href={item.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between p-6 bg-slate-50 border border-slate-100 rounded-2xl hover:bg-white hover:border-[#355E3B] hover:shadow-lg transition-all group"
                    >
                      <div className="flex items-center gap-5">
                        <div className="p-4 bg-white rounded-xl shadow-sm text-[#355E3B] group-hover:text-[#C5A059]">
                          {["mp4", "mpeg", "mov"].includes(item.fileType) ? (
                            <PlayCircle size={24} />
                          ) : (
                            <FileText size={24} />
                          )}
                        </div>
                        <div className="text-left">
                          <p className="text-sm font-bold text-[#355E3B] uppercase tracking-tight">
                            {item.title}
                          </p>
                          <p className="text-[10px] text-slate-400 font-bold uppercase mt-1 tracking-widest">
                            {item.fileType} • Resource Material
                          </p>
                        </div>
                      </div>
                      <Download
                        size={20}
                        className="text-slate-300 group-hover:text-[#355E3B] transition-colors"
                      />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* TAB 3: PROGRAM */}
        {activeTab === "PROGRAM" && (
          <section className="animate-in fade-in slide-in-from-right-4 duration-500">
            <div className="bg-[#355E3B] text-white rounded-[3rem] p-12 shadow-xl relative overflow-hidden">
               <div className="absolute top-0 right-0 p-8 opacity-10">
                 <Calendar size={150} />
               </div>
               <div className="max-w-3xl mx-auto relative z-10">
                 <h2 className="text-3xl font-serif font-bold mb-10 text-[#C5A059]">
                   Order of Events
                 </h2>
                 <div className="space-y-4">
                   {program.map((item, index) => (
                     <div key={index} className="group flex items-center gap-8 p-6 hover:bg-white/5 rounded-2xl transition-all border-l-2 border-white/10 hover:border-[#C5A059]">
                       <div className="flex items-center gap-3 text-[#C5A059] font-black text-xs w-32 shrink-0 tracking-widest">
                         <Clock size={16} />
                         {item.time}
                       </div>
                       <div className="flex-1 text-left">
                         <h4 className="text-lg font-serif italic text-white/90">
                           {item.event}
                         </h4>
                         <p className="text-white/40 text-[10px] font-bold uppercase mt-1 tracking-widest">
                           {item.location}
                         </p>
                       </div>
                     </div>
                   ))}
                 </div>
               </div>
            </div>
          </section>
        )}
      </div>

      <BioModal
        isOpen={!!selectedJudge}
        onClose={() => setSelectedJudge(null)}
        data={selectedJudge}
      />
    </div>
  );
};

export default JudgesReligion;