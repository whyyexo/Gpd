"use client";

import { BubbleButton } from "@/components/ui/BubbleButton";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export function AdminLogin() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");

    const response = await fetch("/api/admin/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });

    setPending(false);
    if (!response.ok) {
      setError("Mot de passe incorrect.");
      return;
    }

    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="mx-auto w-full max-w-sm">
      <h1 className="text-[1.7rem] font-semibold tracking-[-0.03em]">Panel</h1>
      <p className="mt-2 text-[14px] text-black/50">
        Accès réservé à la création des projets.
      </p>
      <label className="mt-8 block text-[13px] font-medium text-black/70">
        Mot de passe
        <input
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoFocus
          className="mt-1.5 h-11 w-full rounded-full border-0 bg-[#f2f2f2] px-4 text-[15px] outline-none transition-[background-color] duration-[120ms] hover:bg-[#e8e8e8] focus:bg-[#e8e8e8] focus-visible:ring-2 focus-visible:ring-[#007AFF] focus-visible:ring-offset-2"
        />
      </label>
      {error ? <p className="mt-3 text-[13px] text-[#9b1c1c]">{error}</p> : null}
      <div className="mt-5">
        <BubbleButton type="submit" variant="primary" disabled={pending || !password}>
          {pending ? "Vérification…" : "Entrer"}
        </BubbleButton>
      </div>
    </form>
  );
}