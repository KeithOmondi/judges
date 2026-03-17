import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import {
  LayoutDashboard,
  BookOpen,
  Users,
  BellRing,
  Calendar,
  Menu,
  X,
  ShieldCheck,
  LogOut,
  Image as ImageIcon,
  type LucideIcon,
} from "lucide-react";
// Import your logout thunk here - assuming same structure as Admin
import { logoutUser } from "../../store/slices/adminAuthSlice"; 
import type { AppDispatch } from "../../store/store";

interface NavItemProps {
  icon: LucideIcon;
  label: string;
  to: string;
  onClick?: () => void;
}

const NavItem = ({ icon: Icon, label, to, onClick }: NavItemProps) => {
  const location = useLocation();
  const active = location.pathname === to;

  return (
    <Link
      to={to}
      onClick={onClick}
      className={`flex items-center gap-3 px-6 py-3 cursor-pointer transition-all duration-200 ${
        active
          ? "bg-[#355E3B]/10 border-r-4 border-[#C5A059] text-[#355E3B]"
          : "text-slate-500 hover:bg-slate-50 hover:text-[#355E3B] group"
      }`}
    >
      <Icon
        size={18}
        className={active ? "text-[#C5A059]" : "text-slate-400 group-hover:text-[#355E3B]"}
      />
      <span className={`text-sm font-bold ${active ? "text-[#355E3B]" : ""}`}>
        {label}
      </span>
    </Link>
  );
};

const JudgeSidebar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const toggleSidebar = () => setIsOpen(!isOpen);

  const handleLogout = async () => {
    // Replace with your actual judge logout logic if different from admin
    await dispatch(logoutUser());
    setIsOpen(false);
    navigate("/login"); 
  };

  return (
    <>
      {/* 📱 MOBILE TOP BAR */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-2">
          <div className="bg-[#355E3B] p-1.5 rounded-md">
            <ShieldCheck size={18} className="text-[#C5A059]" />
          </div>
          <span className="text-[#355E3B] font-serif uppercase font-bold text-[10px] leading-tight tracking-tight max-w-[150px]">
            Office of the Registrar High Court
          </span>
        </div>
        <button 
          onClick={toggleSidebar}
          className="p-2 text-[#355E3B] hover:bg-slate-100 rounded-lg transition-colors"
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* 🌑 MOBILE OVERLAY */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/40 z-[55] lg:hidden backdrop-blur-sm transition-opacity"
          onClick={toggleSidebar}
        />
      )}

      {/* 🏛️ MAIN SIDEBAR ASIDE */}
      <aside className={`
        fixed lg:sticky top-0 lg:top-[73px] left-0 z-[60]
        w-72 lg:w-64 bg-white h-full lg:h-[calc(100vh-73px)]
        border-r border-slate-200 flex flex-col
        transition-transform duration-300 ease-in-out
        ${isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
      `}>
        
        {/* SCROLLABLE NAVIGATION AREA */}
        <div className="flex-1 overflow-y-auto pt-5 lg:pt-8">
          {/* Mobile Logo Header */}
          <div className="lg:hidden px-6 mb-8 flex justify-between items-center">
            <img src="/JOB_LOGO.jpg" alt="Logo" className="h-25 w-screen object-cover" />
          </div>

          <div className="mb-10">
            <NavItem icon={LayoutDashboard} label="Dashboard" to="/judge/dashboard" onClick={() => setIsOpen(false)} />
            <NavItem icon={BookOpen} label="Conference Information" to="/judge/information" onClick={() => setIsOpen(false)} />
            <NavItem icon={Users} label="Conference Documents" to="/judge/documents" onClick={() => setIsOpen(false)} />
          </div>

          <div className="mb-10">
            <p className="px-6 text-[10px] uppercase tracking-[0.2em] text-[#C5A059] mb-4 font-black">
              Communications
            </p>
            <NavItem icon={BellRing} label="Notice Board" to="/judge/notices" onClick={() => setIsOpen(false)} />
            <NavItem icon={Calendar} label="Events" to="/judge/events" onClick={() => setIsOpen(false)} />
            <NavItem icon={ImageIcon} label="Gallery" to="/judge/gallery" onClick={() => setIsOpen(false)} />
          </div>
        </div>

        {/* FIXED FOOTER AREA (Always visible at bottom) */}
        <div className="p-4 border-t border-slate-100 bg-white">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-6 py-3.5 mb-4 text-rose-600 hover:bg-rose-50 rounded-xl text-xs font-bold uppercase tracking-wider transition-all group active:scale-95"
          >
            <LogOut size={18} className="group-hover:translate-x-1 transition-transform" />
            Sign Out
          </button>

          <div className="bg-[#355E3B]/5 p-4 rounded-xl border border-[#355E3B]/10">
            <p className="text-[9px] text-[#355E3B] font-bold leading-tight flex items-center gap-2">
              <ShieldCheck size={12} className="text-[#C5A059] shrink-0"/>
              <div>
                SECURE ACCESS: <br />
                <span className="opacity-70 uppercase">Registrar High Court</span>
              </div>
            </p>
          </div>
        </div>
      </aside>
    </>
  );
};

export default JudgeSidebar;