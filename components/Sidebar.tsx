import React from 'react';
import { LayoutDashboard, Ticket, Users, Wallet, MountainSnow, X, Settings2 } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (v: boolean) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, setIsOpen }) => {
  const location = useLocation();
  
  const navItems = [
    { name: 'Dashboard', path: '/', icon: <LayoutDashboard size={20} /> },
    { name: 'Integrations', path: '/integrations', icon: <Settings2 size={20} /> },
    { name: 'Bookings', path: '/bookings', icon: <Ticket size={20} /> },
    { name: 'Guides', path: '/guides', icon: <Users size={20} /> },
    { name: 'Services', path: '/services', icon: <MountainSnow size={20} /> },
    { name: 'Payouts', path: '/payouts', icon: <Wallet size={20} /> },
  ];

  const isActive = (path: string) => {
    if (path === '/' && location.pathname !== '/') return false;
    return location.pathname.startsWith(path);
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-20 bg-black/70 lg:hidden backdrop-blur-sm"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`
        fixed top-0 left-0 z-30 h-full w-64 bg-[#0B1C2E] border-r border-[#1e3a5f] transition-transform duration-200 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:static flex flex-col
      `}>
        {/* Logo Area */}
        <div className="h-20 flex items-center justify-between px-6 border-b border-[#1e3a5f]">
          <div className="flex items-center gap-3">
            <div className="relative w-10 h-10 group" title="Retrack Professional">
              {/* RT Connected Monogram Logo - Geometric */}
              <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
                 <path d="M8 8H20C24.4 8 28 11.6 28 16V16C28 20.4 24.4 24 20 24H12V32" stroke="#FF4500" strokeWidth="4" strokeLinecap="square"/>
                 <path d="M20 24L28 32" stroke="#FF4500" strokeWidth="4" strokeLinecap="square"/>
                 <path d="M6 32H18" stroke="#00AEEF" strokeWidth="4" strokeLinecap="square" className="opacity-0 group-hover:opacity-100 transition-opacity duration-300"/>
              </svg>
            </div>
            <span className="font-extrabold text-white text-xl tracking-tight">RETRACK</span>
          </div>
          <button 
            onClick={() => setIsOpen(false)}
            className="lg:hidden text-slate-400 hover:text-white"
          >
            <X size={24} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="p-4 space-y-1 flex-1">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setIsOpen(false)}
              className={`
                flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-bold tracking-wide transition-all
                ${isActive(item.path) 
                  ? 'bg-[#152a3d] text-[#FF4500] border-l-4 border-[#FF4500]' 
                  : 'text-slate-400 hover:bg-[#152a3d] hover:text-white border-l-4 border-transparent'}
              `}
            >
              {item.icon}
              {item.name}
            </Link>
          ))}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-[#1e3a5f] bg-[#0d2136]">
           <div className="flex items-center gap-3 px-2 py-2">
              <div className="w-8 h-8 rounded bg-[#1e3a5f] flex items-center justify-center font-bold text-[#FF4500] text-xs border border-[#1e3a5f]">
                SA
              </div>
              <div className="overflow-hidden">
                <p className="font-bold text-slate-200 text-xs truncate">Schneesportschule<br/>Andermatt</p>
                <p className="text-[10px] text-[#00AEEF] uppercase font-bold tracking-wider mt-0.5">Professional Plan</p>
              </div>
           </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;