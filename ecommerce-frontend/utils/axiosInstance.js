// utils/axiosInstance.js
import axios from 'axios';

// إنشاء instance جديد مع إعدادات صحيحة
const axiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// دالة لفحص وحل مشكلة التوكن
const initializeAuth = () => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('access_token');
    console.log('🔍 فحص التوكن في localStorage:', token ? 'موجود' : 'غير موجود');
    
    if (token) {
      console.log('🔐 التوكن الموجود:', token.substring(0, 20) + '...');
      axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
  }
};

// تهيئة المصادقة فور تحميل الملف
initializeAuth();

// request interceptor
axiosInstance.interceptors.request.use(
  (config) => {
    // تحديث التوكن قبل كل طلب
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('access_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
        console.log('🚀 تم إضافة التوكن إلى الطلب:', config.url);
      } else {
        console.log('⚠️ لا يوجد توكن للطلب:', config.url);
        delete config.headers.Authorization;
      }
    }
    
    return config;
  },
  (error) => {
    console.error('❌ خطأ في طلب axios:', error);
    return Promise.reject(error);
  }
);

// response interceptor
axiosInstance.interceptors.response.use(
  (response) => {
    console.log('✅ استجابة ناجحة:', response.config.url, response.status);
    return response;
  },
  async (error) => {
    console.error('❌ خطأ في الاستجابة:', error.config?.url, error.response?.status);
    
    if (error.response?.status === 401) {
      console.log('🔐 خطأ 401 - محاولة تجديد التوكن...');
      
      const refreshToken = localStorage.getItem('refresh_token');
      if (refreshToken) {
        try {
          // استخدام axios منفصل لتجنب recursion
          const refreshResponse = await axios.post(
            `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api'}/token/refresh/`,
            { refresh: refreshToken }
          );
          
          const newAccessToken = refreshResponse.data.access;
          localStorage.setItem('access_token', newAccessToken);
          axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${newAccessToken}`;
          
          console.log('✅ تم تجديد التوكن بنجاح');
          
          // إعادة الطلب الأصلي
          error.config.headers.Authorization = `Bearer ${newAccessToken}`;
          return axiosInstance(error.config);
          
        } catch (refreshError) {
          console.error('❌ فشل تجديد التوكن:', refreshError);
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
          delete axiosInstance.defaults.headers.common['Authorization'];
        }
      } else {
        console.log('⚠️ لا يوجد refresh token');
        localStorage.removeItem('access_token');
        delete axiosInstance.defaults.headers.common['Authorization'];
      }
    }
    
    return Promise.reject(error);
  }
);

export default axiosInstance;