import { useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import {
  fetchPublicEvents,
  clearEventError,
  type IEvent,
  type EventFilter,
} from "../../store/slices/eventSlice";
import {
  Calendar as CalendarIcon,
  MapPin,
  Clock,
  AlertTriangle,
  Loader2,
  Timer,
  ArrowRight,
} from "lucide-react";

/* ---------------- DATE UTILS ---------------- */
// Use a more robust date parser that handles potential string mismatches
const parseRegistryDate = (dateStr: string | undefined | null) => {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  return isNaN(d.getTime()) ? null : d;
};

const getCountdown = (startDateStr: string) => {
  const startDate = parseRegistryDate(startDateStr);
  if (!startDate) return null;

  const total = startDate.getTime() - Date.now();
  if (total <= 0) return null;

  const days = Math.floor(total / (1000 * 60 * 60 * 24));
  const hours = Math.floor((total / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((total / 1000 / 60) % 60);

  if (days > 0) return `${days}d ${hours}h left`;
  if (hours > 0) return `${hours}h ${minutes}m left`;
  return `${minutes}m left`;
};

const formatDateTime = (isoString: string | undefined) => {
  const date = parseRegistryDate(isoString);
  if (!date) return "TBD";

  return date.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

const GuestEventsPage = () => {
  const dispatch = useAppDispatch();
  const { events, loading, error } = useAppSelector((state) => state.events);
  const [filter, setFilter] = useState<EventFilter>("UPCOMING");

  useEffect(() => {
    const filterParam = filter === "ALL" ? undefined : filter;
    dispatch(fetchPublicEvents({ filter: filterParam }));

    return () => {
      dispatch(clearEventError());
    };
  }, [dispatch, filter]);

  const categories: { label: string; value: EventFilter }[] = [
    { label: "UPCOMING", value: "UPCOMING" },
    { label: "ALL EVENTS", value: "ALL" },
    { label: "RECENT", value: "RECENT" },
    { label: "ARCHIVE", value: "PAST" },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-10 p-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 border-b border-slate-200 pb-10">
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="h-2 w-2 rounded-full bg-[#355E3B] animate-pulse" />
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Public Registry</span>
          </div>
          <h1 className="text-[#355E3B] font-serif text-4xl lg:text-5xl font-black tracking-tight">
            Judicial Calendar
          </h1>
          <p className="text-slate-500 text-sm font-medium italic">
            Office of the Registrar — Scheduled Events & Protocols
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="flex bg-slate-100 p-1.5 rounded-2xl border border-slate-200 overflow-x-auto no-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat.value}
              onClick={() => setFilter(cat.value)}
              className={`px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${
                filter === cat.value
                  ? "bg-white text-[#355E3B] shadow-md scale-105"
                  : "text-slate-500 hover:text-[#C5A059]"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* CONTENT AREA */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-32 space-y-6">
          <Loader2 className="animate-spin text-[#355E3B]" size={40} />
          <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 animate-pulse">
            Syncing Registry Data...
          </p>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 p-8 rounded-3xl flex items-center gap-6 text-red-700">
          <AlertTriangle size={32} />
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest">Protocol Sync Error</p>
            <p className="text-sm font-medium mt-1">{error}</p>
          </div>
        </div>
      ) : events.length === 0 ? (
        <div className="text-center py-32 border-2 border-dashed border-slate-200 rounded-[4rem] bg-slate-50/50">
          <CalendarIcon className="mx-auto text-slate-200 mb-6" size={64} />
          <p className="text-slate-400 text-lg font-serif italic">
            No public records currently match this filter.
          </p>
        </div>
      ) : (
        <div className="grid gap-8">
          {events.map((event: IEvent) => {
            const timeLeft = getCountdown(event.startDate);
            const isLive = event.status === "ONGOING";
            const startDateObj = parseRegistryDate(event.startDate);

            return (
              <div
                key={event._id}
                className="group relative flex flex-col md:flex-row bg-white border border-slate-200 rounded-[3rem] overflow-hidden hover:shadow-2xl hover:shadow-[#355E3B]/10 transition-all duration-500"
              >
                {/* Visual Status Sidebar */}
                <div
                  className={`absolute left-0 top-0 bottom-0 w-2.5 ${
                    isLive ? "bg-amber-500" : 
                    event.status === "COMPLETED" ? "bg-blue-600" : 
                    event.status === "CANCELLED" ? "bg-red-500" : "bg-[#355E3B]"
                  }`}
                />

                {/* Date Block */}
                <div className="w-full md:w-44 flex flex-col items-center justify-center p-10 border-b md:border-b-0 md:border-r border-slate-100 bg-slate-50/40">
                  <span className="text-[10px] font-black uppercase tracking-[0.3em] text-[#C5A059] mb-1">
                    {startDateObj ? startDateObj.toLocaleString("default", { month: "short" }) : "---"}
                  </span>
                  <span className="text-6xl font-serif font-black text-[#355E3B]">
                    {startDateObj ? startDateObj.getDate() : "??"}
                  </span>
                  <span className="text-[10px] font-bold mt-2 tracking-[0.2em] text-slate-400">
                    {startDateObj ? startDateObj.getFullYear() : "----"}
                  </span>
                </div>

                {/* Main Details */}
                <div className="flex-1 p-10 space-y-6">
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        <span className={`text-[9px] font-black px-3 py-1 rounded-full uppercase border tracking-widest ${
                          isLive ? "bg-amber-100 text-amber-700 border-amber-200 animate-pulse" : 
                          event.status === "COMPLETED" ? "bg-blue-50 text-blue-700 border-blue-100" : 
                          "bg-[#355E3B]/5 text-[#355E3B] border-[#355E3B]/10"
                        }`}>
                          {isLive ? "● In Session" : event.status}
                        </span>
                        {event.isMandatory && (
                           <span className="text-[9px] font-black px-3 py-1 rounded-full uppercase border bg-red-50 text-red-600 border-red-200">
                             Official Requirement
                           </span>
                        )}
                      </div>
                      <h3 className="text-[#355E3B] font-serif text-3xl font-bold group-hover:text-[#C5A059] transition-colors leading-tight">
                        {event.title}
                      </h3>
                    </div>

                    {/* Countdown/Timer Badge */}
                    {!isLive && timeLeft && event.status === "SCHEDULED" && (
                      <div className="flex items-center gap-3 bg-[#355E3B] text-white px-6 py-4 rounded-2xl shadow-xl shadow-[#355E3B]/20 self-start">
                        <Timer size={18} className="text-[#C5A059]" />
                        <span className="text-[11px] font-black uppercase tracking-widest whitespace-nowrap">
                          {timeLeft}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Metadata Row */}
                  <div className="flex flex-wrap items-center gap-5">
                    <div className="flex items-center gap-3 bg-slate-50 px-5 py-3 rounded-2xl border border-slate-100">
                      <Clock size={16} className="text-[#C5A059]" />
                      <div className="flex items-center gap-3">
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-700">
                          {formatDateTime(event.startDate)}
                        </span>
                        <ArrowRight size={12} className="text-slate-300" />
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                          {formatDateTime(event.endDate)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 px-2">
                      <MapPin size={18} className="text-[#C5A059]" />
                      <span className="text-[11px] font-black uppercase tracking-widest text-slate-600">
                        {event.location}
                      </span>
                    </div>
                  </div>

                  {/* Description Box */}
                  {event.description && (
                    <div className="bg-slate-50/80 rounded-[2rem] p-8 border-l-4 border-[#C5A059] shadow-inner">
                      <p className="text-slate-600 text-sm leading-relaxed italic font-medium">
                        {event.description}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default GuestEventsPage;