"use client";
import { useState } from "react";
import axios from "@/utils/axiosInstance";
import { useRouter } from "next/navigation";


export default function StoreRegisterPage() {
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post("register/", form);
      alert("✅ تم إنشاء الحساب بنجاح");
      router.push("/store/login");
    } catch (err) {
      alert("حدث خطأ أثناء التسجيل");
    }
  };

  return (
    <div dir="rtl" className="flex justify-center items-center h-screen bg-gray-100">
      <form onSubmit={handleSubmit} className="bg-white shadow-md rounded-2xl p-8 w-96">
        <h2 className="text-2xl font-bold mb-4 text-blue-600 text-center">تسجيل حساب جديد</h2>
        <input
          type="text"
          placeholder="اسم المستخدم"
          className="w-full p-2 border rounded mb-3"
          value={form.username}
          onChange={(e) => setForm({ ...form, username: e.target.value })}
        />
        <input
          type="email"
          placeholder="البريد الإلكتروني"
          className="w-full p-2 border rounded mb-3"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
        <input
          type="password"
          placeholder="كلمة المرور"
          className="w-full p-2 border rounded mb-3"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />
        <button type="submit" className="w-full bg-green-600 text-white hover:bg-green-700">
          إنشاء حساب
        </button>
        <p className="text-center text-sm mt-4">
          لديك حساب بالفعل؟{" "}
          <a href="/store/login" className="text-blue-500 underline">
            تسجيل الدخول
          </a>
        </p>
      </form>
    </div>
  );
}
