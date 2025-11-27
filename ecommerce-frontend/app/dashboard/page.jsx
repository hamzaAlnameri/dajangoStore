"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";

export default function Dashboard() {
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("access");
    if (!token) {
      router.push("/login");
    }
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-blue-600">لوحة التحكم</h1>
    </div>
  );
}
