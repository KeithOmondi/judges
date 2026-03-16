import { useEffect, useState } from "react";
import {
  Download,
  Eye,
  Search,
  AlertCircle,
  Calendar,
} from "lucide-react";

import { useAppDispatch, useAppSelector } from "../../store/hooks";
import {
  fetchNotices,
  downloadNotice,
  type NoticePriority,
} from "../../store/slices/noticeSlice";

const JudgeNoticesPage = () => {
  const dispatch = useAppDispatch();
  const { notices, loading } = useAppSelector((state) => state.notices);

  const [filter, setFilter] = useState<"ALL" | NoticePriority>("ALL");
  const [search, setSearch] = useState("");

  const categories: ("ALL" | NoticePriority)[] = [
    "ALL",
    "NORMAL",
    "URGENT",
  ];

  useEffect(() => {
    const params: any = {};
    if (filter !== "ALL") params.priority = filter;
    if (search) params.search = search;

    dispatch(fetchNotices(params));
  }, [dispatch, filter, search]);

  const formatFileSize = (size?: number) => {
    if (!size) return "0.00 MB";
    return `${(size / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 font-['Nunito',sans-serif]">

      {/* HEADER */}
      <div className="border-b border-slate-200 pb-6">
        <h1 className="text-[#355E3B] font-serif text-3xl lg:text-4xl font-extrabold mb-2 tracking-tight">
          Judicial Notice Board
        </h1>
        <p className="text-slate-500 text-sm font-medium">
          Official registry records and judicial briefings from the ORHC Team.
        </p>
      </div>

      {/* FILTER + SEARCH */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-[0.15em] transition-all border ${
                filter === cat
                  ? "bg-[#355E3B] border-[#355E3B] text-white shadow-lg scale-105"
                  : "bg-white border-slate-200 text-slate-400 hover:border-[#C5A059] hover:text-[#355E3B]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search registry notices..."
            className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-semibold focus:ring-4 focus:ring-[#355E3B]/5 focus:border-[#355E3B] transition-all outline-none"
          />
        </div>
      </div>

      {/* GRID */}
      <div className="grid gap-8">
        {loading && notices.length === 0 ? (
          <div className="py-20 text-center text-slate-400 animate-pulse font-bold uppercase tracking-widest text-xs">
            Retrieving Registry Records...
          </div>
        ) : (
          notices.map((notice) => (
            <div
              key={notice._id}
              className="group bg-white border border-slate-200 rounded-3xl overflow-hidden hover:shadow-2xl hover:border-[#355E3B]/10 transition-all duration-500"
            >
              <div className="p-6 lg:p-10">
                <div className="flex items-center gap-3 mb-5">
                  <span
                    className={`text-[10px] font-black px-3 py-1 rounded-full tracking-tighter uppercase ${
                      notice.priority === "URGENT"
                        ? "bg-red-50 text-red-600"
                        : "bg-[#355E3B]/5 text-[#355E3B]"
                    }`}
                  >
                    {notice.priority}
                  </span>
                  {notice.priority === "URGENT" && (
                    <span className="flex items-center gap-1.5 text-red-600 text-[10px] font-black uppercase tracking-widest animate-pulse">
                      <AlertCircle size={12} /> Action Required
                    </span>
                  )}
                </div>

                <h3 className="text-[#355E3B] font-serif text-2xl lg:text-3xl font-extrabold leading-tight mb-4 group-hover:text-[#C5A059] transition-colors">
                  {notice.title}
                </h3>

                <p className="text-slate-600 text-[15px] leading-relaxed mb-8 max-w-5xl font-medium">
                  {notice.description}
                </p>

                {/* ACTION BAR */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 pt-8 border-t border-slate-100">
                  <div className="flex items-center gap-8 text-slate-400">
                    <div className="flex items-center gap-2">
                      <Calendar size={16} className="text-[#C5A059]" />
                      <span className="text-[11px] font-extrabold uppercase tracking-widest text-slate-500">
                        {new Date(notice.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Eye size={16} />
                      <span className="text-[11px] font-extrabold uppercase tracking-widest">
                        {/* FIX: Optional chaining used here */}
                        {(notice.stats?.views ?? 0)} Views
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 w-full sm:w-auto">
                    {notice.attachments && notice.attachments.length > 0 ? (
                      <button
                        onClick={() => dispatch(downloadNotice(notice._id))}
                        className="flex-1 sm:flex-none flex items-center justify-center gap-3 bg-[#355E3B] text-white px-8 py-4 rounded-2xl font-black text-[11px] uppercase tracking-[0.2em] hover:bg-[#2a4a2e] hover:shadow-xl transition-all active:scale-95"
                      >
                        <Download size={18} />
                        Download PDF • {formatFileSize(notice.attachments[0]?.fileSize)}
                      </button>
                    ) : (
                      <span className="text-[10px] font-black text-slate-300 uppercase italic">
                        No Attachments
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default JudgeNoticesPage;