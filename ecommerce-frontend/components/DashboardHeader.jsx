"use client";

export default function DashboardHeader() {
  return (
    <header className="bg-white shadow flex justify-between items-center px-6 py-3">
      <h1 className="text-xl font-semibold text-gray-800">🧭 لوحة التحكم</h1>

      <div className="flex items-center gap-4">
        <span className="text-gray-700 font-medium">👋 أهلاً بك</span>
        <button className="bg-red-500 text-white px-3 py-1 rounded-md hover:bg-red-600 transition">
          تسجيل خروج
        </button>
      </div>
    </header>
  );
}
