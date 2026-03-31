"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Tent } from "lucide-react";
import Image from "next/image";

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
  }, [router]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="flex flex-col items-center text-center">
        {/* <Tent className="w-12 h-12 mb-4 text-orange-600 animate-bounce" />         */}
        <div className="mb-4 animate-pulse">
          <Image 
            src="/qwasar.png"
            alt="Qwasar Logo"
            width={80} 
            height={80}
            className="rounded-lg"
          />
        </div>
        <p className="text-gray-500 font-medium">
          Loading My_BaseCamp_2...
        </p>
      </div>
    </div>
  );
}
