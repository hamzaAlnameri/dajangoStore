"use client";
import { useEffect, useState } from "react";
import axios from "@/utils/axiosInstance";
import { useRouter } from "next/navigation";
import { ShoppingCart, Trash2, Plus, Minus, ArrowLeft, CreditCard, ShoppingBag } from "lucide-react";

export default function CartPage() {
  const [cartItems, setCartItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const router = useRouter();

  // دالة محسنة لاسترجاع الصور
  const getProductImage = (product) => {
    if (!product) return getFallbackImage();
    
    // الأولوية لـ image_url لأنه موجود في البيانات
    if (product.image_url) {
      return product.image_url;
    }
    
    // إذا كان هناك image عادي
    if (product.image) {
      const baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      if (product.image.startsWith('http')) {
        return product.image;
      }
      return `${baseURL}${product.image}`;
    }
    
    return getFallbackImage();
  };

  const getFallbackImage = () => {
    return "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='%23f8fafc'/%3E%3Cpath d='M50 30 L35 60 L65 60 Z' fill='%23e2e8f0'/%3E%3Ctext x='50' y='85' font-family='Arial' font-size='10' fill='%2394a3b8' text-anchor='middle'%3Eلا توجد صورة%3C/text%3E%3C/svg%3E";
  };

  // تحميل محتويات السلة
  const fetchCart = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get("cart/");
      console.log("🛒 محتويات السلة:", response.data);
      
      // فحص بيانات الصور
      response.data.items?.forEach((item, index) => {
        console.log(`🖼️ صورة المنتج ${index + 1}:`, {
          name: item.product?.name,
          image_url: item.product?.image_url,
          image: item.product?.image
        });
      });
      
      setCartItems(response.data.items || []);
    } catch (error) {
      console.error("❌ خطأ في تحميل السلة:", error);
      if (error.response?.status === 401) {
        router.push("/store/login?redirect=/store/cart");
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  // تحديث كمية المنتج
  const updateQuantity = async (itemId, newQuantity) => {
    if (newQuantity < 1) return;

    try {
      setIsUpdating(true);
      await axios.put(`cart/${itemId}/`, { quantity: newQuantity });
      await fetchCart();
      showToast("✅ تم تحديث الكمية");
    } catch (error) {
      console.error("❌ خطأ في تحديث الكمية:", error);
      showToast("❌ حدث خطأ في تحديث الكمية");
    } finally {
      setIsUpdating(false);
    }
  };

  // حذف منتج من السلة
  const removeItem = async (itemId) => {
    try {
      setIsUpdating(true);
      await axios.delete(`cart/${itemId}/`);
      await fetchCart();
      showToast("✅ تم حذف المنتج من السلة");
    } catch (error) {
      console.error("❌ خطأ في حذف المنتج:", error);
      showToast("❌ حدث خطأ في حذف المنتج");
    } finally {
      setIsUpdating(false);
    }
  };

  // عرض رسائل التوست
  const showToast = (message) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(""), 3000);
  };

  // حساب المجموع الكلي
  const calculateTotal = () => {
    return cartItems.reduce((total, item) => {
      return total + (item.product?.price || 0) * item.quantity;
    }, 0);
  };

  // حساب عدد العناصر
  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  if (isLoading) {
    return (
      <div dir="rtl" className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">جاري تحميل السلة...</p>
        </div>
      </div>
    );
  }

  return (
    <div dir="rtl" className="min-h-screen bg-gray-50">
      {/* الهيدر */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => router.push("/store")}
                className="flex items-center gap-2 text-gray-600 hover:text-gray-800 transition-colors"
              >
                <ArrowLeft size={20} />
                <span>العودة للمتجر</span>
              </button>
              <div className="flex items-center gap-2">
                <ShoppingCart className="text-blue-600" size={24} />
                <h1 className="text-xl font-bold text-gray-800">سلة التسوق</h1>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="text-sm text-gray-600">
                <span className="font-medium">{totalItems}</span> عنصر في السلة
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {cartItems.length === 0 ? (
          // السلة فارغة
          <div className="text-center py-16">
            <div className="bg-white rounded-2xl shadow-sm p-12 max-w-md mx-auto">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <ShoppingBag className="text-gray-400" size={40} />
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-4">سلة التسوق فارغة</h2>
              <p className="text-gray-600 mb-8">
                لم تقم بإضافة أي منتجات إلى سلة التسوق بعد. ابدأ بالتسوق لاكتشاف منتجاتنا المميزة.
              </p>
              <button
                onClick={() => router.push("/store")}
                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-medium transition-colors w-full"
              >
                ابدأ التسوق الآن
              </button>
            </div>
          </div>
        ) : (
          // السلة تحتوي على منتجات
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* قائمة المنتجات */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-2xl shadow-sm border">
                <div className="p-6 border-b">
                  <h2 className="text-lg font-bold text-gray-800">
                    عناصر السلة ({totalItems})
                  </h2>
                </div>

                <div className="divide-y">
                  {cartItems.map((item) => (
                    <div key={item.id} className="p-6">
                      <div className="flex gap-4">
                        {/* صورة المنتج - الإصدار المصحح */}
                        <div className="flex-shrink-0">
                          <div className="w-24 h-24 bg-gray-100 rounded-xl overflow-hidden shadow-sm border border-gray-200">
                            <img
                              src={getProductImage(item.product)}
                              alt={item.product?.name || "منتج"}
                              className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                              onError={(e) => {
                                console.log("❌ فشل تحميل صورة المنتج:", item.product?.name);
                                e.target.src = getFallbackImage();
                                e.target.className = "w-full h-full object-contain opacity-40 p-4";
                              }}
                              onLoad={() => {
                                console.log("✅ تم تحميل صورة:", item.product?.name);
                              }}
                            />
                          </div>
                        </div>

                        {/* معلومات المنتج */}
                        <div className="flex-1">
                          <div className="flex justify-between items-start">
                            <div>
                              <h3 className="font-semibold text-gray-800 text-lg mb-1">
                                {item.product?.name || "منتج غير معروف"}
                              </h3>
                              <p className="text-gray-600 text-sm mb-2">
                                {item.product?.category?.name || "بدون تصنيف"}
                              </p>
                              <p className="text-blue-600 font-bold text-lg">
                                {item.product?.price || 0} ر.س
                              </p>
                            </div>

                            {/* زر الحذف */}
                            <button
                              onClick={() => removeItem(item.id)}
                              disabled={isUpdating}
                              className="text-red-500 hover:text-red-700 p-2 rounded-lg hover:bg-red-50 transition-colors"
                              title="حذف من السلة"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>

                          {/* عداد الكمية */}
                          <div className="flex items-center gap-3 mt-4">
                            <span className="text-gray-600 text-sm">الكمية:</span>
                            <div className="flex items-center gap-2 bg-gray-50 rounded-lg p-1">
                              <button
                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                disabled={isUpdating || item.quantity <= 1}
                                className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                              >
                                <Minus size={16} />
                              </button>
                              
                              <span className="w-8 text-center font-medium text-gray-800">
                                {item.quantity}
                              </span>
                              
                              <button
                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                disabled={isUpdating}
                                className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                              >
                                <Plus size={16} />
                              </button>
                            </div>

                            {/* المجموع للعنصر */}
                            <div className="mr-auto">
                              <span className="text-gray-600 text-sm">المجموع:</span>
                              <span className="font-bold text-green-600 text-lg mr-2">
                                {((item.product?.price || 0) * item.quantity).toFixed(2)} ر.س
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* ملخص الطلب */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-2xl shadow-sm border p-6 sticky top-6">
                <h2 className="text-lg font-bold text-gray-800 mb-4">ملخص الطلب</h2>
                
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-gray-600">
                    <span>عدد العناصر:</span>
                    <span>{totalItems}</span>
                  </div>
                  
                  <div className="flex justify-between text-gray-600">
                    <span>مجموع السلع:</span>
                    <span>{calculateTotal().toFixed(2)} ر.س</span>
                  </div>
                  
                  <div className="flex justify-between text-gray-600">
                    <span>الشحن:</span>
                    <span className="text-green-600">مجاني</span>
                  </div>
                  
                  <div className="flex justify-between text-gray-600">
                    <span>الضريبة:</span>
                    <span>0.00 ر.س</span>
                  </div>
                  
                  <div className="border-t pt-3 mt-3">
                    <div className="flex justify-between text-lg font-bold text-gray-800">
                      <span>المجموع الكلي:</span>
                      <span>{calculateTotal().toFixed(2)} ر.س</span>
                    </div>
                  </div>
                </div>

                {/* استمارة الدفع */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      عنوان الشحن
                    </label>
                    <textarea
                      placeholder="أدخل عنوان الشحن الكامل"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                      rows="3"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      ملاحظات الطلب
                    </label>
                    <textarea
                      placeholder="أضف أي ملاحظات خاصة بالطلب"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                      rows="2"
                    />
                  </div>

                  <button
                    onClick={() => showToast("🚧 هذه الخاصية قيد التطوير")}
                    className="w-full bg-green-600 hover:bg-green-700 text-white py-3 px-4 rounded-lg font-bold transition-colors flex items-center justify-center gap-2"
                  >
                    <CreditCard size={20} />
                    إتمام الشراء
                  </button>

                  <button
                    onClick={() => router.push("/store")}
                    className="w-full border border-gray-300 hover:border-blue-500 text-gray-700 hover:text-blue-600 py-3 px-4 rounded-lg font-medium transition-colors"
                  >
                    مواصلة التسوق
                  </button>
                </div>

                {/* معلومات إضافية */}
                <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                  <h3 className="font-medium text-blue-800 mb-2">معلومات مهمة</h3>
                  <ul className="text-blue-700 text-sm space-y-1">
                    <li>• الشحن مجاني لجميع الطلبات</li>
                    <li>• الإرجاع خلال 14 يوم</li>
                    <li>• دفع آمن ومضمون</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* رسائل التوست */}
      {toastMessage && (
        <div className={`fixed bottom-5 left-1/2 transform -translate-x-1/2 px-6 py-3 rounded-lg shadow-lg z-50 ${
          toastMessage.includes('✅') ? 'bg-green-600' : 'bg-yellow-500'
        } text-white`}>
          <div className="flex items-center gap-2">
            {toastMessage.includes('✅') ? '✓' : '⚠'}
            {toastMessage}
          </div>
        </div>
      )}
    </div>
  );
}