import { useEffect, useMemo } from "react";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { fetchNotices } from "../../store/slices/noticeSlice";
import { fetchEvents } from "../../store/slices/eventSlice";
import { fetchUserMessages } from "../../store/slices/userChatSlice";

import {
  FileText,
  Calendar,
  MapPin,
  Clock,
  Loader2,
  Activity,
  ArrowRight,
} from "lucide-react";
import { Link } from "react-router-dom";

/* --- Institutional Theme Stat Card --- */
const StatCard = ({
  title,
  value,
  subtext,
  loading,
}: {
  title: string;
  value: string | number;
  subtext: string;
  loading?: boolean;
}) => (
  <div className="bg-white border-l-4 border-l-[#355E3B] border border-slate-200 p-6 rounded-sm relative overflow-hidden group transition-all duration-300 shadow-sm hover:shadow-md">
    <p className="text-slate-500 text-[10px] uppercase font-bold tracking-[0.15em] mb-4">
      {title}
    </p>
    <div className="flex items-baseline gap-2">
      {loading ? (
        <Loader2 className="animate-spin text-[#355E3B]" size={24} />
      ) : (
        <h3 className="text-[#355E3B] text-5xl font-serif">
          {value}
        </h3>
      )}
    </div>
    <p className="text-slate-400 text-[12px] mt-2 font-medium truncate">
      {subtext}
    </p>
  </div>
);

