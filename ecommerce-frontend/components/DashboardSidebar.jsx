"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const menuItems = [
  { name: "الرئيسية", path: "/dashboard" },
  { name: "المنتجات", path: "/dashboard/products" },
  { name: "الأصناف", path: "/dashboard/categories"},
  { name: "المستخدمين", path: "/dashboard/users" },
  { name: "الطلبات", path: "/dashboard/orders" },
  { name: "المخزون", path: "/dashboard/inventory" },
  { name: "حول المتجر", path: "/dashboard/about" },
  { name: "تواصل معنا", path: "/dashboard/contact" },
];

export default function DashboardSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-white shadow-md p-4 hidden md:block border-l border-gray-200 text-right">
      <h2 className="text-2xl font-bold mb-6 text-blue-600 text-center">
        🛍️ لوحة المتجر
      </h2>
      

      <nav className="space-y-2">
        {menuItems.map((item) => (
          <Link
            key={item.path}
            href={item.path}
            className={`block px-4 py-2 rounded-md hover:bg-blue-100 transition ${
              pathname === item.path
                ? "bg-blue-500 text-white"
                : "text-gray-700"
            } text-right`}
          >
            {item.name}
          </Link>
        ))}
      </nav>

      <div className="text-center mt-10 text-gray-400 text-sm">
        <p>© 2025 متجر إلكتروني</p>
      </div>
    </aside>
  );
}
