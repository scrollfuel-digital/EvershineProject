import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import { Menu } from "lucide-react";
import AdminSidebar from "./AdminSidebar";
import { AdminDashboardProvider } from "./products/AdminDashboardContext";

export default function AdminLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <AdminDashboardProvider>
      <div className="admin-root min-h-screen flex flex-col font-sans text-neutral-900">
        {/* Main Admin Area below fixed site Navbar */}
        <div className="pt-[116px] sm:pt-[124px] md:pt-[116px] lg:pt-[128px] flex flex-1 min-h-screen">
          {/* Left Persistent & Responsive Sidebar */}
          <AdminSidebar
            isMobileOpen={isSidebarOpen}
            onCloseMobile={() => setIsSidebarOpen(false)}
          />

          {/* Main Content Area */}
          <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 overflow-y-auto">
            <div className="lg:hidden mb-4">
              <button
                type="button"
                onClick={() => setIsSidebarOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#004060] text-[#FBBF24] text-sm font-semibold shadow-xs cursor-pointer"
              >
                <Menu className="w-4 h-4" />
                <span>Admin Menu</span>
              </button>
            </div>
            <Outlet />
          </main>
        </div>
      </div>
    </AdminDashboardProvider>
  );
}
