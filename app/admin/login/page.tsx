import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/admin/LoginForm";

export const metadata: Metadata = { title: "Connexion" };

export default function AdminLoginPage() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-ocean-900 px-4 py-10">
      <div className="w-full max-w-sm rounded-2xl bg-white p-7 shadow-pop">
        <p className="font-display text-lg font-bold text-ocean-900">AgadirToursHub</p>
        <h1 className="mt-1 text-2xl font-bold">Espace administrateur</h1>
        <Suspense>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
