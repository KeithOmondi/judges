import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { 
  Trash2, 
  Upload, 
  UserPlus, 
  FilePlus, 
  Loader2,
  CheckCircle2
} from "lucide-react";
import { 
  addJudgeBio, 
  addPresentation, 
  deleteCeremonyItem,
} from "../../store/slices/swearingPreferenceSlice";
import type { AppDispatch, RootState } from "../../store/store";

const AdminCeremony = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { judges, presentations, loading, success } = useSelector(
    (state: RootState) => state.ceremony
  );

  // --- FORM STATES ---
  // Simplified to: Name, Title, and Description/Message
  const [judgeForm, setJudgeForm] = useState({
    name: "", 
    title: "", 
    description: "" 
  });
  const [judgeFile, setJudgeFile] = useState<File | null>(null);

  const [presTitle, setPresTitle] = useState("");
  const [presFile, setPresFile] = useState<File | null>(null);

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
    
    // Optional: Reset image selection after dispatch
    if (success) setJudgeFile(null);
  };

  const handlePresentationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!presFile) return;

    const formData = new FormData();
    formData.append("title", presTitle);
    formData.append("file", presFile);

    dispatch(addPresentation(formData));
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-12 pb-20">
      
      {/* HEADER & STATUS */}
      <div className="flex justify-between items-end border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-3xl font-serif font-bold text-[#1a1a1a]">Upload Biography</h1>
          <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mt-1">Upload Bios and Ceremony Materials</p>
        </div>
        {success && (
          <div className="flex items-center gap-2 text-emerald-600 bg-emerald-50 px-4 py-2 rounded-full text-[10px] font-black uppercase animate-bounce">
            <CheckCircle2 size={14} /> Update Successful
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        
        {/* SECTION 1: UPDATED JUDGE BIO UPLOAD */}
        <section className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3 mb-8 text-[#355E3B]">
            <ul className="list-none flex items-center gap-3">
               <li><UserPlus size={20} /></li>
               <li><h2 className="font-bold uppercase tracking-tighter text-lg">Add Judicial Officer</h2></li>
            </ul>
          </div>

          <form onSubmit={handleJudgeSubmit} className="space-y-4">
            <input 
              type="text" 
              placeholder="Full Name" 
              required
              className="w-full p-4 bg-slate-50 rounded-2xl border-none text-sm focus:ring-2 focus:ring-[#355E3B]"
              value={judgeForm.name}
              onChange={(e) => setJudgeForm({...judgeForm, name: e.target.value})}
            />
            
            <input 
              type="text" 
              placeholder="Title (e.g. High Court Judge)" 
              required 
              className="w-full p-4 bg-slate-50 rounded-2xl border-none text-sm focus:ring-2 focus:ring-[#355E3B]" 
              value={judgeForm.title}
              onChange={(e) => setJudgeForm({...judgeForm, title: e.target.value})} 
            />

            <textarea 
              placeholder="Description or Message" 
              required
              className="w-full p-4 bg-slate-50 rounded-2xl border-none text-sm h-40 focus:ring-2 focus:ring-[#355E3B]" 
              value={judgeForm.description}
              onChange={(e) => setJudgeForm({...judgeForm, description: e.target.value})} 
            />
            
            <div className="flex items-center gap-4 p-4 border-2 border-dashed border-slate-200 rounded-2xl hover:border-[#355E3B] transition-colors group">
              <Upload className="text-slate-400 group-hover:text-[#355E3B]" size={20} />
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Upload Profile Image</span>
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={(e) => setJudgeFile(e.target.files?.[0] || null)} 
                  className="text-xs mt-1 cursor-pointer" 
                />
              </div>
            </div>

            <button 
              disabled={loading} 
              className="w-full py-4 bg-[#355E3B] text-white rounded-2xl font-bold uppercase text-[10px] tracking-widest hover:bg-[#2a4a2f] disabled:opacity-50 transition-all flex justify-center items-center gap-2"
            >
              {loading ? <Loader2 className="animate-spin" size={16} /> : "Save Profile"}
            </button>
          </form>
        </section>

        {/* SECTION 2: PRESENTATIONS & FILES (Unchanged) */}
        <section className="space-y-8">
          <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm">
            <div className="flex items-center gap-3 mb-8 text-[#C5A059]">
              <FilePlus size={20} />
              <h2 className="font-bold uppercase tracking-tighter text-lg">Upload Presentation / Video</h2>
            </div>
            <form onSubmit={handlePresentationSubmit} className="space-y-4">
              <input type="text" placeholder="Document Title" required className="w-full p-4 bg-slate-50 rounded-2xl text-sm" onChange={(e) => setPresTitle(e.target.value)} />
              <div className="flex items-center gap-4 p-4 border-2 border-dashed border-slate-200 rounded-2xl">
                <Upload className="text-slate-400" size={20} />
                <input type="file" accept=".pdf,.doc,.docx,video/*" onChange={(e) => setPresFile(e.target.files?.[0] || null)} className="text-xs" />
              </div>
              <button disabled={loading} className="w-full py-4 bg-[#C5A059] text-white rounded-2xl font-bold uppercase text-[10px] tracking-widest hover:bg-[#a8894c] transition-all">
                {loading ? "Uploading..." : "Upload Material"}
              </button>
            </form>
          </div>

          {/* SECTION 3: CURRENT LISTS (Unchanged) */}
          <div className="bg-slate-900 text-white p-8 rounded-[2.5rem] shadow-xl overflow-hidden">
            <h3 className="text-xs font-black uppercase tracking-[0.3em] mb-6 text-slate-400">Manage Existing Data</h3>
            
            <div className="space-y-4 max-h-[400px] overflow-y-auto custom-scrollbar">
              {judges.map(j => (
                <div key={j._id} className="flex items-center justify-between bg-white/5 p-4 rounded-2xl border border-white/10 group">
                  <div className="flex items-center gap-3">
                    <img src={j.imageUrl} className="w-10 h-10 rounded-full object-cover border border-white/20" alt={j.name} />
                    <div>
                      <p className="text-[11px] font-bold">{j.name}</p>
                      <p className="text-[8px] uppercase text-slate-500">{j.title}</p>
                    </div>
                  </div>
                  <button onClick={() => dispatch(deleteCeremonyItem({ type: "judges", id: j._id, publicId: j.imagePublicId }))} className="p-2 text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all">
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
              
              {presentations.map(p => (
                <div key={p._id} className="flex items-center justify-between bg-white/5 p-4 rounded-2xl border border-white/10 group">
                  <p className="text-[11px] font-bold truncate pr-4">{p.title}</p>
                  <button onClick={() => dispatch(deleteCeremonyItem({ type: "presentations", id: p._id, publicId: p.publicId }))} className="p-2 text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all">
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default AdminCeremony;