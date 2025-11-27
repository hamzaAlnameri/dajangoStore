"use client";
import { useState } from "react";

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
  });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const res = await fetch("http://127.0.0.1:8000/api/register/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (res.ok) {
        setMessage("✅ تم إنشاء الحساب بنجاح!");
        localStorage.setItem("access", data.access);
        localStorage.setItem("refresh", data.refresh);
      } else {
        setMessage("❌ حدث خطأ: " + (data.error || "تحقق من البيانات"));
      }
    } catch (err) {
      setMessage("❌ فشل الاتصال بالخادم");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <form
        onSubmit={handleSubmit}
        className="bg-white shadow-lg rounded-2xl p-8 w-96"
      >
        <h2 className="text-2xl font-bold text-center mb-6">تسجيل حساب جديد</h2>

        <input
          name="username"
          type="text"
          placeholder="اسم المستخدم"
          value={formData.username}
          onChange={handleChange}
          className="border w-full p-2 rounded mb-4"
          required
        />
        <input
          name="email"
          type="email"
          placeholder="البريد الإلكتروني"
          value={formData.email}
          onChange={handleChange}
          className="border w-full p-2 rounded mb-4"
          required
        />
        <input
          name="password"
          type="password"
          placeholder="كلمة المرور"
          value={formData.password}
          onChange={handleChange}
          className="border w-full p-2 rounded mb-4"
          required
        />

        <button
          type="submit"
          disabled={loading}
          className="bg-blue-600 text-white w-full p-2 rounded hover:bg-blue-700"
        >
          {loading ? "جاري التسجيل..." : "تسجيل"}
        </button>

        {message && (
          <p className="text-center mt-4 text-sm font-semibold">
            {message}
          </p>
        )}
      </form>
    </div>
  );
}
