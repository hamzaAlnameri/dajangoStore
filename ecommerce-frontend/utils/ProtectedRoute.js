"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function ProtectedRoute({ children }) {
  const router = useRouter();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (isClient) {
      const token = localStorage.getItem("access");
      if (!token) {
        router.push("/login");
      }
    }
  }, [isClient, router]);

  // أثناء الفحص لا نعرض شيئًا (لتفادي الوميض)
  if (!isClient) return null;

  return <>{children}</>;
}
