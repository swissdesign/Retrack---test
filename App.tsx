import React, { useState } from 'react';
import { HashRouter, Routes, Route, useLocation } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Services from './pages/Services';
import Guides from './pages/Guides';
import Bookings from './pages/Bookings';
import Payouts from './pages/Payouts';
import Redirect from './pages/Redirect';
import Integrations from './pages/Integrations';
import { Menu } from 'lucide-react';

const MainLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  return (
    <div className="flex min-h-screen bg-[#0B1C2E]">
      <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
      
      <div className="flex-1 flex flex-col min-w-0 relative">
        {/* Mobile Header */}
        <div className="lg:hidden h-16 bg-[#0B1C2E] border-b border-[#1e3a5f] flex items-center px-4 sticky top-0 z-10 justify-between">
          <div className="flex items-center">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="text-slate-400 hover:text-white mr-4"
            >
              <Menu size={24} />
            </button>
            <span className="font-bold text-white tracking-tight">RETRACK</span>
          </div>
          <div className="w-8 h-8 rounded-full bg-[#1e3a5f] flex items-center justify-center text-[#00AEEF] font-bold text-xs">M</div>
        </div>

        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

const AppContent: React.FC = () => {
  const location = useLocation();
  const isRedirectRoute = location.pathname.startsWith('/r/');

  if (isRedirectRoute) {
    return (
      <Routes>
         <Route path="/r/:slug" element={<Redirect />} />
      </Routes>
    );
  }

  return (
    <MainLayout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/integrations" element={<Integrations />} />
        <Route path="/services" element={<Services />} />
        <Route path="/guides" element={<Guides />} />
        <Route path="/bookings" element={<Bookings />} />
        <Route path="/payouts" element={<Payouts />} />
      </Routes>
    </MainLayout>
  );
}

const App: React.FC = () => {
  return (
    <HashRouter>
      <AppContent />
    </HashRouter>
  );
};

export default App;