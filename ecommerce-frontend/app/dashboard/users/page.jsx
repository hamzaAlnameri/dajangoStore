"use client";
import { useState, useEffect } from "react";
import axios from "@/utils/axiosInstance";
import ProtectedRoute from "@/utils/ProtectedRoute";
import { motion, AnimatePresence } from "framer-motion";

const API_URL = "users/";

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [message, setMessage] = useState(null);
  const [messageType, setMessageType] = useState("info");

  // نافذة المنبثقة
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    is_staff: false,
    is_superuser: false,
  });

  const fetchUsers = async () => {
    try {
      const res = await axios.get(API_URL);
      setUsers(res.data);
    } catch (error) {
      console.error("خطأ أثناء تحميل المستخدمين:", error);
      setMessage("❌ فشل تحميل المستخدمين");
      setMessageType("error");
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const openModal = (user = null) => {
    if (user) {
      setEditingUser(user);
      setFormData({
        username: user.username,
        email: user.email,
        password: "",
        is_staff: user.is_staff,
        is_superuser: user.is_superuser,
      });
    } else {
      setEditingUser(null);
      setFormData({
        username: "",
        email: "",
        password: "",
        is_staff: false,
        is_superuser: false,
      });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingUser(null);
  };

  const handleSave = async () => {
    try {
      if (editingUser) {
        await axios.put(`${API_URL}${editingUser.id}/`, formData);
        setMessage("✅ تم تحديث المستخدم بنجاح");
      } else {
        await axios.post(API_URL, formData);
        setMessage("✅ تم إضافة المستخدم بنجاح");
      }
      setMessageType("success");
      fetchUsers();
      closeModal();
    } catch (error) {
      console.error("خطأ أثناء الحفظ:", error);
      setMessage("❌ فشل الحفظ");
      setMessageType("error");
    } finally {
      setTimeout(() => setMessage(null), 4000);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("هل أنت متأكد من حذف هذا المستخدم؟")) return;
    try {
      await axios.delete(`${API_URL}${id}/`);
      setUsers(users.filter((u) => u.id !== id));
      setMessage("🗑️ تم حذف المستخدم بنجاح");
      setMessageType("success");
    } catch (error) {
      console.error("خطأ أثناء الحذف:", error);
      setMessage("❌ لا يمكن حذف المستخدم أو لا تملك صلاحيات كافية");
      setMessageType("error");
    } finally {
      setTimeout(() => setMessage(null), 4000);
    }
  };

  return (
    <ProtectedRoute>
      <div dir="rtl" className="p-6">
        <h1 className="text-2xl font-bold text-blue-700 mb-4">
          👥 إدارة المستخدمين
        </h1>

        {/* ✅ رسالة التنبيه */}
        {message && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={`mb-4 p-3 rounded-lg text-white text-center ${
              messageType === "success"
                ? "bg-green-600"
                : messageType === "error"
                ? "bg-red-600"
                : "bg-blue-600"
            }`}
          >
            {message}
          </motion.div>
        )}

        <button
          onClick={() => openModal()}
          className="bg-blue-600 text-white px-4 py-2 rounded mb-6 hover:bg-blue-700 transition"
        >
          ➕ إضافة مستخدم جديد
        </button>

        <table className="w-full bg-white rounded-lg shadow">
          <thead className="bg-gray-100 text-gray-700">
            <tr>
              <th className="p-3">الاسم</th>
              <th className="p-3">البريد الإلكتروني</th>
              <th className="p-3">الدور</th>
              <th className="p-3">الإجراءات</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <motion.tr
                key={user.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="border-t hover:bg-gray-50"
              >
                <td className="p-3">{user.username}</td>
                <td className="p-3">{user.email}</td>
                <td className="p-3">
                  {user.is_superuser
                    ? "مدير"
                    : user.is_staff
                    ? "مشرف"
                    : "مستخدم"}
                </td>
                <td className="p-3 flex gap-2">
                  <button
                    onClick={() => openModal(user)}
                    className="bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600"
                  >
                    ✏️ تعديل
                  </button>
                  <button
                    onClick={() => handleDelete(user.id)}
                    className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
                  >
                    🗑️ حذف
                  </button>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>

        {users.length === 0 && (
          <p className="text-center text-gray-500 mt-4">
            لا يوجد مستخدمين حالياً.
          </p>
        )}

        {/* ✅ النافذة المنبثقة */}
        <AnimatePresence>
          {showModal && (
            <motion.div
              className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeModal}
            >
              <motion.div
                initial={{ scale: 0.9, y: -30 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0 }}
                transition={{ duration: 0.3 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-white rounded-2xl p-6 w-full max-w-md shadow-lg border border-gray-200"
              >
                <h2 className="text-xl font-bold mb-4 text-center text-blue-700">
                  {editingUser ? "تعديل المستخدم" : "إضافة مستخدم جديد"}
                </h2>

                <div className="space-y-3">
                  <input
                    type="text"
                    placeholder="اسم المستخدم"
                    className="w-full border rounded p-2 focus:ring-2 focus:ring-blue-500"
                    value={formData.username}
                    onChange={(e) =>
                      setFormData({ ...formData, username: e.target.value })
                    }
                  />
                  <input
                    type="email"
                    placeholder="البريد الإلكتروني"
                    className="w-full border rounded p-2 focus:ring-2 focus:ring-blue-500"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                  />
                  <input
                    type="password"
                    placeholder="كلمة المرور"
                    className="w-full border rounded p-2 focus:ring-2 focus:ring-blue-500"
                    value={formData.password}
                    onChange={(e) =>
                      setFormData({ ...formData, password: e.target.value })
                    }
                  />

                  <div className="flex items-center gap-4 justify-center">
                    <label className="flex items-center gap-1">
                      <input
                        type="checkbox"
                        checked={formData.is_staff}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            is_staff: e.target.checked,
                          })
                        }
                      />
                      <span>مشرف</span>
                    </label>

                    <label className="flex items-center gap-1">
                      <input
                        type="checkbox"
                        checked={formData.is_superuser}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            is_superuser: e.target.checked,
                          })
                        }
                      />
                      <span>مدير</span>
                    </label>
                  </div>
                </div>

                <div className="flex justify-between mt-6">
                  <button
                    onClick={handleSave}
                    className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition"
                  >
                    💾 حفظ
                  </button>
                  <button
                    onClick={closeModal}
                    className="bg-gray-400 text-white px-4 py-2 rounded-lg hover:bg-gray-500 transition"
                  >
                    إلغاء
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </ProtectedRoute>
  );
}
