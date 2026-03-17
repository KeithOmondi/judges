import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { 
  Trash2, 
  Upload, 
  UserPlus, 
  FilePlus, 
  Loader2,
  CheckCircle2,
  ListOrdered,
  ChevronDown,
  FileText,
  Clock
} from "lucide-react";
import { 
  addJudgeBio, 
  addPresentation, 
  updateProgram,
  deleteCeremonyItem,
} from "../../store/slices/swearingPreferenceSlice";
import type { AppDispatch, RootState } from "../../store/store";

const AdminCeremony = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { presentations, program, loading, success } = useSelector(
    (state: RootState) => state.ceremony
  );

  // --- FORM STATES ---
  const [uploadType, setUploadType] = useState<"PRESENTATION" | "PROGRAM">("PRESENTATION");
  
  // Bio States
  const [judgeForm, setJudgeForm] = useState({ name: "", title: "", description: "" });
  const [judgeFile, setJudgeFile] = useState<File | null>(null);

  // Presentation States
  const [presTitle, setPresTitle] = useState("");
  const [presFile, setPresFile] = useState<File | null>(null);

  // Program States
  const [programEntry, setProgramEntry] = useState({ time: "", event: "", location: "" });
  const [programFile, setProgramFile] = useState<File | null>(null);
  const [releaseDateTime, setReleaseDateTime] = useState("");

  // --- HANDLERS ---

  const handleJudgeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!judgeFile) return alert("Please select an image");
    const formData = new FormData();
    formData.append("name", judgeForm.name);
    formData.append("title", judgeForm.title);
    formData.append("description", judgeForm.description);
    formData.append("image", judgeFile);
    dispatch(addJudgeBio(formData));
  };

  const handlePresentationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!presFile) return alert("Please select a file");
    const formData = new FormData();
    formData.append("title", presTitle);
    formData.append("file", presFile);
    dispatch(addPresentation(formData));
  };

  const handleProgramSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const formData = new FormData();
    // Wrap current items plus new entry into an array
    const updatedItems = [...program.items, programEntry];
    
    formData.append("items", JSON.stringify(updatedItems));
    formData.append("scheduledFor", releaseDateTime);
    
    if (programFile) {
      formData.append("file", programFile);
    }
    
    dispatch(updateProgram(formData));
    
    // Reset entry fields but keep the schedule if the admin wants to add more items
    setProgramEntry({ time: "", event: "", location: "" });
    setProgramFile(null);
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-12 pb-20">
      
      {/* HEADER */}
      <div className="flex justify-between items-end border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-3xl font-serif font-bold text-[#1a1a1a]">Ceremony Management</h1>
          <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mt-1">Registry Portal Administration</p>
        </div>
        {success && (
          <div className="flex items-center gap-2 text-emerald-600 bg-emerald-50 px-4 py-2 rounded-full text-[10px] font-black uppercase">
            <CheckCircle2 size={14} /> Update Successful
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        
        {/* LEFT: BIO UPLOAD */}
        <section className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3 mb-8 text-[#355E3B]">
            <UserPlus size={20} />
            <h2 className="font-bold uppercase tracking-tighter text-lg">Add Biography</h2>
          </div>

          <form onSubmit={handleJudgeSubmit} className="space-y-4">
            <input 
              type="text" placeholder="Full Name" required 
              className="w-full p-4 bg-slate-50 rounded-2xl border-none text-sm focus:ring-2 focus:ring-[#355E3B]"
              value={judgeForm.name}
              onChange={(e) => setJudgeForm({...judgeForm, name: e.target.value})}
            />
            <input 
              type="text" placeholder="Title (e.g. High Court Judge)" required 
              className="w-full p-4 bg-slate-50 rounded-2xl border-none text-sm focus:ring-2 focus:ring-[#355E3B]" 
              value={judgeForm.title}
              onChange={(e) => setJudgeForm({...judgeForm, title: e.target.value})} 
            />
            <textarea 
              placeholder="Description or Message" required
              className="w-full p-4 bg-slate-50 rounded-2xl border-none text-sm h-40 focus:ring-2 focus:ring-[#355E3B]" 
              value={judgeForm.description}
              onChange={(e) => setJudgeForm({...judgeForm, description: e.target.value})} 
            />
            <div className="flex items-center gap-4 p-4 border-2 border-dashed border-slate-200 rounded-2xl hover:border-[#355E3B] transition-colors group">
              <Upload className="text-slate-400 group-hover:text-[#355E3B]" size={20} />
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Profile Image</span>
                <input type="file" accept="image/*" onChange={(e) => setJudgeFile(e.target.files?.[0] || null)} className="text-xs mt-1" />
              </div>
            </div>
            <button disabled={loading} className="w-full py-4 bg-[#355E3B] text-white rounded-2xl font-bold uppercase text-[10px] tracking-widest hover:bg-[#2a4a2f] transition-all flex justify-center items-center gap-2">
              {loading ? <Loader2 className="animate-spin" size={16} /> : "Save Profile"}
            </button>
          </form>
        </section>

        {/* RIGHT: DYNAMIC UPLOAD */}
        <section className="space-y-8">
          <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm">
            
            <div className="relative mb-8">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-2 block">Select Upload Category</label>
              <div className="relative">
                <select 
                  value={uploadType}
                  onChange={(e) => setUploadType(e.target.value as any)}
                  className="w-full p-4 bg-slate-900 text-white rounded-2xl appearance-none font-bold text-xs tracking-widest cursor-pointer outline-none"
                >
                  <option value="PRESENTATION">PRESENTATION / RESOURCES</option>
                  <option value="PROGRAM">CEREMONY PROGRAM (ORDER OF EVENTS)</option>
                </select>
                <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-[#C5A059]" size={18} />
              </div>
            </div>

            {uploadType === "PRESENTATION" ? (
              <form onSubmit={handlePresentationSubmit} className="space-y-4 animate-in fade-in duration-500">
                <div className="flex items-center gap-3 mb-4 text-[#C5A059]">
                  <FilePlus size={20} />
                  <h2 className="font-bold uppercase tracking-tighter text-sm">Upload Material</h2>
                </div>
                <input type="text" placeholder="Document Title" required className="w-full p-4 bg-slate-50 rounded-2xl text-sm" value={presTitle} onChange={(e) => setPresTitle(e.target.value)} />
                <div className="flex items-center gap-4 p-4 border-2 border-dashed border-slate-200 rounded-2xl group hover:border-[#C5A059] transition-colors">
                  <Upload className="text-slate-400 group-hover:text-[#C5A059]" size={20} />
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Resource File (PDF/Video)</span>
                    <input type="file" accept=".pdf,.doc,.docx,video/*" onChange={(e) => setPresFile(e.target.files?.[0] || null)} className="text-xs mt-1" />
                  </div>
                </div>
                <button disabled={loading} className="w-full py-4 bg-[#C5A059] text-white rounded-2xl font-bold uppercase text-[10px] tracking-widest hover:bg-[#a8894c] transition-all">
                  {loading ? "Uploading..." : "Upload Resource"}
                </button>
              </form>
            ) : (
              <form onSubmit={handleProgramSubmit} className="space-y-4 animate-in fade-in duration-500">
                <div className="flex items-center gap-3 mb-4 text-[#C5A059]">
                  <ListOrdered size={20} />
                  <h2 className="font-bold uppercase tracking-tighter text-sm">Schedule & Update Program</h2>
                </div>
                
                {/* Release Schedule Input */}
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                  <div className="flex items-center gap-2 mb-2">
                    <Clock size={14} className="text-[#C5A059]" />
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest block">
                      Scheduled Release
                    </label>
                  </div>
                  <input 
                    type="datetime-local" 
                    required
                    className="w-full p-3 bg-white rounded-xl border border-slate-200 text-xs font-bold outline-none focus:ring-2 focus:ring-[#C5A059]"
                    value={releaseDateTime}
                    onChange={(e) => setReleaseDateTime(e.target.value)}
                  />
                </div>

                {/* File Upload for Program */}
                <div className="flex items-center gap-4 p-4 border-2 border-dashed border-[#C5A059]/30 rounded-2xl bg-[#C5A059]/5">
                  <FileText className="text-[#C5A059]" size={20} />
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-[#C5A059] uppercase tracking-tighter">Official Program PDF (Optional)</span>
                    <input type="file" accept=".pdf" onChange={(e) => setProgramFile(e.target.files?.[0] || null)} className="text-xs mt-1" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <input type="text" placeholder="Time" required className="w-full p-4 bg-slate-50 rounded-2xl text-sm" value={programEntry.time} onChange={(e) => setProgramEntry({...programEntry, time: e.target.value})} />
                  <input type="text" placeholder="Location" required className="w-full p-4 bg-slate-50 rounded-2xl text-sm" value={programEntry.location} onChange={(e) => setProgramEntry({...programEntry, location: e.target.value})} />
                </div>
                <input type="text" placeholder="Event Description" required className="w-full p-4 bg-slate-50 rounded-2xl text-sm" value={programEntry.event} onChange={(e) => setProgramEntry({...programEntry, event: e.target.value})} />
                
                <button disabled={loading} className="w-full py-4 bg-[#C5A059] text-white rounded-2xl font-bold uppercase text-[10px] tracking-widest hover:bg-[#a8894c] transition-all">
                  {loading ? "Processing..." : "Save Scheduled Program"}
                </button>
              </form>
            )}
          </div>

          <div className="bg-slate-900 text-white p-8 rounded-[2.5rem] shadow-xl">
            <h3 className="text-xs font-black uppercase tracking-[0.3em] mb-6 text-slate-400">Current Materials</h3>
            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
              {uploadType === "PRESENTATION" ? (
                presentations.map(p => (
                  <div key={p._id} className="flex items-center justify-between bg-white/5 p-4 rounded-2xl border border-white/10 group">
                    <p className="text-[11px] font-bold truncate pr-4">{p.title}</p>
                    <button onClick={() => dispatch(deleteCeremonyItem({ type: "presentations", id: p._id, publicId: p.publicId }))} className="p-2 text-slate-500 hover:text-red-400">
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))
              ) : (
                // Mapping from program.items since program is now an object
                program.items.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between bg-white/5 p-4 rounded-2xl border border-white/10">
                    <div>
                      <p className="text-[11px] font-bold">{item.time} - {item.event}</p>
                      <p className="text-[8px] text-slate-500 uppercase">{item.location}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default AdminCeremony;