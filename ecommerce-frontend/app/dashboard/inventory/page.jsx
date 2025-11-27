"use client";
import { useEffect, useState } from "react";
import axiosInstance from "@/utils/axiosInstance";
import ProtectedRoute from "@/utils/ProtectedRoute";

export default function InventoryPage() {
  const [inventory, setInventory] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInventory = async () => {
      try {
        const res = await axiosInstance.get("inventory/");
        console.log("📦 بيانات المخزون:", res.data);
        setInventory(res.data);
      } catch (error) {
        console.error("❌ خطأ في جلب بيانات المخزون:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchInventory();
  }, []);

  if (loading) return <div className="p-6 text-gray-600">جاري التحميل...</div>;

  if (!inventory)
    return (
      <div className="p-6 text-red-500">
        ⚠️ لم يتم العثور على بيانات المخزون.
      </div>
    );

  return (
    <ProtectedRoute>
      <div dir="rtl" className="p-6">
        <h1 className="text-2xl font-bold text-blue-700 mb-4">📦 إدارة المخزون</h1>

        <div className="bg-white p-4 rounded-lg shadow mb-4">
          <h2 className="text-lg font-semibold mb-2">إحصائيات عامة</h2>
          <p>عدد المنتجات: {inventory.total_products}</p>
          <p>إجمالي الكمية المتوفرة: {inventory.total_stock}</p>
          <p>إجمالي قيمة المخزون: {inventory.total_value.toLocaleString()} ريال</p>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <h2 className="text-lg font-semibold mb-2">تفاصيل المنتجات</h2>
          <table className="min-w-full text-sm text-right border">
            <thead className="bg-blue-100">
              <tr>
                <th className="p-2 border">#</th>
                <th className="p-2 border">اسم المنتج</th>
                <th className="p-2 border">الكمية</th>
                <th className="p-2 border">السعر</th>
                <th className="p-2 border">القيمة الإجمالية</th>
              </tr>
            </thead>
            <tbody>
              {inventory.products.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="p-2 border">{p.id}</td>
                  <td className="p-2 border">{p.name}</td>
                  <td className="p-2 border">{p.stock}</td>
                  <td className="p-2 border">{p.price}</td>
                  <td className="p-2 border">{(p.stock * p.price).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </ProtectedRoute>
  );
}
