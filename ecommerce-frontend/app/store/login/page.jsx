// app/store/login/page.jsx
"use client";
import { useState } from "react";
import axios from "@/utils/axiosInstance";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Loader, User, Lock } from "lucide-react";

export default function LoginPage() {
  const [formData, setFormData] = useState({ username: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "/store";
  const addProduct = searchParams.get("add");

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("http://localhost:8000/api/token/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const responseText = await response.text();
      const data = JSON.parse(responseText);

      if (data.access && data.refresh) {
        localStorage.setItem("access_token", data.access);
        localStorage.setItem("refresh_token", data.refresh);
      } else if (data.token) {
        localStorage.setItem("access_token", data.token);
      } else if (data.access_token) {
        localStorage.setItem("access_token", data.access_token);
        if (data.refresh_token)
          localStorage.setItem("refresh_token", data.refresh_token);
      } else {
        throw new Error("لم يتم العثور على توكنات في الاستجابة");
      }

      const token = localStorage.getItem("access_token");
      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      showToast("✅ تم تسجيل الدخول بنجاح");

      setTimeout(() => {
        if (addProduct) router.push(`/store?add=${addProduct}`);
        else router.push(redirect);
      }, 1000);
    } catch (error) {
      console.error("❌ خطأ في تسجيل الدخول:", error);
      setError(error.message || "فشل تسجيل الدخول. تحقق من البيانات.");
    } finally {
      setIsLoading(false);
    }
  };

  const showToast = (message) => alert(message);

  return (
    <div dir="rtl" className="min-h-screen bg-gray-50 flex flex-col">
      {/* 🌟 بانر احترافي */}
      <div className="relative w-full h-56 md:h-64 bg-blue-700 flex items-center justify-center overflow-hidden">
        <img
          src="/login-banner.jpg"
          alt="Login Banner"
          className="absolute inset-0 w-full h-full object-cover opacity-40"
        />
        <div className="relative z-10 text-center text-white">
          <img
            src="/logo.png"
            alt="Store Logo"
            className="w-20 h-20 mx-auto mb-3 rounded-full border-4 border-white shadow-lg"
          />
          <h1 className="text-3xl md:text-4xl font-bold drop-shadow-md">
            متجر الحمزة للخدمات الرقمية
          </h1>
          <p className="text-lg opacity-90 mt-2">
            تسجيل الدخول للوصول إلى خدماتك الرقمية بسهولة
          </p>
        </div>
      </div>

      {/* 🧩 نموذج تسجيل الدخول */}
      <div className="flex-grow flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8 -mt-20 relative z-20">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <User className="text-white" size={24} />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">
              تسجيل الدخول إلى حسابك
            </h2>
            <p className="text-gray-600 mt-2">
              أدخل بياناتك للوصول إلى لوحة التحكم
            </p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
              <div className="flex items-center gap-2">
                <span>⚠️</span>
                <span className="font-medium">{error}</span>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label
                htmlFor="username"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                اسم المستخدم
              </label>
              <div className="relative">
                <User
                  className="absolute left-3 top-3 text-gray-400"
                  size={20}
                />
                <input
                  id="username"
                  name="username"
                  type="text"
                  required
                  value={formData.username}
                  onChange={handleChange}
                  className="w-full px-4 py-3 pl-12 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="ادخل اسم المستخدم"
                  autoComplete="username"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                كلمة المرور
              </label>
              <div className="relative">
                <Lock
                  className="absolute left-3 top-3 text-gray-400"
                  size={20}
                />
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full px-4 py-3 pl-12 pr-12 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="ادخل كلمة المرور"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute left-3 top-3 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader className="animate-spin h-5 w-5" />
                  جاري تسجيل الدخول...
                </>
              ) : (
                "تسجيل الدخول"
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