const JudgeDashboardPage = () => {
  const dispatch = useAppDispatch();

  // Selectors
  const { user } = useAppSelector((state) => state.auth);
  const { notices, loading: noticesLoading } = useAppSelector((state) => state.notices);
  const { events, loading: eventsLoading } = useAppSelector((state) => state.events);
  const { unreadCount, chatMessages, loading: chatLoading } = useAppSelector((state) => state.userChat);

  /* -------------------- DYNAMIC DATA LOGIC -------------------- */

  const displayEvent = useMemo(() => {
    if (!events || events.length === 0) return null;
    
    // 1. Check for active session
    const ongoing = events.find(e => e.status === "ONGOING");
    if (ongoing) return ongoing;

    // 2. Find closest upcoming mandatory or regular event
    const now = new Date();
    const upcoming = [...events]
      .filter(e => new Date(e.startDate) >= new Date(now.setHours(0,0,0,0)))
      .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());

    return upcoming.find(e => e.isMandatory) || upcoming[0];
  }, [events]);

  useEffect(() => {
    dispatch(fetchNotices(undefined));
    dispatch(fetchEvents({ filter: "ALL" }));
    dispatch(fetchUserMessages({}));
  }, [dispatch]);

  /* -------------------- DERIVED UI STRINGS -------------------- */
  const isOngoing = displayEvent?.status === "ONGOING";
  const displayName = user?.name || "Justice";

  // Date Range Formatting for the Event Card
  const startDate = displayEvent ? new Date(displayEvent.startDate) : null;
  const endDate = displayEvent ? new Date(displayEvent.endDate) : null;
  const isMultiDay = startDate && endDate && startDate.toDateString() !== endDate.toDateString();

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-slate-800 p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-12 animate-in fade-in duration-700">
        
        {/* HEADER */}
        <div className="space-y-1 border-b border-slate-200 pb-6">
          <h1 className="text-4xl font-serif text-[#355E3B]">
            Welcome, <span className="capitalize">Judge {displayName}</span>
          </h1>
          <p className="text-slate-500 text-sm tracking-wide font-medium">
            High Court Judicial Portal
          </p>
        </div>

        {/* STATS ROW */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link to="/judge/notices">
            <StatCard
              title="Notices"
              value={notices.length}
              subtext={`${notices.filter((n) => n.isUrgent).length} urgent updates`}
              loading={noticesLoading}
            />
          </Link>

          <Link to="/judge/messages">
            <StatCard
              title="Messages"
              value={chatMessages.length}
              subtext={`${unreadCount} unread transmissions`}
              loading={chatLoading}
            />
          </Link>

          <Link to="/judge/events">
            <StatCard
              title="Program"
              value="View"
              subtext="Full Calendar of Events"
              loading={eventsLoading}
            />
          </Link>

          <Link to="/judge/events">
            <StatCard
              title="Events Count"
              value={events.length}
              subtext="Total scheduled assignments"
              loading={eventsLoading}
            />
          </Link>
        </div>

        {/* CONTENT GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* MAIN EVENT BOX */}
          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-sm p-8 shadow-sm">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                {isOngoing ? (
                   <Activity className="text-red-600 animate-pulse" size={22} />
                ) : (
                  <Calendar className="text-[#EFBF04]" size={22} />
                )}
                <h2 className="text-[#355E3B] font-serif text-2xl">
                  {isOngoing ? "Ongoing Event" : "Current Assignment"}
                </h2>
              </div>
              
              {isOngoing && (
                <span className="flex items-center gap-2 text-red-600 text-[10px] font-bold uppercase tracking-widest bg-red-50 px-3 py-1 border border-red-100">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                  </span>
                  Active Now
                </span>
              )}
            </div>

            {displayEvent && startDate && endDate ? (
              <div className="flex flex-col md:flex-row gap-8 items-start mb-8">
                
                {/* Date Square */}
                <div className={`${isOngoing ? 'bg-red-800' : 'bg-[#355E3B]'} p-4 text-center min-w-[140px] rounded-sm transition-colors duration-500`}>
                  <p className={`${isOngoing ? 'text-red-200' : 'text-[#EFBF04]'} text-[10px] uppercase font-bold tracking-tighter`}>
                    {startDate.toLocaleString("en-us", { month: "short" }).toUpperCase()}
                  </p>
                  <div className="flex items-center justify-center gap-1 text-white font-serif font-bold">
                    <span className="text-4xl">{startDate.getDate()}</span>
                    {isMultiDay && (
                      <>
                        <span className="text-xl text-slate-400">/</span>
                        <span className="text-3xl text-[#EFBF04]">{endDate.getDate()}</span>
                      </>
                    )}
                  </div>
                  <p className="text-slate-300 text-[10px]">
                    {startDate.getFullYear()}
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-[#355E3B] text-xl font-bold">
                        {displayEvent.title}
                    </h3>
                    {displayEvent.isMandatory && (
                        <span className="bg-red-50 text-red-700 text-[10px] px-2 py-0.5 font-bold uppercase border border-red-100">
                            Mandatory
                        </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-slate-600 font-medium">
                    <div className="space-y-2">
                        <p className="flex items-center gap-2">
                            <MapPin size={14} className="text-[#EFBF04]" />
                            {displayEvent.location}
                        </p>
                        <p className="flex items-center gap-2">
                            <Clock size={14} className="text-[#EFBF04]" />
                            <span className="text-[#355E3B] font-bold">Start:</span> {startDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                    </div>
                    <div className="space-y-2 border-l border-slate-100 pl-4">
                         <p className="flex items-center gap-2">
                            <Calendar size={14} className="text-[#EFBF04]" />
                            {isMultiDay ? "Multi-day Session" : "Single-day Session"}
                        </p>
                        <p className="flex items-center gap-2">
                            <Clock size={14} className="text-[#EFBF04]" />
                            <span className="text-[#355E3B] font-bold">End:</span> {endDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                    </div>
                  </div>

                  <p className="text-slate-500 text-sm max-w-md leading-relaxed italic border-t border-slate-50 pt-4">
                    {displayEvent.description || "Official judicial assignment details."}
                  </p>
                </div>
              </div>
            ) : (
              <div className="py-12 text-center border-2 border-dashed border-slate-100 rounded-sm">
                <p className="text-slate-400 italic">
                  {eventsLoading ? "Accessing judicial calendar..." : "No events scheduled at this time."}
                </p>
              </div>
            )}
          </div>

          {/* NOTICES BOX */}
          <div className="bg-white border border-slate-200 rounded-sm p-8 shadow-sm">
            <div className="flex items-center gap-3 mb-8">
              <FileText className="text-[#EFBF04]" size={20} />
              <h2 className="text-[#355E3B] font-serif text-xl">
                Recent Notices
              </h2>
            </div>

            <div className="space-y-6">
              {notices.length > 0 ? (
                notices.slice(0, 4).map((notice) => (
                  <div
                    key={notice._id}
                    className="group cursor-pointer border-b border-slate-100 pb-4 last:border-0"
                  >
                    <h4 className="text-slate-700 text-sm font-bold group-hover:text-[#355E3B] transition-colors line-clamp-1">
                      {notice.title}
                    </h4>
                    <div className="flex items-center gap-2 mt-1 text-[10px] font-bold">
                      <span className="text-slate-400">
                        {new Date(notice.createdAt).toLocaleDateString()}
                      </span>
                      <span className="text-[#EFBF04] uppercase">
                        {notice.type}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-slate-400 text-sm italic">
                  No recent notices available.
                </p>
              )}
            </div>
            
            <Link to="/judge/notices" className="mt-8 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-[#355E3B] hover:text-[#C5A059] transition-colors">
              All Notices <ArrowRight size={12} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JudgeDashboardPage;