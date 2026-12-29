import { useState } from "react";
import { createFileRoute, redirect } from "@tanstack/react-router";

import { BrandMark } from "@/components/brand-mark";
import { SUPERADMIN_USERNAME } from "@/lib/superadmin";
import { getAdminSession, loginAdmin } from "@/lib/api";

export const Route = createFileRoute("/admin/login")({
  beforeLoad: async () => {
    const session = await getAdminSession();
    if (session.authenticated) throw redirect({ to: "/admin" });
  },
  head: () => ({
    meta: [{ title: "Superadmin login | Ezzibox" }, { name: "robots", content: "noindex" }],
  }),
  component: LoginPage,
});

function LoginPage() {
  const [username, setUsername] = useState(SUPERADMIN_USERNAME);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    try {
      const result = await loginAdmin({ data: { username, password } });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      window.location.href = "/admin";
    } catch {
      setError("Could not sign in. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-surface-soft px-4 py-10">
      <form className="w-full max-w-md rounded-3xl border border-border bg-background p-6 shadow-lg" onSubmit={(event) => void submit(event)}>
        <BrandMark />
        <h1 className="mt-4 text-3xl font-black text-brand-navy">Superadmin</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          One fixed account. Products, orders, and finance live here. No other admin can be created.
        </p>
        <label className="mt-4 block text-sm font-semibold text-brand-navy">
          Username
          <input
            className="mt-1 h-11 w-full rounded-full border border-border px-4 text-sm outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
            onChange={(event) => setUsername(event.target.value)}
            value={username}
          />
        </label>
        <label className="mt-3 block text-sm font-semibold text-brand-navy">
          Password
          <input
            className="mt-1 h-11 w-full rounded-full border border-border px-4 text-sm outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
            onChange={(event) => setPassword(event.target.value)}
            type="password"
            value={password}
          />
        </label>
        {error ? <p className="mt-3 text-sm font-semibold text-destructive">{error}</p> : null}
        <button
          className="mt-4 inline-flex h-12 w-full items-center justify-center rounded-full bg-brand-navy text-sm font-bold text-primary-foreground disabled:opacity-60"
          disabled={pending}
          type="submit"
        >
          {pending ? "Signing in..." : "Enter superadmin"}
        </button>
      </form>
    </main>
  );
}
