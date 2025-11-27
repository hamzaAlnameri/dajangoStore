"use client";
import ProtectedRoute from "@/utils/ProtectedRoute";
import { useState, useEffect } from "react";
import axios from "axios";
import axiosInstance from "@/utils/axiosInstance";

const API_URL = "http://127.0.0.1:8000/api/categories/";

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [editingCategory, setEditingCategory] = useState(null);
  const [message, setMessage] = useState(null); // 🔔 لعرض رسالة التنبيه
  const [messageType, setMessageType] = useState("info"); // success | error

  const fetchCategories = async () => {
    const res = await axiosInstance.get("categories/");
    console.log("📦 البيانات المستلمة:", res.data); 
    setCategories(res.data);
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleSave = async () => {
    try {
      if (editingCategory) {
       await axiosInstance.put(`categories/${editingCategory.id}/`, { name });
        setMessage("✅ تم تعديل الصنف بنجاح");
        setMessageType("success");
      } else {
        await axiosInstance.post("categories/", { name });
        setMessage("✅ تم إضافة الصنف بنجاح");
        setMessageType("success");
      }
      setName("");
      setEditingCategory(null);
      fetchCategories();
    } catch (err) {
      setMessage("❌ حدث خطأ أثناء الحفظ");
      setMessageType("error");
    } finally {
      setTimeout(() => setMessage(null), 4000);
    }
  };

  const handleEdit = (category) => {
    setEditingCategory(category);
    setName(category.name);
  };

  const handleDelete = async (id) => {
    if (!confirm("هل أنت متأكد من حذف هذا الصنف؟")) return;
    try {
      await axiosInstance.delete(`categories/${id}/`);
      fetchCategories();
      setMessage("🗑️ تم حذف الصنف بنجاح");
      setMessageType("success");
    } catch (err) {
      const serverMsg =
        err.response?.data?.error ||
        err.response?.data?.message ||
        "❌ لا يمكن حذف هذا الصنف لأنه مرتبط بمنتجات موجودة.";
      setMessage(serverMsg);
      setMessageType("error");
    } finally {
      setTimeout(() => setMessage(null), 5000);
    }
  };

  return (
    <ProtectedRoute>
    <div className="p-4 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-4 text-center">إدارة الأصناف</h1>

      {/* ✅ صندوق التنبيه */}
      {message && (
        <div
          className={`mb-4 p-3 rounded-lg text-white text-center ${
            messageType === "success"
              ? "bg-green-600"
              : messageType === "error"
              ? "bg-red-600"
              : "bg-blue-600"
          }`}
        >
          {message}
        </div>
      )}

      <div className="flex gap-2 mb-4">
        <input
          type="text"
          placeholder="اسم الصنف"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="border p-2 flex-grow rounded-lg"
        />
        <button
          onClick={handleSave}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          {editingCategory ? "تعديل" : "إضافة"}
        </button>
        {editingCategory && (
          <button
            onClick={() => {
              setEditingCategory(null);
              setName("");
            }}
            className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600"
          >
            إلغاء
          </button>
        )}
      </div>

      <ul className="space-y-2">
        {categories.map((category) => (
          <li
            key={category.id}
            className="flex justify-between items-center border p-3 rounded-lg hover:bg-gray-50"
          >
            <span>{category.name}</span>
            <div className="flex gap-2">
              <button
                onClick={() => handleEdit(category)}
                className="bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600"
              >
                تعديل
              </button>
              <button
                onClick={() => handleDelete(category.id)}
                className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
              >
                حذف
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
    </ProtectedRoute>
  );
}
