"use client";
import ProtectedRoute from "@/utils/ProtectedRoute";
import { useState, useEffect } from "react";
import axios from "axios";
import axiosInstance from "@/utils/axiosInstance";


const API_URL = "http://127.0.0.1:8000/api";

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null); // المنتج الجاري تعديله
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    stock: "",
    category_id: "",
    image: null,
  });

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  const fetchProducts = async () => {
    const res = await axiosInstance.get("products/");
    setProducts(res.data);
  };

  const fetchCategories = async () => {
    const res = await axiosInstance.get(`categories/`);
    setCategories(res.data);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleImageChange = (e) => {
    setFormData({ ...formData, image: e.target.files[0] });
  };

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      price: "",
      stock: "",
      category_id: "",
      image: null,
    });
    setEditingProduct(null);
    setShowForm(false);
  };

  // 🟢 حفظ أو تعديل المنتج
  const handleSave = async () => {
    const data = new FormData();
    Object.entries(formData).forEach(([key, value]) => {
      if (value) data.append(key, value);
    });

    try {
      if (editingProduct) {
        await axiosInstance.put(`products/${editingProduct.id}/`, data, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        alert("✏️ تم تعديل المنتج بنجاح!");
      } else {
        await axiosInstance.post(`products/`, data, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        alert("✅ تم حفظ المنتج بنجاح!");
      }

      resetForm();
      fetchProducts();
    } catch (err) {
      alert("❌ حدث خطأ أثناء الحفظ أو التعديل، تحقق من البيانات.");
      console.error(err);
    }
  };

  // 🗑️ حذف المنتج
  const handleDelete = async (id) => {
    if (!confirm("هل أنت متأكد من حذف هذا المنتج؟")) return;
    try {
      await axiosInstance.delete(`products/${id}/`);
      alert("🗑️ تم حذف المنتج بنجاح!");
      fetchProducts();
    } catch (err) {
      alert("❌ حدث خطأ أثناء حذف المنتج.");
      console.error(err);
    }
  };

  // ✏️ فتح النموذج لتعديل منتج
  const handleEdit = (product) => {
    setFormData({
      name: product.name,
      description: product.description,
      price: product.price,
      stock: product.stock,
      category_id: product.category ? product.category.id : "",
      image: null,
    });
    setEditingProduct(product);
    setShowForm(true);
  };

  return (
    <ProtectedRoute>
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">📦 إدارة المنتجات</h1>
        {!showForm && (
          <button
            onClick={() => {
              resetForm();
              setShowForm(true);
            }}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
          >
            ➕ إضافة منتج جديد
          </button>
        )}
      </div>

      {showForm && (
        <div className="bg-gray-100 p-5 rounded-lg mb-6 shadow">
          <h2 className="text-lg font-semibold mb-3">
            {editingProduct ? "✏️ تعديل المنتج" : "➕ إضافة منتج جديد"}
          </h2>

          <div className="grid grid-cols-2 gap-4">
            <input
              name="name"
              placeholder="اسم المنتج"
              value={formData.name}
              onChange={handleChange}
              className="p-2 border rounded"
            />
            <input
              name="price"
              placeholder="السعر"
              value={formData.price}
              onChange={handleChange}
              className="p-2 border rounded"
              type="number"
            />
            <input
              name="stock"
              placeholder="الكمية"
              value={formData.stock}
              onChange={handleChange}
              className="p-2 border rounded"
              type="number"
            />
            <select
              name="category_id"
              value={formData.category_id}
              onChange={handleChange}
              className="p-2 border rounded"
            >
              <option value="">اختر التصنيف</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
            <textarea
              name="description"
              placeholder="الوصف"
              value={formData.description}
              onChange={handleChange}
              className="p-2 border rounded col-span-2"
            />
            <input
              type="file"
              onChange={handleImageChange}
              className="col-span-2"
            />
          </div>

          <div className="flex justify-end gap-3 mt-4">
            <button
              onClick={handleSave}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg"
            >
              💾 {editingProduct ? "تحديث" : "حفظ"}
            </button>
            <button
              onClick={resetForm}
              className="bg-gray-400 hover:bg-gray-500 text-white px-4 py-2 rounded-lg"
            >
              ❌ إلغاء
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-3 gap-6">
        {products.map((p) => (
          <div key={p.id} className="border rounded-lg p-4 shadow bg-white">
            {p.image ? (
              <img
                src={p.image}
                alt={p.name}
                className="w-full h-40 object-cover rounded"
              />
            ) : (
              <div className="w-full h-40 bg-gray-200 flex items-center justify-center rounded">
                🖼️ لا توجد صورة
              </div>
            )}
            <h3 className="font-semibold mt-3">{p.name}</h3>
            <p className="text-gray-600 text-sm">{p.description}</p>
            <p className="mt-1 text-blue-700 font-bold">{p.price} ريال</p>

            <div className="flex justify-between mt-4">
              <button
                onClick={() => handleEdit(p)}
                className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded-lg"
              >
                ✏️ تعديل
              </button>
              <button
                onClick={() => handleDelete(p.id)}
                className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded-lg"
              >
                🗑️ حذف
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
     </ProtectedRoute>
  );
}
