"use client";
import { useState } from "react";
import DashboardSidebar from "@/components/DashboardSidebar";
import DashboardNavbar from "@/components/DashboardNavbar";

export default function DashboardLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      {/* زر التحكم في القائمة */}
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="absolute top-4 right-4 z-50 bg-blue-600 text-white px-3 py-2 rounded-md shadow-md hover:bg-blue-700 transition"
      >
        {sidebarOpen ? "⟨  ☰" : "☰"}
      </button>

      {/* القائمة الجانبية */}
      <div
        className={`transition-all duration-300 ${
          sidebarOpen ? "w-64" : "w-0"
        } overflow-hidden`}
      >
        <DashboardSidebar />
      </div>

      {/* المحتوى الرئيسي */}
      <div className="flex flex-col flex-1">
        {/* الشريط العلوي */}
        <DashboardNavbar />

        {/* محتوى الصفحة */}
        <main className="flex-1 p-6 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
