import React, { useState } from 'react';
import { Sidebar } from '../components/Sidebar';
import { TopNav } from '../components/TopNav';
import { ChatWindow } from '../components/ChatWindow';
import { ChatInput } from '../components/ChatInput';

export const Chat = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = () => setSidebarOpen((prev) => !prev);
  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#0b0f19] text-slate-100">
      {/* Collapsible Left Sidebar */}
      <Sidebar isOpen={sidebarOpen} closeSidebar={closeSidebar} />

      {/* Main Chat Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full relative">
        <TopNav toggleSidebar={toggleSidebar} />
        <ChatWindow />
        <ChatInput />
      </div>
    </div>
  );
};
