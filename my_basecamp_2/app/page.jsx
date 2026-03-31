"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) router.push("/projects");
        else router.push("/login");
      })
      .catch(() => router.push("/login"));
  }, []);

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="text-center">
        <p className="mb-4 text-4xl">🏕️</p>
        <p className="text-gray-500">Loading MyBaseCamp2...</p>
      </div>
    </div>
  );
}
