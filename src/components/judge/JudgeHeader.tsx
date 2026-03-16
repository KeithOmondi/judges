import { useState, useRef, useEffect, useMemo } from "react";
import { Bell, BellOff, ShieldCheck, ChevronDown, Loader2, LogOut, User as UserIcon, MessageSquare } from "lucide-react";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { subscribeUserToPush } from "../../store/slices/pushSlice";
import { logoutUser } from "../../store/slices/adminAuthSlice";
import { fetchUserGroups } from "../../store/slices/userChatSlice"; // Added this import
import JudgeMessagePage from "../../pages/judge/JudgeMessage";

const JudgeHeader = () => {
  const dispatch = useAppDispatch();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  
  // 1. Redux State Selectors
  const { user } = useAppSelector((state) => state.auth);
  const { permission, loading: pushLoading } = useAppSelector((state) => state.push);
  const { groups } = useAppSelector((state) => state.userChat);

  // 2. Local UI State
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isMsgPanelOpen, setIsMsgPanelOpen] = useState(false);

  /* ================= REFRESH LOGIC ================= */
  // This ensures the badge updates even when the message panel is closed
  useEffect(() => {
    // Initial fetch to show count immediately on mount
    dispatch(fetchUserGroups());

    // Poll every 10 seconds for unread updates in the background
    const interval = setInterval(() => {
      dispatch(fetchUserGroups());
    }, 10000); 

    return () => clearInterval(interval);
  }, [dispatch]);

  // 3. Logic: Calculate Total Unread Briefings
  const totalUnreadBriefings = useMemo(() => {
    return groups.reduce((acc, group) => acc + (group.unreadCount || 0), 0);
  }, [groups]);

  // 4. Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (dropdownRef.current && !dropdownRef.current.contains(target)) setIsNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(target)) setIsProfileOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleBellClick = () => {
    if (permission !== "granted") {
      dispatch(subscribeUserToPush());
    } else {
      setIsNotifOpen(!isNotifOpen);
      setIsProfileOpen(false); 
    }
  };

  const handleLogout = () => {
    dispatch(logoutUser());
  };

  const getInitials = (name: string = "Anonymous") => {
    return name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
  };

  return (
    <>
      <header className="sticky top-0 z-[100] w-full flex items-center justify-between px-4 lg:px-8 py-3 lg:py-4 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm transition-all isolate">
        
        {/* --- LOGO SECTION --- */}
        <div className="flex items-center gap-3 lg:gap-4">
          <div className="p-2 lg:p-3 bg-white rounded-xl shadow-sm border-l-4 border-[#355E3B] flex flex-col justify-center">
            <h1 className="text-[#355E3B] font-serif text-sm lg:text-base font-black leading-none uppercase tracking-tighter">
              information portal
            </h1>
            <div className="flex items-center gap-1.5 mt-1">
              <div className="h-[1px] w-3 bg-[#C5A059]" />
              <p className="text-[#C5A059] text-[8px] lg:text-[9px] font-black uppercase tracking-[0.2em] leading-none">
                High Court of Kenya
              </p>
            </div>
          </div>
          <div className="border-l border-slate-200 pl-3 lg:pl-4 hidden xs:block">
            <h1 className="text-[#355E3B] font-serif text-base lg:text-xl font-bold leading-tight tracking-tight">
              ORHC
            </h1>
            <p className="hidden md:block text-[#C5A059] text-[9px] font-black uppercase tracking-[0.25em] mt-0.5">
              Office of the Registrar • Registry
            </p>
          </div>
        </div>

        {/* --- ACTIONS & AUTH SECTION --- */}
        <div className="flex items-center gap-2 lg:gap-6">
          
          {/* MESSAGE ICON - Triggers Judicial Briefings */}
          <div className="relative">
            <div 
              onClick={() => {
                setIsMsgPanelOpen(true);
                setIsNotifOpen(false);
                setIsProfileOpen(false);
              }} 
              className="p-2.5 rounded-full hover:bg-[#355E3B]/5 transition-all cursor-pointer group relative"
            >
              <MessageSquare className="text-[#355E3B] w-5 h-5 transition-transform group-hover:scale-110" />
              {totalUnreadBriefings > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-[#C5A059] text-white text-[10px] font-black rounded-full border-2 border-white flex items-center justify-center animate-in zoom-in duration-300 shadow-sm">
                  {totalUnreadBriefings > 99 ? "99+" : totalUnreadBriefings}
                </span>
              )}
            </div>
          </div>

          {/* NOTIFICATION CENTER (Push Notifications) */}
          <div className="relative" ref={dropdownRef}>
            <div onClick={handleBellClick} className="relative cursor-pointer group">
              <div className={`p-2.5 rounded-full transition-all ${
                permission === "granted" ? "hover:bg-[#355E3B]/5" : "bg-red-50 hover:bg-red-100"
              }`}>
                {pushLoading ? (
                  <Loader2 className="text-[#355E3B] w-5 h-5 animate-spin" />
                ) : permission === "granted" ? (
                  <Bell className="text-[#355E3B] w-5 h-5 transition-transform group-hover:rotate-12" />
                ) : (
                  <BellOff className="text-red-400 w-5 h-5" />
                )}
              </div>
            </div>

            {isNotifOpen && (
              <div className="absolute right-0 mt-3 w-80 bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200 origin-top-right">
                <div className="bg-[#355E3B] px-4 py-3 flex justify-between items-center">
                  <span className="text-white text-[10px] font-black uppercase tracking-widest">System Alerts</span>
                  <span className="text-white/60 text-[8px] font-bold">Push Notifications</span>
                </div>
                <div className="max-h-80 overflow-y-auto p-12 text-center">
                  <Bell className="mx-auto text-slate-200 mb-2" size={24} />
                  <p className="text-slate-400 text-[9px] font-black uppercase tracking-widest">
                    No active system alerts
                  </p>
                </div>
              </div>
            )}
          </div>
          
          {/* PROFILE CAPSULE */}
          <div className="relative" ref={profileRef}>
            <div 
              onClick={() => { setIsProfileOpen(!isProfileOpen); setIsNotifOpen(false); }}
              className="flex items-center gap-2 lg:gap-3 bg-slate-50 pl-1 pr-2 lg:pr-4 py-1 rounded-full border border-slate-200 hover:border-[#355E3B]/30 hover:bg-white transition-all cursor-pointer shadow-sm group"
            >
              <div className="bg-[#355E3B] w-8 h-8 lg:w-9 lg:h-9 rounded-full flex items-center justify-center font-black text-[#C5A059] text-xs lg:text-sm border-2 border-white shadow-sm shrink-0">
                {getInitials(user?.name)}
              </div>
              
              <div className="hidden sm:block text-left">
                <p className="text-[#355E3B] text-[11px] lg:text-sm font-bold leading-none">Justice {user?.name || "..."}</p>
                <p className="text-[#C5A059] text-[7px] lg:text-[8px] font-black uppercase tracking-widest mt-1 flex items-center gap-1">
                  <ShieldCheck size={9} strokeWidth={3} /> {user?.role || "Judiciary"}
                </p>
              </div>
              <ChevronDown size={14} className={`text-slate-400 transition-transform ${isProfileOpen ? 'rotate-180' : ''}`} />
            </div>

            {isProfileOpen && (
              <div className="absolute right-0 mt-3 w-48 bg-white border border-slate-200 rounded-xl shadow-2xl p-1 animate-in slide-in-from-top-2 duration-200 origin-top-right">
                <button className="w-full flex items-center gap-3 px-3 py-2 text-[11px] font-bold text-slate-600 hover:bg-slate-50 rounded-lg transition-colors">
                  <UserIcon size={14} /> My Profile
                </button>
                <div className="h-px bg-slate-100 my-1" />
                <button 
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-3 py-2 text-[11px] font-bold text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <LogOut size={14} /> Log Out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* RENDER THE SLIDE-OUT PANEL */}
      <JudgeMessagePage
        isOpen={isMsgPanelOpen} 
        onClose={() => setIsMsgPanelOpen(false)} 
      />
    </>
  );
};

export default JudgeHeader;