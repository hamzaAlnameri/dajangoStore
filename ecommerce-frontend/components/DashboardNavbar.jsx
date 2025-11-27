"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function DashboardNavbar() {
  const router = useRouter();
  const [search, setSearch] = useState("");

  const handleLogout = () => {
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    router.push("/login");
  };

  const handleSearch = (e) => {
    e.preventDefault();
    alert(`🔍 جاري البحث عن: ${search}`);
  };

  return (
    <header className="bg-white shadow-sm px-6 py-3 flex items-center justify-between border-b border-gray-200">
      {/* شعار المتجر */}
      <div className="flex items-center gap-2">
        <span className="text-2xl">🛍️</span>
        <h1 className="text-xl font-bold text-blue-600">لوحة المتجر</h1>
      </div>

      {/* مربع البحث */}
      <form
        onSubmit={handleSearch}
        className="flex items-center bg-gray-100 rounded-md px-3 py-1 w-1/3"
      >
        <input
          type="text"
          placeholder="ابحث في المنتجات أو الأصناف..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="bg-transparent flex-1 outline-none text-right"
        />
        <button
          type="submit"
          className="text-gray-600 hover:text-blue-600 transition"
        >
          🔍
        </button>
      </form>

      {/* معلومات المستخدم */}
      <div className="flex items-center gap-4">
        <span className="text-gray-700 font-medium">مرحبًا،المهندس حمزة</span>
        <button
          onClick={handleLogout}
          className="bg-red-500 text-white px-4 py-1 rounded-md hover:bg-red-600 transition"
        >
          تسجيل الخروج
        </button>
      </div>
    </header>
  );
}
