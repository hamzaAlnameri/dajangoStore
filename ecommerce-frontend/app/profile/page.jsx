"use client";
import { useEffect, useState } from "react";

export default function ProfilePage() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("access");
    if (!token) return;

    fetch("http://127.0.0.1:8000/api/profile/", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => {
        if (!res.ok) throw new Error("فشل في جلب البيانات");
        return res.json();
      })
      .then((data) => setUser(data))
      .catch((err) => console.error(err));
  }, []);

  if (!user) return <div className="text-center mt-10">⏳ جاري تحميل البيانات...</div>;

  return (
    <div className="max-w-md mx-auto mt-10 bg-white p-6 rounded-2xl shadow">
      <h2 className="text-2xl font-bold mb-4 text-center">👤 ملف المستخدم</h2>
      <p><strong>الاسم:</strong> {user.username}</p>
      <p><strong>البريد الإلكتروني:</strong> {user.email}</p>
      <p><strong>الاسم الأول:</strong> {user.first_name || "—"}</p>
      <p><strong>الاسم الأخير:</strong> {user.last_name || "—"}</p>
    </div>
  );
}
