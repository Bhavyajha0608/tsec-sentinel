import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { ChatBotFAQ } from '../common/ChatBotFAQ';

export function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1);
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-slate-800 flex flex-col lg:flex-row transition-colors">
      {/* Dark Navy Sidebar */}
      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      
      {/* Content Column */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0 bg-[#FAF8F5]">
        {/* Dark Navy Top Header */}
        <Header setMobileOpen={setMobileOpen} onRefresh={handleRefresh} />
        
        {/* Warm Neutral Cream Main Content Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto bg-[#FAF8F5]" key={refreshKey}>
          <Outlet context={{ onRefresh: handleRefresh }} />
        </main>
      </div>

      <ChatBotFAQ />
    </div>
  );
}
