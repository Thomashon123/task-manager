"use client";

import { useState } from "react";
import Sidebar from "@/components/Sidebar";
import AIChatPanel from "@/components/AIChatPanel";

export default function AppShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isChatOpen, setIsChatOpen] = useState(false);

  return (
    <div className="flex h-screen bg-neutral-100 text-neutral-900">
      {/* Left sidebar */}
      <Sidebar />

      {/* Main + Right panel */}
      <div className="flex flex-1 overflow-hidden">
        {/* Main content */}
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>

        {/* Right AI Chat panel */}
        <AIChatPanel
          isOpen={isChatOpen}
          onToggle={() => setIsChatOpen((prev) => !prev)}
        />
      </div>
    </div>
  );
}