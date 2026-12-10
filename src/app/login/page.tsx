import { AuthForm } from "@/components/auth/AuthForm";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Connexion",
  description: "Connectez-vous ou créez un compte Passiondynamik.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string }>;
}) {
  const params = await searchParams;
  const initialMode = params.mode === "signup" ? "signup" : "login";

  return (
    <main className="flex min-h-[100svh] flex-1 flex-col bg-white text-black">
      <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center px-5 py-20 sm:py-24">
        <Suspense fallback={null}>
          <AuthForm initialMode={initialMode} />
        </Suspense>
      </div>
    </main>
  );
}
