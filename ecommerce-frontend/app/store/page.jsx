"use client";
import { useEffect, useState } from "react";
import axios from "@/utils/axiosInstance";
import { useRouter, useSearchParams } from "next/navigation";
import { ShoppingCart, Search, Loader, LogOut } from "lucide-react";

const API_URL = "products/";
const CATEGORY_URL = "categories/";
const CART_URL = "cart/";

export default function StorePage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [cartCount, setCartCount] = useState(0);
  const [toastMessage, setToastMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();

  // إعدادات البانر
  const bannerImage = "/store-banner.png"; // ضع هنا مسار الصورة
  const bannerTitle = "مرحباً بكم في متجر الخدمات الرقمية";
  const bannerSubtitle = "جميع خدماتك التقنية في مكان واحد";

  const checkAuthFromStorage = () => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("access_token");
      return !!token;
    }
    return false;
  };

  const fetchAllData = async () => {
    try {
      setIsLoading(true);
      const hasToken = checkAuthFromStorage();
      setIsAuthenticated(hasToken);

      const [productsResponse, categoriesResponse] = await Promise.all([
        axios.get(API_URL).catch(() => ({ data: [] })),
        axios.get(CATEGORY_URL).catch(() => ({ data: [] })),
      ]);

      setProducts(productsResponse.data || []);
      setCategories(categoriesResponse.data || []);

      if (hasToken) await fetchCart();
      else setCartCount(0);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchCart = async () => {
    try {
      const response = await axios.get(CART_URL);
      setCartCount(response.data.items?.length || 0);
    } catch (error) {
      setCartCount(0);
      if (error.response?.status === 401) {
        setIsAuthenticated(false);
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
      }
    }
  };

  const showToast = (message) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(""), 3000);
  };

  const handleAddToCart = async (productId) => {
    const hasToken = checkAuthFromStorage();

    if (!hasToken) {
      showToast("❌ يرجى تسجيل الدخول أولاً");
      setTimeout(() => router.push(`/store/login?redirect=/store&add=${productId}`), 1000);
      return;
    }

    try {
      await axios.post("cart/", { product_id: productId, quantity: 1 });
      await fetchCart();
      showToast("✅ تم إضافة المنتج إلى السلة");
    } catch {
      showToast("❌ حدث خطأ أثناء إضافة المنتج");
    }
  };

  const handleCartClick = () => {
    const hasToken = checkAuthFromStorage();
    if (!hasToken) {
      showToast("❌ يرجى تسجيل الدخول أولاً");
      setTimeout(() => router.push("/store/login?redirect=/store/cart"), 1000);
      return;
    }
    router.push("/store/cart");
  };

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    setIsAuthenticated(false);
    setCartCount(0);
    showToast("✅ تم تسجيل الخروج بنجاح");
    router.push("/store");
  };

  useEffect(() => {
    const addProductId = searchParams.get("add");
    if (addProductId && isAuthenticated) {
      const productId = parseInt(addProductId);
      if (!isNaN(productId)) {
        handleAddToCart(productId);
        const url = new URL(window.location);
        url.searchParams.delete("add");
        window.history.replaceState({}, "", url);
      }
    }
  }, [searchParams, isAuthenticated]);

  const filteredProducts = products.filter((product) => {
    const matchCategory = selectedCategory === "all" || product.category?.id === parseInt(selectedCategory);
    const matchSearch = product.name?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchCategory && matchSearch;
  });

  if (isLoading) {
    return (
      <div dir="rtl" className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader className="animate-spin h-12 w-12 text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600 text-lg">جاري تحميل المتجر...</p>
        </div>
      </div>
    );
  }

  return (
    <div dir="rtl" className="min-h-screen bg-gray-50 relative">
      {/* الهيدر */}
      <header className="bg-white shadow sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex items-center justify-between p-4">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => router.push("/store")}>
            <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold">
              د
            </div>
            <h1 className="text-xl font-bold text-blue-600">الخدمات الرقمية</h1>
          </div>

          <div className="flex items-center gap-4">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-gray-700 focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">كل التصنيفات</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>

            <div className="relative">
              <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="ابحث عن منتج..."
                className="border border-gray-300 rounded-lg pl-10 pr-3 py-2 w-64 focus:ring-2 focus:ring-blue-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <button
                onClick={handleLogout}
                className="flex items-center gap-1 text-red-600 hover:text-red-700 text-sm"
              >
                <LogOut size={16} />
                تسجيل الخروج
              </button>
            ) : (
              <button
                onClick={() => router.push("/store/login")}
                className="text-blue-600 hover:text-blue-700 text-sm font-medium"
              >
                تسجيل الدخول
              </button>
            )}

            <div className="relative cursor-pointer transition-transform hover:scale-110" onClick={handleCartClick}>
              <ShoppingCart className="text-blue-600" size={28} />
              {cartCount > 0 && (
                <span className="absolute -top-2 -left-2 bg-red-600 text-white rounded-full text-xs w-5 h-5 flex items-center justify-center font-bold">
                  {cartCount}
                </span>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* ✅ بانر المتجر */}
      <section
        className="relative w-full h-64 md:h-80 flex flex-col items-center justify-center text-center text-white"
        style={{
          backgroundImage: `url(${bannerImage})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 bg-black/50"></div>
        <div className="relative z-10">
          <h2 className="text-3xl md:text-4xl font-bold mb-2">{bannerTitle}</h2>
          <p className="text-lg md:text-xl text-gray-200">{bannerSubtitle}</p>
        </div>
      </section>

      {/* المحتوى الرئيسي */}
      <main className="max-w-7xl mx-auto p-6">
        <div className="mb-6 flex gap-4 text-sm text-gray-600">
          <span>المنتجات: {filteredProducts.length}</span>
          <span>التصنيفات: {categories.length}</span>
          <span>السلة: {cartCount}</span>
          <span>الحالة: {isAuthenticated ? "مسجل الدخول" : "زائر"}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredProducts.map((product) => (
            <div key={product.id} className="bg-white rounded-xl shadow hover:shadow-lg transition p-4 flex flex-col">
              <img
                src={product.image || "/placeholder.png"}
                alt={product.name}
                className="rounded-lg w-full h-48 object-cover mb-3 bg-gray-100"
                onError={(e) => {
                  e.target.src =
                    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='200' viewBox='0 0 300 200'%3E%3Crect width='300' height='200' fill='%23f3f4f6'/%3E%3Ctext x='150' y='100' font-family='Arial' font-size='14' fill='%239ca3af' text-anchor='middle' dominant-baseline='middle'%3Eلا توجد صورة%3C/text%3E%3C/svg%3E";
                }}
              />
              <h3 className="font-semibold text-gray-800">{product.name}</h3>
              <p className="text-gray-500 text-sm">{product.category?.name}</p>
              <p className="text-blue-600 font-bold mt-2">{product.price} ر.س</p>
              <button
                onClick={() => handleAddToCart(product.id)}
                className="mt-3 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition"
              >
                إضافة للسلة
              </button>
            </div>
          ))}
        </div>

        {filteredProducts.length === 0 && !isLoading && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">لا توجد منتجات</p>
          </div>
        )}
      </main>

      {toastMessage && (
        <div
          className={`fixed bottom-5 left-1/2 transform -translate-x-1/2 px-6 py-3 rounded-lg shadow-lg z-50 ${
            toastMessage.includes("✅") ? "bg-green-600" : "bg-red-600"
          } text-white`}
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
