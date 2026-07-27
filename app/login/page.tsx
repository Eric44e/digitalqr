"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, ArrowRight } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (!email || !password) {
      setError("Please enter email and password.");
      return;
    }

    if (email === "manager@dineqr.com" && password === "dineqr123") {
      window.localStorage.setItem("tablefare-logged-in", "true");
      router.push("/dashboard");
    } else {
      setError("Invalid login details. Try manager@dineqr.com / dineqr123");
    }
  };

  return (
    <main className="min-h-screen bg-cream flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-[32px] border border-clay-100 bg-white p-8 shadow-soft">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-ink-900 text-cream">
            <Lock size={24} />
          </div>
          <h1 className="font-display text-3xl text-ink-900">Staff login</h1>
          <p className="text-ink-500 mt-2">Use the staff credentials to access the manager dashboard.</p>
        </div>

        <form onSubmit={submit} className="space-y-4">
          <label className="block text-sm font-medium text-ink-700">
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-2 w-full rounded-3xl border border-clay-200 bg-cream px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-saffron-500/40"
            />
          </label>
          <label className="block text-sm font-medium text-ink-700">
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-2 w-full rounded-3xl border border-clay-200 bg-cream px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-saffron-500/40"
            />
          </label>

          {error ? <p className="text-sm text-burgundy-600">{error}</p> : null}

          <button
            type="submit"
            className="w-full rounded-full bg-ink-900 px-4 py-3 text-sm font-semibold text-cream transition hover:bg-ink-700"
          >
            Sign in
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-ink-500">
          Use <span className="font-semibold text-ink-900">manager@dineqr.com</span> / <span className="font-semibold text-ink-900">dineqr123</span>
        </p>

        <div className="mt-6 text-center">
          <Link href="/" className="text-saffron-600 hover:underline inline-flex items-center gap-1">
            <ArrowRight size={14} /> Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}
