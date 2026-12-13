"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import AuthForm from "@/components/AuthForm";
import FlightRoute from "@/components/FlightRoute";
import Navbar from "@/components/Navbar";
import { token } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register" | null>(null);

  useEffect(() => {
    if (token.get()) router.replace("/dashboard");
    else setMode(new URLSearchParams(window.location.search).has("new") ? "register" : "login");
  }, [router]);

  return (
    <>
      <Navbar />
      <main className="sky relative flex flex-1 flex-col items-center justify-center gap-6 p-5 text-night">
        <div className="stars absolute inset-x-0 top-0 h-2/3" aria-hidden="true" />
        <div className="relative w-full max-w-md">
          <FlightRoute score={60} dark />
        </div>
        <div className="relative flex w-full justify-center">
          {mode && <AuthForm startWithRegister={mode === "register"} onDone={() => router.push("/dashboard")} />}
        </div>
      </main>
    </>
  );
}
